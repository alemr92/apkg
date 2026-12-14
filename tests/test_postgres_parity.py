"""SQLite/Postgres parity suite (WS-09).

The same workspace journey (register → tags → credential upsert →
search index → suppressions) runs against whichever backend is
configured. SQLite always runs; Postgres runs only when
``APKG_TEST_POSTGRES_URL`` points at a reachable server (set it locally
or in a service container) — without one the Postgres leg is skipped,
never faked.
"""
from __future__ import annotations

import os
from pathlib import Path

import pytest

from apkg.workspace.database import _pg_safe, is_postgres_backend, upsert_sql
from apkg.workspace.manager import WorkspaceManager

PG_URL = os.environ.get("APKG_TEST_POSTGRES_URL", "").strip()
requires_pg = pytest.mark.skipif(
    not PG_URL.startswith("postgresql"),
    reason="Set APKG_TEST_POSTGRES_URL to a reachable PostgreSQL to run the parity leg",
)


def _journey(manager: WorkspaceManager, tmp_path: Path) -> dict:
    project = manager.register_project("parity-demo", str(tmp_path))

    manager.set_project_tags(project.id, ["Backend", "demo"])
    tags_after = manager.list_project_tags(project.id)

    manager.set_credential("github", "token-one")
    manager.set_credential("github", "token-two")  # upsert, not duplicate

    manager.reindex_project(project.id, {"entities": {}, "universal": {"classes": []}})
    hits = manager.search("parity")
    empty_hits = manager.search("")

    manager.add_suppression(project.id, "finding-1", "accepted risk")
    suppressions = manager.list_suppressions(project.id)

    return {
        "tags": tags_after,
        "hits": len(hits),
        "empty_hits": empty_hits,
        "suppression_ids": [s["finding_id"] for s in suppressions],
    }


def test_sqlite_journey(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.delenv("DATABASE_URL", raising=False)
    manager = WorkspaceManager(apkg_home=tmp_path / "home-sqlite")

    result = _journey(manager, tmp_path)

    assert result["tags"] == ["backend", "demo"]
    assert result["hits"] == 1  # the project row itself is indexed
    assert result["empty_hits"] == []
    assert result["suppression_ids"] == ["finding-1"]
    assert is_postgres_backend() is False


@requires_pg
def test_postgres_journey_matches_sqlite_shape(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("DATABASE_URL", PG_URL)
    manager = WorkspaceManager(apkg_home=tmp_path / "home-pg")

    result = _journey(manager, tmp_path)

    assert is_postgres_backend() is True
    assert result["tags"] == ["backend", "demo"]
    assert result["empty_hits"] == []
    assert result["suppression_ids"] == ["finding-1"]


def test_pg_safe_translates_replace_for_key_value_tables() -> None:
    sql = _pg_safe("INSERT OR REPLACE INTO credentials (key, value) VALUES (?, ?)")
    assert sql.startswith("INSERT INTO credentials")
    assert "ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value" in sql
    assert "?" not in sql


def test_upsert_sql_shape_per_backend(monkeypatch) -> None:
    monkeypatch.delenv("DATABASE_URL", raising=False)
    sqlite_sql = upsert_sql(
        "credentials", "key, value", conflict_target="key", update_columns=("value",)
    )
    assert sqlite_sql.startswith("INSERT OR REPLACE INTO credentials")

    monkeypatch.setenv("DATABASE_URL", "postgresql://u:p@db.example/apkg")
    pg_sql = upsert_sql(
        "credentials", "key, value", conflict_target="key", update_columns=("value",)
    )
    assert pg_sql.startswith("INSERT INTO credentials")
    assert "ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value" in pg_sql

    pg_ignore = upsert_sql("project_tags", "project_id, tag", conflict_target="project_id, tag")
    assert pg_ignore.endswith("ON CONFLICT (project_id, tag) DO NOTHING")
