"""Multi-workspace registry (WS-13): named APKG homes + active selector.

Today there is exactly one ``APKG_HOME`` per process. WS-13 adds a small
registry stored in the *active* home (``workspaces.json``): a list of
named workspaces (each an APKG home directory with its own
``projects.db``) plus which one is active. Activating a workspace does
not move the running process's home silently — existing singletons keep
serving the previously active home until restart — but every *new*
``WorkspaceManager`` built through ``manager_for_active_workspace()``
resolves the active entry, and the API reports the active workspace
explicitly so callers never guess which data they are seeing.

Isolation is structural: each workspace is a separate home directory,
so projects/DB/secrets/models never leak across workspaces. The registry
file itself lives in the bootstrap home (env ``APKG_HOME`` or
``~/.apkg``) and is written atomically, like other workspace JSON.
"""

from __future__ import annotations

import json
import os
import re
import uuid
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .database import get_apkg_home
from .manager import _atomic_write_text

REGISTRY_FILENAME = "workspaces.json"
_WS_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$")


@dataclass(frozen=True, slots=True)
class WorkspaceEntry:
    """One named APKG home in the registry."""

    id: str
    name: str
    path: str
    created_at: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "name": self.name,
            "path": self.path,
            "created_at": self.created_at,
        }


def registry_path(home: Path | None = None) -> Path:
    return (home or get_apkg_home()) / REGISTRY_FILENAME


def _load_registry(home: Path | None = None) -> dict[str, Any]:
    path = registry_path(home)
    if not path.is_file():
        return {"workspaces": [], "active_id": None}
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return {"workspaces": [], "active_id": None}
    if not isinstance(data, dict):
        return {"workspaces": [], "active_id": None}
    workspaces = data.get("workspaces")
    if not isinstance(workspaces, list):
        workspaces = []
    return {"workspaces": workspaces, "active_id": data.get("active_id")}


def _save_registry(data: dict[str, Any], home: Path | None = None) -> None:
    _atomic_write_text(
        registry_path(home),
        json.dumps(data, ensure_ascii=False, indent=2, sort_keys=True) + "\n",
    )


def _entry_from(raw: Any) -> WorkspaceEntry | None:
    if not isinstance(raw, dict) or not raw.get("id") or not raw.get("path"):
        return None
    return WorkspaceEntry(
        id=str(raw["id"]),
        name=str(raw.get("name") or raw["id"]),
        path=str(raw["path"]),
        created_at=str(raw.get("created_at") or ""),
    )


def _slug(name: str) -> str:
    slug = re.sub(r"[^A-Za-z0-9_-]+", "-", name.strip()).strip("-").lower()
    return slug[:64] or "workspace"


def list_workspaces(home: Path | None = None) -> list[WorkspaceEntry]:
    """All registered workspaces, in registration order."""
    return [e for e in (_entry_from(r) for r in _load_registry(home)["workspaces"]) if e]


def get_active_workspace(home: Path | None = None) -> WorkspaceEntry | None:
    """The active workspace, or ``None`` when none was ever activated."""
    data = _load_registry(home)
    active_id = data.get("active_id")
    if not active_id:
        return None
    for raw in data["workspaces"]:
        entry = _entry_from(raw)
        if entry and entry.id == active_id:
            return entry
    return None


def register_workspace(
    name: str, path: str | Path, *, home: Path | None = None
) -> WorkspaceEntry:
    """Register ``path`` as a named workspace (created if missing)."""
    label = (name or "").strip()
    if not label:
        raise ValueError("Workspace name cannot be empty")
    ws_path = Path(path).expanduser().resolve()
    ws_path.mkdir(parents=True, exist_ok=True)
    data = _load_registry(home)
    existing = [e for e in (_entry_from(r) for r in data["workspaces"]) if e]
    if any(e.path == str(ws_path) for e in existing):
        raise ValueError(f"Workspace path already registered: {ws_path}")
    base_id = _slug(label)
    ws_id = base_id
    counter = 2
    ids = {e.id for e in existing}
    while ws_id in ids:
        ws_id = f"{base_id}-{counter}"
        counter += 1
    entry = WorkspaceEntry(
        id=ws_id,
        name=label,
        path=str(ws_path),
        created_at=datetime.now(timezone.utc).isoformat(),
    )
    data["workspaces"] = [e.to_dict() for e in existing] + [entry.to_dict()]
    if data.get("active_id") is None:
        data["active_id"] = entry.id
    _save_registry(data, home)
    return entry


def activate_workspace(workspace_id: str, *, home: Path | None = None) -> WorkspaceEntry:
    """Mark ``workspace_id`` active. Raises ``KeyError`` when unknown."""
    data = _load_registry(home)
    for raw in data["workspaces"]:
        entry = _entry_from(raw)
        if entry and entry.id == workspace_id:
            data["active_id"] = entry.id
            _save_registry(data, home)
            return entry
    raise KeyError(f"Unknown workspace: {workspace_id!r}")


def unregister_workspace(workspace_id: str, *, home: Path | None = None) -> bool:
    """Remove a workspace from the registry (data on disk is untouched)."""
    data = _load_registry(home)
    before = list(data["workspaces"])
    data["workspaces"] = [
        r for r in before if not (isinstance(r, dict) and r.get("id") == workspace_id)
    ]
    if data.get("active_id") == workspace_id:
        data["active_id"] = data["workspaces"][0]["id"] if data["workspaces"] else None
    if len(data["workspaces"]) == len(before):
        return False
    _save_registry(data, home)
    return True


def active_home(home: Path | None = None) -> Path:
    """Home of the active workspace, falling back to the bootstrap home."""
    active = get_active_workspace(home)
    if active:
        return Path(active.path)
    return home or get_apkg_home()


def manager_for_active_workspace(home: Path | None = None):
    """Build a ``WorkspaceManager`` rooted at the active workspace home."""
    from .manager import WorkspaceManager

    return WorkspaceManager(apkg_home=active_home(home))


__all__ = [
    "REGISTRY_FILENAME",
    "WorkspaceEntry",
    "activate_workspace",
    "active_home",
    "get_active_workspace",
    "list_workspaces",
    "manager_for_active_workspace",
    "register_workspace",
    "registry_path",
    "unregister_workspace",
]
