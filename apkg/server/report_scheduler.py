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
        return results
