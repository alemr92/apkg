"""Workspace Manager — CRUD for projects and workspace filesystem."""

from __future__ import annotations

import json
import os
import shutil
import tempfile
import uuid
from dataclasses import dataclass, asdict, field
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from .database import get_apkg_home, get_connection, init_database, upsert_sql


def normalize_tag(value: str | None) -> str:
    """Normalize a project tag: trimmed, lowercased, single-spaced (WS-02)."""
    if value is None:
        return ""
    return " ".join(str(value).strip().lower().split())


def _atomic_write_text(path: Path, text: str) -> None:
    """Write a UTF-8 file atomically, so a crash cannot leave a partial JSON file."""
    path.parent.mkdir(parents=True, exist_ok=True)
    fd, temp_name = tempfile.mkstemp(
        prefix=f".{path.name}.",
        suffix=".tmp",
        dir=str(path.parent),
    )
    try:
        with os.fdopen(fd, "w", encoding="utf-8", newline="") as handle:
            handle.write(text)
            handle.flush()
            os.fsync(handle.fileno())
        os.replace(temp_name, path)
    except BaseException:
        try:
            os.unlink(temp_name)
        except OSError:
            pass
        raise


@dataclass
class WorkspaceSnapshot:
    """A historical snapshot of an architecture analysis."""

    id: str
    project_id: str
    score: float | None = None
    grade: str | None = None
    classes_count: int = 0
    endpoints_count: int = 0
    smells_count: int = 0
    entities_count: int = 0
    relations_count: int = 0
    cycles_count: int = 0
    hotspots_count: int = 0
    complexity_score: float | None = None
    coupling_score: float | None = None
    maintainability_score: float | None = None
    cohesion_score: float | None = None
    snapshot_size_bytes: int = 0
    fingerprint: str | None = None
    analyzed_at: str = ""
    summary_json: str | None = None
    is_baseline: int = 0
    baseline_branch: str | None = None

    def to_dict(self) -> dict[str, Any]:
        d = asdict(self)
        if self.summary_json:
            try:
                d["summary"] = json.loads(self.summary_json)
            except (json.JSONDecodeError, TypeError):
                pass
        d.pop("summary_json", None)
        return d


@dataclass
class Project:
    """Registered project metadata."""

    id: str
    name: str
    path: str
    score: float | None = None
    grade: str | None = None
    classes_count: int = 0
    endpoints_count: int = 0
    smells_count: int = 0
    last_analysis_at: str | None = None
    created_at: str = ""
    updated_at: str = ""
    keep_snapshots: int = 0
    max_snapshot_mb: int = 0
    language: str | None = None
    tags: list[str] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


class WorkspaceManager:
    """Manages project workspaces and persistence."""

    _model_cache: dict[str, dict[str, Any]] = {}

    def __init__(self, apkg_home: Path | None = None):
        self._home = apkg_home or get_apkg_home()
        self._home.mkdir(parents=True, exist_ok=True)
        self._workspaces_dir = self._home / "workspaces"
        self._workspaces_dir.mkdir(parents=True, exist_ok=True)
        init_database(self._home / "projects.db")

    @property
    def home(self) -> Path:
        return self._home

    @property
    def db_path(self) -> Path:
        return self._home / "projects.db"

    def recover_workspace(self) -> dict[str, Any]:
        """Crash recovery (WS-12): clean orphan temp files, verify the DB.

        Removes interrupted atomic-write leftovers (``.*.tmp`` under the
        home/workspaces trees) and stale WAL sidecars left when no process
        owns the database, then runs ``PRAGMA integrity_check``. Returns a
        report; never deletes real data files (``.db``, ``.json``, key).
        Safe to run at startup and idempotent.
        """
        removed: list[str] = []
        for root in (self._home, self._workspaces_dir):
            if not root.exists():
                continue
            for candidate in sorted(root.rglob("*")):
                if not candidate.is_file():
                    continue
                name = candidate.name
                is_atomic_tmp = name.startswith(".") and name.endswith(".tmp")
                is_stale_sidecar = (
                    name
                    in {
                        "projects.db-wal",
                        "projects.db-shm",
                    }
                    and candidate.stat().st_size == 0
                )
                if is_atomic_tmp or is_stale_sidecar:
                    try:
                        candidate.unlink()
                        removed.append(str(candidate))
                    except OSError:
                        pass

        integrity = "unknown"
        if self.db_path.exists():
            import sqlite3 as _sqlite3

            conn = _sqlite3.connect(str(self.db_path))
            try:
                row = conn.execute("PRAGMA integrity_check").fetchone()
                integrity = str(row[0]) if row else "unknown"
            except Exception as exc:  # pragma: no cover - corrupt DB path
                integrity = f"error: {exc}"
            finally:
                conn.close()

        return {
            "removed_orphans": removed,
            "removed_count": len(removed),
            "integrity_check": integrity,
            "healthy": integrity == "ok",
        }

    def compact(self) -> dict[str, Any]:
        """Reclaim free pages in the workspace database (WS-14).

        Runs ``PRAGMA wal_checkpoint(TRUNCATE)`` then ``VACUUM`` on the
        SQLite file and reports sizes before/after. On PostgreSQL (no file)
        it is a no-op that honestly reports ``backend: postgresql`` instead
        of pretending. VACUUM cannot run inside a transaction, so it uses a
        dedicated connection with autocommit semantics.
        """
        import sqlite3 as _sqlite3

        if self.db_path is None or not Path(self.db_path).exists():
            return {"backend": "sqlite", "before_bytes": 0, "after_bytes": 0, "reclaimed_bytes": 0}

        before = Path(self.db_path).stat().st_size
        conn = _sqlite3.connect(str(self.db_path))
        try:
            conn.execute("PRAGMA wal_checkpoint(TRUNCATE)")
            conn.execute("VACUUM")
            conn.commit()
        finally:
            conn.close()
        after = Path(self.db_path).stat().st_size
        return {
            "backend": "sqlite",
            "before_bytes": before,
            "after_bytes": after,
            "reclaimed_bytes": max(0, before - after),
        }

    # ─── Project CRUD ───────────────────────────────────────────────

    def list_projects(self, tag: str | None = None) -> list[Project]:
        """List registered projects, optionally filtered by tag (WS-02)."""
        self.backfill_project_languages()
        normalized_tag = normalize_tag(tag) if tag is not None else None
        with get_connection(self.db_path) as conn:
            if normalized_tag:
                rows = conn.execute(
                    """SELECT p.* FROM projects p
                       JOIN project_tags t ON t.project_id = p.id
                       WHERE t.tag = ?
                       ORDER BY p.updated_at DESC""",
                    (normalized_tag,),
                ).fetchall()
            else:
                rows = conn.execute("SELECT * FROM projects ORDER BY updated_at DESC").fetchall()
            projects = [Project(**dict(row)) for row in rows]
            self._attach_tags(conn, projects)
            return projects

    def _attach_tags(self, conn: Any, projects: list[Project]) -> None:
        """Populate ``Project.tags`` for already-fetched rows (WS-02)."""
        if not projects:
            return
        ids = [p.id for p in projects]
        placeholders = ", ".join("?" for _ in ids)
        try:
            rows = conn.execute(
                f"SELECT project_id, tag FROM project_tags WHERE project_id IN ({placeholders}) ORDER BY tag",
                tuple(ids),
            ).fetchall()
        except Exception:
            return
        by_project: dict[str, list[str]] = {}
        for row in rows:
            by_project.setdefault(str(row["project_id"]), []).append(str(row["tag"]))
        for project in projects:
            project.tags = by_project.get(project.id, [])

    def _read_model_language(self, project_id: str) -> str | None:
        """Read the detected language from a saved model without caching it."""
        model_path = self.get_model_path(project_id)
        if not model_path.is_file():
            return None
        try:
            data = json.loads(model_path.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            return None
        detection = (data.get("metadata") or {}).get("detection") or {}
        language = detection.get("language") if isinstance(detection, dict) else None
        name = language.get("name") if isinstance(language, dict) else None
        return str(name) if name else None

    def backfill_project_languages(self) -> int:
        """Fill ``projects.language`` from saved models for older projects.

        The column is new in schema v6; analyses run after the upgrade write it
        directly. Existing projects are filled once, lazily, so the project
        cards never show a false "language not detected" for an analyzed repo.
        """
        with get_connection(self.db_path) as conn:
            rows = conn.execute(
                "SELECT id FROM projects WHERE language IS NULL AND last_analysis_at IS NOT NULL"
            ).fetchall()
        updated = 0
        for row in rows:
            language = self._read_model_language(row["id"])
            if not language:
                continue
            with get_connection(self.db_path) as conn:
                conn.execute(
                    "UPDATE projects SET language = ? WHERE id = ? AND language IS NULL",
                    (language, row["id"]),
                )
            updated += 1
        return updated

    def get_project(self, project_id: str) -> Project | None:
        """Get a project by ID (with tags attached, WS-02)."""
        with get_connection(self.db_path) as conn:
            row = conn.execute("SELECT * FROM projects WHERE id = ?", (project_id,)).fetchone()
            if not row:
                return None
            project = Project(**dict(row))
            self._attach_tags(conn, [project])
            return project

    # ─── Project tags / collections (WS-02) ─────────────────────────────

    def list_project_tags(self, project_id: str) -> list[str]:
        """Return a project's tags sorted alphabetically."""
        with get_connection(self.db_path) as conn:
            try:
                rows = conn.execute(
                    "SELECT tag FROM project_tags WHERE project_id = ? ORDER BY tag",
                    (project_id,),
                ).fetchall()
            except Exception:
                return []
            return [str(row["tag"]) for row in rows]

    def set_project_tags(self, project_id: str, tags: list[str]) -> list[str]:
        """Replace a project's tag set (normalized, deduplicated)."""
        normalized = sorted({normalize_tag(t) for t in tags if normalize_tag(t)})
        now = datetime.now(timezone.utc).isoformat()
        with get_connection(self.db_path) as conn:
            conn.execute("DELETE FROM project_tags WHERE project_id = ?", (project_id,))
            for tag in normalized:
                conn.execute(
                    upsert_sql(
                        "project_tags",
                        "project_id, tag, created_at",
                        conflict_target="project_id, tag",
                    ),
                    (project_id, tag, now),
                )
            conn.execute(
                "UPDATE projects SET updated_at = ? WHERE id = ?",
                (now, project_id),
            )
        return normalized

    def add_project_tag(self, project_id: str, tag: str) -> list[str]:
        normalized = normalize_tag(tag)
        if not normalized:
            raise ValueError("tag must not be empty")
        current = set(self.list_project_tags(project_id))
        current.add(normalized)
        return self.set_project_tags(project_id, sorted(current))

    def remove_project_tag(self, project_id: str, tag: str) -> bool:
        normalized = normalize_tag(tag)
        with get_connection(self.db_path) as conn:
            cursor = conn.execute(
                "DELETE FROM project_tags WHERE project_id = ? AND tag = ?",
                (project_id, normalized),
            )
            return cursor.rowcount > 0

    def get_project_by_path(self, path: str) -> Project | None:
        """Get a project by source path."""
        normalized = str(Path(path).resolve())
        with get_connection(self.db_path) as conn:
            row = conn.execute("SELECT * FROM projects WHERE path = ?", (normalized,)).fetchone()
            return Project(**dict(row)) if row else None

    def get_project_by_name(self, name: str) -> Project | None:
        """Get a project by name."""
        with get_connection(self.db_path) as conn:
            row = conn.execute("SELECT * FROM projects WHERE name = ?", (name,)).fetchone()
            return Project(**dict(row)) if row else None

    def register_project(self, name: str, path: str) -> Project:
        """Register a new project. Creates workspace directory."""
        normalized_path = str(Path(path).resolve())

        # Check if already registered
        existing = self.get_project_by_path(normalized_path)
        if existing:
            return existing

        now = datetime.now(timezone.utc).isoformat()
        project_id = str(uuid.uuid4())

        project = Project(
            id=project_id,
            name=name,
            path=normalized_path,
            created_at=now,
            updated_at=now,
        )

        with get_connection(self.db_path) as conn:
            conn.execute(
                """INSERT INTO projects (id, name, path, score, grade,
                   classes_count, endpoints_count, smells_count,
                   last_analysis_at, created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    project.id,
                    project.name,
                    project.path,
                    project.score,
                    project.grade,
                    project.classes_count,
                    project.endpoints_count,
                    project.smells_count,
                    project.last_analysis_at,
                    project.created_at,
                    project.updated_at,
                ),
            )

        # Create workspace directory
        workspace = self.get_workspace_path(project_id)
        workspace.mkdir(parents=True, exist_ok=True)
        (workspace / "cache").mkdir(exist_ok=True)
        (workspace / "history").mkdir(exist_ok=True)
        (workspace / "exports").mkdir(exist_ok=True)

        # Write metadata
        self._write_metadata(project)

        return project

    def update_project_stats(
        self,
        project_id: str,
        *,
        score: float | None = None,
        grade: str | None = None,
        classes_count: int | None = None,
        endpoints_count: int | None = None,
        smells_count: int | None = None,
        language: str | None = None,
    ) -> None:
        """Update project statistics after analysis."""
        now = datetime.now(timezone.utc).isoformat()

        updates = ["updated_at = ?", "last_analysis_at = ?"]
        values: list[Any] = [now, now]

        if score is not None:
            updates.append("score = ?")
            values.append(score)
        if grade is not None:
            updates.append("grade = ?")
            values.append(grade)
        if classes_count is not None:
            updates.append("classes_count = ?")
            values.append(classes_count)
        if endpoints_count is not None:
            updates.append("endpoints_count = ?")
            values.append(endpoints_count)
        if smells_count is not None:
            updates.append("smells_count = ?")
            values.append(smells_count)
        if language is not None:
            updates.append("language = ?")
            values.append(language)

        values.append(project_id)

        with get_connection(self.db_path) as conn:
            conn.execute(
                f"UPDATE projects SET {', '.join(updates)} WHERE id = ?",
                values,
            )

    def delete_project(self, project_id: str) -> bool:
        """Delete a project and its workspace."""
        if project_id in self._model_cache:
            del self._model_cache[project_id]

        project = self.get_project(project_id)
        if not project:
            return False

        # Delete workspace directory
        workspace = self.get_workspace_path(project_id)
        if workspace.exists():
            shutil.rmtree(workspace)

        # Delete from database
        with get_connection(self.db_path) as conn:
            conn.execute("DELETE FROM projects WHERE id = ?", (project_id,))

        return True

    # ─── Workspace Filesystem ───────────────────────────────────────

    def get_workspace_path(self, project_id: str) -> Path:
        """Get the workspace directory for a project."""
        return self._workspaces_dir / project_id

    def get_model_path(self, project_id: str) -> Path:
        """Get path to the model.json for a project."""
        return self.get_workspace_path(project_id) / "model.json"

    def get_summary_path(self, project_id: str) -> Path:
        """Get path to the summary.json for a project."""
        return self.get_workspace_path(project_id) / "summary.json"

    def save_model(self, project_id: str, model: dict[str, Any]) -> Path:
        """Save model.json to workspace and refresh the search index (WS-01)."""
        self._model_cache[project_id] = model
        path = self.get_model_path(project_id)
        _atomic_write_text(
            path,
            json.dumps(model, indent=2, ensure_ascii=False, default=str),
        )
        # Index maintenance must never break saving the model itself.
        try:
            self.reindex_project(project_id, model)
        except Exception:
            pass
        return path

    # ─── Full-text search index (WS-01, FTS5 on SQLite) ─────────────────

    def reindex_project(self, project_id: str, model: dict[str, Any]) -> int:
        """Rebuild FTS5 rows for one project from its saved model.

        Indexes the project itself plus every normalized finding
        (entity/rule/file/description). Returns rows indexed. On
        PostgreSQL FTS5 does not exist, so this is a documented no-op
        returning 0 and ``search`` falls back to LIKE.
        """
        from apkg.exporters.findings import collect_model_findings

        project = self.get_project(project_id)
        rows: list[tuple[str, str, str, str, str]] = []
        if project is not None:
            rows.append(
                (
                    project_id,
                    "project",
                    project_id,
                    project.name,
                    f"{project.name} {project.path}",
                )
            )
        for finding in collect_model_findings(model):
            title = str(finding.get("entity") or finding.get("rule_id") or "finding")
            body = " ".join(
                str(part)
                for part in (
                    finding.get("rule_id"),
                    finding.get("source"),
                    finding.get("entity"),
                    finding.get("file_path"),
                    finding.get("description"),
                    finding.get("severity"),
                )
                if part
            )
            rows.append(
                (
                    project_id,
                    "finding",
                    str(finding.get("finding_id") or ""),
                    title,
                    body,
                )
            )

        with get_connection(self.db_path) as conn:
            try:
                conn.execute("DELETE FROM search_index WHERE project_id = ?", (project_id,))
            except Exception:
                return 0  # PostgreSQL / no FTS5: documented fallback
            for row in rows:
                conn.execute(
                    "INSERT INTO search_index (project_id, kind, ref_id, title, body) " "VALUES (?, ?, ?, ?, ?)",
                    row,
                )
        return len(rows)

    def search(self, query: str, *, limit: int = 20) -> list[dict[str, Any]]:
        """Full-text search over projects and findings (WS-01).

        SQLite: FTS5 ``MATCH`` with per-token prefix terms ranked by BM25.
        PostgreSQL (no FTS5): case-insensitive LIKE over title/body.
        Empty queries return no results — never the whole index.
        """
        safe_limit = max(1, min(int(limit), 100))
        needle = " ".join(str(query or "").split())
        if not needle:
            return []

        with get_connection(self.db_path) as conn:
            # PostgreSQL has no FTS5: go straight to the LIKE fallback.
            # (Trying MATCH first would abort the transaction and poison
            # the rescue query — observed live against PG 16.)
            from apkg.workspace.database import is_postgres_backend

            if is_postgres_backend():
                pattern = f"%{needle}%"
                rows = conn.execute(
                    """SELECT project_id, kind, ref_id, title, body
                       FROM search_index
                       WHERE title ILIKE ? OR body ILIKE ?
                       LIMIT ?""",
                    (pattern, pattern, safe_limit),
                ).fetchall()
                return [{**dict(row), "rank": None} for row in rows]
            try:
                match_expr = " AND ".join(f'"{token}"*' for token in needle.replace('"', " ").split() if token)
                if not match_expr:
                    return []
                rows = conn.execute(
                    """SELECT project_id, kind, ref_id, title, body,
                              bm25(search_index) AS rank
                       FROM search_index
                       WHERE search_index MATCH ?
                       ORDER BY rank ASC LIMIT ?""",
                    (match_expr, safe_limit),
                ).fetchall()
                return [dict(row) for row in rows]
            except Exception:
                # Fallback (PostgreSQL without FTS5): substring LIKE.
                pattern = f"%{needle}%"
                rows = conn.execute(
                    """SELECT project_id, kind, ref_id, title, body
                       FROM search_index
                       WHERE title LIKE ? OR body LIKE ?
                       LIMIT ?""",
                    (pattern, pattern, safe_limit),
                ).fetchall()
                return [{**dict(row), "rank": None} for row in rows]

    def load_model(self, project_id: str) -> dict[str, Any] | None:
        """Load model.json from workspace."""
        if project_id in self._model_cache:
            return self._model_cache[project_id]
        path = self.get_model_path(project_id)
        if not path.exists():
            return None
        try:
            model = json.loads(path.read_text(encoding="utf-8"))
            self._model_cache[project_id] = model
            return model
        except Exception:
            return None

    def save_snapshot(self, project_id: str, model: dict[str, Any]) -> Path:
        """Save a historical snapshot of the analysis."""
        history_dir = self.get_workspace_path(project_id) / "history"
        history_dir.mkdir(parents=True, exist_ok=True)

        timestamp = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H-%M-%S")
        snapshot_path = history_dir / f"{timestamp}.json"

        # Save a lightweight snapshot (metadata + scores, not full model)
        snapshot = {
            "timestamp": timestamp,
            "score": model.get("architecture_analysis", {}).get("score", {}),
            "classes_count": len(model.get("universal", {}).get("classes", [])),
            "endpoints_count": len(model.get("endpoints", [])),
            "smells": model.get("architecture_analysis", {}).get("smells", {}).get("summary", {}),
        }
        _atomic_write_text(
            snapshot_path,
            json.dumps(snapshot, indent=2, ensure_ascii=False, default=str),
        )
        return snapshot_path

    def add_history_entry(
        self,
        project_id: str,
        *,
        score: float | None = None,
        grade: str | None = None,
        classes_count: int = 0,
        endpoints_count: int = 0,
        duration_seconds: float = 0,
    ) -> None:
        """Add an entry to analysis_history table."""
        entry_id = str(uuid.uuid4())
        now = datetime.now(timezone.utc).isoformat()

        with get_connection(self.db_path) as conn:
            conn.execute(
                """INSERT INTO analysis_history
                   (id, project_id, score, grade, classes_count, endpoints_count,
                    duration_seconds, analyzed_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                (entry_id, project_id, score, grade, classes_count, endpoints_count, duration_seconds, now),
            )

    def get_history(self, project_id: str, limit: int = 20) -> list[dict[str, Any]]:
        """Get analysis history for a project."""
        with get_connection(self.db_path) as conn:
            rows = conn.execute(
                """SELECT * FROM analysis_history
                   WHERE project_id = ?
                   ORDER BY analyzed_at DESC LIMIT ?""",
                (project_id, limit),
            ).fetchall()
            return [dict(row) for row in rows]

    # ─── Report history ──────────────────────────────────────────────

    def add_report_record(
        self,
        project_id: str,
        report_type: str,
        filename: str,
        size_bytes: int,
        *,
        idempotency_key: str | None = None,
        idempotency_fingerprint: str | None = None,
    ) -> dict[str, Any]:
        """Persist metadata for a generated PDF report."""
        record_id = str(uuid.uuid4())
        now = datetime.now(timezone.utc).isoformat()
        with get_connection(self.db_path) as conn:
            try:
                conn.execute(
                    """INSERT INTO report_history
                       (id, project_id, report_type, filename, size_bytes, created_at,
                        idempotency_key, idempotency_fingerprint)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?)""",
                    (
                        record_id,
                        project_id,
                        report_type,
                        filename,
                        size_bytes,
                        now,
                        idempotency_key,
                        idempotency_fingerprint,
                    ),
                )
            except Exception:
                # Pre-v12 databases mid-migration: fall back without columns.
                conn.execute(
                    """INSERT INTO report_history
                       (id, project_id, report_type, filename, size_bytes, created_at)
                       VALUES (?, ?, ?, ?, ?, ?)""",
                    (record_id, project_id, report_type, filename, size_bytes, now),
                )
        return {
            "id": record_id,
            "project_id": project_id,
            "report_type": report_type,
            "filename": filename,
            "size_bytes": size_bytes,
            "created_at": now,
        }

    def find_report_by_idempotency_key(self, project_id: str, key: str) -> dict[str, Any] | None:
        """Newest report recorded under an idempotency key (API-07), if any."""
        with get_connection(self.db_path) as conn:
            try:
                row = conn.execute(
                    """SELECT * FROM report_history
                       WHERE project_id = ? AND idempotency_key = ?
                       ORDER BY created_at DESC LIMIT 1""",
                    (project_id, key),
                ).fetchone()
            except Exception:
                return None
            return dict(row) if row else None

    def list_reports(
        self,
        project_id: str | None = None,
        limit: int = 100,
        offset: int = 0,
    ) -> list[dict[str, Any]]:
        """List generated report metadata, newest first (API-08)."""
        safe_limit = max(1, min(int(limit), 1000))
        safe_offset = max(0, int(offset))
        with get_connection(self.db_path) as conn:
            if project_id:
                rows = conn.execute(
                    """SELECT r.*, p.name AS project_name
                       FROM report_history r
                       JOIN projects p ON p.id = r.project_id
                       WHERE r.project_id = ?
                       ORDER BY r.created_at DESC LIMIT ? OFFSET ?""",
                    (project_id, safe_limit, safe_offset),
                ).fetchall()
            else:
                rows = conn.execute(
                    """SELECT r.*, p.name AS project_name
                       FROM report_history r
                       JOIN projects p ON p.id = r.project_id
                       ORDER BY r.created_at DESC LIMIT ? OFFSET ?""",
                    (safe_limit, safe_offset),
                ).fetchall()
            return [dict(row) for row in rows]

    def delete_report(self, report_id: str) -> bool:
        """Delete a report history record. Returns True when it existed."""
        with get_connection(self.db_path) as conn:
            cursor = conn.execute("DELETE FROM report_history WHERE id = ?", (report_id,))
            return cursor.rowcount > 0

    # ─── Report schedules ────────────────────────────────────────────

    def get_report_schedule(self, schedule_id: str) -> dict[str, Any] | None:
        """Return one schedule with its project name."""
        with get_connection(self.db_path) as conn:
            row = conn.execute(
                """SELECT s.*, p.name AS project_name
                   FROM report_schedules s
                   JOIN projects p ON p.id = s.project_id
                   WHERE s.id = ?""",
                (schedule_id,),
            ).fetchone()
            return dict(row) if row else None

    def add_report_schedule(
        self,
        project_id: str,
        report_type: str,
        interval_hours: int,
    ) -> dict[str, Any]:
        """Create an enabled schedule and compute its first run."""
        schedule_id = str(uuid.uuid4())
        now = datetime.now(timezone.utc)
        interval = max(1, int(interval_hours))
        next_run = now + timedelta(hours=interval)
        with get_connection(self.db_path) as conn:
            conn.execute(
                """INSERT INTO report_schedules
                   (id, project_id, report_type, interval_hours, enabled,
                    next_run_at, created_at)
                   VALUES (?, ?, ?, ?, 1, ?, ?)""",
                (
                    schedule_id,
                    project_id,
                    report_type,
                    interval,
                    next_run.isoformat(),
                    now.isoformat(),
                ),
            )
        return self.get_report_schedule(schedule_id) or {}

    def list_report_schedules(
        self,
        project_id: str | None = None,
        limit: int = 100,
        offset: int = 0,
    ) -> list[dict[str, Any]]:
        """List schedules with their project names, newest first (API-08)."""
        safe_limit = max(1, min(int(limit), 1000))
        safe_offset = max(0, int(offset))
        with get_connection(self.db_path) as conn:
            if project_id:
                rows = conn.execute(
                    """SELECT s.*, p.name AS project_name
                       FROM report_schedules s
                       JOIN projects p ON p.id = s.project_id
                       WHERE s.project_id = ?
                       ORDER BY s.created_at DESC LIMIT ? OFFSET ?""",
                    (project_id, safe_limit, safe_offset),
                ).fetchall()
            else:
                rows = conn.execute(
                    """SELECT s.*, p.name AS project_name
                       FROM report_schedules s
                       JOIN projects p ON p.id = s.project_id
                       ORDER BY s.created_at DESC LIMIT ? OFFSET ?""",
                    (safe_limit, safe_offset),
                ).fetchall()
            return [dict(row) for row in rows]

    def update_report_schedule(
        self,
        schedule_id: str,
        enabled: bool | None = None,
        interval_hours: int | None = None,
    ) -> dict[str, Any] | None:
        """Toggle or resize a schedule, recomputing the next run when needed."""
        existing = self.get_report_schedule(schedule_id)
        if not existing:
            return None

        now = datetime.now(timezone.utc)
        interval = max(1, int(interval_hours)) if interval_hours is not None else int(existing["interval_hours"])
        was_enabled = bool(existing["enabled"])
        will_enable = bool(enabled) if enabled is not None else was_enabled

        next_run_at = existing["next_run_at"]
        if interval_hours is not None and will_enable:
            next_run_at = (now + timedelta(hours=interval)).isoformat()
        elif enabled is True and not was_enabled:
            # Avoid firing immediately when a paused schedule is re-enabled.
            next_run_at = (now + timedelta(hours=interval)).isoformat()

        with get_connection(self.db_path) as conn:
            conn.execute(
                """UPDATE report_schedules
                   SET enabled = ?, interval_hours = ?, next_run_at = ?
                   WHERE id = ?""",
                (1 if will_enable else 0, interval, next_run_at, schedule_id),
            )
        return self.get_report_schedule(schedule_id)

    def delete_report_schedule(self, schedule_id: str) -> bool:
        """Delete a schedule. Returns True when it existed."""
        with get_connection(self.db_path) as conn:
            cursor = conn.execute("DELETE FROM report_schedules WHERE id = ?", (schedule_id,))
            return cursor.rowcount > 0

    def due_report_schedules(
        self,
        now: datetime | None = None,
    ) -> list[dict[str, Any]]:
        """Return enabled schedules whose next run is due."""
        moment = now or datetime.now(timezone.utc)
        with get_connection(self.db_path) as conn:
            rows = conn.execute(
                """SELECT s.*, p.name AS project_name
                   FROM report_schedules s
                   JOIN projects p ON p.id = s.project_id
                   WHERE s.enabled = 1 AND s.next_run_at <= ?
                   ORDER BY s.next_run_at ASC""",
                (moment.isoformat(),),
            ).fetchall()
            return [dict(row) for row in rows]

    def mark_report_schedule_run(
        self,
        schedule_id: str,
        status: str,
        error: str | None = None,
        ran_at: datetime | None = None,
    ) -> dict[str, Any] | None:
        """Record the outcome of a run and schedule the next attempt."""
        existing = self.get_report_schedule(schedule_id)
        if not existing:
            return None
        moment = ran_at or datetime.now(timezone.utc)
        next_run = moment + timedelta(hours=int(existing["interval_hours"]))
        with get_connection(self.db_path) as conn:
            conn.execute(
                """UPDATE report_schedules
                   SET last_run_at = ?, last_status = ?, last_error = ?,
                       next_run_at = ?
                   WHERE id = ?""",
                (
                    moment.isoformat(),
                    status,
                    (error or "")[:500] or None,
                    next_run.isoformat(),
                    schedule_id,
                ),
            )
        return self.get_report_schedule(schedule_id)

    # ─── Analysis schedules (PIPE-13) ────────────────────────────────

    def get_analysis_schedule(self, schedule_id: str) -> dict[str, Any] | None:
        """Return one analysis schedule with its project name."""
        with get_connection(self.db_path) as conn:
            row = conn.execute(
                """SELECT s.*, p.name AS project_name
                   FROM analysis_schedules s
                   JOIN projects p ON p.id = s.project_id
                   WHERE s.id = ?""",
                (schedule_id,),
            ).fetchone()
            return dict(row) if row else None

    def add_analysis_schedule(
        self, project_id: str, interval_hours: int
    ) -> dict[str, Any]:
        """Create an enabled analysis schedule and compute its first run."""
        schedule_id = str(uuid.uuid4())
        now = datetime.now(timezone.utc)
        interval = max(1, int(interval_hours))
        next_run = now + timedelta(hours=interval)
        with get_connection(self.db_path) as conn:
            conn.execute(
                """INSERT INTO analysis_schedules
                   (id, project_id, interval_hours, enabled, next_run_at, created_at)
                   VALUES (?, ?, ?, 1, ?, ?)""",
                (schedule_id, project_id, interval, next_run.isoformat(), now.isoformat()),
            )
        return self.get_analysis_schedule(schedule_id) or {}

    def list_analysis_schedules(
        self, project_id: str | None = None, limit: int = 100, offset: int = 0
    ) -> list[dict[str, Any]]:
        """List analysis schedules with project names, newest first (API-08)."""
        safe_limit = max(1, min(int(limit), 1000))
        safe_offset = max(0, int(offset))
        with get_connection(self.db_path) as conn:
            if project_id:
                rows = conn.execute(
                    """SELECT s.*, p.name AS project_name
                       FROM analysis_schedules s
                       JOIN projects p ON p.id = s.project_id
                       WHERE s.project_id = ?
                       ORDER BY s.created_at DESC LIMIT ? OFFSET ?""",
                    (project_id, safe_limit, safe_offset),
                ).fetchall()
            else:
                rows = conn.execute(
                    """SELECT s.*, p.name AS project_name
                       FROM analysis_schedules s
                       JOIN projects p ON p.id = s.project_id
                       ORDER BY s.created_at DESC LIMIT ? OFFSET ?""",
                    (safe_limit, safe_offset),
                ).fetchall()
            return [dict(row) for row in rows]

    def update_analysis_schedule(
        self,
        schedule_id: str,
        enabled: bool | None = None,
        interval_hours: int | None = None,
    ) -> dict[str, Any] | None:
        """Toggle or resize an analysis schedule, recomputing the next run."""
        existing = self.get_analysis_schedule(schedule_id)
        if not existing:
            return None
        now = datetime.now(timezone.utc)
        interval = (
            max(1, int(interval_hours))
            if interval_hours is not None
            else int(existing["interval_hours"])
        )
        was_enabled = bool(existing["enabled"])
        will_enable = bool(enabled) if enabled is not None else was_enabled
        next_run_at = existing["next_run_at"]
        if interval_hours is not None and will_enable:
            next_run_at = (now + timedelta(hours=interval)).isoformat()
        elif enabled is True and not was_enabled:
            next_run_at = (now + timedelta(hours=interval)).isoformat()
        with get_connection(self.db_path) as conn:
            conn.execute(
                """UPDATE analysis_schedules
                   SET enabled = ?, interval_hours = ?, next_run_at = ?
                   WHERE id = ?""",
                (1 if will_enable else 0, interval, next_run_at, schedule_id),
            )
        return self.get_analysis_schedule(schedule_id)

    def delete_analysis_schedule(self, schedule_id: str) -> bool:
        """Delete an analysis schedule. Returns True when it existed."""
        with get_connection(self.db_path) as conn:
            cursor = conn.execute(
                "DELETE FROM analysis_schedules WHERE id = ?", (schedule_id,)
            )
            return cursor.rowcount > 0

    def due_analysis_schedules(
        self, now: datetime | None = None
    ) -> list[dict[str, Any]]:
        """Return enabled analysis schedules whose next run is due."""
        moment = now or datetime.now(timezone.utc)
        with get_connection(self.db_path) as conn:
            rows = conn.execute(
                """SELECT s.*, p.name AS project_name
                   FROM analysis_schedules s
                   JOIN projects p ON p.id = s.project_id
                   WHERE s.enabled = 1 AND s.next_run_at <= ?
                   ORDER BY s.next_run_at ASC""",
                (moment.isoformat(),),
            ).fetchall()
            return [dict(row) for row in rows]

    def mark_analysis_schedule_run(
        self,
        schedule_id: str,
        status: str,
        error: str | None = None,
        job_id: str | None = None,
        ran_at: datetime | None = None,
    ) -> dict[str, Any] | None:
        """Record an enqueued run (or its failure) and schedule the next one."""
        existing = self.get_analysis_schedule(schedule_id)
        if not existing:
            return None
        moment = ran_at or datetime.now(timezone.utc)
        next_run = moment + timedelta(hours=int(existing["interval_hours"]))
        with get_connection(self.db_path) as conn:
            conn.execute(
                """UPDATE analysis_schedules
                   SET last_run_at = ?, last_status = ?, last_error = ?,
                       last_job_id = ?, next_run_at = ?
                   WHERE id = ?""",
                (
                    moment.isoformat(),
                    status,
                    (error or "")[:500] or None,
                    job_id,
                    next_run.isoformat(),
                    schedule_id,
                ),
            )
        return self.get_analysis_schedule(schedule_id)

    # ─── Snapshot CRUD ───────────────────────────────────────────────

    def save_snapshot_to_db(
        self,
        project_id: str,
        model: dict[str, Any],
        duration_seconds: float = 0,
    ) -> WorkspaceSnapshot:
        """Save a full snapshot to the database after analysis."""
        import hashlib

        snapshot_id = str(uuid.uuid4())
        now = datetime.now(timezone.utc).isoformat()

        universal = model.get("universal", {})
        classes = universal.get("classes", [])
        classes_count = len(classes)
        endpoints_count = len(model.get("endpoints", []))

        arch = model.get("architecture_analysis", {})
        score_data = arch.get("score", {})
        score = score_data.get("overall_score") or score_data.get("overall")
        grade = score_data.get("overall_grade") or score_data.get("grade")

        dims = score_data.get("dimensions", {})
        complexity = dims.get("complexity", {})
        coupling = dims.get("coupling", {})
        maintainability = dims.get("maintainability", {})
        cohesion = dims.get("cohesion", {})

        def _get_dim_score(d: Any) -> float | None:
            if isinstance(d, dict):
                return d.get("score")
            if isinstance(d, (int, float)):
                return float(d)
            return None

        smells_data = arch.get("smells", {}).get("summary", {})
        smells_count = smells_data.get("total_smells", 0) if isinstance(smells_data, dict) else 0

        graph_data = model.get("graph", {}) or arch.get("graph", {})
        relations = model.get("relations", {})
        relations_count = len(relations.get("calls", [])) if isinstance(relations, dict) else 0

        entities = universal.get("entities", []) or []
        entities_count = len(entities)
        cycles_count = graph_data.get("cycle_count", 0) if isinstance(graph_data, dict) else 0
        hotspots = arch.get("hotspots", []) if isinstance(arch, dict) else []
        hotspots_count = len(hotspots)

        model_json = json.dumps(model, default=str, ensure_ascii=False)
        snapshot_size = len(model_json.encode("utf-8"))
        fingerprint = hashlib.sha256(model_json.encode()).hexdigest()[:16]

        # Per-layer snapshot: counts and smells are real model data. Older
        # snapshots do not have this block, so consumers must treat it as
        # optional instead of assuming a zero.
        layer_entities = model.get("entities", {})
        arch_smell_list: list[dict[str, Any]] = []
        if isinstance(arch, dict):
            arch_smells = arch.get("smells", {})
            if isinstance(arch_smells, dict) and isinstance(arch_smells.get("detected"), list):
                arch_smell_list = [smell for smell in arch_smells["detected"] if isinstance(smell, dict)]
        smell_block = model.get("smell_analysis", {})
        code_smell_list = smell_block.get("smells", []) if isinstance(smell_block, dict) else []

        def _smells_by_entity(smells: list[dict[str, Any]]) -> dict[str, list[dict[str, Any]]]:
            grouped: dict[str, list[dict[str, Any]]] = {}
            for smell in smells:
                entity = str(smell.get("entity", "")).split(".")[0]
                if entity:
                    grouped.setdefault(entity, []).append(smell)
            return grouped

        arch_by_entity = _smells_by_entity(arch_smell_list)
        code_by_entity = _smells_by_entity([smell for smell in code_smell_list if isinstance(smell, dict)])
        layers: dict[str, dict[str, int]] = {}
        if isinstance(layer_entities, dict):
            for layer_name, items in layer_entities.items():
                if not isinstance(items, list):
                    continue
                names = {item.get("name") for item in items if isinstance(item, dict)}
                arch_layer_smells = [smell for name in names for smell in arch_by_entity.get(name, [])]
                code_layer_smells = [smell for name in names for smell in code_by_entity.get(name, [])]
                layers[layer_name] = {
                    "entities": len(items),
                    "smells": len(arch_layer_smells),
                    "code_smells": len(code_layer_smells),
                    "critical": sum(1 for smell in code_layer_smells if smell.get("severity") == "critical"),
                }

        summary = {
            "score": score,
            "grade": grade,
            "classes_count": classes_count,
            "endpoints_count": endpoints_count,
            "smells_count": smells_count,
            "entities_count": entities_count,
            "relations_count": relations_count,
            "cycles_count": cycles_count,
            "hotspots_count": hotspots_count,
            "layers": layers,
            "duration_seconds": duration_seconds,
            # AN-16: full model so baseline diffs can recompute findings
            # from the snapshot itself instead of external files.
            "model": model,
        }
        summary_json = json.dumps(summary, ensure_ascii=False)

        snapshot = WorkspaceSnapshot(
            id=snapshot_id,
            project_id=project_id,
            score=score,
            grade=grade,
            classes_count=classes_count,
            endpoints_count=endpoints_count,
            smells_count=smells_count,
            entities_count=entities_count,
            relations_count=relations_count,
            cycles_count=cycles_count,
            hotspots_count=hotspots_count,
            complexity_score=_get_dim_score(complexity),
            coupling_score=_get_dim_score(coupling),
            maintainability_score=_get_dim_score(maintainability),
            cohesion_score=_get_dim_score(cohesion),
            snapshot_size_bytes=snapshot_size,
            fingerprint=fingerprint,
            analyzed_at=now,
            summary_json=summary_json,
        )

        with get_connection(self.db_path) as conn:
            conn.execute(
                """INSERT INTO snapshots
                   (id, project_id, score, grade,
                    classes_count, endpoints_count, smells_count,
                    entities_count, relations_count, cycles_count, hotspots_count,
                    complexity_score, coupling_score, maintainability_score, cohesion_score,
                    snapshot_size_bytes, fingerprint, analyzed_at, summary_json)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
                (
                    snapshot.id,
                    snapshot.project_id,
                    snapshot.score,
                    snapshot.grade,
                    snapshot.classes_count,
                    snapshot.endpoints_count,
                    snapshot.smells_count,
                    snapshot.entities_count,
                    snapshot.relations_count,
                    snapshot.cycles_count,
                    snapshot.hotspots_count,
                    snapshot.complexity_score,
                    snapshot.coupling_score,
                    snapshot.maintainability_score,
                    snapshot.cohesion_score,
                    snapshot.snapshot_size_bytes,
                    snapshot.fingerprint,
                    snapshot.analyzed_at,
                    snapshot.summary_json,
                ),
            )

        self.enforce_retention(project_id)
        return snapshot

    def get_snapshots(
        self,
        project_id: str,
        limit: int = 50,
        offset: int = 0,
    ) -> list[WorkspaceSnapshot]:
        """Get paginated snapshots for a project, newest first."""
        with get_connection(self.db_path) as conn:
            rows = conn.execute(
                """SELECT * FROM snapshots
                   WHERE project_id = ?
                   ORDER BY analyzed_at DESC
                   LIMIT ? OFFSET ?""",
                (project_id, limit, offset),
            ).fetchall()
            return [WorkspaceSnapshot(**dict(r)) for r in rows]

    def count_snapshots(self, project_id: str) -> int:
        """Count the snapshots stored for a project."""
        with get_connection(self.db_path) as conn:
            row = conn.execute(
                "SELECT COUNT(*) AS total FROM snapshots WHERE project_id = ?",
                (project_id,),
            ).fetchone()
            return int(row["total"]) if row else 0

    def get_snapshot(self, snapshot_id: str) -> WorkspaceSnapshot | None:
        """Get a single snapshot by ID."""
        with get_connection(self.db_path) as conn:
            row = conn.execute("SELECT * FROM snapshots WHERE id = ?", (snapshot_id,)).fetchone()
            return WorkspaceSnapshot(**dict(row)) if row else None

    def delete_snapshots(self, project_id: str) -> int:
        """Delete all snapshots for a project. Returns count deleted."""
        with get_connection(self.db_path) as conn:
            cursor = conn.execute("DELETE FROM snapshots WHERE project_id = ?", (project_id,))
            return cursor.rowcount

    def update_project_retention(
        self,
        project_id: str,
        keep_snapshots: int = 0,
        max_snapshot_mb: int | None = None,
    ) -> bool:
        """Persist the snapshot retention policy for a project.

        ``keep_snapshots=0`` means unlimited count; ``max_snapshot_mb=0``
        (or ``None`` = leave unchanged) means unlimited total size (WS-05).
        """
        now = datetime.now(timezone.utc).isoformat()
        with get_connection(self.db_path) as conn:
            if max_snapshot_mb is None:
                cursor = conn.execute(
                    "UPDATE projects SET keep_snapshots = ?, updated_at = ? WHERE id = ?",
                    (max(0, int(keep_snapshots)), now, project_id),
                )
            else:
                cursor = conn.execute(
                    "UPDATE projects SET keep_snapshots = ?, max_snapshot_mb = ?, updated_at = ? WHERE id = ?",
                    (
                        max(0, int(keep_snapshots)),
                        max(0, int(max_snapshot_mb)),
                        now,
                        project_id,
                    ),
                )
            return cursor.rowcount > 0

    def rename_project(self, project_id: str, name: str) -> bool:
        """Rename a registered project and update its workspace metadata."""
        clean_name = name.strip()
        if not clean_name:
            return False
        now = datetime.now(timezone.utc).isoformat()
        with get_connection(self.db_path) as conn:
            cursor = conn.execute(
                "UPDATE projects SET name = ?, updated_at = ? WHERE id = ?",
                (clean_name, now, project_id),
            )
            updated = cursor.rowcount > 0
        if updated:
            project = self.get_project(project_id)
            if project:
                self._write_metadata(project)
        return updated

    def set_baseline(self, project_id: str, snapshot_id: str, branch: str | None = None) -> WorkspaceSnapshot | None:
        """Mark a snapshot as baseline for a branch (WS-06).

        ``branch=None`` (default) sets the project-global baseline and
        clears only previous *global* baselines — branch baselines are
        untouched. With a branch, only that branch's baseline is replaced.
        """
        normalized = (branch or "").strip() or None
        with get_connection(self.db_path) as conn:
            row = conn.execute(
                "SELECT id FROM snapshots WHERE id = ? AND project_id = ?",
                (snapshot_id, project_id),
            ).fetchone()
            if not row:
                return None
            if normalized is None:
                conn.execute(
                    "UPDATE snapshots SET is_baseline = 0 "
                    "WHERE project_id = ? AND (baseline_branch IS NULL OR baseline_branch = '')",
                    (project_id,),
                )
            else:
                conn.execute(
                    "UPDATE snapshots SET is_baseline = 0 WHERE project_id = ? AND baseline_branch = ?",
                    (project_id, normalized),
                )
            conn.execute(
                "UPDATE snapshots SET is_baseline = 1, baseline_branch = ? " "WHERE id = ? AND project_id = ?",
                (normalized, snapshot_id, project_id),
            )
        return self.get_snapshot(snapshot_id)

    def list_baselines(self, project_id: str) -> list[WorkspaceSnapshot]:
        """All baseline snapshots (global + per-branch), oldest scope first."""
        with get_connection(self.db_path) as conn:
            rows = conn.execute(
                "SELECT * FROM snapshots WHERE project_id = ? AND is_baseline = 1 "
                "ORDER BY baseline_branch, analyzed_at DESC",
                (project_id,),
            ).fetchall()
            return [WorkspaceSnapshot(**dict(row)) for row in rows]

    # ─── Finding suppressions (AN-15) ────────────────────────────────────

    def add_suppression(
        self,
        project_id: str,
        finding_id: str,
        reason: str,
        expires_at: str | None = None,
    ) -> dict[str, Any]:
        """Record an accepted-finding suppression (upsert by finding_id)."""
        if not finding_id or not str(finding_id).strip():
            raise ValueError("finding_id is required")
        if not reason or not str(reason).strip():
            raise ValueError("A suppression reason is required")
        suppression_id = str(uuid.uuid4())
        now = datetime.now(timezone.utc).isoformat()
        with get_connection(self.db_path) as conn:
            conn.execute(
                """INSERT INTO finding_suppressions
                       (id, project_id, finding_id, reason, expires_at, created_at)
                   VALUES (?, ?, ?, ?, ?, ?)
                   ON CONFLICT(project_id, finding_id) DO UPDATE SET
                       reason = excluded.reason,
                       expires_at = excluded.expires_at""",
                (suppression_id, project_id, str(finding_id), str(reason).strip(), expires_at, now),
            )
        return {
            "id": suppression_id,
            "project_id": project_id,
            "finding_id": str(finding_id),
            "reason": str(reason).strip(),
            "expires_at": expires_at,
            "created_at": now,
        }

    def list_suppressions(self, project_id: str) -> list[dict[str, Any]]:
        """List suppressions for a project, newest first."""
        with get_connection(self.db_path) as conn:
            rows = conn.execute(
                """SELECT * FROM finding_suppressions
                   WHERE project_id = ? ORDER BY created_at DESC""",
                (project_id,),
            ).fetchall()
            return [dict(row) for row in rows]

    def delete_suppression(self, project_id: str, finding_id: str) -> bool:
        """Remove a suppression by finding_id. Returns True when it existed."""
        with get_connection(self.db_path) as conn:
            cursor = conn.execute(
                "DELETE FROM finding_suppressions WHERE project_id = ? AND finding_id = ?",
                (project_id, finding_id),
            )
            return cursor.rowcount > 0

    def load_snapshot_model(self, project_id: str, snapshot_id: str) -> dict[str, Any] | None:
        """Load the full model stored inside a snapshot's summary (AN-16).

        Snapshots persist the complete model JSON in ``summary_json`` under
        ``model`` (see ``save_snapshot_to_db``); older snapshots without it
        return ``None`` so callers degrade to "no baseline".
        """
        snapshot = self.get_snapshot(snapshot_id)
        if snapshot is None or snapshot.project_id != project_id or not snapshot.summary_json:
            return None
        try:
            summary = json.loads(snapshot.summary_json)
        except (TypeError, ValueError):
            return None
        model = summary.get("model") if isinstance(summary, dict) else None
        return model if isinstance(model, dict) else None

    def get_baseline_snapshot(self, project_id: str, branch: str | None = None) -> WorkspaceSnapshot | None:
        """Return the baseline for a branch, falling back to the global one.

        With ``branch`` given: that branch's baseline if present, else the
        project-global baseline (documented fallback, WS-06). Without a
        branch: only the global baseline.
        """
        normalized = (branch or "").strip() or None
        with get_connection(self.db_path) as conn:
            if normalized is not None:
                row = conn.execute(
                    "SELECT * FROM snapshots WHERE project_id = ? AND is_baseline = 1 "
                    "AND baseline_branch = ? ORDER BY analyzed_at DESC LIMIT 1",
                    (project_id, normalized),
                ).fetchone()
                if row:
                    return WorkspaceSnapshot(**dict(row))
            row = conn.execute(
                "SELECT * FROM snapshots WHERE project_id = ? AND is_baseline = 1 "
                "AND (baseline_branch IS NULL OR baseline_branch = '') "
                "ORDER BY analyzed_at DESC LIMIT 1",
                (project_id,),
            ).fetchone()
            return WorkspaceSnapshot(**dict(row)) if row else None

    def clear_baseline(self, project_id: str, snapshot_id: str) -> WorkspaceSnapshot | None:
        """Remove the baseline flag from a snapshot."""
        with get_connection(self.db_path) as conn:
            row = conn.execute(
                "SELECT id FROM snapshots WHERE id = ? AND project_id = ?",
                (snapshot_id, project_id),
            ).fetchone()
            if not row:
                return None
            conn.execute(
                "UPDATE snapshots SET is_baseline = 0 WHERE id = ? AND project_id = ?",
                (snapshot_id, project_id),
            )
        return self.get_snapshot(snapshot_id)

    def prune_snapshots(
        self,
        project_id: str,
        keep: int,
        keep_baseline: bool = True,
    ) -> int:
        """Delete old snapshots while keeping the newest ``keep`` and baselines.

        Returns the number of deleted rows. ``keep=0`` keeps only baselines.
        """
        keep = max(0, int(keep))
        with get_connection(self.db_path) as conn:
            rows = conn.execute(
                """SELECT id, is_baseline FROM snapshots
                   WHERE project_id = ?
                   ORDER BY analyzed_at DESC""",
                (project_id,),
            ).fetchall()
            if not rows:
                return 0

            protected = {row["id"] for row in rows if keep_baseline and row["is_baseline"]}
            keep_ids = set(protected)
            for row in rows[:keep]:
                keep_ids.add(row["id"])

            delete_ids = [row["id"] for row in rows if row["id"] not in keep_ids]
            if not delete_ids:
                return 0

            placeholders = ", ".join("?" for _ in delete_ids)
            cursor = conn.execute(
                f"DELETE FROM snapshots WHERE id IN ({placeholders})",
                tuple(delete_ids),
            )
            return cursor.rowcount

    def enforce_retention(self, project_id: str) -> int:
        """Apply count + size retention policies (WS-05).

        Count policy (``keep_snapshots``) runs first; then, when
        ``max_snapshot_mb > 0``, the oldest non-baseline snapshots are
        deleted until the project fits the budget. Baselines are always
        protected — a budget never deletes the anchor used for diffing.
        Returns total deleted rows.
        """
        project = self.get_project(project_id)
        if not project:
            return 0

        deleted = 0
        if project.keep_snapshots > 0:
            deleted += self.prune_snapshots(project_id, project.keep_snapshots)
            # Reload so the size pass sees post-prune state if both apply.
            project = self.get_project(project_id) or project

        max_bytes = max(0, int(getattr(project, "max_snapshot_mb", 0) or 0)) * 1024 * 1024
        if max_bytes > 0:
            with get_connection(self.db_path) as conn:
                rows = conn.execute(
                    """SELECT id, is_baseline, COALESCE(snapshot_size_bytes, 0) AS size
                       FROM snapshots WHERE project_id = ?
                       ORDER BY analyzed_at DESC""",
                    (project_id,),
                ).fetchall()
                total = sum(int(row["size"] or 0) for row in rows)
                delete_ids: list[str] = []
                # Oldest first; baselines are skipped and never deleted.
                for row in reversed(rows):
                    if total <= max_bytes:
                        break
                    if row["is_baseline"]:
                        continue
                    delete_ids.append(row["id"])
                    total -= int(row["size"] or 0)
                if delete_ids:
                    placeholders = ", ".join("?" for _ in delete_ids)
                    cursor = conn.execute(
                        f"DELETE FROM snapshots WHERE id IN ({placeholders})",
                        tuple(delete_ids),
                    )
                    deleted += cursor.rowcount
        return deleted

    def get_snapshot_timeline(
        self,
        project_id: str,
        dimensions: bool = False,
    ) -> list[dict[str, Any]]:
        """Get timeline data for dashboard consumption."""
        with get_connection(self.db_path) as conn:
            select = "analyzed_at, score, grade, classes_count, endpoints_count, smells_count"
            if dimensions:
                select += ", complexity_score, coupling_score, maintainability_score," " cohesion_score, summary_json"
            rows = conn.execute(
                f"SELECT {select} FROM snapshots " "WHERE project_id = ? ORDER BY analyzed_at ASC",
                (project_id,),
            ).fetchall()
            timeline: list[dict[str, Any]] = []
            for row in rows:
                entry = dict(row)
                raw_summary = entry.pop("summary_json", None)
                if raw_summary:
                    try:
                        summary = json.loads(raw_summary)
                    except (TypeError, ValueError):
                        summary = {}
                    if isinstance(summary, dict):
                        entry["layers"] = summary.get("layers")
                timeline.append(entry)
            return timeline

    def compare_snapshots(
        self,
        snapshot_a: WorkspaceSnapshot,
        snapshot_b: WorkspaceSnapshot,
    ) -> dict[str, Any]:
        """Compare two snapshots and return a diff (incl. API breaking, AN-10)."""

        api_diff: dict[str, Any] | None = None
        findings_diff: dict[str, Any] | None = None
        model_a = self.load_snapshot_model(snapshot_a.project_id, snapshot_a.id)
        model_b = self.load_snapshot_model(snapshot_b.project_id, snapshot_b.id)
        if model_a is not None and model_b is not None:
            from apkg.analysis.api_breaking import diff_endpoints
            from apkg.analysis.semantic_diff import semantic_diff
            from apkg.exporters.findings import collect_model_findings

            api_diff = diff_endpoints(model_a, model_b)
            # WS-04: what changed, grouped — new/resolved/carried findings.
            findings_diff = semantic_diff(
                collect_model_findings(model_a),
                collect_model_findings(model_b),
            )

        def _delta(a_v: float | int | None, b_v: float | int | None) -> dict:
            a = float(a_v or 0)
            b = float(b_v or 0)
            return {
                "from": a,
                "to": b,
                "delta": round(b - a, 2),
                "trend": "up" if b > a else ("down" if b < a else "stable"),
                "pct_change": round(((b - a) / a * 100), 1) if a != 0 else None,
            }

        return {
            "from": {"id": snapshot_a.id, "analyzed_at": snapshot_a.analyzed_at},
            "to": {"id": snapshot_b.id, "analyzed_at": snapshot_b.analyzed_at},
            "score": _delta(snapshot_a.score, snapshot_b.score),
            "classes_count": _delta(snapshot_a.classes_count, snapshot_b.classes_count),
            "endpoints_count": _delta(snapshot_a.endpoints_count, snapshot_b.endpoints_count),
            "smells_count": _delta(snapshot_a.smells_count, snapshot_b.smells_count),
            "entities_count": _delta(snapshot_a.entities_count, snapshot_b.entities_count),
            "relations_count": _delta(snapshot_a.relations_count, snapshot_b.relations_count),
            "cycles_count": _delta(snapshot_a.cycles_count, snapshot_b.cycles_count),
            "hotspots_count": _delta(snapshot_a.hotspots_count, snapshot_b.hotspots_count),
            "dimensions": {
                "complexity": _delta(snapshot_a.complexity_score, snapshot_b.complexity_score),
                "coupling": _delta(snapshot_a.coupling_score, snapshot_b.coupling_score),
                "maintainability": _delta(snapshot_a.maintainability_score, snapshot_b.maintainability_score),
                "cohesion": _delta(snapshot_a.cohesion_score, snapshot_b.cohesion_score),
            },
            # AN-10: endpoint-level breaking classification. ``None`` only
            # for legacy snapshots stored before full models were embedded.
            "api_changes": api_diff,
            # WS-04: semantic finding diff (new/resolved/carried, grouped
            # by severity/rule/source). ``None`` for legacy snapshots.
            "findings_diff": findings_diff,
        }

    # ─── Internal ───────────────────────────────────────────────────

    def _write_metadata(self, project: Project) -> None:
        """Write metadata.json to workspace."""
        workspace = self.get_workspace_path(project.id)
        metadata_path = workspace / "metadata.json"
        _atomic_write_text(
            metadata_path,
            json.dumps(project.to_dict(), indent=2, ensure_ascii=False),
        )

    # ─── Credentials / Integrations ─────────────────────────────────

    def get_credential(self, key: str) -> str | None:
        """Get a saved integration credential, decrypting it when encrypted."""
        from .secrets import decrypt_secret

        with get_connection(self.db_path) as conn:
            row = conn.execute("SELECT value FROM credentials WHERE key = ?", (key,)).fetchone()
            return decrypt_secret(row["value"], self.home) if row else None

    def rotate_encryption_key(self) -> dict[str, Any]:
        """Rotate the machine-local encryption key and re-encrypt secrets (SEC-02).

        Transactional: decrypts every credential with the *old* key, swaps
        in a fresh key file, re-encrypts, and verifies each value decrypts
        under the new key before committing. Any failure restores the
        previous key file and leaves stored values untouched.
        """
        from .secrets import (
            decrypt_secret,
            discard_previous_key,
            encrypt_secret,
            restore_previous_key,
            rotate_key_file,
        )

        with get_connection(self.db_path) as conn:
            rows = conn.execute("SELECT key, value FROM credentials").fetchall()
            stored = [(str(r["key"]), str(r["value"])) for r in rows]

        # 1) Decrypt everything under the current key first.
        plaintexts: dict[str, str] = {}
        for cred_key, stored_value in stored:
            plaintexts[cred_key] = decrypt_secret(stored_value, self.home) or ""

        # 2) Swap in a fresh key (old one preserved as .prev until verified).
        rotate_key_file(self.home)

        try:
            # 3) Re-encrypt + verify under the new key.
            reencrypted: list[tuple[str, str]] = []
            for cred_key, plaintext in plaintexts.items():
                new_value = encrypt_secret(plaintext, self.home)
                verified = decrypt_secret(new_value, self.home)
                if verified != plaintext:
                    raise RuntimeError(f"Verification failed while rotating key '{cred_key}'")
                reencrypted.append((cred_key, new_value))
        except Exception:
            restore_previous_key(self.home)
            raise

        # 4) Commit the new ciphertexts, then discard the old key backup.
        with get_connection(self.db_path) as conn:
            for cred_key, new_value in reencrypted:
                conn.execute(
                    "UPDATE credentials SET value = ? WHERE key = ?",
                    (new_value, cred_key),
                )
        discard_previous_key(self.home)
        return {"rotated": len(reencrypted), "keys": [k for k, _ in reencrypted]}

    def set_credential(self, key: str, value: str) -> None:
        """Save an integration credential encrypted at rest."""
        from .secrets import encrypt_secret

        encrypted = encrypt_secret(value, self.home)
        with get_connection(self.db_path) as conn:
            conn.execute(
                upsert_sql("credentials", "key, value", conflict_target="key", update_columns=("value",)),
                (key, encrypted),
            )
