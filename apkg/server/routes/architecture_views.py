"""Architecture View API routes — generate and export C4 views."""

from __future__ import annotations

from typing import Any

from fastapi import APIRouter, HTTPException
from fastapi.responses import PlainTextResponse
from pydantic import BaseModel, ConfigDict

from apkg.workspace import WorkspaceManager
from apkg.architecture_views import (
    discover_generators,
    get_registry,
    ViewExportEngine,
    ViewType,
)

router = APIRouter(prefix="/projects/{project_id}/views", tags=["architecture-views"])
_manager = WorkspaceManager()
_engine = ViewExportEngine()

# Ensure generators are discovered
discover_generators()


class ArchitectureViewTypeInfo(BaseModel):
    """Metadata for one available architecture view type."""

    type: str
    title: str
    description: str = ""


class ArchitectureViewListResponse(BaseModel):
    """Available architecture view types (with titles/descriptions)."""

    views: list[ArchitectureViewTypeInfo]


class ArchitectureViewResponse(BaseModel):
    """Generated architecture view payload."""

    model_config = ConfigDict(extra="allow")


def _get_model(project_id: str) -> dict[str, Any]:
    # Try direct load by project ID (UUID)
    model = _manager.load_model(project_id)
    if model:
        return model

    # Fallback: try looking up by project name
    project = _manager.get_project_by_name(project_id)
    if project:
        model = _manager.load_model(project.id)
        if model:
            return model

    # Last fallback: check all projects in cache
    for pid, cached in _manager._model_cache.items():
        if pid == project_id or getattr(cached, "get", lambda: None)("project_name") == project_id:
            return cached

    raise HTTPException(status_code=404, detail="Model not found for project")


@router.get("/", response_model=ArchitectureViewListResponse)
async def list_views(project_id: str):
    """List available architecture views for a project."""
    registry = get_registry()
    return {"views": registry.list_types()}


@router.get("/{view_type}", response_model=ArchitectureViewResponse)
async def get_view(project_id: str, view_type: str):
    """Generate a specific architecture view."""
    try:
        vt = ViewType(view_type)
    except ValueError:
        raise HTTPException(status_code=400, detail=f"Invalid view type: {view_type}")

    registry = get_registry()
    generator = registry.get(vt)
    if not generator:
        raise HTTPException(status_code=404, detail=f"View generator not found for {view_type}")

    model = _get_model(project_id)
    view = generator.generate(model)
    return view.to_dict()


@router.get(
    "/{view_type}/export/{format}",
    response_class=PlainTextResponse,
    responses={
        200: {
            "description": "Exported diagram source (Mermaid or PlantUML)",
            "content": {"text/plain": {"schema": {"type": "string"}}},
        }
    },
)
async def export_view(project_id: str, view_type: str, format: str):
    """Export a view to a diagram format."""
    try:
        vt = ViewType(view_type)
    except ValueError:
        raise HTTPException(status_code=400, detail=f"Invalid view type: {view_type}")

    registry = get_registry()
    generator = registry.get(vt)
    if not generator:
        raise HTTPException(status_code=404, detail=f"View generator not found for {view_type}")

    model = _get_model(project_id)
    view = generator.generate(model)

    if format == "mermaid":
        content = _engine.to_mermaid(view)
        return PlainTextResponse(content, media_type="text/plain")
    elif format == "plantuml":
        content = _engine.to_plantuml(view)
        return PlainTextResponse(content, media_type="text/plain")
    else:
        raise HTTPException(status_code=400, detail=f"Unsupported export format: {format}")
