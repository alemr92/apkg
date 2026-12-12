"""Per-branch baselines (WS-06) + schema v11."""

from __future__ import annotations

from pathlib import Path

from apkg.workspace.database import SCHEMA_VERSION
from apkg.workspace.manager import WorkspaceManager


def _save(manager: WorkspaceManager, project_id: str, entity: str = "OrderService") -> str:
    model = {
        "smell_analysis": {
            "smells": [
                {
                    "type": "god_class",
                    "severity": "high",
                    "entity": entity,
                    "file_path": f"src/{entity}.java",
                    "line": 1,
                    "description": "x",
                }
            ]
        }
    }
    return manager.save_snapshot_to_db(project_id, model).id


def test_schema_v11():
    assert SCHEMA_VERSION >= 11


def test_branch_baselines_coexist_with_global(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))

    global_snap = _save(manager, project.id, "GlobalService")
    main_snap = _save(manager, project.id, "MainService")
    feature_snap = _save(manager, project.id, "FeatureService")
    manager.set_baseline(project.id, global_snap)
    manager.set_baseline(project.id, main_snap, branch="main")
    manager.set_baseline(project.id, feature_snap, branch="feature/x")

    assert manager.get_baseline_snapshot(project.id).id == global_snap
    assert manager.get_baseline_snapshot(project.id, branch="main").id == main_snap
    assert manager.get_baseline_snapshot(project.id, branch="feature/x").id == feature_snap
    # Unknown branch falls back to the global baseline (documented).
    assert manager.get_baseline_snapshot(project.id, branch="nope").id == global_snap

    baselines = manager.list_baselines(project.id)
    assert {b.id for b in baselines} == {global_snap, main_snap, feature_snap}
    assert {b.baseline_branch for b in baselines} == {None, "main", "feature/x"}


def test_replacing_branch_baseline_keeps_global(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))

    global_snap = _save(manager, project.id, "GlobalService")
    first_main = _save(manager, project.id, "MainV1")
    second_main = _save(manager, project.id, "MainV2")
    manager.set_baseline(project.id, global_snap)
    manager.set_baseline(project.id, first_main, branch="main")
    manager.set_baseline(project.id, second_main, branch="main")

    assert manager.get_baseline_snapshot(project.id).id == global_snap
    assert manager.get_baseline_snapshot(project.id, branch="main").id == second_main
    # The replaced main snapshot is no longer flagged.
    assert manager.get_snapshot(first_main).is_baseline == 0


def test_baseline_diff_uses_branch_scope(tmp_path, monkeypatch):
    from fastapi.testclient import TestClient

    from apkg.server.app import create_app
    from apkg.server.routes import projects as projects_routes

    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    monkeypatch.setattr(projects_routes, "_manager", manager)

    main_base = _save(manager, project.id, "MainService")
    manager.set_baseline(project.id, main_base, branch="main")

    current = {
        "smell_analysis": {
            "smells": [
                {
                    "type": "god_class",
                    "severity": "high",
                    "entity": "MainService",
                    "file_path": "src/MainService.java",
                    "line": 1,
                    "description": "x",
                },
                {
                    "type": "long_method",
                    "severity": "medium",
                    "entity": "NewService",
                    "file_path": "src/NewService.java",
                    "line": 2,
                    "description": "y",
                },
            ]
        }
    }
    manager.save_model(project.id, current)

    client = TestClient(create_app())
    response = client.get(f"/api/projects/{project.id}/baseline-diff", params={"branch": "main"})
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["baseline_branch"] == "main"
    assert body["new_count"] == 1
    assert body["new_findings"][0]["entity"] == "NewService"

    # Setting a branch baseline via the API.
    feature_snap = _save(manager, project.id, "FeatureService")
    set_response = client.post(
        f"/api/projects/{project.id}/snapshots/{feature_snap}/baseline",
        params={"branch": "feature/x"},
    )
    assert set_response.status_code == 200, set_response.text
    assert set_response.json()["baseline_branch"] == "feature/x"
    assert manager.get_baseline_snapshot(project.id, branch="feature/x").id == feature_snap
