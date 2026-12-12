"""CLI reference completeness (DOC-04/03): docs match the real CLI surface."""

from __future__ import annotations

from pathlib import Path

from click.testing import CliRunner

from apkg.cli import cli

ROOT = Path(__file__).resolve().parents[1]


def _documented_commands() -> set[str]:
    text = (ROOT / "docs" / "CLI_REFERENCE.md").read_text(encoding="utf-8")
    return {
        token.strip("`")
        for token in __import__("re").findall(r"^### `apkg (\S+)", text, flags=__import__("re").MULTILINE)
    }


def test_every_cli_command_is_documented():
    result = CliRunner().invoke(cli, ["--help"])
    assert result.exit_code == 0
    # Parse the Commands section listings.
    available = set()
    in_commands = False
    for line in result.output.splitlines():
        if line.strip().startswith("Commands:"):
            in_commands = True
            continue
        if in_commands:
            stripped = line.strip()
            if not stripped:
                break
            available.add(stripped.split()[0])
    documented = _documented_commands()
    missing = available - documented
    assert missing == set(), f"Undocumented CLI commands: {missing}"
    assert documented <= available, f"Documented but nonexistent: {documented - available}"


def test_pipeline_architecture_doc_covers_all_stages():
    text = (ROOT / "docs" / "design" / "28_PIPELINE_ARCHITECTURE.md").read_text(encoding="utf-8")
    for stage in (
        "Scanner",
        "Detector",
        "Parser",
        "Analyzer",
        "ModelBuilder",
        "Semgrep",
        "Enrichment",
        "Quality signals",
        "GitInfo",
    ):
        assert stage in text, f"missing stage in pipeline doc: {stage}"
    assert "```mermaid" in text
