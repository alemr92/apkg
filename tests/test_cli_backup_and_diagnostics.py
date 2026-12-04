"""CLI integration for workspace backup, restore, diagnostics and cleanup (BE-17, PKG-07)."""
from __future__ import annotations

import zipfile
from pathlib import Path

from click.testing import CliRunner

from apkg.cli import cli
from apkg.workspace.manager import WorkspaceManager


def _seed_home(tmp_path: Path) -> Path:
    home = tmp_path / "home"
    manager = WorkspaceManager(apkg_home=home)
    manager.register_project("demo", str(tmp_path / "demo"))
    return home


def test_backup_restore_diagnostics_and_cleanup(tmp_path: Path) -> None:
    home = _seed_home(tmp_path)
    archive = tmp_path / "backup.zip"
    runner = CliRunner()

    backup = runner.invoke(cli, ["backup", "--home", str(home), "--out", str(archive)])
    assert backup.exit_code == 0, backup.output
    assert archive.exists()
    with zipfile.ZipFile(archive) as zf:
        assert "projects.db" in zf.namelist()
        assert "SHA256SUMS" in zf.namelist()

    restored_home = tmp_path / "restored"
    restore = runner.invoke(
        cli,
        ["restore", str(archive), "--home", str(restored_home), "--yes"],
    )
    assert restore.exit_code == 0, restore.output
    assert (restored_home / "projects.db").exists()

    logs = tmp_path / "app.log"
    logs.write_text("token=super-secret project=C:/demo\n", encoding="utf-8")
    diagnostics = tmp_path / "diagnostics.zip"
    diag = runner.invoke(
        cli,
        [
            "diagnostics",
            "--home",
            str(home),
            "--out",
            str(diagnostics),
            "--logs",
            str(logs),
        ],
    )
    assert diag.exit_code == 0, diag.output
    with zipfile.ZipFile(diagnostics) as zf:
        payload = zf.read("logs/diagnostic.log").decode("utf-8")
    assert "super-secret" not in payload

    cleanup = runner.invoke(cli, ["cleanup", "--home", str(home), "--keep-db", "--yes"])
    assert cleanup.exit_code == 0, cleanup.output
    assert (home / "projects.db").exists()
