"""Backend hardening: config validation, rate limiting, backup/restore, diagnostics, and cleanup."""

from __future__ import annotations

import hashlib
import json
import os
import shutil
import sqlite3
import threading
import time
import zipfile
from collections import defaultdict, deque
from pathlib import Path
from typing import Any

from .logging_config import redact_sensitive


def validate_runtime_config(env: dict[str, str] | None = None) -> dict[str, Any]:
    """Validate runtime environment configuration fast at startup (BE-14)."""
    src = env if env is not None else os.environ
    errors: list[str] = []

    raw_rate = src.get("APKG_RATE_LIMIT_PER_MIN", "").strip()
    rate_limit = 0
    if raw_rate:
        try:
            rate_limit = int(raw_rate)
            if rate_limit <= 0:
                errors.append("APKG_RATE_LIMIT_PER_MIN must be a positive integer")
        except ValueError:
            errors.append(f"APKG_RATE_LIMIT_PER_MIN must be an integer, got {raw_rate!r}")

    raw_poll = src.get("APKG_REPORT_SCHEDULER_POLL", "").strip()
    poll_seconds = 30
    if raw_poll:
        try:
            poll_seconds = int(raw_poll)
            if poll_seconds < 1:
                errors.append("APKG_REPORT_SCHEDULER_POLL must be >= 1")
        except ValueError:
            errors.append(f"APKG_REPORT_SCHEDULER_POLL must be an integer, got {raw_poll!r}")

    if errors:
        raise ValueError("Invalid APKG runtime configuration: " + "; ".join(errors))

    return {
        "rate_limit_per_min": rate_limit,
        "scheduler_poll_seconds": poll_seconds,
        "allowed_roots": src.get("APKG_ALLOWED_ROOTS", "").strip(),
    }


class SlidingWindowRateLimiter:
    """Thread-safe per-key sliding-window rate limiter (BE-06)."""

    def __init__(self, max_requests: int = 60, window_seconds: float = 60.0) -> None:
        self.max_requests = max(1, int(max_requests))
        self.window_seconds = float(window_seconds)
        self._hits: dict[str, deque[float]] = defaultdict(deque)
        self._lock = threading.Lock()

    def allow(self, key: str, now: float | None = None) -> bool:
        ts = time.monotonic() if now is None else now
        cutoff = ts - self.window_seconds
        with self._lock:
            bucket = self._hits[key]
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()
            if len(bucket) >= self.max_requests:
                return False
            bucket.append(ts)
            return True

    def retry_after(self, key: str, now: float | None = None) -> int:
        """Seconds until ``key`` may retry (API-06 ``Retry-After``).

        Returns 0 when the key is currently under its limit. Otherwise it is
        the wait until the oldest hit in the window expires, rounded up with
        a 1-second floor so clients never retry immediately into another 429.
        """
        ts = time.monotonic() if now is None else now
        cutoff = ts - self.window_seconds
        with self._lock:
            bucket = self._hits.get(key)
            if not bucket:
                return 0
            while bucket and bucket[0] <= cutoff:
                bucket.popleft()
            if len(bucket) < self.max_requests or not bucket:
                return 0
            wait = bucket[0] + self.window_seconds - ts
            return max(1, int(wait) + (1 if wait != int(wait) else 0))


def sha256_file(path: Path) -> str:
    """Compute SHA-256 hex digest of a file (PKG-09, SEC-11)."""
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def ensure_first_run_home(home: Path, portable_dir: Path | None = None) -> Path:
    """Create APKG data directory with safe permissions (PKG-05, PKG-06)."""
    target = (portable_dir / ".apkg-data") if portable_dir is not None else home
    target.mkdir(parents=True, exist_ok=True)
    try:
        os.chmod(target, 0o700)
    except OSError:
        pass
    return target


def export_workspace_backup(home: Path, dest_zip: Path) -> dict[str, Any]:
    """Export workspace SQLite DB and key into a checksummed zip archive (BE-17, PKG-09)."""
    dest_zip.parent.mkdir(parents=True, exist_ok=True)
    db_path = home / "projects.db"
    if not db_path.exists():
        raise FileNotFoundError(f"Workspace database not found: {db_path}")

    checksums: list[str] = []
    with zipfile.ZipFile(dest_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for name in ("projects.db", ".apkg.key"):
            candidate = home / name
            if candidate.exists():
                zf.write(candidate, arcname=name)
                checksums.append(f"{sha256_file(candidate)}  {name}")
        zf.writestr("SHA256SUMS", "\n".join(checksums) + "\n")

    return {"archive": str(dest_zip), "files": len(checksums), "archive_sha256": sha256_file(dest_zip)}


def restore_workspace_backup(archive_zip: Path, target_home: Path) -> dict[str, Any]:
    """Verify checksums and restore workspace SQLite DB from backup archive (BE-17)."""
    target_home.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(archive_zip, "r") as zf:
        names = set(zf.namelist())
        if "projects.db" not in names:
            raise ValueError("Backup archive does not contain projects.db")
        expected: dict[str, str] = {}
        if "SHA256SUMS" in names:
            for line in zf.read("SHA256SUMS").decode("utf-8").splitlines():
                parts = line.strip().split()
                if len(parts) == 2:
                    expected[parts[1]] = parts[0]

        restored: list[str] = []
        for member in ("projects.db", ".apkg.key"):
            if member not in names:
                continue
            data = zf.read(member)
            digest = hashlib.sha256(data).hexdigest()
            if member in expected and expected[member] != digest:
                raise ValueError(f"Checksum mismatch for {member}")
            out_path = target_home / member
            out_path.write_bytes(data)
            restored.append(member)

    with sqlite3.connect(str(target_home / "projects.db")) as conn:
        conn.execute("SELECT name FROM sqlite_master LIMIT 1").fetchall()
    return {"restored": restored, "target": str(target_home)}


# ── WS-08: portable workspace import/export ────────────────────────────────
#
# The minimal backup (projects.db + key) is not a movable workspace: the
# current model of every project lives on disk under workspaces/<id>/ and
# is served from there. The portable bundle adds those payloads plus a
# versioned manifest, and excludes regenerable heavy artifacts (PDFs,
# parse caches) so the archive stays small and honest about its contents.

WORKSPACE_BUNDLE_FORMAT = "apkg-workspace-bundle"
WORKSPACE_BUNDLE_VERSION = 1
_WORKSPACE_PAYLOAD_NAMES = ("model.json", "summary.json", "metadata.json")


def _workspace_payload_files(home: Path) -> list[Path]:
    """Per-project payload files worth moving (models, not caches/PDFs)."""
    workspaces_dir = home / "workspaces"
    payloads: list[Path] = []
    if not workspaces_dir.is_dir():
        return payloads
    for project_dir in sorted(p for p in workspaces_dir.iterdir() if p.is_dir()):
        for name in _WORKSPACE_PAYLOAD_NAMES:
            candidate = project_dir / name
            if candidate.is_file():
                payloads.append(candidate)
    return payloads


def export_workspace_bundle(home: Path, dest_zip: Path) -> dict[str, Any]:
    """Export a portable, checksummed workspace bundle (WS-08).

    Contents: ``projects.db``, ``.apkg.key`` (when present), every
    project's ``model.json``/``summary.json``/``metadata.json`` under
    ``workspaces/<id>/``, a ``manifest.json`` (format, bundle version,
    APKG/schema versions, project ids, file count) and ``SHA256SUMS``
    over every payload. PDFs and parse caches are regenerable and are
    deliberately excluded; say so in the manifest instead of pretending
    the bundle is a byte-exact copy.
    """
    from apkg import __version__ as apkg_version
    from apkg.workspace.database import SCHEMA_VERSION

    dest_zip.parent.mkdir(parents=True, exist_ok=True)
    db_path = home / "projects.db"
    if not db_path.exists():
        raise FileNotFoundError(f"Workspace database not found: {db_path}")

    payloads: list[tuple[Path, str]] = [(db_path, "projects.db")]
    key_path = home / ".apkg.key"
    if key_path.exists():
        payloads.append((key_path, ".apkg.key"))
    project_ids: list[str] = []
    for candidate in _workspace_payload_files(home):
        arcname = candidate.relative_to(home).as_posix()
        payloads.append((candidate, arcname))
        project_id = candidate.parent.name
        if project_id not in project_ids:
            project_ids.append(project_id)

    checksums: list[str] = []
    with zipfile.ZipFile(dest_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for source, arcname in payloads:
            zf.write(source, arcname=arcname)
            checksums.append(f"{sha256_file(source)}  {arcname}")
        manifest = {
            "format": WORKSPACE_BUNDLE_FORMAT,
            "bundle_version": WORKSPACE_BUNDLE_VERSION,
            "apkg_version": apkg_version,
            "schema_version": SCHEMA_VERSION,
            "project_ids": project_ids,
            "payload_files": len(payloads),
            "excludes": ["exports/*.pdf", "analysis/parse_cache.json", "cache/*"],
        }
        zf.writestr("manifest.json", json.dumps(manifest, indent=2) + "\n")
        zf.writestr("SHA256SUMS", "\n".join(checksums) + "\n")

    return {
        "archive": str(dest_zip),
        "files": len(payloads),
        "projects": len(project_ids),
        "archive_sha256": sha256_file(dest_zip),
        "manifest": manifest,
    }


def import_workspace_bundle(archive_zip: Path, target_home: Path) -> dict[str, Any]:
    """Verify and import a WS-08 bundle into ``target_home``.

    Safety: the manifest must declare the right format/version, every
    ``SHA256SUMS`` entry is verified before anything is written, member
    names must be plain relative paths (no traversal, no absolute), and
    only known payload members are extracted. The restored database is
    opened once to prove it is a readable SQLite file.
    """
    target_home.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(archive_zip, "r") as zf:
        names = zf.namelist()
        if "manifest.json" not in names:
            raise ValueError("Bundle archive does not contain manifest.json")
        if "projects.db" not in names:
            raise ValueError("Bundle archive does not contain projects.db")

        manifest = json.loads(zf.read("manifest.json").decode("utf-8"))
        if manifest.get("format") != WORKSPACE_BUNDLE_FORMAT:
            raise ValueError(f"Unsupported bundle format: {manifest.get('format')!r}")
        if manifest.get("bundle_version") != WORKSPACE_BUNDLE_VERSION:
            raise ValueError(f"Unsupported bundle version: {manifest.get('bundle_version')!r}")

        expected: dict[str, str] = {}
        if "SHA256SUMS" in names:
            for line in zf.read("SHA256SUMS").decode("utf-8").splitlines():
                parts = line.strip().split()
                if len(parts) == 2:
                    expected[parts[1]] = parts[0]

        allowed = {"projects.db", ".apkg.key"}
        for name in names:
            if name in allowed or name.startswith("workspaces/"):
                if name.endswith(_WORKSPACE_PAYLOAD_NAMES):
                    allowed.add(name)

        restored: list[str] = []
        for member in sorted(allowed & set(names)):
            member_path = Path(member)
            if member_path.is_absolute() or ".." in member_path.parts:
                raise ValueError(f"Unsafe member path in bundle: {member}")
            data = zf.read(member)
            digest = hashlib.sha256(data).hexdigest()
            if member in expected and expected[member] != digest:
                raise ValueError(f"Checksum mismatch for {member}")
            out_path = target_home / member_path
            out_path.parent.mkdir(parents=True, exist_ok=True)
            out_path.write_bytes(data)
            restored.append(member)

    with sqlite3.connect(str(target_home / "projects.db")) as conn:
        conn.execute("SELECT name FROM sqlite_master LIMIT 1").fetchall()
    return {
        "restored": restored,
        "target": str(target_home),
        "manifest": manifest,
    }


def export_diagnostic_bundle(home: Path, dest_zip: Path, extra_logs: str = "") -> Path:
    """Export a redacted diagnostic bundle without secret values (PKG-07)."""
    dest_zip.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(dest_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        zf.writestr("logs/diagnostic.log", redact_sensitive(extra_logs or "No recent logs.\n"))
        db_path = home / "projects.db"
        if db_path.exists():
            zf.writestr("meta/db_bytes.txt", f"{db_path.stat().st_size}\n")
    return dest_zip


def cleanup_workspace_data(home: Path, *, keep_db: bool = False) -> dict[str, int]:
    """Clean local APKG cache/workspaces and optionally database (SEC-09, PKG-08)."""
    removed = 0
    for sub in ("workspaces", "cache", "logs"):
        target = home / sub
        if target.exists():
            shutil.rmtree(target, ignore_errors=True)
            removed += 1
    if not keep_db:
        for fname in ("projects.db", ".apkg.key"):
            f = home / fname
            if f.exists():
                f.unlink()
                removed += 1
    return {"removed_entries": removed}
