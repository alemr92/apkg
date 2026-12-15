"""Import-from-URL + bulk analyze: real routes, no network, no real clone."""

from __future__ import annotations

import subprocess

import pytest
from fastapi.testclient import TestClient

from apkg.server.app import create_app
from apkg.server.routes import projects as projects_routes
from apkg.workspace.manager import WorkspaceManager


@pytest.fixture()
def client(tmp_path, monkeypatch):
    manager = WorkspaceManager(apkg_home=tmp_path / "home")
    monkeypatch.setattr(projects_routes, "_manager", manager)
    return TestClient(create_app()), manager


def test_create_project_rejects_blank_name_and_path(client, tmp_path) -> None:
    """QA regression: empty/blank fields must not register a ghost project."""
    api_client, manager = client
    demo = tmp_path / "demo"
    demo.mkdir()

    for payload in (
        {"name": "", "path": str(demo)},
        {"name": "   ", "path": str(demo)},
        {"name": "demo", "path": ""},
        {"name": "demo", "path": "   "},
    ):
        response = api_client.post("/api/projects", json=payload)
        assert response.status_code == 422, (payload, response.text)

    ok = api_client.post("/api/projects", json={"name": "demo", "path": str(demo)})
    assert ok.status_code == 201, ok.text
    assert [p.name for p in manager.list_projects()] == ["demo"]


def test_import_url_clones_and_registers(client, tmp_path, monkeypatch) -> None:
    api_client, _manager = client
    seen: dict = {}

    def fake_run(cmd, **kwargs):
        seen["cmd"] = cmd
        seen["timeout"] = kwargs.get("timeout")
        target = cmd[-1]
        import pathlib

        pathlib.Path(target).mkdir(parents=True, exist_ok=True)
        (pathlib.Path(target) / "README.md").write_text("# demo\n", encoding="utf-8")
        return subprocess.CompletedProcess(cmd, 0, stdout="Cloning...", stderr="")

    monkeypatch.setattr(projects_routes.subprocess, "run", fake_run)

    response = api_client.post(
        "/api/projects/import-url",
        json={"url": "https://github.com/acme/demo-repo.git"},
    )

    assert response.status_code == 201, response.text
    body = response.json()
    assert body["name"] == "demo-repo"
    assert seen["cmd"][:3] == ["git", "clone", "--depth"]
    assert seen["timeout"] == 600


def test_import_url_refuses_private_host_before_clone(client, monkeypatch) -> None:
    api_client, _ = client
    calls: list = []
    monkeypatch.setattr(projects_routes.subprocess, "run", lambda *a, **k: calls.append(a))

    response = api_client.post(
        "/api/projects/import-url",
        json={"url": "https://192.168.1.5/acme/demo.git"},
    )

    assert response.status_code == 400
    assert "SSRF" in response.json()["detail"]
    assert calls == []


def test_import_url_reports_clone_failure_honestly(client, monkeypatch) -> None:
    api_client, _ = client

    def failing_run(cmd, **kwargs):  # noqa: ARG001
        return subprocess.CompletedProcess(cmd, 128, stdout="", stderr="repository not found")

    monkeypatch.setattr(projects_routes.subprocess, "run", failing_run)

    response = api_client.post(
        "/api/projects/import-url",
        json={"url": "https://github.com/acme/missing.git"},
    )

    assert response.status_code == 502
    assert "repository not found" in response.json()["detail"]


def test_analyze_bulk_queues_each_project_and_reports_missing(client, tmp_path, monkeypatch) -> None:
    api_client, manager = client
    demo = tmp_path / "demo"
    demo.mkdir()
    project = manager.register_project("demo", str(demo))

    submitted: list[dict] = []

    async def fake_submit(**kwargs):
        submitted.append(kwargs)
        return f"job-{len(submitted)}"

    class _FakeQueue:
        @staticmethod
        def find_active_for_project(job_type, project_id):  # noqa: ARG001
            return None

    from apkg.server import app as app_module

    monkeypatch.setattr(app_module.worker_manager, "submit", fake_submit)
    monkeypatch.setattr(app_module.worker_manager.queue, "find_active_for_project", _FakeQueue.find_active_for_project)

    response = api_client.post(
        "/api/projects/analyze-bulk",
        json={"project_ids": [project.id, "does-not-exist"]},
    )

    assert response.status_code == 200, response.text
    results = response.json()["results"]
    assert results[0] == {"project_id": project.id, "status": "queued", "job_id": "job-1"}
    assert results[1] == {"project_id": "does-not-exist", "status": "not_found"}
    assert len(submitted) == 1
    assert submitted[0]["job_type"] == "analysis"
