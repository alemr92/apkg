"""Multi-workspace API (WS-13): named APKG homes + active selector.

The registry (``workspaces.json`` in the bootstrap home) lists named
workspace homes, each with its own ``projects.db``. Listing projects
defaults to the *active* workspace so the selector is visible in every
response; activating changes which home new managers resolve. The data
of other workspaces is never touched by activation/unregistration.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, ConfigDict

from apkg.workspace import WorkspaceManager
from apkg.workspace.workspaces import (
    activate_workspace,
    get_active_workspace,
    list_workspaces,
    manager_for_active_workspace,
    register_workspace,
    unregister_workspace,
)

router = APIRouter(tags=["workspaces"])


class WorkspaceCreate(BaseModel):
    """Register a new named workspace home."""

    model_config = ConfigDict(extra="forbid")

    name: str
    path: str


class WorkspaceResponse(BaseModel):
    id: str
    name: str
    path: str
    created_at: str
    active: bool = False


class WorkspaceDeleteResponse(BaseModel):
    status: str = "deleted"


def _responses() -> list[dict[str, Any]]:
    active = get_active_workspace()
    return [
        {**entry.to_dict(), "active": bool(active and entry.id == active.id)}
        for entry in list_workspaces()
    ]


@router.get("/workspaces", response_model=list[WorkspaceResponse])
def list_workspace_entries():
    """List registered workspaces with the active one flagged."""
    return _responses()


@router.post("/workspaces", response_model=WorkspaceResponse)
def create_workspace(body: WorkspaceCreate):
    """Register a workspace home (created on disk if missing)."""
    try:
        entry = register_workspace(body.name, body.path)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    active = get_active_workspace()
    return {**entry.to_dict(), "active": bool(active and entry.id == entry.id)}


@router.post("/workspaces/{workspace_id}/activate", response_model=WorkspaceResponse)
def activate_workspace_entry(workspace_id: str):
    """Make a registered workspace active (data of others untouched)."""
    try:
        entry = activate_workspace(workspace_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    return {**entry.to_dict(), "active": True}


@router.delete("/workspaces/{workspace_id}", response_model=WorkspaceDeleteResponse)
def delete_workspace_entry(workspace_id: str):
    """Unregister a workspace. Its files on disk are left untouched."""
    if not unregister_workspace(workspace_id):
        raise HTTPException(status_code=404, detail="Workspace not found")
    return {"status": "deleted"}


@router.get("/workspaces/active/projects")
def list_active_workspace_projects():
    """Projects of the active workspace (selector made explicit, WS-13)."""
    manager = manager_for_active_workspace()
    active = get_active_workspace()
    return {
        "workspace_id": active.id if active else None,
        "workspace_name": active.name if active else None,
        "home": str(manager.home),
        "projects": [p.to_dict() for p in manager.list_projects()],
    }
