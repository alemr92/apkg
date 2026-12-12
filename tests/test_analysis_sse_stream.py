"""API-04: SSE progress stream contract (fallback when WS upgrade fails)."""

from __future__ import annotations

import json

import pytest
from fastapi.testclient import TestClient

from apkg.server.app import create_app
from apkg.server.routes import analysis as analysis_routes
from apkg.workspace import WorkspaceManager


@pytest.fixture(scope="module")
def client(tmp_path_factory):
    app = create_app()
    return TestClient(app)


@pytest.fixture(scope="module")
def project_id(tmp_path_factory):
    # Register against the app's own manager/home (the route resolves
    # projects through its module-level manager, not a temp workspace).
    manager = analysis_routes._manager
    project = manager.register_project("sse-probe", str(tmp_path_factory.mktemp("src")))
    return project.id


def test_stream_unknown_project_is_404(client):
    resp = client.get("/api/projects/does-not-exist/analysis/stream")
    assert resp.status_code == 404


def test_stream_emits_snapshot_frames_and_done(client, project_id, monkeypatch):
    monkeypatch.setattr(analysis_routes, "_active_jobs", {project_id: {"status": "idle"}})
    with client.stream("GET", f"/api/projects/{project_id}/analysis/stream") as resp:
        assert resp.status_code == 200
        assert resp.headers["content-type"].startswith("text/event-stream")
        body = "".join(resp.iter_text())
    assert "data: " in body
    payload = json.loads(body.split("data: ", 1)[1].split("\n\n", 1)[0])
    assert payload["status"] == "idle"
    assert ": done" in body


def test_stream_emits_running_then_terminal(client, project_id, monkeypatch):
    states = [
        {"status": "running", "percent": 40, "stage": "parse"},
        {"status": "completed", "percent": 100},
    ]

    def advancing_project(pid):
        return {"id": pid}

    # Alternate the snapshot between polls by mutating the shared dict.
    monkeypatch.setattr(analysis_routes, "_active_jobs", {project_id: dict(states[0])})
    with client.stream("GET", f"/api/projects/{project_id}/analysis/stream", timeout=5.0) as resp:
        # Flip to terminal after the first frame is consumed.
        chunks = []
        iterator = resp.iter_text()
        try:
            first = next(iterator)
            chunks.append(first)
        except StopIteration:
            pass
        analysis_routes._active_jobs[project_id] = dict(states[1])
        for chunk in iterator:
            chunks.append(chunk)
    body = "".join(chunks)
    assert '"status": "running"' in body
    assert '"status": "completed"' in body
