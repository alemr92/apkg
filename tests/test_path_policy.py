"""Regression tests for the optional APKG_ALLOWED_ROOTS boundary."""
from __future__ import annotations

from types import SimpleNamespace

from fastapi.testclient import TestClient

from apkg.server.app import create_app
from apkg.server import app as app_module
from apkg.server.path_policy import allowed_roots, ensure_path_allowed
from apkg.server.routes import analysis as analysis_routes
from apkg.server.routes import projects as project_routes
from apkg.workspace.manager import WorkspaceManager


def test_allowed_roots_is_empty_by_default(monkeypatch):
    monkeypatch.delenv("APKG_ALLOWED_ROOTS", raising=False)
    assert allowed_roots() == []


def test_allowed_roots_accepts_comma_and_semicolon(monkeypatch, tmp_path):
    first = tmp_path / "first"
    second = tmp_path / "second"
    monkeypatch.setenv("APKG_ALLOWED_ROOTS", f"{first};{second}")

    assert allowed_roots() == [first.resolve(), second.resolve()]


def test_project_registration_rejects_paths_outside_allowlist(monkeypatch, tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path / "home")
    monkeypatch.setattr(project_routes, "_manager", manager)
    allowed = tmp_path / "allowed"
    allowed.mkdir()
    outside = tmp_path / "outside"
    outside.mkdir()
    monkeypatch.setenv("APKG_ALLOWED_ROOTS", str(allowed))

    client = TestClient(create_app())
    accepted = client.post(
        "/api/projects",
        json={"name": "inside", "path": str(allowed)},
    )
    rejected = client.post(
        "/api/projects",
        json={"name": "outside", "path": str(outside)},
    )

    assert accepted.status_code == 201
    assert rejected.status_code == 403


def test_git_endpoint_rejects_paths_outside_allowlist(monkeypatch, tmp_path):
    allowed = tmp_path / "allowed"
    allowed.mkdir()
    outside = tmp_path / "outside"
    outside.mkdir()
    monkeypatch.setenv("APKG_ALLOWED_ROOTS", str(allowed))

    client = TestClient(create_app())
    response = client.get("/api/git/branches", params={"path": str(outside)})

    assert response.status_code == 403


def test_resolved_path_is_returned(monkeypatch, tmp_path):
    monkeypatch.setenv("APKG_ALLOWED_ROOTS", str(tmp_path))
    requested = tmp_path / "project" / ".." / "project"

    assert ensure_path_allowed(str(requested)) == (tmp_path / "project").resolve()


def test_analysis_trigger_rechecks_stored_path(monkeypatch, tmp_path):
    allowed = tmp_path / "allowed"
    allowed.mkdir()
    outside = tmp_path / "outside"
    outside.mkdir()
    monkeypatch.setenv("APKG_ALLOWED_ROOTS", str(allowed))

    project = SimpleNamespace(path=str(outside))
    monkeypatch.setattr(
        analysis_routes._manager,
        "get_project",
        lambda project_id: project if project_id == "legacy-project" else None,
    )

    submitted = False

    async def fake_submit(*args, **kwargs):
        nonlocal submitted
        submitted = True
        return "job-1"

    monkeypatch.setattr(app_module.worker_manager, "submit", fake_submit)
    analysis_routes._active_jobs.pop("legacy-project", None)

    client = TestClient(create_app())
    response = client.post("/api/projects/legacy-project/analyze")

    assert response.status_code == 403
    assert submitted is False
    assert "legacy-project" not in analysis_routes._active_jobs
