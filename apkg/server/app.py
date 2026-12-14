"""FastAPI application for APKG Studio."""

from __future__ import annotations

import os
import secrets
import webbrowser
import threading
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel

from .routes import projects, analysis, exports, git_routes, integrations, ai, audit
from .routes import backup as backup_routes
from .routes import analysis_schedules, report_schedules, workspaces
from .routes.analysis_ext import router as analysis_ext_router
from .routes.vulnerabilities import router as vulnerabilities_router
from .routes.architecture_views import router as architecture_views_router
from .routes.capabilities import router as capabilities_router
from .errors import ErrorEnvelope, build_error_payload, get_request_id, register_error_handlers
from .hardening import SlidingWindowRateLimiter, validate_runtime_config
from apkg.server.report_scheduler import ReportScheduler
from apkg.worker import RetryPolicy, WorkerManager
from apkg import __version__ as APKG_VERSION

# Singleton worker manager (accessible from routes).
# PIPE-01: persist the queue under APKG_HOME so a restart recovers pending
# jobs (running ones are marked failed with a restart reason on recovery).
from apkg.workspace.database import get_apkg_home as _get_apkg_home

_queue_persist_disabled = os.environ.get("APKG_PERSIST_QUEUE", "").strip().lower() in {
    "off", "0", "false", "no",
}
worker_manager = WorkerManager(
    max_workers=2,
    max_queue_size=50,
    persist_path=None if _queue_persist_disabled else _get_apkg_home() / "worker_jobs.jsonl",
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage worker lifecycle with the app."""
    from .routes.analysis import _handle_analysis_job
    from .routes.git_routes import (
        _handle_git_compare_job,
        _handle_git_evolution_job,
        _handle_pr_analysis_job,
    )

    worker_manager.register_handler(
        "analysis",
        _handle_analysis_job,
        retry_policy=RetryPolicy(max_retries=1, base_delay=5.0, max_delay=15.0),
    )
    worker_manager.register_handler(
        "git_compare",
        _handle_git_compare_job,
        retry_policy=RetryPolicy(max_retries=1, base_delay=2.0, max_delay=10.0),
    )
    worker_manager.register_handler(
        "git_evolution",
        _handle_git_evolution_job,
        retry_policy=RetryPolicy(max_retries=1, base_delay=2.0, max_delay=10.0),
    )
    worker_manager.register_handler(
        "pr_analysis",
        _handle_pr_analysis_job,
        retry_policy=RetryPolicy(max_retries=1, base_delay=2.0, max_delay=10.0),
    )

    await worker_manager.start()

    scheduler: ReportScheduler | None = None
    scheduler_disabled = os.environ.get("APKG_REPORT_SCHEDULER", "").strip().lower() in {"off", "0", "false", "no"}
    if not scheduler_disabled and not os.environ.get("PYTEST_CURRENT_TEST"):
        try:
            poll_seconds = int(os.environ.get("APKG_REPORT_SCHEDULER_POLL", "30"))
        except ValueError:
            poll_seconds = 30
        scheduler = ReportScheduler(poll_seconds=poll_seconds)
        scheduler.start()

    yield

    if scheduler:
        scheduler.stop()
    await worker_manager.stop()


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    cfg = validate_runtime_config()
    app = FastAPI(
        title="APKG Studio API",
        description="Architecture analysis platform — API only",
        version=APKG_VERSION,
        lifespan=lifespan,
        responses={
            400: {"model": ErrorEnvelope, "description": "Bad request"},
            401: {"model": ErrorEnvelope, "description": "Authentication required"},
            403: {"model": ErrorEnvelope, "description": "Forbidden (allowlist or read-only mode)"},
            404: {"model": ErrorEnvelope, "description": "Resource not found"},
            409: {"model": ErrorEnvelope, "description": "Conflict (e.g. analysis already running)"},
            422: {"model": ErrorEnvelope, "description": "Validation error"},
            429: {"model": ErrorEnvelope, "description": "Rate limited (see Retry-After)"},
            500: {"model": ErrorEnvelope, "description": "Internal server error"},
        },
    )
    register_error_handlers(app)

    # Optional local bearer tokens with scopes (API-05). Disabled by
    # default for the single-user workflow. Configure any of:
    #   APKG_API_TOKEN_READ   GET/HEAD/OPTIONS only
    #   APKG_API_TOKEN_WRITE  read + mutating (non-admin) requests
    #   APKG_API_TOKEN_ADMIN  everything (incl. workspace import/restore)
    #   APKG_API_TOKEN        legacy single token == admin (back-compat)
    # A request is authorized when its token's scope covers the method and
    # (for admin-only paths) the admin scope. No tokens set at all keeps
    # the historic open local mode.
    scope_tokens: dict[str, str] = {}
    for _scope, _env in (
        ("read", "APKG_API_TOKEN_READ"),
        ("write", "APKG_API_TOKEN_WRITE"),
        ("admin", "APKG_API_TOKEN_ADMIN"),
    ):
        _value = os.environ.get(_env, "").strip()
        if _value:
            scope_tokens[_scope] = _value
    _legacy_token = os.environ.get("APKG_API_TOKEN", "").strip()
    if _legacy_token and "admin" not in scope_tokens:
        scope_tokens["admin"] = _legacy_token

    if scope_tokens:
        public_paths = {
            "/api/health",
            "/api/v1/health",
            "/docs",
            "/openapi.json",
            "/redoc",
        }
        _ADMIN_PATH_PREFIXES = (
            "/api/workspace/",
            "/api/v1/workspace/",
            "/api/worker/",
            "/api/v1/worker/",
            "/api/settings/",
            "/api/v1/settings/",
            "/api/workspaces",
            "/api/v1/workspaces",
        )
        _SCOPE_RANK = {"read": 1, "write": 2, "admin": 3}

        def _required_scope(request: Request) -> str:
            path = request.url.path
            is_admin_path = any(path.startswith(p) for p in _ADMIN_PATH_PREFIXES)
            if request.method in {"GET", "HEAD", "OPTIONS"}:
                return "admin" if is_admin_path else "read"
            return "admin" if is_admin_path else "write"

        def _matching_scope(supplied: str) -> str | None:
            for scope, token in scope_tokens.items():
                if secrets.compare_digest(supplied, f"Bearer {token}"):
                    return scope
            return None

        @app.middleware("http")
        async def require_api_token(request: Request, call_next):
            if request.method == "OPTIONS" or request.url.path in public_paths:
                return await call_next(request)

            supplied = request.headers.get("authorization", "")
            matched = _matching_scope(supplied)
            rid = get_request_id(request)
            if matched is None:
                return JSONResponse(
                    status_code=401,
                    content=build_error_payload(
                        status_code=401,
                        message="Authentication required",
                        request_id=rid,
                        code="unauthorized",
                    ),
                    headers={"WWW-Authenticate": "Bearer", "X-Request-ID": rid},
                )
            required = _required_scope(request)
            if _SCOPE_RANK[matched] < _SCOPE_RANK[required]:
                return JSONResponse(
                    status_code=403,
                    content=build_error_payload(
                        status_code=403,
                        message=f"Token scope '{matched}' cannot perform {required} operations",
                        request_id=rid,
                        code="forbidden_scope",
                    ),
                    headers={"X-Request-ID": rid, "X-APKG-Token-Scope": matched},
                )
            response = await call_next(request)
            response.headers.setdefault("X-APKG-Token-Scope", matched)
            return response

    # Optional read-only deployment. Mutating requests are rejected before
    # they reach a route so a dashboard can be exposed safely over a tunnel.
    if os.environ.get("APKG_READ_ONLY", "").strip().lower() in {"1", "true", "yes", "on"}:

        @app.middleware("http")
        async def reject_mutations(request: Request, call_next):
            if request.method in {"GET", "HEAD", "OPTIONS"}:
                return await call_next(request)
            rid = get_request_id(request)
            return JSONResponse(
                status_code=403,
                content=build_error_payload(
                    status_code=403,
                    message="APKG is running in read-only mode",
                    request_id=rid,
                    code="read_only",
                ),
                headers={"X-Request-ID": rid},
            )

    # CORS — allow frontend dev server and production nginx
    origins_raw = os.environ.get(
        "CORS_ORIGINS",
        "http://localhost:5173,http://localhost:5174,http://localhost:4173,"
        "http://127.0.0.1:5173,http://127.0.0.1:5174,http://127.0.0.1:4173,"
        "http://localhost:3000,http://127.0.0.1:3000,"
        # APP-01/02: Tauri webview origins (custom protocol in prod,
        # localhost alias in dev). Loopback-only, no wildcard.
        "https://tauri.localhost,http://tauri.localhost,tauri://localhost",
    )
    allow_origins = [o.strip() for o in origins_raw.split(",") if o.strip()]
    # Credentials and a wildcard origin cannot be combined safely. If an
    # operator explicitly chooses "*", drop credentials rather than silently
    # reflecting any origin with cookies.
    allow_credentials = "*" not in allow_origins

    app.add_middleware(
        CORSMiddleware,
        allow_origins=allow_origins,
        allow_credentials=allow_credentials,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Analysis models are JSON documents that easily reach several megabytes.
    # Compress them when the client asks for it; small responses are untouched.
    app.add_middleware(GZipMiddleware, minimum_size=1024)

    # Conservative headers for an API that may also serve static artifacts.
    # They are applied outside CORS and authentication so preflight and 401
    # responses carry them too. HSTS is intentionally omitted (local HTTP).
    #
    # CSP (API-11): the dashboard is served by Vite (dev, with inline HMR
    # scripts and a websocket) and by single-file artifacts with inlined
    # assets, so an *enforcing* policy here could break both. Instead we
    # emit ``Content-Security-Policy-Report-Only`` by default: browsers
    # report violations without blocking anything, giving telemetry before
    # anyone tightens it. Set ``APKG_CSP=enforce`` with a custom
    # ``APKG_CSP_POLICY`` to enforce, or ``APKG_CSP=off`` to disable.
    _csp_mode = os.environ.get("APKG_CSP", "report-only").strip().lower()
    _csp_policy = os.environ.get(
        "APKG_CSP_POLICY",
        "default-src 'self'; script-src 'self' 'unsafe-inline'; "
        "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
        "font-src 'self' data:; connect-src 'self' ws: wss:; "
        "frame-ancestors 'none'; base-uri 'self'; form-action 'self'",
    ).strip()
    security_headers = {
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "no-referrer",
        "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
    }
    if _csp_mode == "report-only" and _csp_policy:
        security_headers["Content-Security-Policy-Report-Only"] = _csp_policy
    elif _csp_mode == "enforce" and _csp_policy:
        security_headers["Content-Security-Policy"] = _csp_policy

    @app.middleware("http")
    async def add_security_headers(request: Request, call_next):
        response = await call_next(request)
        for name, value in security_headers.items():
            response.headers.setdefault(name, value)
        return response

    # API-09: explicit versioning. /api/v1 is canonical; the legacy /api
    # mount is kept working and marked deprecated (headers below) so old
    # clients keep working while new integrations pin to v1 explicitly.
    API_VERSION_PREFIX = "/api/v1"

    @app.middleware("http")
    async def mark_legacy_api_deprecated(request: Request, call_next):
        response = await call_next(request)
        path = request.url.path
        if path == "/api" or (path.startswith("/api/") and not path.startswith("/api/v1/")):
            response.headers.setdefault("Deprecation", "true")
            response.headers.setdefault(
                "Sunset", "Sat, 01 Jan 2028 00:00:00 GMT"
            )
            response.headers.setdefault(
                "Link", f'<{API_VERSION_PREFIX}{path[len("/api"):]}>; rel="successor-version"'
            )
        return response

    # API routes (mounted twice: canonical v1 + legacy unversioned alias)
    _api_routers = [
        projects.router,
        analysis.router,
        exports.router,
        git_routes.router,
        integrations.router,
        ai.router,
        audit.router,
        analysis_ext_router,
        vulnerabilities_router,
        architecture_views_router,
        capabilities_router,
        report_schedules.router,
        analysis_schedules.router,
        backup_routes.router,
        workspaces.router,
    ]
    for _router in _api_routers:
        app.include_router(_router, prefix=API_VERSION_PREFIX)
        app.include_router(_router, prefix="/api")
    app.include_router(analysis.ws_router)

    class HealthResponse(BaseModel):
        status: str
        version: str

    @app.get("/api/health", response_model=HealthResponse)
    @app.get("/api/v1/health", response_model=HealthResponse)
    def health():
        return {"status": "ok", "version": APKG_VERSION}

    class ReadyResponse(BaseModel):
        status: str
        version: str
        database: str
        workspace: str
        worker: str
        schema_version: int
        queue_depth: int
        watchers: int
        disk_free_mb: float | None

    @app.get("/api/ready", response_model=ReadyResponse)
    @app.get("/api/v1/ready", response_model=ReadyResponse)
    def ready():
        import shutil
        import sqlite3

        from apkg.workspace import WorkspaceManager
        from apkg.workspace.database import _get_schema_version

        mgr = WorkspaceManager()
        db_ok = "ok" if mgr.db_path.exists() else "missing"
        ws_ok = "ok" if mgr.home.exists() else "missing"

        schema_version = 0
        if mgr.db_path.exists():
            try:
                with sqlite3.connect(str(mgr.db_path)) as conn:
                    schema_version = _get_schema_version(conn)
            except sqlite3.Error:
                schema_version = 0

        try:
            queue_depth = worker_manager.queue.pending_count
            watchers = len(worker_manager._watchers)
        except Exception:  # pragma: no cover - metrics must never break readiness
            queue_depth, watchers = 0, 0

        try:
            disk_free_mb = round(shutil.disk_usage(mgr.home).free / (1024 * 1024), 1)
        except OSError:
            disk_free_mb = None

        return {
            "status": "ready" if db_ok == "ok" and ws_ok == "ok" else "degraded",
            "version": APKG_VERSION,
            "database": db_ok,
            "workspace": ws_ok,
            "worker": "running" if getattr(worker_manager, "_started", False) else "idle",
            "schema_version": schema_version,
            "queue_depth": queue_depth,
            "watchers": watchers,
            "disk_free_mb": disk_free_mb,
        }

    rate_limit = cfg.get("rate_limit_per_min", 0)
    if rate_limit > 0:
        limiter = SlidingWindowRateLimiter(max_requests=rate_limit, window_seconds=60.0)

        @app.middleware("http")
        async def _rate_limit_expensive_endpoints(request: Request, call_next):
            if request.method == "POST" and (
                request.url.path.endswith("/analyze") or request.url.path.endswith("/export")
            ):
                client_ip = request.client.host if request.client else "local"
                key = f"{client_ip}:{request.url.path}"
                if not limiter.allow(key):
                    retry_after = limiter.retry_after(key)
                    return JSONResponse(
                        status_code=429,
                        content=build_error_payload(
                            status_code=429,
                            code="rate_limited",
                            message="Rate limit exceeded for expensive operation",
                            request_id=get_request_id(request),
                        ),
                        headers={"Retry-After": str(retry_after)},
                    )
            return await call_next(request)

    return app


def is_loopback_host(host: str) -> bool:
    """Return True for loopback names and addresses."""
    import ipaddress

    if host in {"localhost", ""}:
        return True
    try:
        return ipaddress.ip_address(host).is_loopback
    except ValueError:
        return False


def ensure_safe_bind(host: str) -> None:
    """Refuse a non-loopback bind unless API authentication is configured."""
    if is_loopback_host(host):
        return
    _any_token = any(
        os.environ.get(var, "").strip()
        for var in (
            "APKG_API_TOKEN",
            "APKG_API_TOKEN_READ",
            "APKG_API_TOKEN_WRITE",
            "APKG_API_TOKEN_ADMIN",
        )
    )
    if not _any_token:
        raise SystemExit(
            f"Refusing to bind to {host} without APKG_API_TOKEN. " "Set a bearer token or bind to 127.0.0.1."
        )


def start_server(
    host: str = "127.0.0.1",
    port: int = 4200,
    open_browser: bool = True,
) -> None:
    """Start the APKG Studio API server."""
    import uvicorn

    ensure_safe_bind(host)

    if open_browser:
        url = f"http://{host}:{port}"
        threading.Timer(1.5, lambda: webbrowser.open(url)).start()

    print(f"\n  >> APKG Studio API running at http://{host}:{port}")
    print(f"  >> Workspaces: ~/.apkg/")
    print(f"\n  Press Ctrl+C to stop.\n")

    uvicorn.run(
        create_app(),
        host=host,
        port=port,
        log_level="warning",
    )


if __name__ == "__main__":
    start_server()
