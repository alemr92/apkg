"""FastAPI application for APKG Studio."""
from __future__ import annotations

import os
import webbrowser
import threading
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .routes import projects, analysis, exports, git_routes, integrations, ai
from .routes.analysis_ext import router as analysis_ext_router
from .routes.vulnerabilities import router as vulnerabilities_router
from .routes.architecture_views import router as architecture_views_router
from apkg.worker import WorkerManager


# Singleton worker manager (accessible from routes)
worker_manager = WorkerManager(max_workers=2, max_queue_size=50)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage worker lifecycle with the app."""
    from .routes.analysis import _handle_analysis_job
    from .routes.git_routes import _handle_git_compare_job, _handle_git_evolution_job

    worker_manager.register_handler("analysis", _handle_analysis_job)
    worker_manager.register_handler("git_compare", _handle_git_compare_job)
    worker_manager.register_handler("git_evolution", _handle_git_evolution_job)

    await worker_manager.start()
    yield
    await worker_manager.stop()


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    app = FastAPI(
        title="APKG Studio API",
        description="Architecture analysis platform — API only",
        version="2.1.0.dev",
        lifespan=lifespan,
    )

    # CORS — allow frontend dev server and production nginx
    origins_raw = os.environ.get(
        "CORS_ORIGINS",
        "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173,http://127.0.0.1:3000",
    )
    allow_origins = [o.strip() for o in origins_raw.split(",") if o.strip()]

    app.add_middleware(
        CORSMiddleware,
        allow_origins=allow_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # API routes
    app.include_router(projects.router, prefix="/api")
    app.include_router(analysis.router, prefix="/api")
    app.include_router(exports.router, prefix="/api")
    app.include_router(git_routes.router, prefix="/api")
    app.include_router(integrations.router, prefix="/api")
    app.include_router(ai.router, prefix="/api")
    app.include_router(analysis_ext_router, prefix="/api")
    app.include_router(vulnerabilities_router, prefix="/api")
    app.include_router(architecture_views_router, prefix="/api")

    @app.get("/api/health")
    def health():
        return {"status": "ok", "version": "2.1.0.dev"}

    return app


def start_server(
    host: str = "127.0.0.1",
    port: int = 4200,
    open_browser: bool = True,
) -> None:
    """Start the APKG Studio API server."""
    import uvicorn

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
