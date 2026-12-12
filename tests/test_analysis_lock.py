"""One analysis per project lock (PIPE-05)."""

from __future__ import annotations

import time
from types import SimpleNamespace

from fastapi.testclient import TestClient

from apkg.server import app as app_module
from apkg.server.app import create_app
from apkg.server.routes import analysis as analysis_routes
from apkg.worker.job_queue import Job, JobPriority, JobStatus


def test_second_trigger_for_running_project_returns_409_with_job_id(monkeypatch, tmp_path):
    project = SimpleNamespace(path=str(tmp_path))
    monkeypatch.setattr(
        analysis_routes._manager,
        "get_project",
        lambda project_id: project if project_id == "p-lock" else None,
    )
    monkeypatch.setattr(analysis_routes, "ensure_path_allowed", lambda p: tmp_path)

    existing = Job(
        priority=JobPriority.CRITICAL,
        created_at=time.time(),
        type="analysis",
        params={"project_id": "p-lock", "path": str(tmp_path)},
    )
    existing.status = JobStatus.RUNNING
    existing.started_at = time.time()
    existing.progress = "Parsing source files..."

    class _Queue:
        def find_active_for_project(self, job_type, project_id):
            return existing if project_id == "p-lock" else None

    queue = _Queue()
    monkeypatch.setattr(app_module.worker_manager, "queue", queue)
    analysis_routes._active_jobs.pop("p-lock", None)

    try:
        client = TestClient(create_app())
        response = client.post("/api/projects/p-lock/analyze")

        assert response.status_code == 409
        assert existing.id in response.json()["detail"]
        status = client.get("/api/projects/p-lock/analysis/status").json()
        assert status["status"] == "running"
        assert status["job_id"] == existing.id
    finally:
        analysis_routes._active_jobs.pop("p-lock", None)
