"""Regression tests for crash-safe workspace writes."""
from __future__ import annotations

import json

from apkg.workspace.manager import WorkspaceManager, _atomic_write_text


def test_atomic_write_replaces_content_without_temp_leftovers(tmp_path):
    target = tmp_path / "nested" / "model.json"
    _atomic_write_text(target, '{"version": 1}')

    assert json.loads(target.read_text(encoding="utf-8")) == {"version": 1}
    assert list(target.parent.glob(".*.tmp")) == []

    _atomic_write_text(target, '{"version": 2}')
    assert json.loads(target.read_text(encoding="utf-8")) == {"version": 2}
    assert list(target.parent.glob(".*.tmp")) == []


def test_save_model_and_snapshot_use_complete_json(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path / "home")
    source = tmp_path / "source"
    source.mkdir()
    project = manager.register_project("atomic-project", str(source))

    model = {
        "project": {"name": "atomic-project"},
        "architecture_analysis": {"score": {"overall": 81, "grade": "B"}},
        "universal": {"classes": []},
        "endpoints": [],
    }

    model_path = manager.save_model(project.id, model)
    snapshot_path = manager.save_snapshot(project.id, model)

    assert json.loads(model_path.read_text(encoding="utf-8")) == model
    assert json.loads(snapshot_path.read_text(encoding="utf-8"))["score"]["overall"] == 81
    assert list(model_path.parent.glob(".*.tmp")) == []
    assert list(snapshot_path.parent.glob(".*.tmp")) == []
