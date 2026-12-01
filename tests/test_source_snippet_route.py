from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI
from fastapi.testclient import TestClient

from apkg.server.routes import projects as projects_routes
from apkg.workspace.manager import WorkspaceManager


def test_source_snippet_route_and_traversal_protection(tmp_path: Path, monkeypatch):
    repo = tmp_path / "repo"
    (repo / "src").mkdir(parents=True)
    target = repo / "src" / "OrderService.java"
    target.write_text("line1\nline2\nline3\nline4\n", encoding="utf-8")

    secret = tmp_path / "secret.txt"
    secret.write_text("TOP_SECRET", encoding="utf-8")

    manager = WorkspaceManager(apkg_home=tmp_path / "home")
    proj = manager.register_project("repo", str(repo))
    monkeypatch.setattr(projects_routes, "_manager", manager)

    fapp = FastAPI()
    fapp.include_router(projects_routes.router, prefix="/api")
    client = TestClient(fapp)

    ok = client.get(f"/api/projects/{proj.id}/source?path=src/OrderService.java&start_line=2&end_line=3")
    assert ok.status_code == 200
    body = ok.json()
    assert body["path"] == "src/OrderService.java"
    assert body["lines"] == ["line2", "line3"]

    blocked = client.get(f"/api/projects/{proj.id}/source?path=../secret.txt")
    assert blocked.status_code == 403
