"""Structured logging with optional JSON output, request ID, and secret redaction (BE-12)."""
from __future__ import annotations

import contextvars
import json
import logging
import os
import re
from datetime import datetime, timezone
from typing import Any

request_id_var: contextvars.ContextVar[str] = contextvars.ContextVar("apkg_request_id", default="")

_SECRET_RE = re.compile(
    r"(?i)(bearer\s+[A-Za-z0-9._\-]+|(?:token|password|secret|api_key)\s*[=:]\s*[^\s,;\"']+)"
)


def redact_sensitive(text: str) -> str:
    """Redact bearer tokens and key=value secrets from log strings."""
    return _SECRET_RE.sub("[REDACTED]", text)


class StructuredJsonFormatter(logging.Formatter):
    """Format log records as single-line JSON with request_id and secret redaction."""

    def format(self, record: logging.LogRecord) -> str:
        payload: dict[str, Any] = {
            "ts": datetime.now(timezone.utc).isoformat(),
            "level": record.levelname,
            "logger": record.name,
            "message": redact_sensitive(record.getMessage()),
        }
        rid = getattr(record, "request_id", None) or request_id_var.get()
        if rid:
            payload["request_id"] = rid
        for extra_key in ("method", "path", "status_code", "duration_ms"):
            val = getattr(record, extra_key, None)
            if val is not None:
                payload[extra_key] = val
        return json.dumps(payload, ensure_ascii=False)


def configure_logging(json_format: bool | None = None) -> logging.Logger:
    """Configure the ``apkg.server`` logger."""
    use_json = (
        json_format
        if json_format is not None
        else os.environ.get("APKG_LOG_JSON", "").strip().lower() in {"1", "true", "yes"}
    )
    logger = logging.getLogger("apkg.server")
    if not logger.handlers:
        handler = logging.StreamHandler()
        logger.addHandler(handler)
    formatter: logging.Formatter = (
        StructuredJsonFormatter()
        if use_json
        else logging.Formatter("%(asctime)s %(levelname)s [%(name)s] %(message)s")
    )
    for h in logger.handlers:
        h.setFormatter(formatter)
    logger.setLevel(logging.INFO)
    return logger
