"""EXPLAIN QUERY PLAN guardrails for hot list queries (PERF-07)."""

from __future__ import annotations

import sqlite3
from pathlib import Path

from apkg.workspace import database

# (name, sql, index that must appear in the plan) — plans are the contract:
# a future schema change that drops an index must fail here, not silently
# turn list endpoints into full scans.
HOT_QUERIES: list[tuple[str, str, str]] = [
    (
        "snapshots_by_project",
        "SELECT * FROM snapshots WHERE project_id = 'p' ORDER BY analyzed_at DESC",
        "idx_snapshots_project_time",
    ),
    (
        "history_by_project",
        "SELECT * FROM analysis_history WHERE project_id = 'p' ORDER BY analyzed_at DESC",
        "idx_analysis_history_project_time",
    ),
    (
        "projects_by_updated",
        "SELECT * FROM projects ORDER BY updated_at DESC",
        "idx_projects_updated_at",
    ),
    (
        "reports_by_project",
        "SELECT * FROM report_history WHERE project_id = 'p' ORDER BY created_at DESC",
        "idx_report_history_project_time",
    ),
    (
        "schedules_by_project",
        "SELECT * FROM report_schedules WHERE project_id = 'p' ORDER BY created_at DESC",
        "idx_report_schedules_project_time",
    ),
    (
        "schedules_due",
        "SELECT * FROM report_schedules WHERE enabled = 1 AND next_run_at <= '2026-01-01' ORDER BY next_run_at",
        "idx_report_schedules_due",
    ),
    (
        "suppressions_by_project",
        "SELECT * FROM finding_suppressions WHERE project_id = 'p'",
        "idx_suppressions_project_finding",
    ),
    (
        "tags_by_value",
        "SELECT * FROM project_tags WHERE tag = 'backend'",
        "idx_project_tags_tag",
    ),
]


def _plan_text(conn: sqlite3.Connection, sql: str) -> str:
    rows = conn.execute("EXPLAIN QUERY PLAN " + sql).fetchall()
    return " ".join(str(row[-1]) for row in rows)


def test_hot_queries_use_indexes(tmp_path: Path):
    db_path = tmp_path / "plans.db"
    database.init_database(db_path)
    conn = sqlite3.connect(str(db_path))
    try:
        failures = []
        for name, sql, expected_index in HOT_QUERIES:
            plan = _plan_text(conn, sql)
            if expected_index not in plan:
                failures.append(f"{name}: expected {expected_index} in plan, got: {plan}")
        assert failures == [], "\n".join(failures)
    finally:
        conn.close()


def test_schema_version_13_has_schedule_project_index(tmp_path: Path):
    db_path = tmp_path / "v13.db"
    database.init_database(db_path)
    conn = sqlite3.connect(str(db_path))
    try:
        assert database.SCHEMA_VERSION >= 13
        indexes = {row[0] for row in conn.execute("SELECT name FROM sqlite_master WHERE type = 'index'").fetchall()}
        assert "idx_report_schedules_project_time" in indexes
    finally:
        conn.close()
