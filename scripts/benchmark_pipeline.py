#!/usr/bin/env python3
"""Pipeline stage-budget benchmark (PERF-01/02).

Runs the deterministic engine (no git/semgrep/PDF/dashboard) over a
fixture and checks each stage against a generous budget, plus peak traced
memory. Budgets are deliberately loose (several times the measured local
times) so CI variance does not flake, while still catching order-of-
magnitude regressions. Exit code 1 when any budget is exceeded.

Usage:
    python scripts/benchmark_pipeline.py [--fixture examples/spring-rest-full]
                                          [--runs 3] [--json-out results.json]
"""

from __future__ import annotations

import argparse
import json
import statistics
import sys
import time
import tracemalloc
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from apkg.pipeline import Pipeline  # noqa: E402

# Seconds per stage for the bundled 30-file Java fixture. Measured locally
# at ~0.6s total; budgets are ~10x headroom to stay stable on shared CI.
STAGE_BUDGETS: dict[str, float] = {
    "scanner": 2.0,
    "detector": 2.0,
    "parser": 5.0,
    "analyzer": 5.0,
    "model": 10.0,
    "enrichment": 5.0,
    "quality_signals": 5.0,
    "total": 30.0,
}
PEAK_MEMORY_BUDGET_MB = 1024.0  # traced peak for the small fixture


def run_once(fixture: Path) -> dict:
    tracemalloc.start()
    started = time.perf_counter()
    try:
        result = Pipeline(enable_cache=False, enable_git=False, enable_semgrep=False).run(fixture)
        elapsed = time.perf_counter() - started
        _current, peak = tracemalloc.get_traced_memory()
    finally:
        tracemalloc.stop()
    if result.get("model") is None:
        raise RuntimeError(f"Pipeline failed on fixture: {result.get('errors')}")
    timing = dict(result.get("timing") or {})
    timing.setdefault("total", elapsed)
    return {
        "elapsed_seconds": round(elapsed, 3),
        "peak_memory_mb": round(peak / (1024 * 1024), 2),
        "timing": {k: round(float(v), 4) for k, v in timing.items()},
    }


def evaluate(runs: list[dict]) -> dict:
    """Median per-stage timing across runs + budget verdicts."""
    stages = sorted({k for run in runs for k in run["timing"]})
    medians = {
        stage: round(statistics.median(run["timing"][stage] for run in runs if stage in run["timing"]), 4)
        for stage in stages
    }
    peak_mb = max(run["peak_memory_mb"] for run in runs)
    violations = []
    for stage, budget in STAGE_BUDGETS.items():
        observed = medians.get(stage)
        if observed is not None and observed > budget:
            violations.append({"stage": stage, "observed_seconds": observed, "budget_seconds": budget})
    if peak_mb > PEAK_MEMORY_BUDGET_MB:
        violations.append({"stage": "memory_peak", "observed_mb": peak_mb, "budget_mb": PEAK_MEMORY_BUDGET_MB})
    return {
        "medians": medians,
        "peak_memory_mb": peak_mb,
        "budgets": STAGE_BUDGETS,
        "memory_budget_mb": PEAK_MEMORY_BUDGET_MB,
        "violations": violations,
        "passed": not violations,
    }


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Pipeline stage-budget benchmark (PERF-01/02)")
    parser.add_argument("--fixture", type=Path, default=ROOT / "examples" / "spring-rest-full")
    parser.add_argument("--runs", type=int, default=3)
    parser.add_argument("--json-out", type=Path, default=None)
    args = parser.parse_args(argv)

    if not args.fixture.is_dir():
        print(f"Fixture not found: {args.fixture}", file=sys.stderr)
        return 2

    runs = [run_once(args.fixture) for _ in range(max(1, args.runs))]
    report = evaluate(runs)
    report["runs"] = runs
    report["fixture"] = str(args.fixture)

    print(f"Fixture: {args.fixture} ({args.runs} run(s), median per stage)")
    for stage in sorted(report["medians"]):
        budget = STAGE_BUDGETS.get(stage)
        suffix = f" (budget {budget}s)" if budget else ""
        print(f"  {stage:<18} {report['medians'][stage]:>8.3f}s{suffix}")
    print(f"  peak memory          {report['peak_memory_mb']:>8.2f} MB (budget {PEAK_MEMORY_BUDGET_MB} MB)")

    if report["violations"]:
        print("\nBUDGET VIOLATIONS:", file=sys.stderr)
        for violation in report["violations"]:
            print(f"  {violation}", file=sys.stderr)
    else:
        print("\nOK: all stage budgets within limits")

    if args.json_out:
        args.json_out.write_text(json.dumps(report, indent=2), encoding="utf-8")
    return 0 if report["passed"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
