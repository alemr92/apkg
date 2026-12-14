"""Local scheduler for generated PDF reports.

The scheduler is intentionally in-process and local-first: APKG has no SMTP or
external delivery channel configured, so a scheduled report is generated into
the project workspace and recorded in the report history. The dashboard is the
delivery surface.
"""
from __future__ import annotations

import logging
import threading
from datetime import datetime
from typing import Any

from apkg.workspace import WorkspaceManager

logger = logging.getLogger(__name__)

DEFAULT_POLL_SECONDS = 30


def generate_report(
    manager: WorkspaceManager, project_id: str, report_type: str
) -> dict[str, Any]:
    """Generate a PDF for a project and record it in the report history.

    Raises on any failure so the caller can persist an honest error status.
    """
    from .routes.exports import _generate_pdf

    model = manager.load_model(project_id)
    if not model:
        raise RuntimeError("No analysis available for this project")

    pdf_bytes = _generate_pdf(model, report_type)
    exports_dir = manager.get_workspace_path(project_id) / "exports"
    exports_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{report_type}_report.pdf"
    output_path = exports_dir / filename
    output_path.write_bytes(pdf_bytes)
    manager.add_report_record(project_id, report_type, filename, len(pdf_bytes))
    return {
        "filename": filename,
        "size_bytes": len(pdf_bytes),
        "path": str(output_path),
    }


def run_schedule(manager: WorkspaceManager, schedule: dict[str, Any]) -> dict[str, Any]:
    """Run one schedule, recording success or failure without raising."""
    schedule_id = schedule["id"]
    project_id = schedule["project_id"]
    report_type = schedule["report_type"]
    try:
        result = generate_report(manager, project_id, report_type)
        manager.mark_report_schedule_run(schedule_id, "ok")
        return {"schedule_id": schedule_id, "status": "ok", **result}
    except Exception as exc:  # noqa: BLE001 - persisted as schedule status
        logger.warning(
            "Scheduled report %s for project %s failed: %s",
            schedule_id,
            project_id,
            exc,
        )
        manager.mark_report_schedule_run(schedule_id, "error", str(exc))
        return {
            "schedule_id": schedule_id,
            "status": "error",
            "error": str(exc),
        }


def enqueue_scheduled_analysis(
    manager: WorkspaceManager, schedule: dict[str, Any]
) -> dict[str, Any]:
    """Enqueue one scheduled analysis (PIPE-13), recording the outcome.

    The worker's per-project lock (PIPE-05) and dedup (PIPE-07) are the
    authority: if an analysis is already active for the project this run
    records ``already_running`` with the active job id instead of queueing
    a duplicate. The idempotency key derives from schedule + due window so
    a scheduler retry inside the same window replays to the same job.
    """
    schedule_id = schedule["id"]
    project_id = schedule["project_id"]
    try:
        from apkg.server.app import worker_manager
        from apkg.server.idempotency import job_params_for_idempotency

        action = f"scheduled-analysis:{schedule_id}:{schedule.get('next_run_at', '')}"
        params = job_params_for_idempotency(
            "analysis", project_id, action, {"project_id": project_id}
        )
        project = manager.get_project(project_id)
        if not project:
            raise RuntimeError("Project not found for scheduled analysis")
        path = str(project.path)

        existing = worker_manager.queue.find_active_for_project("analysis", project_id)
        if existing is not None:
            manager.mark_analysis_schedule_run(
                schedule_id, "already_running", job_id=existing.id
            )
            return {
                "schedule_id": schedule_id,
                "status": "already_running",
                "job_id": existing.id,
            }

        import asyncio

        async def _submit() -> str | None:
            return await worker_manager.submit(
                job_type="analysis",
                params={"project_id": project_id, "path": path, **params},
                deduplicate=True,
            )

        try:
            asyncio.get_running_loop()
        except RuntimeError:
            # Scheduler thread: drive the submit to completion here.
            job_id = asyncio.run(_submit())
        else:
            # Inside a request event loop: fire-and-forget task; the queue
            # dedup + per-project lock still guarantee a single analysis.
            asyncio.get_running_loop().create_task(_submit())
            job_id = "pending"

        if job_id is None:
            raise RuntimeError("Analysis job could not be queued")
        manager.mark_analysis_schedule_run(schedule_id, "queued", job_id=job_id)
        return {"schedule_id": schedule_id, "status": "queued", "job_id": job_id}
    except Exception as exc:  # noqa: BLE001 - persisted as schedule status
        logger.warning(
            "Scheduled analysis %s for project %s failed: %s",
            schedule_id,
            project_id,
            exc,
        )
        manager.mark_analysis_schedule_run(schedule_id, "error", str(exc))
        return {
            "schedule_id": schedule_id,
            "status": "error",
            "error": str(exc),
        }


class ReportScheduler:
    """Poll due schedules and generate their reports in a daemon thread."""

    def __init__(
        self,
        manager: WorkspaceManager | None = None,
        poll_seconds: int = DEFAULT_POLL_SECONDS,
    ) -> None:
        self._manager = manager or WorkspaceManager()
        self._poll_seconds = max(1, int(poll_seconds))
        self._stop = threading.Event()
        self._thread: threading.Thread | None = None
        self._run_lock = threading.Lock()

    @property
    def running(self) -> bool:
        return bool(self._thread and self._thread.is_alive())

    def start(self) -> None:
        if self.running:
            return
        self._stop.clear()
        self._thread = threading.Thread(
            target=self._loop,
            name="apkg-report-scheduler",
            daemon=True,
        )
        self._thread.start()

    def stop(self) -> None:
        self._stop.set()
        if self._thread:
            self._thread.join(timeout=5)
        self._thread = None

    def _loop(self) -> None:
        while not self._stop.wait(self._poll_seconds):
            try:
                self.run_due()
            except Exception:  # noqa: BLE001 - keep the scheduler alive
                logger.exception("Scheduled report sweep failed")

    def run_due(self, now: datetime | None = None) -> list[dict[str, Any]]:
        """Run every due schedule once, serialized to avoid double generation."""
        results: list[dict[str, Any]] = []
        with self._run_lock:
            for schedule in self._manager.due_report_schedules(now):
                results.append(run_schedule(self._manager, schedule))
            # PIPE-13: the same sweep enqueues due analysis schedules.
            for schedule in self._manager.due_analysis_schedules(now):
                results.append(enqueue_scheduled_analysis(self._manager, schedule))
        return results
