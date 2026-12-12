"""Enforce minimum unit-test coverage thresholds on critical APKG packages (QA-01)."""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
COV_JSON = ROOT / ".coverage_core.json"

TEST_TARGETS = [
    "tests/test_architecture_scorer.py",
    "tests/test_quality_gate.py",
    "tests/test_sarif_and_gate_routes.py",
    "tests/test_parser.py",
    "tests/test_python_parser.py",
    "tests/test_database_migrations.py",
    "tests/test_architecture_exporter.py",
    "tests/test_sarif_exporter.py",
    "tests/test_audit_log.py",
    "tests/test_solid_and_cohesion.py",
    "tests/test_exporters.py",
    "tests/test_report_generator.py",
    "tests/test_snapshot_api.py",
    # Workspace-focused suites added with WS-01..WS-14 / SEC-02 (QA-02).
    "tests/test_search_fts5.py",
    "tests/test_project_tags.py",
    "tests/test_baseline_branches.py",
    "tests/test_snapshot_retention_size.py",
    "tests/test_workspace_recovery.py",
    "tests/test_compact.py",
    "tests/test_key_rotation.py",
    "tests/test_query_plans.py",
    "tests/test_suppressions_baseline.py",
]

# Thresholds are pinned to *measured* baselines (Dec 2026 run: scoring
# 89.2%, parsers 47.3%, workspace 56.3%, exporters 49.3%) minus a small
# margin. They ratchet: raise them only with evidence, never lower to
# make a red gate green without a documented reason.
PACKAGE_THRESHOLDS = {
    "apkg/scoring": 70.0,
    "apkg/parsers": 35.0,
    "apkg/workspace": 55.0,
    "apkg/exporters": 45.0,
}


def main() -> int:
    cmd = [
        sys.executable,
        "-m",
        "pytest",
        "--cov=apkg/scoring",
        "--cov=apkg/parsers",
        "--cov=apkg/workspace",
        "--cov=apkg/exporters",
        f"--cov-report=json:{COV_JSON}",
        "--cov-report=term",
        "-q",
        *TEST_TARGETS,
    ]
    proc = subprocess.run(cmd, cwd=str(ROOT), check=False)
    if proc.returncode != 0:
        return proc.returncode

    data = json.loads(COV_JSON.read_text(encoding="utf-8"))
    files = data.get("files", {})
    failures: list[str] = []

    for pkg, min_pct in PACKAGE_THRESHOLDS.items():
        norm_pkg = pkg.replace("/", "\\")
        stmts = 0
        covered = 0
        for fpath, info in files.items():
            if fpath.replace("\\", "/").startswith(pkg + "/") or norm_pkg in fpath:
                summary = info.get("summary", {})
                stmts += int(summary.get("num_statements", 0))
                covered += int(summary.get("covered_lines", 0))
        pct = (covered / stmts * 100.0) if stmts else 0.0
        print(f"[check_coverage] {pkg}: {pct:.1f}% (min {min_pct:.1f}%)")
        if pct < min_pct:
            failures.append(f"{pkg}: {pct:.1f}% < {min_pct:.1f}%")

    COV_JSON.unlink(missing_ok=True)
    if failures:
        print("Coverage threshold failed: " + ", ".join(failures), file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
