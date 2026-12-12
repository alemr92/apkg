"""Runbook commands are real and documented (OPS-14)."""

from __future__ import annotations

from pathlib import Path

from click.testing import CliRunner

from apkg.cli import cli

ROOT = Path(__file__).resolve().parents[1]
RUNBOOK = ROOT / "docs" / "design" / "27_INCIDENT_RUNBOOK.md"


def test_runbook_documents_every_operational_command():
    text = RUNBOOK.read_text(encoding="utf-8")
    for command in (
        "apkg recover",
        "apkg compact",
        "apkg backup",
        "apkg restore",
        "apkg rotate-key",
        "apkg cleanup",
        "apkg diagnostics",
    ):
        assert command in text, f"runbook missing: {command}"


def test_all_operational_commands_exist_in_cli():
    result = CliRunner().invoke(cli, ["--help"])
    assert result.exit_code == 0
    for command in ("recover", "compact", "backup", "restore", "rotate-key", "cleanup", "diagnostics"):
        assert command in result.output, f"CLI missing command: {command}"


def test_runbook_indexed_in_design_readme():
    readme = (ROOT / "docs" / "design" / "README.md").read_text(encoding="utf-8")
    assert "27_INCIDENT_RUNBOOK.md" in readme
