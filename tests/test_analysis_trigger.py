"""Regression test for analysis startup failures."""
from __future__ import annotations

from types import SimpleNamespace

from fastapi.testclient import TestClient

from apkg.server import app as app_module
from apkg.server.app import create_app
from apkg.server.routes import analysis as analysis_routes


def test_worker_submit_failure_marks_analysis_failed(monkeypatch):
    project = SimpleNamespace(path="C:/example-project")
    monkeypatch.setattr(
        analysis_routes._manager,
        "get_project",
        lambda project_id: project if project_id == "example-project" else None,
    )

    async def fail_submit(*args, **kwargs):
        raise RuntimeError("queue is full")

    monkeypatch.setattr(app_module.worker_manager, "submit", fail_submit)
    analysis_routes._active_jobs.pop("example-project", None)

    try:
        client = TestClient(create_app())
        response = client.post("/api/projects/example-project/analyze")

        assert response.status_code == 500
        status = client.get("/api/projects/example-project/analysis/status").json()
        assert status["status"] == "failed"
        assert status["error"] == "Could not start analysis"
    finally:
        analysis_routes._active_jobs.pop("example-project", None)
