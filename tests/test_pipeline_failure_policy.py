"""Fail-fast vs best-effort failure policy (PIPE-11)."""

from __future__ import annotations

from pathlib import Path

import pytest

from apkg.pipeline import Pipeline
from apkg.pipeline.pipeline import enrich_model as _enrich_ref  # noqa: F401  (import sanity)


def _java_repo(tmp_path: Path) -> Path:
    src = tmp_path / "src"
    src.mkdir()
    (src / "Demo.java").write_text(
        "package demo;\npublic class Demo {\n" "  public int add(int a, int b) { return a + b; }\n}\n",
        encoding="utf-8",
    )
    return tmp_path


def _break_enrichment(monkeypatch):
    import apkg.pipeline.pipeline as pipeline_module

    def boom(model):
        raise RuntimeError("enrichment exploded")

    monkeypatch.setattr(pipeline_module, "enrich_model", boom, raising=False)


def test_best_effort_is_default_and_returns_model(tmp_path, monkeypatch):
    _break_enrichment(monkeypatch)

    result = Pipeline(enable_cache=False, enable_git=False, enable_semgrep=False).run(_java_repo(tmp_path))

    assert result["model"] is not None
    messages = " ".join(e.get("message", "") for e in result["errors"])
    assert "enrichment exploded" in messages


def test_fail_fast_aborts_on_first_stage_error(tmp_path, monkeypatch):
    _break_enrichment(monkeypatch)

    result = Pipeline(
        enable_cache=False,
        enable_git=False,
        enable_semgrep=False,
        failure_policy="fail_fast",
    ).run(_java_repo(tmp_path))

    assert result["model"] is None
    assert result["timing"].get("failed_fast_at") == "enrichment"
    steps = [e.get("step") for e in result["errors"]]
    assert "enrichment" in steps
    # Quality signals (later stage) must not have run.
    assert "quality_signals" not in result["timing"] or result["timing"].get("quality_signals") is None


def test_fail_fast_does_not_change_clean_runs(tmp_path):
    result = Pipeline(
        enable_cache=False,
        enable_git=False,
        enable_semgrep=False,
        failure_policy="fail_fast",
    ).run(_java_repo(tmp_path))
    assert result["model"] is not None
    assert "failed_fast_at" not in result["timing"]


def test_cli_flags_are_mutually_exclusive(tmp_path):
    from click.testing import CliRunner

    from apkg.cli import cli

    runner = CliRunner()
    result = runner.invoke(
        cli,
        [
            "analyze",
            str(_java_repo(tmp_path)),
            "--out",
            str(tmp_path / "out"),
            "--no-dashboard",
            "--no-pdfs",
            "--fail-fast",
            "--best-effort",
        ],
    )
    assert result.exit_code != 0
    assert "mutually exclusive" in result.output


def test_cli_fail_fast_flag_accepted(tmp_path):
    from click.testing import CliRunner

    from apkg.cli import cli

    runner = CliRunner()
    result = runner.invoke(
        cli,
        [
            "analyze",
            str(_java_repo(tmp_path)),
            "--out",
            str(tmp_path / "out"),
            "--no-dashboard",
            "--no-pdfs",
            "--fail-fast",
        ],
    )
    assert result.exit_code == 0, result.output
    assert (tmp_path / "out" / "analysis" / "model.json").is_file()
