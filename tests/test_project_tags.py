"""Project tags and collections (WS-02)."""

from __future__ import annotations

from pathlib import Path

from apkg.workspace.database import SCHEMA_VERSION
from apkg.workspace.manager import WorkspaceManager, normalize_tag


def test_schema_v10_and_tag_normalization():
    assert SCHEMA_VERSION >= 10
    assert normalize_tag("  Backend  API ") == "backend api"
    assert normalize_tag("") == ""
    assert normalize_tag(None) == ""


def test_tag_crud_normalizes_and_deduplicates(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))

    tags = manager.set_project_tags(project.id, [" Backend ", "backend", "API", ""])
    assert tags == ["api", "backend"]

    tags = manager.add_project_tag(project.id, "Payments")
    assert tags == ["api", "backend", "payments"]

    assert manager.remove_project_tag(project.id, "API") is True
    assert manager.remove_project_tag(project.id, "api") is False
    assert manager.list_project_tags(project.id) == ["backend", "payments"]


def test_empty_tag_rejected(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    try:
        manager.add_project_tag(project.id, "   ")
        raise AssertionError("expected ValueError")
    except ValueError as exc:
        assert "empty" in str(exc).lower()


def test_list_projects_filter_by_tag(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    a = manager.register_project("a", str(tmp_path / "a"))
    b = manager.register_project("b", str(tmp_path / "b"))
    manager.set_project_tags(a.id, ["backend"])
    manager.set_project_tags(b.id, ["frontend"])

    assert [p.id for p in manager.list_projects(tag="backend")] == [a.id]
    assert {p.id for p in manager.list_projects()} == {a.id, b.id}
    # Tags ride along on the project representation.
    fetched = manager.get_project(a.id)
    assert fetched is not None and fetched.tags == ["backend"]


def test_tags_api_end_to_end(tmp_path, monkeypatch):
    from fastapi.testclient import TestClient

    from apkg.server.app import create_app
    from apkg.server.routes import projects as projects_routes

    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    monkeypatch.setattr(projects_routes, "_manager", manager)

    client = TestClient(create_app())

    created = client.post(f"/api/projects/{project.id}/tags", json={"tag": "Backend"})
    assert created.status_code == 201, created.text
    assert created.json() == ["backend"]

    replaced = client.put(f"/api/projects/{project.id}/tags", json={"tags": ["api", "backend"]})
    assert replaced.status_code == 200
    assert replaced.json() == ["api", "backend"]

    listed = client.get("/api/projects", params={"tag": "api"})
    assert listed.status_code == 200
    assert [p["id"] for p in listed.json()] == [project.id]
    assert listed.json()[0]["tags"] == ["api", "backend"]

    deleted = client.delete(f"/api/projects/{project.id}/tags/api")
    assert deleted.status_code == 200
    missing = client.delete(f"/api/projects/{project.id}/tags/api")
    assert missing.status_code == 404

    unknown = client.get("/api/projects/nope/tags")
    assert unknown.status_code == 404
