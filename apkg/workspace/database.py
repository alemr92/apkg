"""Database abstraction — supports SQLite (default) and PostgreSQL via DATABASE_URL."""

from __future__ import annotations

import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
from contextlib import contextmanager
from typing import Any, Generator

SCHEMA_VERSION = 14

SHARED_SQL = """
CREATE TABLE IF NOT EXISTS snapshots (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    score REAL,
    grade TEXT,
    classes_count INTEGER DEFAULT 0,
    endpoints_count INTEGER DEFAULT 0,
    smells_count INTEGER DEFAULT 0,
    entities_count INTEGER DEFAULT 0,
    relations_count INTEGER DEFAULT 0,
    cycles_count INTEGER DEFAULT 0,
    hotspots_count INTEGER DEFAULT 0,
    complexity_score REAL,
    coupling_score REAL,
    maintainability_score REAL,
    cohesion_score REAL,
    snapshot_size_bytes INTEGER DEFAULT 0,
    fingerprint TEXT,
    analyzed_at TEXT NOT NULL,
    summary_json TEXT
);

CREATE INDEX IF NOT EXISTS idx_snapshots_project_time
    ON snapshots(project_id, analyzed_at DESC);

CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    path TEXT NOT NULL UNIQUE,
    score REAL,
    grade TEXT,
    classes_count INTEGER DEFAULT 0,
    endpoints_count INTEGER DEFAULT 0,
    smells_count INTEGER DEFAULT 0,
    last_analysis_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS analysis_history (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    score REAL,
    grade TEXT,
    classes_count INTEGER DEFAULT 0,
    endpoints_count INTEGER DEFAULT 0,
    duration_seconds REAL,
    analyzed_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS schema_info (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS credentials (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS finding_suppressions (
    id TEXT PRIMARY KEY,
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    finding_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    expires_at TEXT,
    created_at TEXT NOT NULL,
    UNIQUE(project_id, finding_id)
);

CREATE INDEX IF NOT EXISTS idx_suppressions_project_finding
    ON finding_suppressions(project_id, finding_id);

CREATE VIRTUAL TABLE IF NOT EXISTS search_index USING fts5(
    project_id UNINDEXED,
    kind UNINDEXED,
    ref_id UNINDEXED,
    title,
    body
);

CREATE TABLE IF NOT EXISTS project_tags (
    project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    tag TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (project_id, tag)
);

CREATE INDEX IF NOT EXISTS idx_project_tags_tag
    ON project_tags(tag);

CREATE INDEX IF NOT EXISTS idx_analysis_history_project_time
    ON analysis_history(project_id, analyzed_at DESC);

CREATE INDEX IF NOT EXISTS idx_projects_updated_at
    ON projects(updated_at DESC);
"""


def get_apkg_home() -> Path:
    """Get the APKG home directory (~/.apkg/ or $APKG_HOME)."""
    override = os.environ.get("APKG_HOME")
    if override:
        home = Path(override)
    else:
        home = Path.home() / ".apkg"
    home.mkdir(parents=True, exist_ok=True)
    return home


def get_db_path() -> Path:
    """Get the path to the SQLite database."""
    return get_apkg_home() / "projects.db"


def get_database_url() -> str | None:
    """Get the database URL from environment."""
    return os.environ.get("DATABASE_URL")


# ─── PostgreSQL backend ─────────────────────────────────────────────────


class PostgresConnection:
    """Thin wrapper around psycopg2 connection/ cursor."""

    def __init__(self, dsn: str):
        import psycopg2
        import psycopg2.extras

        self._conn = psycopg2.connect(dsn)
        self._conn.autocommit = False

    def execute(self, sql: str, params: tuple | None = None) -> cursor:
        cur = self._conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
        pg_sql = sql.replace("?", "%s")
        cur.execute(pg_sql, params)
        return cur

    def executescript(self, sql: str) -> None:
        cur = self._conn.cursor()
        for statement in sql.split(";"):
            stmt = statement.strip()
            if stmt:
                cur.execute(stmt + ";")

    def commit(self) -> None:
        self._conn.commit()

    def rollback(self) -> None:
        self._conn.rollback()

    def close(self) -> None:
        self._conn.close()


def _init_postgres(dsn: str) -> None:
    """Initialize PostgreSQL schema and run migrations."""
    conn = PostgresConnection(dsn)
    try:
        conn.executescript(SHARED_SQL)
        _run_migrations_pg(conn)
        conn.commit()
    finally:
        conn.close()


def _get_schema_version_pg(conn: PostgresConnection) -> int:
    try:
        cur = conn.execute("SELECT value FROM schema_info WHERE key = 'version'")
        row = cur.fetchone()
        return int(row["value"]) if row else 0
    except Exception:
        return 0


def _run_migrations_pg(conn: PostgresConnection) -> None:
    current = _get_schema_version_pg(conn)
    for v in range(current + 1, SCHEMA_VERSION + 1):
        sql = MIGRATIONS.get(v)
        if sql:
            conn.executescript(_pg_safe(sql))
        conn.execute(
            "INSERT INTO schema_info (key, value) VALUES (%s, %s) "
            "ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value",
            ("version", str(v)),
        )


def _pg_safe(sql: str) -> str:
    """Replace ? placeholders and SQLite-specific syntax with PostgreSQL."""
    return sql.replace("?", "%s").replace("INSERT OR REPLACE", "INSERT INTO")


# ─── SQLite backend ──────────────────────────────────────────────────────


def _get_schema_version(conn: sqlite3.Connection) -> int:
    try:
        row = conn.execute("SELECT value FROM schema_info WHERE key = 'version'").fetchone()
        if not row:
            return 0
        # Accept both sqlite3.Row (dict-style) and plain tuple rows so callers
        # do not need a specific row_factory configured.
        return int(row["value"]) if isinstance(row, sqlite3.Row) else int(row[0])
    except (sqlite3.OperationalError, ValueError, TypeError):
        return 0


def _sqlite_migration_v3(conn: sqlite3.Connection) -> None:
    """Add snapshot baseline and project retention columns idempotently."""

    def ensure_column(table: str, column: str, ddl: str) -> None:
        existing = {row[1] for row in conn.execute(f"PRAGMA table_info({table})")}
        if column not in existing:
            conn.execute(ddl)

    ensure_column(
        "snapshots",
        "is_baseline",
        "ALTER TABLE snapshots ADD COLUMN is_baseline INTEGER DEFAULT 0",
    )
    ensure_column(
        "projects",
        "keep_snapshots",
        "ALTER TABLE projects ADD COLUMN keep_snapshots INTEGER DEFAULT 0",
    )


def _sqlite_migration_v6(conn: sqlite3.Connection) -> None:
    """Add the detected language column without failing on a partial retry."""
    existing = {row[1] for row in conn.execute("PRAGMA table_info(projects)")}
    if "language" not in existing:
        conn.execute("ALTER TABLE projects ADD COLUMN language TEXT")


def _sqlite_migration_v8(conn: sqlite3.Connection) -> None:
    """Add size-based snapshot retention (WS-05) idempotently."""
    existing = {row[1] for row in conn.execute("PRAGMA table_info(projects)")}
    if "max_snapshot_mb" not in existing:
        conn.execute("ALTER TABLE projects ADD COLUMN max_snapshot_mb INTEGER DEFAULT 0")


def _sqlite_migration_v12(conn: sqlite3.Connection) -> None:
    """Add idempotency columns to report_history (API-07) idempotently."""
    existing = {row[1] for row in conn.execute("PRAGMA table_info(report_history)")}
    if "idempotency_key" not in existing:
        conn.execute("ALTER TABLE report_history ADD COLUMN idempotency_key TEXT")
    if "idempotency_fingerprint" not in existing:
        conn.execute("ALTER TABLE report_history ADD COLUMN idempotency_fingerprint TEXT")


def _sqlite_migration_v11(conn: sqlite3.Connection) -> None:
    """Add per-branch baselines (WS-06) idempotently.

    ``baseline_branch`` NULL/empty means the project-global baseline, which
    is exactly the pre-v11 behavior.
    """
    existing = {row[1] for row in conn.execute("PRAGMA table_info(snapshots)")}
    if "baseline_branch" not in existing:
        conn.execute("ALTER TABLE snapshots ADD COLUMN baseline_branch TEXT")


def _run_migrations(conn: sqlite3.Connection, target: int) -> None:
    current = _get_schema_version(conn)
    for v in range(current + 1, target + 1):
        sql = MIGRATIONS.get(v)
        if v == 3:
            _sqlite_migration_v3(conn)
        elif v == 6:
            _sqlite_migration_v6(conn)
        elif v == 8:
            _sqlite_migration_v8(conn)
        elif v == 11:
            _sqlite_migration_v11(conn)
        elif v == 12:
            _sqlite_migration_v12(conn)
        elif sql:
            conn.executescript(sql)
        conn.execute(
            "INSERT OR REPLACE INTO schema_info (key, value) VALUES (?, ?)",
            ("version", str(v)),
        )


MIGRATIONS: dict[int, str] = {
    2: """
        CREATE TABLE IF NOT EXISTS snapshots (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
            score REAL,
            grade TEXT,
            classes_count INTEGER DEFAULT 0,
            endpoints_count INTEGER DEFAULT 0,
            smells_count INTEGER DEFAULT 0,
            entities_count INTEGER DEFAULT 0,
            relations_count INTEGER DEFAULT 0,
            cycles_count INTEGER DEFAULT 0,
            hotspots_count INTEGER DEFAULT 0,
            complexity_score REAL,
            coupling_score REAL,
            maintainability_score REAL,
            cohesion_score REAL,
            snapshot_size_bytes INTEGER DEFAULT 0,
            fingerprint TEXT,
            analyzed_at TEXT NOT NULL,
            summary_json TEXT
        );
        CREATE INDEX IF NOT EXISTS idx_snapshots_project_time
            ON snapshots(project_id, analyzed_at DESC);
    """,
    3: """
        ALTER TABLE snapshots ADD COLUMN IF NOT EXISTS is_baseline INTEGER DEFAULT 0;
        ALTER TABLE projects ADD COLUMN IF NOT EXISTS keep_snapshots INTEGER DEFAULT 0;
    """,
    4: """
        CREATE TABLE IF NOT EXISTS report_history (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
            report_type TEXT NOT NULL,
            filename TEXT NOT NULL,
            size_bytes INTEGER DEFAULT 0,
            created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_report_history_project_time
            ON report_history(project_id, created_at DESC);
    """,
    5: """
        CREATE TABLE IF NOT EXISTS report_schedules (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
            report_type TEXT NOT NULL,
            interval_hours INTEGER NOT NULL,
            enabled INTEGER DEFAULT 1,
            last_run_at TEXT,
            last_status TEXT,
            last_error TEXT,
            next_run_at TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_report_schedules_due
            ON report_schedules(enabled, next_run_at);
        CREATE INDEX IF NOT EXISTS idx_report_schedules_project_time
            ON report_schedules(project_id, created_at DESC);
    """,
    6: """
        ALTER TABLE projects ADD COLUMN IF NOT EXISTS language TEXT;
    """,
    7: """
        CREATE TABLE IF NOT EXISTS finding_suppressions (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
            finding_id TEXT NOT NULL,
            reason TEXT NOT NULL,
            expires_at TEXT,
            created_at TEXT NOT NULL,
            UNIQUE(project_id, finding_id)
        );
        CREATE INDEX IF NOT EXISTS idx_suppressions_project_finding
            ON finding_suppressions(project_id, finding_id);
    """,
    8: """
        ALTER TABLE projects ADD COLUMN IF NOT EXISTS max_snapshot_mb INTEGER DEFAULT 0;
    """,
    9: """
        CREATE VIRTUAL TABLE IF NOT EXISTS search_index USING fts5(
            project_id UNINDEXED,
            kind UNINDEXED,
            ref_id UNINDEXED,
            title,
            body
        );
    """,
    10: """
        CREATE TABLE IF NOT EXISTS project_tags (
            project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
            tag TEXT NOT NULL,
            created_at TEXT NOT NULL,
            PRIMARY KEY (project_id, tag)
        );
        CREATE INDEX IF NOT EXISTS idx_project_tags_tag
            ON project_tags(tag);
    """,
    11: """
        ALTER TABLE snapshots ADD COLUMN IF NOT EXISTS baseline_branch TEXT;
    """,
    12: """
        ALTER TABLE report_history ADD COLUMN IF NOT EXISTS idempotency_key TEXT;
        ALTER TABLE report_history ADD COLUMN IF NOT EXISTS idempotency_fingerprint TEXT;
    """,
    13: """
        CREATE INDEX IF NOT EXISTS idx_report_schedules_project_time
            ON report_schedules(project_id, created_at DESC);
    """,
    14: """
        CREATE TABLE IF NOT EXISTS analysis_schedules (
            id TEXT PRIMARY KEY,
            project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
            interval_hours INTEGER NOT NULL,
            enabled INTEGER DEFAULT 1,
            last_run_at TEXT,
            last_status TEXT,
            last_error TEXT,
            last_job_id TEXT,
            next_run_at TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE INDEX IF NOT EXISTS idx_analysis_schedules_due
            ON analysis_schedules(enabled, next_run_at);
        CREATE INDEX IF NOT EXISTS idx_analysis_schedules_project_time
            ON analysis_schedules(project_id, created_at DESC);
    """,
}


# ─── Unified entry point ─────────────────────────────────────────────────


def restrict_permissions(path: Path) -> None:
    """Best-effort owner-only permissions for files holding credentials.

    POSIX only; Windows ACLs are left to the platform's user-profile defaults.
    """
    if os.name != "posix":
        return
    try:
        os.chmod(path, 0o600)
    except OSError:
        pass


def _backup_before_migration(path: Path, current_version: int) -> Path | None:
    """Copy the DB file aside before migrating (WS-03 safety net).

    Only when the file exists and is behind the target version. Uses the
    SQLite backup API so a WAL-mode database is captured consistently.
    Returns the backup path, or None when no backup was needed/made.
    """
    if current_version >= SCHEMA_VERSION or not path.exists():
        return None
    stamp = datetime.now(timezone.utc).strftime("%Y%m%d%H%M%S")
    backup_path = path.with_name(f"{path.name}.bak-v{current_version}-{stamp}")
    try:
        source = sqlite3.connect(str(path))
        try:
            dest = sqlite3.connect(str(backup_path))
            try:
                source.backup(dest)
            finally:
                dest.close()
        finally:
            source.close()
        restrict_permissions(backup_path)
        return backup_path
    except Exception:
        return None


def init_database(db_path: Path | None = None) -> None:
    """Initialize the database with schema and run migrations.

    Uses PostgreSQL if DATABASE_URL env var is set, otherwise SQLite.
    Before migrating an older SQLite file, a timestamped ``.bak`` copy is
    kept next to it (WS-03) unless ``APKG_NO_MIGRATION_BACKUP=1``.
    """
    dsn = get_database_url()
    if dsn and dsn.startswith("postgresql"):
        _init_postgres(dsn)
        return

    path = db_path or get_db_path()
    path.parent.mkdir(parents=True, exist_ok=True)

    if path.exists() and os.environ.get("APKG_NO_MIGRATION_BACKUP", "").strip().lower() not in {
        "1",
        "true",
        "yes",
    }:
        probe = sqlite3.connect(str(path))
        try:
            current = _get_schema_version(probe)
        except Exception:
            current = SCHEMA_VERSION
        finally:
            probe.close()
        _backup_before_migration(path, current)

    conn = sqlite3.connect(str(path))
    try:
        conn.executescript(SHARED_SQL)
        _run_migrations(conn, SCHEMA_VERSION)
        conn.commit()
    finally:
        conn.close()
    restrict_permissions(path)


@contextmanager
def get_connection(db_path: Path | None = None) -> Generator[Any, None, None]:
    """Context manager for database connections.

    Yields a psycopg2-like connection (PostgreSQL) or sqlite3.Connection (SQLite).
    Both support: .execute(sql, params), .executescript(sql), .commit(), .rollback(), .close()
    Cursor supports: .fetchone(), .fetchall(), .rowcount, iteration, and dict-style access.
    """
    dsn = get_database_url()

    if dsn and dsn.startswith("postgresql"):
        conn = PostgresConnection(dsn)
        try:
            yield conn
            conn.commit()
        except Exception:
            conn.rollback()
            raise
        finally:
            conn.close()
        return

    path = db_path or get_db_path()
    if not path.exists():
        init_database(path)

    # WS-11: translate raw lock errors into an actionable message.
    try:
        with _sqlite_connection(path) as conn:
            yield conn
    except sqlite3.OperationalError as exc:
        if "locked" in str(exc).lower() or "busy" in str(exc).lower():
            raise RuntimeError(
                f"Workspace database is locked by another APKG process ({path}). "
                "Close the other APKG instance (API/CLI) and retry; "
                "if it crashed, run `apkg compact` after it exits."
            ) from exc
        raise


@contextmanager
def _sqlite_connection(path: Path) -> Generator[Any, None, None]:

    conn = sqlite3.connect(str(path), timeout=30.0)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    # WS-11: wait for the writer instead of failing instantly with
    # "database is locked" when two APKG processes share one workspace.
    conn.execute("PRAGMA busy_timeout=30000")
    conn.execute("PRAGMA foreign_keys=ON")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
