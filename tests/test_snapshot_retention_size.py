"""Size-based snapshot retention (WS-05) + schema v8 migration."""

from __future__ import annotations

from pathlib import Path

from apkg.workspace.database import SCHEMA_VERSION, _get_schema_version, get_connection
from apkg.workspace.manager import WorkspaceManager


def _save(manager: WorkspaceManager, project_id: str, filler: str) -> str:
    model = {"universal": {"classes": []}, "padding": filler}
    snapshot = manager.save_snapshot_to_db(project_id, model)
    return snapshot.id


def test_schema_version_8_and_column_exists(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    assert SCHEMA_VERSION >= 8
    with get_connection(manager.db_path) as conn:
        assert _get_schema_version(conn) == SCHEMA_VERSION
        cols = {row[1] for row in conn.execute("PRAGMA table_info(projects)")}
    assert "max_snapshot_mb" in cols


def test_size_budget_deletes_oldest_non_baseline_first(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))

    filler = "x" * (600 * 1024)  # ~0.6 MB per snapshot model
    ids = [_save(manager, project.id, filler) for _ in range(4)]

    # Budget 2 MB: keep newest ~3 (1.8 MB), delete the oldest.
    assert manager.update_project_retention(project.id, 0, max_snapshot_mb=2)
    deleted = manager.enforce_retention(project.id)

    assert deleted == 1
    remaining_ids = {s.id for s in manager.get_snapshots(project.id, limit=50)}
    assert ids[-1] in remaining_ids
    assert ids[0] not in remaining_ids
    assert manager.count_snapshots(project.id) == 3


def test_baseline_survives_size_budget(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))

    filler = "x" * (600 * 1024)
    baseline_id = _save(manager, project.id, filler)
    manager.set_baseline(project.id, baseline_id)
    newer = [_save(manager, project.id, filler) for _ in range(3)]

    manager.update_project_retention(project.id, 0, max_snapshot_mb=1)
    deleted = manager.enforce_retention(project.id)

    # Budget 1 MB cannot fit even one 0.6 MB snapshot + baseline; the
    # baseline must survive regardless, newest non-baselines are pruned.
    remaining_ids = {s.id for s in manager.get_snapshots(project.id, limit=50)}
    assert baseline_id in remaining_ids
    assert deleted >= 1


def test_zero_budget_means_unlimited(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    filler = "x" * (300 * 1024)
    for _ in range(3):
        _save(manager, project.id, filler)

    assert manager.enforce_retention(project.id) == 0
    assert manager.count_snapshots(project.id) == 3


def test_retention_endpoint_accepts_max_mb(tmp_path, monkeypatch):
    from fastapi.testclient import TestClient

    from apkg.server.app import create_app
    from apkg.server.routes import projects as projects_routes

    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    monkeypatch.setattr(projects_routes, "_manager", manager)

    client = TestClient(create_app())
    response = client.put(
        f"/api/projects/{project.id}/retention",
        json={"keep_snapshots": 5, "max_snapshot_mb": 250},
    )

    assert response.status_code == 200, response.text
    body = response.json()
    assert body["keep_snapshots"] == 5
    assert body["max_snapshot_mb"] == 250
    assert manager.get_project(project.id).max_snapshot_mb == 250
