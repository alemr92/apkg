"""Project management API routes."""
from __future__ import annotations

from pathlib import Path
from typing import Any

from fastapi import APIRouter, HTTPException, Response
from pydantic import BaseModel

from apkg.workspace import WorkspaceManager
from apkg.workspace.audit import record_event
from ..path_policy import ensure_path_allowed

router = APIRouter(tags=["projects"])
_manager = WorkspaceManager()


class ProjectCreate(BaseModel):
    """Request body for creating a project."""
    name: str
    path: str


class ProjectResponse(BaseModel):
    """Response for a single project."""
    id: str
    name: str
    path: str
    score: float | None = None
    grade: str | None = None
    classes_count: int = 0
    endpoints_count: int = 0
    smells_count: int = 0
    last_analysis_at: str | None = None
    created_at: str
    updated_at: str
    has_model: bool = False


@router.get("/projects", response_model=list[ProjectResponse])
def list_projects():
    """List all registered projects."""
    projects = _manager.list_projects()
    result = []
    for p in projects:
        has_model = _manager.get_model_path(p.id).exists()
        result.append(ProjectResponse(
            **p.to_dict(),
            has_model=has_model,
        ))
    return result


@router.post("/projects", response_model=ProjectResponse, status_code=201)
def create_project(body: ProjectCreate):
    """Register a new project."""
    # Validate path exists and is inside the optional allowlist.
    project_path = ensure_path_allowed(body.path)
    if not project_path.exists():
        raise HTTPException(status_code=400, detail=f"Path does not exist: {body.path}")
    if not project_path.is_dir():
        raise HTTPException(status_code=400, detail=f"Path is not a directory: {body.path}")

    project = _manager.register_project(body.name, body.path)
    has_model = _manager.get_model_path(project.id).exists()

    return ProjectResponse(**project.to_dict(), has_model=has_model)


@router.get("/projects/{project_id}", response_model=ProjectResponse)
def get_project(project_id: str):
    """Get a project by ID."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    has_model = _manager.get_model_path(project.id).exists()
    return ProjectResponse(**project.to_dict(), has_model=has_model)


@router.delete("/projects/{project_id}")
def delete_project(project_id: str):
    """Delete a project and its workspace."""
    success = _manager.delete_project(project_id)
    if not success:
        raise HTTPException(status_code=404, detail="Project not found")
    record_event("project.deleted", project_id=project_id, home=_manager.home)
    return {"status": "deleted"}


@router.get("/projects/{project_id}/model")
def get_project_model(project_id: str):
    """Get the full analysis model for a project."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # If the model is in the in-memory cache, serialize and return it directly.
    # Otherwise, read the file from disk directly to avoid loads/dumps overhead.
    if project_id in _manager._model_cache:
        model = _manager._model_cache[project_id]
        import json
        return Response(content=json.dumps(model, default=str), media_type="application/json")

    path = _manager.get_model_path(project_id)
    if not path.exists():
        raise HTTPException(status_code=404, detail="No analysis available. Run analysis first.")

    return Response(content=path.read_text(encoding="utf-8"), media_type="application/json")


@router.get("/projects/{project_id}/history")
def get_project_history(project_id: str):
    """Get analysis history for a project."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    return _manager.get_history(project_id)


# ─── Snapshot / Timeline endpoints ────────────────────────────────────


@router.get("/projects/{project_id}/timeline")
def get_project_timeline(project_id: str, dimensions: bool = False):
    """Get snapshot timeline for dashboard consumption."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    return _manager.get_snapshot_timeline(project_id, dimensions=dimensions)


@router.get("/projects/{project_id}/snapshots")
def list_project_snapshots(
    project_id: str, limit: int = 50, offset: int = 0,
):
    """List snapshots for a project."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    snapshots = _manager.get_snapshots(project_id, limit=limit, offset=offset)
    return [s.to_dict() for s in snapshots]


@router.get("/projects/{project_id}/snapshots/compare")
def compare_project_snapshots(
    project_id: str, from_id: str, to_id: str,
):
    """Compare two snapshots of the same project."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    a = _manager.get_snapshot(from_id)
    b = _manager.get_snapshot(to_id)
    if not a or not b:
        raise HTTPException(status_code=404, detail="One or both snapshots not found")
    if a.project_id != project_id or b.project_id != project_id:
        raise HTTPException(status_code=404, detail="Snapshots must belong to the same project")

    return _manager.compare_snapshots(a, b)


@router.get("/projects/{project_id}/snapshots/{snapshot_id}")
def get_project_snapshot(project_id: str, snapshot_id: str):
    """Get a single snapshot."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    snapshot = _manager.get_snapshot(snapshot_id)
    if not snapshot:
        raise HTTPException(status_code=404, detail="Snapshot not found")

    if snapshot.project_id != project_id:
        raise HTTPException(status_code=404, detail="Snapshot not found for this project")

    return snapshot.to_dict()
