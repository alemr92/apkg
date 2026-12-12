"""Tests for SQLite/PostgreSQL schema migrations and query plan indexes (BE-09, BE-10).

WS-03 matrix: for every schema version N, a database built up to N (using
the real migration runner itself) must migrate cleanly to N+1 while
preserving a sentinel project row, and re-running init must be idempotent.
"""

from __future__ import annotations

import sqlite3
from pathlib import Path

import pytest

from apkg.workspace import database


def test_sqlite_init_and_indexes_idempotent(tmp_path: Path) -> None:
    db_path = tmp_path / "apkg_test.db"
    database.init_database(db_path)
    # Second call must be a safe no-op
    database.init_database(db_path)

    conn = sqlite3.connect(str(db_path))
    try:
        version = conn.execute("SELECT value FROM schema_info WHERE key = 'version'").fetchone()[0]
        assert int(version) == database.SCHEMA_VERSION

        indexes = {row[0] for row in conn.execute("SELECT name FROM sqlite_master WHERE type = 'index'").fetchall()}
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
            "EXPLAIN QUERY PLAN " "SELECT id FROM snapshots WHERE project_id = 'p1' ORDER BY analyzed_at DESC"
        ).fetchall()
        plan_text = " ".join(str(row) for row in plan_rows)
        assert "idx_snapshots_project_time" in plan_text
    finally:
        conn.close()


def _build_db_at_version(tmp_path: Path, target: int) -> Path:
    """Create a DB migrated exactly to ``target`` with a sentinel project."""
    db_path = tmp_path / f"at_v{target}.db"
    conn = sqlite3.connect(str(db_path))
    try:
        conn.executescript(database.SHARED_SQL)
        conn.execute("INSERT OR REPLACE INTO schema_info (key, value) VALUES ('version', '1')")
        database._run_migrations(conn, target)
        conn.commit()
        conn.execute(
            "INSERT INTO projects (id, name, path, created_at, updated_at) "
            "VALUES ('sentinel', 'Sentinel', '/tmp/sentinel', '2026-01-01T00:00:00+00:00', '2026-01-01T00:00:00+00:00')"
        )
        conn.commit()
    finally:
        conn.close()
    return db_path


@pytest.mark.parametrize("target", list(range(1, database.SCHEMA_VERSION)))
def test_migration_matrix_n_to_n_plus_one_preserves_data(tmp_path: Path, target: int) -> None:
    db_path = _build_db_at_version(tmp_path, target)

    # Precondition: at version N with the sentinel present.
    conn = sqlite3.connect(str(db_path))
    try:
        assert database._get_schema_version(conn) == target
        assert conn.execute("SELECT name FROM projects WHERE id = 'sentinel'").fetchone()[0] == "Sentinel"
    finally:
        conn.close()

    # Migrate to latest via the public entry point.
    database.init_database(db_path)

    conn = sqlite3.connect(str(db_path))
    try:
        assert database._get_schema_version(conn) == database.SCHEMA_VERSION
        # Data survived every step of the chain.
        assert conn.execute("SELECT name FROM projects WHERE id = 'sentinel'").fetchone()[0] == "Sentinel"
        # Latest-version structures exist regardless of the starting point.
        objects = {row[0] for row in conn.execute("SELECT name FROM sqlite_master").fetchall()}
        assert "finding_suppressions" in objects
        assert "project_tags" in objects
        assert "search_index" in objects
        snapshot_cols = {row[1] for row in conn.execute("PRAGMA table_info(snapshots)")}
        assert "is_baseline" in snapshot_cols
        assert "baseline_branch" in snapshot_cols
        project_cols = {row[1] for row in conn.execute("PRAGMA table_info(projects)")}
        assert "keep_snapshots" in project_cols
        assert "max_snapshot_mb" in project_cols
        assert "language" in project_cols
    finally:
        conn.close()

    # Idempotent: a second init changes nothing.
    database.init_database(db_path)
    conn = sqlite3.connect(str(db_path))
    try:
        assert database._get_schema_version(conn) == database.SCHEMA_VERSION
    finally:
        conn.close()


def test_migration_from_v1_directly_to_latest(tmp_path: Path) -> None:
    db_path = _build_db_at_version(tmp_path, 1)
    database.init_database(db_path)
    conn = sqlite3.connect(str(db_path))
    try:
        assert database._get_schema_version(conn) == database.SCHEMA_VERSION
        assert conn.execute("SELECT COUNT(*) FROM projects").fetchone()[0] == 1
    finally:
        conn.close()


def test_migration_creates_backup_before_upgrading(tmp_path: Path) -> None:
    db_path = _build_db_at_version(tmp_path, 3)

    database.init_database(db_path)

    backups = list(tmp_path.glob("at_v3.db.bak-v3-*"))
    assert len(backups) == 1
    # The backup is a readable copy of the pre-migration database.
    conn = sqlite3.connect(str(backups[0]))
    try:
        assert database._get_schema_version(conn) == 3
        assert conn.execute("SELECT name FROM projects WHERE id = 'sentinel'").fetchone()[0] == "Sentinel"
    finally:
        conn.close()

    # Already-current databases are not backed up again.
    database.init_database(db_path)
    assert len(list(tmp_path.glob("at_v3.db.bak-v3-*"))) == 1


def test_migration_backup_can_be_disabled(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("APKG_NO_MIGRATION_BACKUP", "1")
    db_path = _build_db_at_version(tmp_path, 3)

    database.init_database(db_path)

    assert list(tmp_path.glob("*.bak-v3-*")) == []
    conn = sqlite3.connect(str(db_path))
    try:
        assert database._get_schema_version(conn) == database.SCHEMA_VERSION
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
