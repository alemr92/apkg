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
    action: str | None = Query(None, description="Exact action name, e.g. project.deleted"),
    project_id: str | None = Query(None, description="Only events for one project"),
    since: str | None = Query(
        None,
        description="ISO-8601 timestamp; older events are excluded",
    ),
) -> dict[str, list[dict[str, Any]]]:
    """Return audit entries, oldest first, with optional filters."""
    return {
        "events": read_events(
            limit=limit,
            home=_manager.home,
            action=action,
            project_id=project_id,
            since=since,
        )
    }
