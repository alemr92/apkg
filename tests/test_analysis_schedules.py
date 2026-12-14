"""Scheduled analyses (PIPE-13): persistence, executor dedup, and API."""
from __future__ import annotations

from datetime import datetime, timedelta, timezone
from types import SimpleNamespace

import pytest

from apkg.server.report_scheduler import enqueue_scheduled_analysis
from apkg.workspace.database import SCHEMA_VERSION
from apkg.workspace.manager import WorkspaceManager


def _manager(tmp_path) -> WorkspaceManager:
    manager = WorkspaceManager(apkg_home=tmp_path)
    manager.register_project("demo", str(tmp_path))
    return manager


def _project_id(manager: WorkspaceManager) -> str:
    return manager.list_projects()[0].id


def test_schema_version_14_has_analysis_schedules():
    assert SCHEMA_VERSION == 14


def test_crud_roundtrip(tmp_path):
    manager = _manager(tmp_path)
    pid = _project_id(manager)

    created = manager.add_analysis_schedule(pid, 24)
    assert created["enabled"] == 1
    assert created["next_run_at"] > created["created_at"]
    assert created["last_job_id"] is None

    listed = manager.list_analysis_schedules(project_id=pid)
    assert [s["id"] for s in listed] == [created["id"]]

    paused = manager.update_analysis_schedule(created["id"], enabled=False)
    assert paused["enabled"] == 0
    resumed = manager.update_analysis_schedule(created["id"], enabled=True)
    assert resumed["enabled"] == 1

    marked = manager.mark_analysis_schedule_run(
        created["id"], "queued", job_id="job-1"
    )
    assert marked["last_status"] == "queued"
    assert marked["last_job_id"] == "job-1"
    assert marked["next_run_at"] > marked["last_run_at"]

    assert manager.delete_analysis_schedule(created["id"]) is True
    assert manager.get_analysis_schedule(created["id"]) is None
    assert manager.delete_analysis_schedule(created["id"]) is False


def test_due_schedules_only_when_enabled_and_due(tmp_path):
    manager = _manager(tmp_path)
    pid = _project_id(manager)
    created = manager.add_analysis_schedule(pid, 1)

    now = datetime.now(timezone.utc)
    assert manager.due_analysis_schedules(now) == []
    assert manager.due_analysis_schedules(now + timedelta(hours=2)) != []

    manager.update_analysis_schedule(created["id"], enabled=False)
    assert manager.due_analysis_schedules(now + timedelta(hours=2)) == []


class _FakeQueue:
    def __init__(self, active=None):
        self._active = active
        self.submitted: list[dict] = []

    def find_active_for_project(self, job_type, project_id):
        return self._active


class _FakeWorker:
    def __init__(self, active=None):
        self.queue = _FakeQueue(active)

    async def submit(self, job_type, params, **kwargs):
        self.queue.submitted.append({"type": job_type, "params": params, **kwargs})
        return "job-42"


def _install_worker(monkeypatch, fake: _FakeWorker) -> None:
    import apkg.server.app as app_module

    monkeypatch.setattr(app_module, "worker_manager", fake)


def test_executor_queues_and_records_job(tmp_path, monkeypatch):
    manager = _manager(tmp_path)
    pid = _project_id(manager)
    schedule = manager.add_analysis_schedule(pid, 24)
    fake = _FakeWorker()
    _install_worker(monkeypatch, fake)

    result = enqueue_scheduled_analysis(manager, schedule)

    assert result == {
        "schedule_id": schedule["id"],
        "status": "queued",
        "job_id": "job-42",
    }
    assert len(fake.queue.submitted) == 1
    submitted = fake.queue.submitted[0]
    assert submitted["type"] == "analysis"
    assert submitted["params"]["project_id"] == pid
    assert "idempotency_key" in submitted["params"]

    stored = manager.get_analysis_schedule(schedule["id"])
    assert stored["last_status"] == "queued"
    assert stored["last_job_id"] == "job-42"


def test_executor_never_duplicates_a_running_analysis(tmp_path, monkeypatch):
    manager = _manager(tmp_path)
    pid = _project_id(manager)
    schedule = manager.add_analysis_schedule(pid, 24)
    active = SimpleNamespace(id="job-running")
    fake = _FakeWorker(active=active)
    _install_worker(monkeypatch, fake)

    result = enqueue_scheduled_analysis(manager, schedule)

    assert result["status"] == "already_running"
    assert result["job_id"] == "job-running"
    assert fake.queue.submitted == []
    stored = manager.get_analysis_schedule(schedule["id"])
    assert stored["last_status"] == "already_running"
    assert stored["last_job_id"] == "job-running"


def test_api_crud_and_run_now(tmp_path, monkeypatch):
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    from apkg.server.routes import analysis_schedules as routes

    manager = _manager(tmp_path)
    pid = _project_id(manager)
    fake = _FakeWorker()
    _install_worker(monkeypatch, fake)
    monkeypatch.setattr(routes, "_manager", manager)

    app = FastAPI()
    app.include_router(routes.router, prefix="/api")
    client = TestClient(app)

    created = client.post(
        "/api/analysis-schedules", json={"project_id": pid, "interval_hours": 12}
    )
    assert created.status_code == 200, created.text
    schedule_id = created.json()["id"]

    missing = client.post(
        "/api/analysis-schedules",
        json={"project_id": "nope", "interval_hours": 12},
    )
    assert missing.status_code == 404

    run = client.post(f"/api/analysis-schedules/{schedule_id}/run")
    assert run.status_code == 200, run.text
    assert run.json()["status"] in {"queued", "already_running"}

    patched = client.patch(
        f"/api/analysis-schedules/{schedule_id}", json={"enabled": False}
    )
    assert patched.status_code == 200
    assert patched.json()["enabled"] == 0

    deleted = client.delete(f"/api/analysis-schedules/{schedule_id}")
    assert deleted.status_code == 200
    assert client.get("/api/analysis-schedules").json() == []
