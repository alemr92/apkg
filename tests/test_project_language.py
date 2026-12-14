from __future__ import annotations

import sqlite3

from apkg.workspace import database as db_module
from apkg.workspace.manager import WorkspaceManager


def _model(language: str = "Java") -> dict:
    return {
        "metadata": {
            "detection": {
                "language": {"name": language, "confidence": 0.95},
                "languages": [{"name": language, "confidence": 0.95, "file_count": 3}],
            }
        },
        "universal": {"classes": []},
        "endpoints": [],
    }


def _mark_analyzed(manager: WorkspaceManager, project_id: str) -> None:
    """Record an analysis without a language, like a pre-v6 project."""
    manager.update_project_stats(project_id, score=80.0, grade="B")


def test_update_project_stats_persists_language(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))

    manager.update_project_stats(project.id, score=80.0, language="TypeScript")

    stored = manager.get_project(project.id)
    assert stored is not None
    assert stored.language == "TypeScript"


def test_backfill_reads_language_from_saved_model(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    manager.save_model(project.id, _model("Java"))
    _mark_analyzed(manager, project.id)

    assert manager.get_project(project.id).language is None
    assert manager.backfill_project_languages() == 1

    stored = manager.get_project(project.id)
    assert stored is not None
    assert stored.language == "Java"
    # Idempotent: a second call has nothing left to fill.
    assert manager.backfill_project_languages() == 0


def test_backfill_skips_projects_without_a_model(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    _mark_analyzed(manager, project.id)

    assert manager.backfill_project_languages() == 0
    assert manager.get_project(project.id).language is None


def test_list_projects_returns_backfilled_language(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    manager.save_model(project.id, _model("Python"))
    _mark_analyzed(manager, project.id)

    listed = manager.list_projects()

    assert [p.language for p in listed] == ["Python"]


def _create_v5_database(path, *, with_language: bool) -> None:
    conn = sqlite3.connect(str(path))
    try:
        conn.executescript(
            """
            CREATE TABLE schema_info (key TEXT PRIMARY KEY, value TEXT NOT NULL);
            CREATE TABLE projects (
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
                updated_at TEXT NOT NULL,
                keep_snapshots INTEGER DEFAULT 0
            );
            INSERT INTO schema_info (key, value) VALUES ('version', '5');
            """
        )
        if with_language:
            conn.execute("ALTER TABLE projects ADD COLUMN language TEXT")
        conn.commit()
    finally:
        conn.close()


def _project_columns(path) -> set[str]:
    conn = sqlite3.connect(str(path))
    try:
        return {row[1] for row in conn.execute("PRAGMA table_info(projects)")}
    finally:
        conn.close()


def _schema_version(path) -> str:
    conn = sqlite3.connect(str(path))
    try:
        return conn.execute(
            "SELECT value FROM schema_info WHERE key = 'version'"
        ).fetchone()[0]
    finally:
        conn.close()


def test_migration_v6_adds_language_column(tmp_path):
    path = tmp_path / "projects.db"
    _create_v5_database(path, with_language=False)

    db_module.init_database(path)

    assert "language" in _project_columns(path)
    # SCHEMA_VERSION advanced past 6 (currently 14); the v5→current chain
    # must run cleanly even on minimal databases without later tables.
    assert _schema_version(path) == str(db_module.SCHEMA_VERSION)


def test_migration_v6_tolerates_existing_column(tmp_path):
    """A partial migration must not fail when the column already exists."""
    path = tmp_path / "projects.db"
    _create_v5_database(path, with_language=True)

    db_module.init_database(path)

    assert "language" in _project_columns(path)
    assert _schema_version(path) == str(db_module.SCHEMA_VERSION)
