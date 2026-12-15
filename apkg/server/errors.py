"""Unified API error envelope and exception handlers (BE-02)."""

from __future__ import annotations

import time
import uuid
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from starlette.exceptions import HTTPException as StarletteHTTPException

from .logging_config import configure_logging, request_id_var

_server_logger = configure_logging()


# Example shown in OpenAPI/Swagger (API-10); values are illustrative only.
ERROR_EXAMPLE = {
    "code": "not_found",
    "message": "Project not found",
    "details": None,
    "request_id": "a1b2c3d4e5f6",
    "detail": "Project not found",
}

_STATUS_CODES: dict[int, str] = {
    400: "bad_request",
    401: "unauthorized",
    403: "forbidden",
    404: "not_found",
    409: "conflict",
    422: "validation_error",
    429: "rate_limited",
    500: "internal_error",
    502: "bad_gateway",
    503: "service_unavailable",
}


class ErrorEnvelope(BaseModel):
    """Canonical error response returned by every HTTP error handler.

    Contract (API-14): ``code`` is machine-readable, ``message`` is the
    human text, ``details`` carries structured data (validation errors),
    ``request_id`` correlates with logs/``X-Request-ID``, and ``detail``
    mirrors the message for older consumers. Every error response in the
    API uses this exact shape.
    """

    model_config = {"json_schema_extra": {"example": ERROR_EXAMPLE}}

    code: str
    message: str
    details: Any = None
    request_id: str
    detail: Any = None


def status_to_error_code(status_code: int) -> str:
    """Map an HTTP status code to a stable machine-readable error code."""
    return _STATUS_CODES.get(status_code, f"http_{status_code}")


def get_request_id(request: Request) -> str:
    """Return the active request ID or generate one if middleware did not run."""
    rid = getattr(request.state, "request_id", None)
    if isinstance(rid, str) and rid:
        return rid
    header_rid = request.headers.get("x-request-id", "").strip()
    rid = header_rid or uuid.uuid4().hex[:12]
    request.state.request_id = rid
    return rid


def build_error_payload(
    *,
    status_code: int,
    message: str,
    request_id: str,
    details: Any = None,
    detail: Any = None,
    code: str | None = None,
) -> dict[str, Any]:
    """Construct a serializable error envelope preserving ``detail`` compatibility."""
    return ErrorEnvelope(
        code=code or status_to_error_code(status_code),
        message=message,
        details=details,
        request_id=request_id,
        detail=message if detail is None else detail,
    ).model_dump()


def register_error_handlers(app: FastAPI) -> None:
    """Attach request-id middleware and canonical exception handlers."""

    @app.middleware("http")
    async def attach_request_id(request: Request, call_next):
        rid = request.headers.get("x-request-id", "").strip() or uuid.uuid4().hex[:12]
        request.state.request_id = rid
        token = request_id_var.set(rid)
        t0 = time.perf_counter()
        try:
            response = await call_next(request)
        finally:
            request_id_var.reset(token)
        duration_ms = round((time.perf_counter() - t0) * 1000, 2)
        _server_logger.info(
            "%s %s -> %s",
            request.method,
            request.url.path,
            response.status_code,
            extra={
                "request_id": rid,
                "method": request.method,
                "path": request.url.path,
                "status_code": response.status_code,
                "duration_ms": duration_ms,
            },
        )
        response.headers.setdefault("X-Request-ID", rid)
        return response

    @app.exception_handler(StarletteHTTPException)
    async def http_exception_handler(request: Request, exc: StarletteHTTPException):
        rid = get_request_id(request)
        raw_detail = exc.detail
        if isinstance(raw_detail, dict):
            msg = str(raw_detail.get("message") or raw_detail.get("detail") or "Request failed")
            code = str(raw_detail.get("code") or status_to_error_code(exc.status_code))
            details = raw_detail.get("details")
        else:
            msg = str(raw_detail) if raw_detail is not None else "Request failed"
            code = status_to_error_code(exc.status_code)
            details = None
        payload = build_error_payload(
            status_code=exc.status_code,
            message=msg,
            request_id=rid,
            details=details,
            detail=raw_detail,
            code=code,
        )
        return JSONResponse(
            status_code=exc.status_code,
            content=payload,
            headers={**(exc.headers or {}), "X-Request-ID": rid},
        )

    @app.exception_handler(RequestValidationError)
    async def validation_exception_handler(request: Request, exc: RequestValidationError):
        rid = get_request_id(request)
        # QA fix: pydantic field-validator errors carry a non-serializable
        # exception in ctx['error'] (ValueError) — json.dumps crashed the
        # 422 response itself. Sanitize to JSON-safe dicts.
        errors = []
        for err in exc.errors():
            item = dict(err)
            ctx = item.get("ctx")
            if isinstance(ctx, dict):
                item["ctx"] = {
                    key: (str(value) if isinstance(value, BaseException) else value)
                    for key, value in ctx.items()
                }
            errors.append(item)
        payload = build_error_payload(
            status_code=422,
            message="Request validation failed",
            request_id=rid,
            details=errors,
            detail=errors,
            code="validation_error",
        )
        return JSONResponse(
            status_code=422,
            content=payload,
            headers={"X-Request-ID": rid},
        )

    @app.exception_handler(Exception)
    async def unhandled_exception_handler(request: Request, exc: Exception):
        rid = get_request_id(request)
        payload = build_error_payload(
            status_code=500,
            message="Internal server error",
            request_id=rid,
            details=None,
            detail="Internal server error",
            code="internal_error",
        )
        return JSONResponse(
            status_code=500,
            content=payload,
            headers={"X-Request-ID": rid},
        )
