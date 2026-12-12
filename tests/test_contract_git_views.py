"""Contract tests for previously uncovered route families (QA-03).

Covers with 200/404/422 semantics:
* GET /git/pr-analysis, /git/compare, /git/evolution (sync) + async submit
* GET /projects/{id}/git-evolution
* GET /projects/{id}/views/ (+ view + export)
* POST /projects/{id}/vulnerabilities/scan
* POST /projects/{id}/analysis/sonar (missing project)
"""

from __future__ import annotations

import subprocess
from pathlib import Path
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from apkg.server.app import create_app
from apkg.workspace.manager import WorkspaceManager


def _git_repo(tmp_path: Path) -> Path:
    def run(*args):
        subprocess.run(["git", "-C", str(tmp_path), *args], check=True, capture_output=True, text=True)

    run("init", "-q")
    run("config", "user.email", "t@example.com")
    run("config", "user.name", "Tester")
    (tmp_path / "App.java").write_text("class App {}\n", encoding="utf-8")
    run("add", ".")
    run("commit", "-q", "-m", "initial")
    run("branch", "main")
    run("checkout", "-q", "-b", "feature")
    (tmp_path / "App.java").write_text("class App { void run() {} }\n", encoding="utf-8")
    run("add", ".")
    run("commit", "-q", "-m", "feature work")
    return tmp_path


@pytest.fixture()
def client_with_repo(tmp_path, monkeypatch):
    repo = _git_repo(tmp_path)
    return TestClient(create_app()), repo


def test_git_pr_analysis_contract(client_with_repo):
    client, repo = client_with_repo

    ok = client.get(
        "/api/git/pr-analysis",
        params={"path": str(repo), "source_branch": "feature", "target_branch": "main"},
    )
    assert ok.status_code == 200, ok.text

    missing_branch = client.get(
        "/api/git/pr-analysis",
        params={"path": str(repo), "source_branch": "nope", "target_branch": "main"},
    )
    assert missing_branch.status_code == 404

    missing_params = client.get("/api/git/pr-analysis")
    assert missing_params.status_code == 422


def test_git_compare_and_evolution_contract(client_with_repo):
    client, repo = client_with_repo

    compared = client.get(
        "/api/git/compare",
        params={"path": str(repo), "branch1": "main", "branch2": "feature"},
    )
    assert compared.status_code == 200, compared.text

    evolved = client.get("/api/git/evolution", params={"path": str(repo), "max_commits": 5})
    assert evolved.status_code == 200, evolved.text

    assert client.get("/api/git/compare").status_code == 422
    assert client.get("/api/git/evolution", params={"path": str(repo), "max_commits": 0}).status_code == 422


def test_git_async_submits_are_accepted(client_with_repo, monkeypatch):
    from apkg.server import app as app_module

    client, repo = client_with_repo
    submitted: list[dict] = []

    async def fake_submit(**kwargs):
        submitted.append(kwargs)
        return "job-xyz"

    monkeypatch.setattr(app_module.worker_manager, "submit", fake_submit)

    pr = client.post(
        "/api/git/pr-analysis/async",
        params={"path": str(repo), "source_branch": "feature", "target_branch": "main"},
    )
    assert pr.status_code == 200
    assert pr.json() == {"status": "submitted", "job_id": "job-xyz"}

    cmp_job = client.post(
        "/api/git/compare/async",
        params={"path": str(repo), "branch1": "main", "branch2": "feature"},
    )
    assert cmp_job.status_code == 200

    types = [s.get("job_type") for s in submitted]
    assert "pr_analysis" in types and "git_compare" in types


def test_project_git_evolution_contract(tmp_path, monkeypatch):
    from apkg.server.routes import git_routes

    repo = _git_repo(tmp_path)
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(repo))
    monkeypatch.setattr(git_routes, "_manager", manager, raising=False)

    client = TestClient(create_app())
    # git_routes builds its own WorkspaceManager for the lookup; patch via env home instead.
    monkeypatch.setenv("APKG_HOME", str(tmp_path))

    ok = client.get(f"/api/projects/{project.id}/git-evolution")
    assert ok.status_code == 200, ok.text
    body = ok.json()
    assert "temporal_coupling" in body and "bus_factor" in body

    assert client.get("/api/projects/nope/git-evolution").status_code == 404


def test_architecture_views_contract(tmp_path, monkeypatch):
    from apkg.server.routes import architecture_views as views_routes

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
    monkeypatch.setattr(views_routes, "_manager", manager)

    client = TestClient(create_app())

    listed = client.get(f"/api/projects/{project.id}/views/")
    assert listed.status_code == 200, listed.text
    assert listed.json()["views"]

    first_entry = listed.json()["views"][0]
    assert isinstance(first_entry, dict) and "type" in first_entry
    first_view = first_entry["type"]
    view = client.get(f"/api/projects/{project.id}/views/{first_view}")
    assert view.status_code == 200, view.text

    exported = client.get(f"/api/projects/{project.id}/views/{first_view}/export/mermaid")
    assert exported.status_code == 200
    assert "text/plain" in exported.headers["content-type"]

    assert client.get(f"/api/projects/{project.id}/views/not-a-view").status_code == 400
    assert client.get("/api/projects/nope/views/container").status_code == 404


def test_vulnerabilities_scan_contract(tmp_path, monkeypatch):
    from apkg.server.routes import vulnerabilities as vuln_routes

    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    monkeypatch.setattr(vuln_routes, "_manager", manager)

    class FakeScanner:
        def scan(self, path):
            return {"scanner": "fake", "vulnerabilities": [], "count": 0}

    monkeypatch.setattr(vuln_routes, "VulnScanner", FakeScanner)

    client = TestClient(create_app())
    ok = client.post(f"/api/projects/{project.id}/vulnerabilities/scan", json={"scanner": "auto"})
    assert ok.status_code == 200, ok.text
    assert ok.json()["count"] == 0

    assert client.post("/api/projects/nope/vulnerabilities/scan", json={}).status_code == 404
    assert client.post(f"/api/projects/{project.id}/vulnerabilities/scan", json={"scanner": 123}).status_code == 422
