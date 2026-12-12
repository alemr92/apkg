"""Stage-budget evaluator contract (PERF-01/02 smoke, no timing asserts)."""

from __future__ import annotations

from scripts.benchmark_pipeline import STAGE_BUDGETS, evaluate


def _run(stage_seconds: dict[str, float], peak_mb: float = 10.0) -> dict:
    return {"elapsed_seconds": sum(stage_seconds.values()), "peak_memory_mb": peak_mb, "timing": stage_seconds}


def test_evaluate_passes_within_budgets():
    runs = [_run({"parser": 1.0, "total": 2.0}), _run({"parser": 1.5, "total": 3.0})]
    report = evaluate(runs)
    assert report["passed"] is True
    assert report["medians"]["parser"] == 1.25
    assert report["violations"] == []


def test_evaluate_flags_stage_and_memory_violations():
    runs = [_run({"parser": 99.0, "total": 100.0}, peak_mb=5000.0)]
    report = evaluate(runs)
    stages = {v["stage"] for v in report["violations"]}
    assert report["passed"] is False
    assert "parser" in stages
    assert "memory_peak" in stages


def test_budgets_are_generous_but_finite():
    # Guards against accidentally disabling the budgets entirely.
    assert STAGE_BUDGETS["total"] <= 300
    assert all(v > 0 for v in STAGE_BUDGETS.values())
