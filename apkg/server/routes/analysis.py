"""Analysis API routes — trigger and monitor analysis."""

from __future__ import annotations

import asyncio
import json
import os
import time
from pathlib import Path
from typing import Any

from fastapi import APIRouter, Header, HTTPException, Request, WebSocket, WebSocketDisconnect
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, ConfigDict

from apkg.workspace import WorkspaceManager
from apkg.pipeline import AnalysisCancelled, Pipeline
from apkg.worker.job_queue import Job, JobPriority, JobStatus
from apkg.server.path_policy import ensure_path_allowed
from apkg.server.ws_tickets import DEFAULT_TTL_SECONDS, consume_ticket, issue_ticket
from apkg.workspace.audit import record_event

router = APIRouter(tags=["analysis"])
# WebSockets are exposed at /ws, outside the /api prefix, so the Vite proxy and
# the production reverse proxy can route upgrades independently.
ws_router = APIRouter(tags=["analysis"])
_manager = WorkspaceManager()

# Simple in-memory job tracking (single-user app)
_active_jobs: dict[str, dict[str, Any]] = {}


class AnalysisTriggerResponse(BaseModel):
    """Response returned when triggering an analysis job."""

    status: str
    project_id: str
    job_id: str


class AnalysisStatusResponse(BaseModel):
    """Current analysis job status for a project."""

    model_config = ConfigDict(extra="allow")

    status: str
    progress: str | None = None
    # Structured stage progress (AN-19) so the UI can render a real bar.
    stage: str | None = None
    stage_index: int | None = None
    stage_total: int | None = None
    percent: int | None = None
    files_done: int | None = None
    files_total: int | None = None
    started_at: float | None = None
    job_id: str | None = None
    error: str | None = None
    retrying: bool | None = None
    score: float | None = None
    grade: str | None = None
    classes_count: int | None = None
    endpoints_count: int | None = None
    duration_seconds: float | None = None


class WsTicketResponse(BaseModel):
    """Short-lived WebSocket authentication ticket."""

    ticket: str
    expires_in: int


class WatchStartResponse(BaseModel):
    """Response when starting a file watcher."""

    status: str
    project_id: str
    path: str


class WatchStopResponse(BaseModel):
    """Response when stopping a file watcher."""

    status: str
    project_id: str


class WorkerStatusResponse(BaseModel):
    """Worker queue, watchers and metrics summary."""

    model_config = ConfigDict(extra="allow")

    jobs: Any
    watchers: Any
    metrics: dict[str, Any]


class WorkerJobResponse(BaseModel):
    """Single background worker job status."""

    model_config = ConfigDict(extra="allow")

    id: str | None = None
    status: str | None = None


class WorkerJobCancelResponse(BaseModel):
    """Result of cancelling a pending worker job."""

    status: str
    job: dict[str, Any]


class DoctorFindingsResponse(BaseModel):
    """Architecture Doctor V2 findings response."""

    findings: list[dict[str, Any]]
    total: int


class QualityGateResponse(BaseModel):
    """Deterministic Quality Gate evaluation result."""

    model_config = ConfigDict(extra="allow")

    passed: bool
    status: str | None = None


class SonarFindingsResponse(BaseModel):
    """Sonar-style source rule findings response."""

    findings: list[dict[str, Any]]
    total: int


class BlastRadiusResponse(BaseModel):
    """Transitive reverse-dependency blast radius for a graph node."""

    target: str
    max_hops: int
    total_impacted: int
    impacted_nodes: list[str]
    hops: dict[str, list[str]]


def _set_active_job(project_id: str, **fields: Any) -> dict[str, Any]:
    """Merge fields into the project's analysis status.

    Merging keeps the ``job_id`` attached to later progress updates so the UI
    can correlate the project status with the worker queue.
    """
    current = _active_jobs.setdefault(project_id, {})
    current.update(fields)
    return current


@router.post("/projects/{project_id}/analyze", response_model=AnalysisTriggerResponse)
async def trigger_analysis(
    project_id: str,
    idempotency_key: str | None = Header(default=None, alias="Idempotency-Key"),
):
    """Trigger analysis for a project via background worker.

    ``Idempotency-Key`` (API-07): a retry with the same key and payload
    returns the original job instead of starting a second analysis; the
    same key with a different payload target is a 409.
    """
    from apkg.server.idempotency import job_params_for_idempotency, normalize_key

    try:
        idem_key = normalize_key(idempotency_key)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    idem_params = job_params_for_idempotency("analysis", project_id, idem_key, {"project_id": project_id})
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Re-check the stored path: an allowlist may have been added after the
    # project was registered, or the workspace may have been edited directly.
    project_path = ensure_path_allowed(project.path)

    # API-07: same key + same payload while running -> same job (200 replay).
    # Checked before the generic 409 so legitimate retries succeed.
    from apkg.server.app import worker_manager as _wm_for_idem

    if idem_key:
        prior = _wm_for_idem.queue.find_pending_for("analysis", idempotency_key=idem_key)
        if prior is not None:
            if prior.params.get("idempotency_fingerprint") == idem_params.get("idempotency_fingerprint"):
                _set_active_job(
                    project_id,
                    status="running",
                    progress=prior.progress or "Starting...",
                    job_id=prior.id,
                    started_at=prior.started_at or prior.created_at,
                )
                return {"status": "started", "project_id": project_id, "job_id": prior.id}
            raise HTTPException(
                status_code=409,
                detail="Idempotency-Key already used with a different payload",
            )

    if project_id in _active_jobs and _active_jobs[project_id].get("status") == "running":
        raise HTTPException(status_code=409, detail="Analysis already running")

    _active_jobs[project_id] = {"status": "running", "progress": "Starting...", "started_at": time.time()}

    # Submit to worker queue (high priority for user-triggered)
    from apkg.server.app import worker_manager

    # PIPE-05: one analysis per project. The queue lock is authoritative —
    # _active_jobs is only a UI mirror and can be stale after a restart or a
    # watcher-triggered run. A second trigger joins the running job (409 with
    # its ID) instead of racing to overwrite the model.
    existing = worker_manager.queue.find_active_for_project("analysis", project_id)
    if existing is not None:
        _set_active_job(
            project_id,
            status="running",
            progress=existing.progress or "Starting...",
            job_id=existing.id,
            started_at=existing.started_at or existing.created_at,
        )
        raise HTTPException(
            status_code=409,
            detail=f"Analysis already running (job {existing.id})",
        )

    try:
        job_id = await worker_manager.submit(
            job_type="analysis",
            params={
                "project_id": project_id,
                "path": str(project_path),
                **idem_params,
            },
            priority=JobPriority.CRITICAL,
            deduplicate=True,
        )
        if job_id is None:
            raise RuntimeError("Analysis job could not be queued")
    except Exception as exc:
        # Do not leave the project stuck in "running" when the queue rejects
        # the job (for example, because the worker is not running).
        _active_jobs[project_id] = {
            "status": "failed",
            "error": "Could not start analysis",
            "started_at": time.time(),
        }
        raise HTTPException(
            status_code=500,
            detail="Could not start analysis",
        ) from exc

    _set_active_job(project_id, job_id=job_id)
    record_event("analysis.started", project_id=project_id, home=_manager.home)
    return {"status": "started", "project_id": project_id, "job_id": job_id}


@router.get("/projects/{project_id}/analysis/status", response_model=AnalysisStatusResponse)
def get_analysis_status(project_id: str):
    """Get current analysis status for a project."""
    job = _active_jobs.get(project_id)
    if not job:
        return {"status": "idle"}
    return job


@router.post("/projects/{project_id}/ws-ticket", response_model=WsTicketResponse)
def create_ws_ticket(project_id: str):
    """Exchange the bearer token for a short-lived WebSocket ticket."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return {
        "ticket": issue_ticket(project_id),
        "expires_in": int(DEFAULT_TTL_SECONDS),
    }


def _sse_frame(payload: dict[str, Any]) -> str:
    """One SSE ``data:`` frame carrying the job snapshot as JSON."""
    return f"data: {json.dumps(payload, default=str)}\n\n"


@router.get("/projects/{project_id}/analysis/stream")
async def analysis_stream(project_id: str, request: Request):
    """SSE fallback for analysis progress (API-04).

    Streams the same ``_active_jobs`` snapshot the WebSocket and the
    polling endpoint expose, so proxies that cannot upgrade to WS still
    get live progress. Auth mirrors WS: browser ``EventSource`` cannot
    set headers, so when ``APKG_API_TOKEN`` is set the client passes a
    short-lived ticket (``?ticket=...``, same endpoint as WS). The
    stream ends after a terminal status, or stays open with keep-alive
    comments while the analysis runs.
    """
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    api_token = os.environ.get("APKG_API_TOKEN", "").strip()
    if api_token and not consume_ticket(request.query_params.get("ticket", ""), project_id):
        raise HTTPException(status_code=401, detail="Invalid or expired ticket")

    async def _frames():
        last_payload: str | None = None
        while True:
            if await request.is_disconnected():
                break
            job = _active_jobs.get(project_id, {"status": "idle"})
            payload = dict(job)
            encoded = json.dumps(payload, default=str)
            if encoded != last_payload:
                last_payload = encoded
                yield _sse_frame(payload)
            if payload.get("status") in ("completed", "failed", "cancelled", "idle"):
                break
            await asyncio.sleep(0.5)
        # Terminal frame so clients can close deterministically.
        yield ": done\n\n"

    return StreamingResponse(
        _frames(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
            "Connection": "keep-alive",
        },
    )


@ws_router.websocket("/ws/analysis/{project_id}")
async def analysis_websocket(websocket: WebSocket, project_id: str):
    """WebSocket for real-time analysis progress."""
    api_token = os.environ.get("APKG_API_TOKEN", "").strip()
    if api_token:
        ticket = websocket.query_params.get("ticket", "")
        if not consume_ticket(ticket, project_id):
            await websocket.close(code=1008)
            return

    await websocket.accept()

    try:
        while True:
            job = _active_jobs.get(project_id, {"status": "idle"})
            await websocket.send_json(job)

            if job.get("status") in ("completed", "failed", "cancelled", "idle"):
                break

            await asyncio.sleep(0.5)
    except WebSocketDisconnect:
        pass


@router.post("/projects/{project_id}/watch", response_model=WatchStartResponse)
async def start_watching(project_id: str):
    """Start file watcher for automatic re-analysis on changes."""
    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    project_path = ensure_path_allowed(project.path)

    from apkg.server.app import worker_manager

    await worker_manager.watch_project(project_id, str(project_path))
    return {"status": "watching", "project_id": project_id, "path": str(project_path)}


@router.delete("/projects/{project_id}/watch", response_model=WatchStopResponse)
async def stop_watching(project_id: str):
    """Stop file watcher for a project."""
    from apkg.server.app import worker_manager

    await worker_manager.unwatch_project(project_id)
    return {"status": "stopped", "project_id": project_id}


@router.get("/worker/status", response_model=WorkerStatusResponse)
async def worker_status():
    """Get worker, queue and watcher status."""
    from apkg.server.app import worker_manager

    return {
        "jobs": worker_manager.get_all_jobs(),
        "watchers": worker_manager.get_watcher_status(),
        "metrics": worker_manager.get_metrics(),
    }


@router.get("/worker/jobs/{job_id}", response_model=WorkerJobResponse)
async def get_worker_job(job_id: str):
    """Get a single background job by ID."""
    from apkg.server.app import worker_manager

    status = worker_manager.get_job_status(job_id)
    if not status:
        raise HTTPException(status_code=404, detail="Job not found")
    return status


@router.post("/worker/jobs/{job_id}/cancel", response_model=WorkerJobCancelResponse)
async def cancel_worker_job(job_id: str):
    """Request cancellation of a pending or running job.

    Pending jobs are cancelled immediately. Running jobs stop at the next
    cooperative checkpoint; the response is ``202`` with status
    ``cancelling`` and the worker reports ``cancelled`` once the handler
    returns.
    """
    from apkg.server.app import worker_manager

    job = worker_manager.get_job(job_id)
    if job is None:
        raise HTTPException(status_code=404, detail="Job not found")

    if job.status not in (JobStatus.PENDING, JobStatus.RUNNING):
        raise HTTPException(
            status_code=409,
            detail=f"Job is {job.status} and cannot be cancelled",
        )

    was_running = job.status == JobStatus.RUNNING
    cancelled = await worker_manager.cancel_job(job_id)
    if not cancelled:
        raise HTTPException(status_code=409, detail="Job could not be cancelled")

    project_id = job.params.get("project_id")
    if job.type == "analysis" and project_id:
        _set_active_job(
            project_id,
            status="cancelling" if was_running else "cancelled",
            progress=("Cancelando..." if was_running else "Cancelado por el usuario"),
            cancelled_at=time.time(),
        )
        record_event(
            "analysis.cancelled",
            project_id=project_id,
            home=_manager.home,
        )

    return {
        "status": "cancelling" if was_running else "cancelled",
        "job": job.to_dict(),
    }


def _handle_analysis_job(job: Job) -> dict[str, Any]:
    """
    Job handler for analysis tasks (runs in thread pool).

    This is registered with the WorkerManager and called for each analysis job.
    """
    project_id = job.params["project_id"]
    project_path = job.params["path"]

    try:

        def progress(msg: str):
            job.progress = msg
            _set_active_job(project_id, status="running", progress=msg)

        def progress_event(event: dict[str, Any]):
            _set_active_job(
                project_id,
                status="running",
                stage=event.get("stage"),
                stage_index=event.get("index"),
                stage_total=event.get("total_stages"),
                percent=event.get("percent"),
                files_done=event.get("done"),
                files_total=event.get("total"),
            )

        workspace = _manager.get_workspace_path(project_id)

        # Run the pipeline
        pipeline = Pipeline(
            progress=progress,
            cancel_event=job.cancel_event,
            progress_event=progress_event,
        )
        result = pipeline.run(Path(project_path), output_dir=workspace)

        model = result.get("model")
        if model is None:
            errors = result.get("errors", [])
            error_msg = "; ".join(e.get("message", "") for e in errors) if errors else "Analysis failed"
            _set_active_job(project_id, status="failed", error=error_msg)
            raise RuntimeError(error_msg)

        timing = result.get("timing", {})
        duration = timing.get("total", 0)

        # PIPE-10: feed per-stage durations into worker metrics so
        # /api/worker/status can report stage percentiles.
        try:
            from apkg.server.app import worker_manager as _wm

            for stage_name, stage_seconds in (timing or {}).items():
                if isinstance(stage_seconds, (int, float)):
                    _wm.queue.record_stage_timing(str(stage_name), float(stage_seconds))
        except Exception:
            pass  # metrics must never break an analysis

        # Save model to workspace and create DB snapshot
        _manager.save_model(project_id, model)
        _manager.save_snapshot(project_id, model)
        _manager.save_snapshot_to_db(project_id, model, duration_seconds=duration)

        # Extract stats
        universal = model.get("universal", {})
        classes_count = len(universal.get("classes", []))
        endpoints_count = len(model.get("endpoints", []))

        arch = model.get("architecture_analysis", {})
        score_data = arch.get("score", {})
        score = score_data.get("overall_score") or score_data.get("overall")
        grade = score_data.get("overall_grade") or score_data.get("grade")
        smells_count = arch.get("smells", {}).get("summary", {}).get("total_smells", 0)
        detection = (model.get("metadata") or {}).get("detection") or {}
        language = (detection.get("language") or {}).get("name") if isinstance(detection, dict) else None

        _manager.update_project_stats(
            project_id,
            score=score,
            grade=grade,
            classes_count=classes_count,
            endpoints_count=endpoints_count,
            smells_count=smells_count,
            language=str(language) if language else None,
        )

        _manager.add_history_entry(
            project_id,
            score=score,
            grade=grade,
            classes_count=classes_count,
            endpoints_count=endpoints_count,
            duration_seconds=duration,
        )

        _set_active_job(
            project_id,
            status="completed",
            progress="Done.",
            retrying=False,
            score=score,
            grade=grade,
            classes_count=classes_count,
            endpoints_count=endpoints_count,
            duration_seconds=duration,
        )

        return {"score": score, "grade": grade, "classes": classes_count}

    except AnalysisCancelled:
        _set_active_job(
            project_id,
            status="cancelled",
            progress="Cancelado por el usuario",
            retrying=False,
            cancelled_at=time.time(),
        )
        raise
    except Exception as e:
        if job.attempts <= job.max_retries:
            # A retry is still available: keep the project "running" so the
            # WebSocket stays open and the UI does not announce a failure that
            # the worker is about to retry.
            _set_active_job(
                project_id,
                status="running",
                progress=(f"Retrying after error " f"({job.attempts}/{job.max_retries}): {e}"),
                retrying=True,
            )
        else:
            _set_active_job(
                project_id,
                status="failed",
                error=str(e),
                retrying=False,
            )
        raise


@router.get("/projects/{project_id}/doctor", response_model=DoctorFindingsResponse)
async def get_doctor_findings(project_id: str):
    """Get Architecture Doctor V2 findings."""
    model = _manager.load_model(project_id)
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")

    arch = model.get("architecture_analysis", {})
    findings = arch.get("doctor_findings")

    if findings is None:
        from apkg.rules.architecture_doctor_v2 import ArchitectureDoctorV2

        doctor = ArchitectureDoctorV2(model)
        findings = [f.to_dict() for f in doctor.diagnose()]
        arch["doctor_findings"] = findings

    return {"findings": findings, "total": len(findings)}


@router.get("/projects/{project_id}/quality-gate", response_model=QualityGateResponse)
async def get_quality_gate(project_id: str):
    """Evaluate the deterministic Quality Gate and technical debt for a project."""
    model = _manager.load_model(project_id)
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")

    from apkg.scoring.quality_gate import evaluate_quality_gate
    from apkg.smells.detectors import SolidDetector

    solid_smells = [s.to_dict() for s in SolidDetector().detect(model)]
    enriched_model = dict(model)
    existing_smells = list((model.get("smell_analysis") or {}).get("smells") or [])
    enriched_model["smell_analysis"] = {
        **(model.get("smell_analysis") or {}),
        "smells": existing_smells + solid_smells,
    }
    return evaluate_quality_gate(enriched_model).to_dict()


@router.get("/projects/{project_id}/sonar-findings", response_model=SonarFindingsResponse)
async def get_sonar_findings(project_id: str, limit: int = 200):
    """Scan project source files with deterministic Sonar-style rules."""
    from pathlib import Path
    from apkg.rules.sonar_rules import scan_project_sources

    project = _manager.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    root = Path(project.path)
    if not root.is_dir():
        return {"findings": [], "total": 0}

    findings = scan_project_sources(root)
    capped = [f.to_dict() for f in findings[: max(1, min(limit, 1000))]]
    return {"findings": capped, "total": len(findings)}


@router.get("/projects/{project_id}/graph/blast-radius", response_model=BlastRadiusResponse)
async def get_graph_blast_radius(project_id: str, target: str, max_hops: int = 4):
    """Compute transitive reverse dependents (blast radius) for a target component."""
    from apkg.graph.graph_analyzer import compute_blast_radius

    model = _manager.load_model(project_id)
    if not model:
        raise HTTPException(status_code=404, detail="Model not found")

    if not target.strip():
        raise HTTPException(status_code=400, detail="Target node is required")

    return compute_blast_radius(model, target.strip(), max_hops=max_hops)
