"""Report schedule API — local, in-process delivery of generated PDFs."""

from __future__ import annotations

from typing import Literal

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field

from apkg.server.report_scheduler import run_schedule
from apkg.workspace import WorkspaceManager

router = APIRouter(tags=["reports"])
_manager = WorkspaceManager()

ReportType = Literal["audit", "onboarding", "technical"]
MAX_INTERVAL_HOURS = 24 * 365


class ReportScheduleCreate(BaseModel):
    """Create a recurring PDF report for one project."""

    model_config = ConfigDict(extra="forbid")

    project_id: str
    report_type: ReportType = "onboarding"
    interval_hours: int = Field(ge=1, le=MAX_INTERVAL_HOURS)


class ReportScheduleUpdate(BaseModel):
    """Pause, resume or resize an existing schedule."""

    model_config = ConfigDict(extra="forbid")

    enabled: bool | None = None
    interval_hours: int | None = Field(default=None, ge=1, le=MAX_INTERVAL_HOURS)


class ReportScheduleResponse(BaseModel):
    id: str
    project_id: str
    project_name: str | None = None
    report_type: str
    interval_hours: int
    enabled: int = 1
    last_run_at: str | None = None
    last_status: str | None = None
    last_error: str | None = None
    next_run_at: str
    created_at: str


class RunScheduleResponse(BaseModel):
    schedule_id: str
    status: str
    filename: str | None = None
    size_bytes: int | None = None
    path: str | None = None
    error: str | None = None


@router.get("/report-schedules", response_model=list[ReportScheduleResponse])
def list_report_schedules(
    project_id: str | None = None,
    limit: int = Query(100, ge=1, le=1000),
    offset: int = Query(0, ge=0),
):
    """List recurring report schedules, newest first (API-08)."""
    return _manager.list_report_schedules(project_id=project_id, limit=limit, offset=offset)


@router.post("/report-schedules", response_model=ReportScheduleResponse)
def create_report_schedule(body: ReportScheduleCreate):
    """Create an enabled recurring report for a real project."""
    if not _manager.get_project(body.project_id):
        raise HTTPException(status_code=404, detail="Project not found")
    return _manager.add_report_schedule(body.project_id, body.report_type, body.interval_hours)


@router.patch("/report-schedules/{schedule_id}", response_model=ReportScheduleResponse)
def update_report_schedule(schedule_id: str, body: ReportScheduleUpdate):
    """Pause, resume or change the interval of a schedule."""
    if body.enabled is None and body.interval_hours is None:
        raise HTTPException(status_code=400, detail="No schedule change supplied")
    updated = _manager.update_report_schedule(
        schedule_id,
        enabled=body.enabled,
        interval_hours=body.interval_hours,
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Schedule not found")
    return updated


class ScheduleDeleteResponse(BaseModel):
    """Result of deleting a report schedule."""

    status: str = "deleted"


@router.delete("/report-schedules/{schedule_id}", response_model=ScheduleDeleteResponse)
def delete_report_schedule(schedule_id: str):
    """Delete a schedule without touching previously generated reports."""
    if not _manager.delete_report_schedule(schedule_id):
        raise HTTPException(status_code=404, detail="Schedule not found")
    return {"status": "deleted"}


@router.post("/report-schedules/{schedule_id}/run", response_model=RunScheduleResponse)
def run_report_schedule(schedule_id: str):
    """Generate a schedule's report now and schedule the next run."""
    schedule = _manager.get_report_schedule(schedule_id)
    if not schedule:
        raise HTTPException(status_code=404, detail="Schedule not found")
    return run_schedule(_manager, schedule)
