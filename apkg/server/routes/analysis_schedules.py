"""Analysis schedule API (PIPE-13) — recurring project analyses.

Mirror of the report-schedule API: schedules live in the workspace DB,
the in-process ReportScheduler sweep enqueues due analyses through the
worker (per-project lock + dedup authoritative), and run-now records
the outcome (queued / already_running / error) with the job id.
"""

from __future__ import annotations

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, ConfigDict, Field

from apkg.server.report_scheduler import enqueue_scheduled_analysis
from apkg.workspace import WorkspaceManager

router = APIRouter(tags=["analysis-schedules"])
_manager = WorkspaceManager()

MAX_INTERVAL_HOURS = 24 * 365


class AnalysisScheduleCreate(BaseModel):
    """Create a recurring analysis for one project."""

    model_config = ConfigDict(extra="forbid")

    project_id: str
    interval_hours: int = Field(ge=1, le=MAX_INTERVAL_HOURS)


class AnalysisScheduleUpdate(BaseModel):
    """Pause, resume or resize an existing analysis schedule."""

    model_config = ConfigDict(extra="forbid")

    enabled: bool | None = None
    interval_hours: int | None = Field(default=None, ge=1, le=MAX_INTERVAL_HOURS)


class AnalysisScheduleResponse(BaseModel):
    id: str
    project_id: str
    project_name: str | None = None
    interval_hours: int
    enabled: int = 1
    last_run_at: str | None = None
    last_status: str | None = None
    last_error: str | None = None
    last_job_id: str | None = None
    next_run_at: str
    created_at: str


class RunAnalysisScheduleResponse(BaseModel):
    schedule_id: str
    status: str
    job_id: str | None = None
    error: str | None = None


@router.get("/analysis-schedules", response_model=list[AnalysisScheduleResponse])
def list_analysis_schedules(
    project_id: str | None = None,
    limit: int = Query(100, ge=1, le=1000),
    offset: int = Query(0, ge=0),
):
    """List recurring analysis schedules, newest first (API-08)."""
    return _manager.list_analysis_schedules(
        project_id=project_id, limit=limit, offset=offset
    )


@router.post("/analysis-schedules", response_model=AnalysisScheduleResponse)
def create_analysis_schedule(body: AnalysisScheduleCreate):
    """Create an enabled recurring analysis for a real project."""
    if not _manager.get_project(body.project_id):
        raise HTTPException(status_code=404, detail="Project not found")
    return _manager.add_analysis_schedule(body.project_id, body.interval_hours)


@router.patch("/analysis-schedules/{schedule_id}", response_model=AnalysisScheduleResponse)
def update_analysis_schedule(schedule_id: str, body: AnalysisScheduleUpdate):
    """Pause, resume or change the interval of a schedule."""
    if body.enabled is None and body.interval_hours is None:
        raise HTTPException(status_code=400, detail="No schedule change supplied")
    updated = _manager.update_analysis_schedule(
        schedule_id, enabled=body.enabled, interval_hours=body.interval_hours
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Schedule not found")
    return updated


class ScheduleDeleteResponse(BaseModel):
    """Result of deleting an analysis schedule."""

    status: str = "deleted"


@router.delete("/analysis-schedules/{schedule_id}", response_model=ScheduleDeleteResponse)
def delete_analysis_schedule(schedule_id: str):
    """Delete a schedule without touching queued/running analyses."""
    if not _manager.delete_analysis_schedule(schedule_id):
        raise HTTPException(status_code=404, detail="Schedule not found")
    return {"status": "deleted"}


@router.post(
    "/analysis-schedules/{schedule_id}/run",
    response_model=RunAnalysisScheduleResponse,
)
def run_analysis_schedule_now(schedule_id: str):
    """Enqueue this schedule's analysis now and record the outcome."""
    schedule = _manager.get_analysis_schedule(schedule_id)
    if not schedule:
        raise HTTPException(status_code=404, detail="Schedule not found")
    return enqueue_scheduled_analysis(_manager, schedule)
