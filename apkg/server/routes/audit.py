"""Read-only API for the workspace audit log."""
from __future__ import annotations

from typing import Any

from fastapi import APIRouter, Query

from apkg.workspace import WorkspaceManager
from apkg.workspace.audit import read_events

router = APIRouter(tags=["audit"])
_manager = WorkspaceManager()


@router.get("/audit")
def list_audit_events(
    limit: int = Query(100, ge=1, le=500),
) -> dict[str, list[dict[str, Any]]]:
    """Return the newest audit entries (oldest first)."""
    return {"events": read_events(limit=limit, home=_manager.home)}
