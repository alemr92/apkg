"""Idempotency-Key on expensive POSTs (API-07)."""

from __future__ import annotations

import hashlib
from pathlib import Path
from types import SimpleNamespace

import pytest

from apkg.server.idempotency import fingerprint_payload, normalize_key


class TestKeyAndFingerprint:
    def test_normalize_trims_and_validates(self):
        assert normalize_key(None) is None
        assert normalize_key("") is None
        assert normalize_key("  abc-123 ") == "abc-123"
        with pytest.raises(ValueError):
            normalize_key("x" * 300)

    def test_fingerprint_is_order_insensitive(self):
        assert fingerprint_payload({"a": 1, "b": 2}) == fingerprint_payload({"b": 2, "a": 1})
        assert fingerprint_payload({"a": 1}) != fingerprint_payload({"a": 2})


def _setup_export(tmp_path, monkeypatch, calls):
    from apkg.server.routes import exports as exports_routes
    from apkg.workspace.manager import WorkspaceManager

    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    manager.save_model(
        project.id,
        {
            "metadata": {"project_name": "demo"},
            "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "events": []},
            "relations": {"calls": [], "dependencies": []},
            "universal": {"classes": []},
        },
    )
    monkeypatch.setattr(exports_routes, "_manager", manager)

    def fake_generate(model, kind):
        calls.append(kind)
        return b"%PDF-1.4 fake-" + kind.encode()

    monkeypatch.setattr(exports_routes, "_generate_pdf", fake_generate)
    return manager, project


def test_export_replay_returns_same_file_without_regenerating(tmp_path, monkeypatch):
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    from apkg.server.routes import exports as exports_routes

    calls: list[str] = []
    _manager, project = _setup_export(tmp_path, monkeypatch, calls)

    app = FastAPI()
    app.include_router(exports_routes.router, prefix="/api")
    client = TestClient(app)

    headers = {"Idempotency-Key": "export-1"}
    first = client.post(f"/api/projects/{project.id}/export", json={"type": "audit"}, headers=headers)
    assert first.status_code == 200, first.text
    second = client.post(f"/api/projects/{project.id}/export", json={"type": "audit"}, headers=headers)
    assert second.status_code == 200
    assert second.content == first.content
    assert calls == ["audit"]  # generated exactly once

    conflict = client.post(
        f"/api/projects/{project.id}/export",
        json={"type": "technical"},
        headers=headers,
    )
    assert conflict.status_code == 409
    assert "different payload" in conflict.json()["detail"]


def test_analyze_replay_returns_same_job(tmp_path, monkeypatch):
    """Same key while running -> same job_id (200), not a second analysis."""
    from fastapi.testclient import TestClient

    from apkg.server import app as app_module
    from apkg.server.app import create_app
    from apkg.server.routes import analysis as analysis_routes
    from apkg.worker.job_queue import Job, JobPriority, JobStatus

    project = SimpleNamespace(path=str(tmp_path))
    monkeypatch.setattr(
        analysis_routes._manager,
        "get_project",
        lambda pid: project if pid == "p1" else None,
    )
    monkeypatch.setattr(analysis_routes, "ensure_path_allowed", lambda p: tmp_path)

    existing = Job(
        priority=JobPriority.CRITICAL,
        created_at=1.0,
        type="analysis",
        params={
            "project_id": "p1",
            "path": str(tmp_path),
            "idempotency_key": "retry-42",
            "idempotency_endpoint": "analysis",
            "idempotency_fingerprint": fingerprint_payload({"project_id": "p1"}),
        },
    )
    existing.status = JobStatus.RUNNING
    existing.progress = "Parsing..."

    submitted: list = []

    async def fake_submit(**kwargs):
        submitted.append(kwargs)
        return "should-not-be-used"

    queue = SimpleNamespace(
        find_pending_for=lambda job_type, **params: existing if params.get("idempotency_key") == "retry-42" else None,
        find_active_for_project=lambda job_type, pid: existing if pid == "p1" else None,
    )
    monkeypatch.setattr(app_module.worker_manager, "queue", queue)
    monkeypatch.setattr(app_module.worker_manager, "submit", fake_submit)
    analysis_routes._active_jobs.pop("p1", None)

    try:
        client = TestClient(create_app())
        response = client.post("/api/projects/p1/analyze", headers={"Idempotency-Key": "retry-42"})
        assert response.status_code == 200, response.text
        assert response.json()["job_id"] == existing.id
        assert submitted == []
    finally:
        analysis_routes._active_jobs.pop("p1", None)
