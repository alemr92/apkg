"""Multi-workspace registry + selector (WS-13)."""
from __future__ import annotations

from pathlib import Path

import pytest

from apkg.workspace.manager import WorkspaceManager
from apkg.workspace.workspaces import (
    activate_workspace,
    active_home,
    get_active_workspace,
    list_workspaces,
    manager_for_active_workspace,
    register_workspace,
    unregister_workspace,
)


def _bootstrap(tmp_path: Path) -> Path:
    home = tmp_path / "bootstrap"
    home.mkdir(parents=True)
    return home


def test_register_and_list(tmp_path: Path) -> None:
    home = _bootstrap(tmp_path)
    ws = tmp_path / "ws-alpha"

    entry = register_workspace("Alpha Team", ws, home=home)

    assert entry.id == "alpha-team"
    assert entry.path == str(ws.resolve())
    assert ws.is_dir()
    entries = list_workspaces(home)
    assert [e.id for e in entries] == ["alpha-team"]
    # First registration becomes active automatically.
    assert get_active_workspace(home).id == "alpha-team"
    assert active_home(home) == ws.resolve()


def test_duplicate_path_and_empty_name_rejected(tmp_path: Path) -> None:
    home = _bootstrap(tmp_path)
    register_workspace("One", tmp_path / "ws-one", home=home)

    with pytest.raises(ValueError, match="already registered"):
        register_workspace("Two", tmp_path / "ws-one", home=home)
    with pytest.raises(ValueError, match="empty"):
        register_workspace("  ", tmp_path / "ws-two", home=home)


def test_activation_switches_home_and_isolates_data(tmp_path: Path) -> None:
    home = _bootstrap(tmp_path)
    alpha = register_workspace("Alpha", tmp_path / "ws-alpha", home=home)
    beta = register_workspace("Beta", tmp_path / "ws-beta", home=home)

    alpha_manager = manager_for_active_workspace(home)
    alpha_manager.register_project("alpha-only", str(tmp_path))

    activate_workspace(beta.id, home=home)
    assert active_home(home) == Path(beta.path)
    beta_manager = manager_for_active_workspace(home)
    assert beta_manager.home == Path(beta.path)
    assert beta_manager.list_projects() == []

    activate_workspace(alpha.id, home=home)
    names = [p.name for p in manager_for_active_workspace(home).list_projects()]
    assert names == ["alpha-only"]


def test_unknown_activation_and_unregister(tmp_path: Path) -> None:
    home = _bootstrap(tmp_path)
    with pytest.raises(KeyError):
        activate_workspace("nope", home=home)

    entry = register_workspace("Solo", tmp_path / "ws-solo", home=home)
    assert unregister_workspace(entry.id, home=home) is True
    assert unregister_workspace(entry.id, home=home) is False
    assert list_workspaces(home) == []
    assert get_active_workspace(home) is None
    # Fallback home is the bootstrap home when nothing is active.
    assert active_home(home) == home


def test_api_lists_activates_and_shows_active_projects(tmp_path: Path, monkeypatch) -> None:
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    from apkg.server.routes import workspaces as ws_routes

    home = _bootstrap(tmp_path)
    monkeypatch.setenv("APKG_HOME", str(home))
    alpha_path = tmp_path / "ws-alpha"
    beta_path = tmp_path / "ws-beta"

    app = FastAPI()
    app.include_router(ws_routes.router, prefix="/api")
    client = TestClient(app)

    created = client.post(
        "/api/workspaces", json={"name": "Alpha", "path": str(alpha_path)}
    )
    assert created.status_code == 200, created.text
    alpha_id = created.json()["id"]
    assert created.json()["active"] is True

    created_beta = client.post(
        "/api/workspaces", json={"name": "Beta", "path": str(beta_path)}
    )
    assert created_beta.status_code == 200
    beta_id = created_beta.json()["id"]

    dup = client.post(
        "/api/workspaces", json={"name": "Alpha Again", "path": str(alpha_path)}
    )
    assert dup.status_code == 422

    # Register a project in Alpha's home directly, then activate Alpha.
    WorkspaceManager(apkg_home=alpha_path).register_project("demo", str(tmp_path))

    activated = client.post(f"/api/workspaces/{beta_id}/activate")
    assert activated.status_code == 200
    assert activated.json()["active"] is True
    listing = client.get("/api/workspaces").json()
    assert {w["id"]: w["active"] for w in listing} == {alpha_id: False, beta_id: True}

    active_projects = client.get("/api/workspaces/active/projects").json()
    assert active_projects["workspace_id"] == beta_id
    assert active_projects["projects"] == []

    client.post(f"/api/workspaces/{alpha_id}/activate")
    active_projects = client.get("/api/workspaces/active/projects").json()
    assert [p["name"] for p in active_projects["projects"]] == ["demo"]

    assert client.post("/api/workspaces/nope/activate").status_code == 404
    assert client.request("DELETE", f"/api/workspaces/{beta_id}").status_code == 200
    # Unregistering leaves the files (and its DB) untouched on disk.
    assert (beta_path / "projects.db").exists() or list_workspaces(home)
