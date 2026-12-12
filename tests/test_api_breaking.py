"""API breaking-change classification between snapshots (AN-10)."""

from __future__ import annotations

from pathlib import Path

from apkg.analysis.api_breaking import diff_endpoints
from apkg.workspace.manager import WorkspaceManager


def _model(*endpoints: tuple[str, str, str]) -> dict:
    return {"endpoints": [{"method": m, "route": r, "controller": c} for m, r, c in endpoints]}


def test_removed_endpoint_is_breaking():
    before = _model(("GET", "/orders/{id}", "OrderController"), ("GET", "/health", "HealthController"))
    after = _model(("GET", "/health", "HealthController"))

    diff = diff_endpoints(before, after)

    assert diff["is_breaking"] is True
    assert diff["breaking_count"] == 1
    assert diff["removed"][0]["route"] == "/orders/{id}"


def test_added_endpoint_is_not_breaking():
    before = _model(("GET", "/health", "HealthController"))
    after = _model(
        ("GET", "/health", "HealthController"),
        ("POST", "/orders", "OrderController"),
    )

    diff = diff_endpoints(before, after)

    assert diff["is_breaking"] is False
    assert [a["route"] for a in diff["added"]] == ["/orders"]


def test_method_change_is_breaking():
    before = _model(("GET", "/orders/{id}", "OrderController"))
    after = _model(("POST", "/orders/{id}", "OrderController"))

    diff = diff_endpoints(before, after)

    assert diff["method_changed"][0]["from_method"] == "GET"
    assert diff["method_changed"][0]["to_method"] == "POST"
    assert diff["breaking_count"] == 1
    assert diff["removed"] == [] and diff["added"] == []


def test_path_param_rename_is_moved_not_breaking():
    before = _model(("GET", "/orders/{id}", "OrderController"))
    after = _model(("GET", "/orders/{orderId}", "OrderController"))

    diff = diff_endpoints(before, after)

    assert diff["is_breaking"] is False
    assert diff["moved"][0]["to_route"] == "/orders/{orderId}"
    assert diff["removed"] == [] and diff["added"] == []


def test_identical_surfaces_have_no_changes():
    model = _model(("GET", "/health", "HealthController"))

    diff = diff_endpoints(model, model)

    assert diff["before_count"] == 1
    assert diff["after_count"] == 1
    assert diff["breaking_count"] == 0


def test_snapshot_compare_includes_api_changes(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))

    before_model = _model(("GET", "/orders/{id}", "OrderController"), ("GET", "/health", "HealthController"))
    after_model = _model(("GET", "/health", "HealthController"))
    snap_a = manager.save_snapshot_to_db(project.id, before_model)
    snap_b = manager.save_snapshot_to_db(project.id, after_model)

    comparison = manager.compare_snapshots(snap_a, snap_b)

    assert comparison["api_changes"]["is_breaking"] is True
    assert comparison["api_changes"]["removed"][0]["route"] == "/orders/{id}"


def test_legacy_snapshot_without_model_reports_null_api_changes(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    snap = manager.save_snapshot_to_db(project.id, _model(("GET", "/health", "HealthController")))

    # Simulate a legacy snapshot: summary without embedded model.
    import json
    import sqlite3

    with sqlite3.connect(str(manager.db_path)) as conn:
        conn.execute(
            "UPDATE snapshots SET summary_json = ? WHERE id = ?",
            (json.dumps({"score": 80}), snap.id),
        )

    comparison = manager.compare_snapshots(snap, snap)
    assert comparison["api_changes"] is None
