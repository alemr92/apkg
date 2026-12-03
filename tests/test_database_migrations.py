"""Tests for SQLite/PostgreSQL schema migrations and query plan indexes (BE-09, BE-10)."""
from __future__ import annotations

import sqlite3
from pathlib import Path

from apkg.workspace import database


def test_sqlite_init_and_indexes_idempotent(tmp_path: Path) -> None:
    db_path = tmp_path / "apkg_test.db"
    database.init_database(db_path)
    # Second call must be a safe no-op
    database.init_database(db_path)

    conn = sqlite3.connect(str(db_path))
    try:
        version = conn.execute(
            "SELECT value FROM schema_info WHERE key = 'version'"
        ).fetchone()[0]
        assert int(version) == database.SCHEMA_VERSION

        indexes = {
            row[0]
            for row in conn.execute(
                "SELECT name FROM sqlite_master WHERE type = 'index'"
            ).fetchall()
        }
        assert "idx_snapshots_project_time" in indexes
        assert "idx_analysis_history_project_time" in indexes
        assert "idx_projects_updated_at" in indexes
    finally:
        conn.close()


def test_sqlite_explain_query_plan_uses_snapshot_index(tmp_path: Path) -> None:
    db_path = tmp_path / "apkg_plan.db"
    database.init_database(db_path)

    conn = sqlite3.connect(str(db_path))
    try:
        plan_rows = conn.execute(
            "EXPLAIN QUERY PLAN "
            "SELECT id FROM snapshots WHERE project_id = 'p1' ORDER BY analyzed_at DESC"
        ).fetchall()
        plan_text = " ".join(str(row) for row in plan_rows)
        assert "idx_snapshots_project_time" in plan_text
    finally:
        conn.close()


def test_postgres_init_mocked_idempotent(monkeypatch) -> None:
    calls: list[str] = []

    class FakeCursor:
        def __init__(self, row=None):
            self._row = row

        def fetchone(self):
            return self._row

    class FakePgConn:
        def __init__(self, dsn: str) -> None:
            self.dsn = dsn
            self.committed = False
            self.closed = False
            calls.append(f"init:{dsn}")

        def executescript(self, sql: str) -> None:
            calls.append(f"execscript:{len(sql)}")

        def execute(self, sql: str, params=()):
            calls.append(f"exec:{sql[:32]}")
            if "SELECT value FROM schema_info" in sql:
                return FakeCursor({"value": "0"})
            return FakeCursor()

        def commit(self) -> None:
            self.committed = True
            calls.append("commit")

        def close(self) -> None:
            self.closed = True
            calls.append("close")

    monkeypatch.setattr(database, "PostgresConnection", FakePgConn)
    database._init_postgres("postgresql://user:pass@localhost:5432/apkg")

    assert any(c.startswith("execscript:") for c in calls)
    assert "commit" in calls
    assert "close" in calls
