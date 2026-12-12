"""Database compaction (WS-14)."""

from __future__ import annotations

from pathlib import Path

import pytest
from click.testing import CliRunner

from apkg.cli import cli
from apkg.workspace.manager import WorkspaceManager


def test_compact_reclaims_space_after_deletes(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))

    filler = "x" * (200 * 1024)
    for _ in range(5):
        manager.save_snapshot_to_db(project.id, {"universal": {"classes": []}, "padding": filler})

    before = manager.db_path.stat().st_size
    assert before > 0

    manager.delete_snapshots(project.id)
    result = manager.compact()

    assert result["backend"] == "sqlite"
    assert result["before_bytes"] == before
    assert result["after_bytes"] <= result["before_bytes"]
    assert result["reclaimed_bytes"] == result["before_bytes"] - result["after_bytes"]
    # The database remains usable after compaction.
    assert manager.list_projects()


def test_compact_on_missing_db_is_honest_noop(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    manager.db_path.unlink(missing_ok=True)
    result = manager.compact()
    assert result == {
        "backend": "sqlite",
        "before_bytes": 0,
        "after_bytes": 0,
        "reclaimed_bytes": 0,
    }


def test_cli_compact_reports_sizes(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    manager.register_project("demo", str(tmp_path))

    runner = CliRunner()
    result = runner.invoke(cli, ["compact", "--home", str(tmp_path)])

    assert result.exit_code == 0, result.output
    assert "Compacted" in result.output
    assert "reclaimed" in result.output
