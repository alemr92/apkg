"""FTS5 global search (WS-01): projects + findings, schema v9."""

from __future__ import annotations

from pathlib import Path

from apkg.workspace.database import SCHEMA_VERSION, get_connection
from apkg.workspace.manager import WorkspaceManager


def _model() -> dict:
    return {
        "schema_version": "1.0",
        "metadata": {"project_name": "demo"},
        "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "events": []},
        "relations": {"calls": [], "dependencies": []},
        "smell_analysis": {
            "smells": [
                {
                    "type": "god_class",
                    "severity": "critical",
                    "entity": "OrderService",
                    "file_path": "src/OrderService.java",
                    "line": 10,
                    "description": "Too large class",
                }
            ]
        },
    }


def test_schema_v9_creates_search_index(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    assert SCHEMA_VERSION == 9
    with get_connection(manager.db_path) as conn:
        row = conn.execute("SELECT count(*) AS n FROM sqlite_master WHERE name = 'search_index'").fetchone()
    assert row["n"] == 1


def test_save_model_indexes_project_and_findings(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("shop-api", str(tmp_path))
    indexed = manager.reindex_project(project.id, _model())
    assert indexed == 2  # project row + 1 finding

    hits = manager.search("OrderService")
    assert len(hits) == 1
    assert hits[0]["kind"] == "finding"
    assert hits[0]["title"] == "OrderService"
    assert hits[0]["ref_id"].startswith("finding:smell:")

    project_hits = manager.search("shop")
    assert any(h["kind"] == "project" for h in project_hits)


def test_search_is_prefix_and_ranked(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    manager.save_model(project.id, _model())

    hits = manager.search("Ord*".replace("*", ""))  # plain token, prefix-expanded server-side
    assert hits
    assert hits[0]["rank"] is not None


def test_empty_and_nonsense_queries_return_nothing(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    manager.save_model(project.id, _model())

    assert manager.search("") == []
    assert manager.search("   ") == []
    assert manager.search("zzzznotpresent") == []


def test_reindex_replaces_stale_rows(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    manager.save_model(project.id, _model())
    assert manager.search("OrderService")

    empty_model = {
        "schema_version": "1.0",
        "metadata": {"project_name": "demo"},
        "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "events": []},
        "relations": {"calls": [], "dependencies": []},
        "smell_analysis": {"smells": []},
    }
    manager.save_model(project.id, empty_model)

    assert manager.search("OrderService") == []
    # Project row remains indexed.
    assert manager.search("demo")


def test_search_route_end_to_end(tmp_path, monkeypatch):
    from fastapi.testclient import TestClient

    from apkg.server.app import create_app
    from apkg.server.routes import projects as projects_routes

    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("shop-api", str(tmp_path))
    manager.save_model(project.id, _model())
    monkeypatch.setattr(projects_routes, "_manager", manager)

    client = TestClient(create_app())
    response = client.get("/api/search", params={"q": "OrderService"})
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["query"] == "OrderService"
    assert body["hits"] and body["hits"][0]["kind"] == "finding"

    assert client.get("/api/search", params={"q": ""}).status_code == 422
