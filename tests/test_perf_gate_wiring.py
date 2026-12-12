"""PERF-12: the per-PR perf gate stays wired in CI (not nightly-only)."""

from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def test_tests_workflow_runs_perf_budgets_per_pr():
    workflow = (ROOT / ".github" / "workflows" / "tests.yaml").read_text(encoding="utf-8")
    assert "benchmark_pipeline.py --runs 3" in workflow
    assert "measure_startup.py" in workflow
    assert "PERF-12" in workflow
    # Scoped to the single 3.12 leg so the matrix stays fast.
    assert "matrix.python-version == '3.12'" in workflow


def test_nightly_benchmark_workflow_still_exists():
    nightly = (ROOT / ".github" / "workflows" / "benchmarks.yaml").read_text(encoding="utf-8")
    assert "cron:" in nightly
    assert "benchmark-results.json" in nightly
