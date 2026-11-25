from __future__ import annotations

from datetime import datetime, timedelta, timezone

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from apkg.server import report_scheduler
from apkg.server.routes import exports, report_schedules
from apkg.workspace.manager import WorkspaceManager


@pytest.fixture
def fresh_manager(tmp_path):
    return WorkspaceManager(apkg_home=tmp_path)


@pytest.fixture
def client(fresh_manager):
    report_schedules._manager = fresh_manager
    exports._manager = fresh_manager
    fapp = FastAPI()
    fapp.include_router(report_schedules.router, prefix="/api")
    fapp.include_router(exports.router, prefix="/api")
    with TestClient(fapp) as c:
        yield c


def _project(manager, name="scheduled"):
    return manager.register_project(name, ".")


def test_schedule_creation_sets_a_future_run(fresh_manager):
    project = _project(fresh_manager)

    schedule = fresh_manager.add_report_schedule(project.id, "audit", 12)

    assert schedule["project_id"] == project.id
    assert schedule["project_name"] == "scheduled"
    assert schedule["report_type"] == "audit"
    assert schedule["interval_hours"] == 12
    assert schedule["enabled"] == 1
    next_run = datetime.fromisoformat(schedule["next_run_at"])
    assert next_run > datetime.now(timezone.utc)


def test_update_and_delete_schedule(fresh_manager):
    project = _project(fresh_manager)
    schedule = fresh_manager.add_report_schedule(project.id, "onboarding", 24)

    paused = fresh_manager.update_report_schedule(schedule["id"], enabled=False)
    assert paused["enabled"] == 0

    resumed = fresh_manager.update_report_schedule(schedule["id"], enabled=True)
    assert resumed["enabled"] == 1

    resized = fresh_manager.update_report_schedule(schedule["id"], interval_hours=6)
    assert resized["interval_hours"] == 6

    assert fresh_manager.delete_report_schedule(schedule["id"]) is True
    assert fresh_manager.delete_report_schedule(schedule["id"]) is False
    assert fresh_manager.list_report_schedules() == []


def test_due_schedules_skip_disabled(fresh_manager):
    project = _project(fresh_manager)
    enabled = fresh_manager.add_report_schedule(project.id, "audit", 1)
    disabled = fresh_manager.add_report_schedule(project.id, "technical", 1)
    fresh_manager.update_report_schedule(disabled["id"], enabled=False)

    future = datetime.now(timezone.utc) + timedelta(hours=2)
    due = fresh_manager.due_report_schedules(future)

    assert [item["id"] for item in due] == [enabled["id"]]


def test_run_schedule_records_history_and_advances(fresh_manager, monkeypatch):
    project = _project(fresh_manager)
    schedule = fresh_manager.add_report_schedule(project.id, "audit", 4)
    monkeypatch.setattr(
        fresh_manager, "load_model", lambda project_id: {"metadata": {"project_name": "scheduled"}}
    )
    monkeypatch.setattr(exports, "_generate_pdf", lambda model, kind: b"%PDF-1.4 schedule")

    result = report_scheduler.run_schedule(fresh_manager, schedule)

    assert result["status"] == "ok"
    assert result["size_bytes"] == len(b"%PDF-1.4 schedule")
    records = fresh_manager.list_reports()
    assert len(records) == 1
    assert records[0]["report_type"] == "audit"

    updated = fresh_manager.get_report_schedule(schedule["id"])
    assert updated["last_status"] == "ok"
    assert updated["last_run_at"] is not None
    assert updated["next_run_at"] > updated["last_run_at"]


def test_run_schedule_marks_failures_honestly(fresh_manager, monkeypatch):
    project = _project(fresh_manager)
    schedule = fresh_manager.add_report_schedule(project.id, "audit", 4)
    monkeypatch.setattr(fresh_manager, "load_model", lambda project_id: None)

    result = report_scheduler.run_schedule(fresh_manager, schedule)

    assert result["status"] == "error"
    assert "No analysis" in result["error"]
    updated = fresh_manager.get_report_schedule(schedule["id"])
    assert updated["last_status"] == "error"
    assert "No analysis" in updated["last_error"]
    assert fresh_manager.list_reports() == []


def test_scheduler_sweep_runs_due_schedules(fresh_manager, monkeypatch):
    project = _project(fresh_manager)
    fresh_manager.add_report_schedule(project.id, "onboarding", 1)
    monkeypatch.setattr(
        fresh_manager, "load_model", lambda project_id: {"metadata": {"project_name": "scheduled"}}
    )
    monkeypatch.setattr(exports, "_generate_pdf", lambda model, kind: b"%PDF-1.4 sweep")
    scheduler = report_scheduler.ReportScheduler(manager=fresh_manager, poll_seconds=60)

    future = datetime.now(timezone.utc) + timedelta(hours=2)
    results = scheduler.run_due(future)

    assert [item["status"] for item in results] == ["ok"]
    assert len(fresh_manager.list_reports()) == 1


def test_schedule_api_crud_and_run(client, fresh_manager, monkeypatch):
    project = _project(fresh_manager)

    created = client.post(
        "/api/report-schedules",
        json={
            "project_id": project.id,
            "report_type": "technical",
            "interval_hours": 24,
        },
    )
    assert created.status_code == 200
    schedule = created.json()
    assert schedule["project_name"] == "scheduled"

    listed = client.get("/api/report-schedules").json()
    assert len(listed) == 1

    paused = client.patch(
        f"/api/report-schedules/{schedule['id']}", json={"enabled": False}
    )
    assert paused.status_code == 200
    assert paused.json()["enabled"] == 0

    empty = client.patch(f"/api/report-schedules/{schedule['id']}", json={})
    assert empty.status_code == 400

    monkeypatch.setattr(
        fresh_manager, "load_model", lambda project_id: {"metadata": {"project_name": "scheduled"}}
    )
    monkeypatch.setattr(exports, "_generate_pdf", lambda model, kind: b"%PDF-1.4 api")
    run = client.post(f"/api/report-schedules/{schedule['id']}/run")
    assert run.status_code == 200
    assert run.json()["status"] == "ok"

    deleted = client.delete(f"/api/report-schedules/{schedule['id']}")
    assert deleted.status_code == 200
    assert client.get("/api/report-schedules").json() == []


def test_schedule_api_rejects_unknown_project(client):
    response = client.post(
        "/api/report-schedules",
        json={"project_id": "missing", "report_type": "audit", "interval_hours": 24},
    )
    assert response.status_code == 404
