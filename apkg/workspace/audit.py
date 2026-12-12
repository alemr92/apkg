"""Append-only JSONL audit log for destructive workspace actions."""
from __future__ import annotations

import json
import logging
import os
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .database import get_apkg_home, restrict_permissions

logger = logging.getLogger(__name__)


def audit_path(home: Path | None = None) -> Path:
    """Return the audit log location inside the APKG home."""
    return (home or get_apkg_home()) / "audit.log"


def record_event(
    action: str,
    *,
    project_id: str | None = None,
    detail: str | None = None,
    home: Path | None = None,
) -> None:
    """Append one audit entry. Never include credentials in ``detail``.

    Logging is best-effort: a read-only home must not break the action that
    was already performed, but the failure is reported to the logger.
    """
    entry: dict[str, Any] = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "action": action,
    }
    if project_id:
        entry["project_id"] = project_id
    if detail:
        entry["detail"] = detail[:500]

    path = audit_path(home)
    try:
        path.parent.mkdir(parents=True, exist_ok=True)
        with path.open("a", encoding="utf-8") as handle:
            handle.write(json.dumps(entry, ensure_ascii=False, sort_keys=True) + "\n")
            handle.flush()
            os.fsync(handle.fileno())
        restrict_permissions(path)
    except OSError:
        logger.exception("Could not write audit entry %s", action)


def read_events(
    *,
    limit: int = 100,
    home: Path | None = None,
    action: str | None = None,
    project_id: str | None = None,
    since: str | None = None,
) -> list[dict[str, Any]]:
    """Return the newest audit entries, oldest first.

    Malformed lines are skipped so a partial write cannot break observability.
    Filters are applied before ``limit`` so a narrow query can reach older
    events instead of only scanning the newest page.
    """
    path = audit_path(home)
    if not path.exists():
        return []

    entries: list[dict[str, Any]] = []
    try:
        with path.open("r", encoding="utf-8", errors="replace") as handle:
            for line in handle:
                line = line.strip()
                if not line:
                    continue
                try:
                    entry = json.loads(line)
                except json.JSONDecodeError:
                    continue
                if not isinstance(entry, dict):
                    continue
                if action and entry.get("action") != action:
                    continue
                if project_id and entry.get("project_id") != project_id:
                    continue
                if since and str(entry.get("timestamp") or "") < since:
                    continue
                entries.append(entry)
    except OSError:
        logger.exception("Could not read audit log")
        return []

    return entries[-limit:]
