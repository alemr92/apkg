"""Tests for worker observability and job cancellation (M-16)."""

from __future__ import annotations

import threading
import time
from types import SimpleNamespace

import pytest
from fastapi.testclient import TestClient

from apkg.server import app as app_module
from apkg.server.app import create_app
from apkg.server.routes import analysis as analysis_routes
from apkg.worker.job_queue import Job, JobPriority, JobQueue, JobStatus
from apkg.worker.worker_manager import WorkerManager


def _job(
    *,
    status: str = JobStatus.PENDING,
    started_at: float | None = None,
    completed_at: float | None = None,
    created_at: float | None = None,
    job_type: str = "test",
) -> Job:
    job = Job(
        priority=JobPriority.NORMAL,
        created_at=created_at if created_at is not None else time.time(),
        type=job_type,
    )
    job.status = status
    job.started_at = started_at
    job.completed_at = completed_at
    return job


class TestQueueMetrics:
    @pytest.mark.asyncio
    async def test_metrics_counts_jobs_by_status(self):
        queue = JobQueue(max_size=10)
        pending = _job()
        running = _job(status=JobStatus.RUNNING)
        completed = _job(
            status=JobStatus.COMPLETED,
            started_at=100.0,
            completed_at=104.0,
        )
        failed = _job(
            status=JobStatus.FAILED,
            started_at=100.0,
            completed_at=102.0,
        )
        for job in (pending, running, completed, failed):
            await queue.put(job)

        metrics = queue.metrics()

        assert metrics["total"] == 4
        assert metrics["queue_depth"] == 4
        assert metrics["queue_capacity"] == 10
        assert metrics["by_status"] == {
            "pending": 1,
            "running": 1,
            "completed": 1,
            "failed": 1,
            "cancelled": 0,
        }

    @pytest.mark.asyncio
    async def test_metrics_reports_duration_statistics(self):
        queue = JobQueue(max_size=10)
        first = _job(status=JobStatus.COMPLETED, started_at=100.0, completed_at=102.0)
        second = _job(status=JobStatus.COMPLETED, started_at=200.0, completed_at=206.0)
        await queue.put(first)
        await queue.put(second)

        durations = queue.metrics()["durations"]

        assert durations["samples"] == 2
        assert durations["last_seconds"] == 6.0
        assert durations["average_seconds"] == 4.0
        assert durations["max_seconds"] == 6.0

    def test_metrics_without_finished_jobs(self):
        queue = JobQueue(max_size=5)

        metrics = queue.metrics()

        assert metrics["total"] == 0
        assert metrics["oldest_pending_seconds"] is None
        assert metrics["durations"] == {
            "samples": 0,
            "last_seconds": None,
            "average_seconds": None,
            "max_seconds": None,
            "p50_seconds": None,
            "p95_seconds": None,
            "p99_seconds": None,
            "by_type": {},
        }

    @pytest.mark.asyncio
    async def test_oldest_pending_seconds_ignores_running_jobs(self):
        queue = JobQueue(max_size=10)
        old_pending = _job(created_at=time.time() - 30)
        running = _job(status=JobStatus.RUNNING, created_at=time.time() - 120)
        await queue.put(old_pending)
        await queue.put(running)

        oldest = queue.metrics()["oldest_pending_seconds"]

        assert oldest is not None
        assert 29 <= oldest <= 35


class TestJobCancellation:
    @pytest.mark.asyncio
    async def test_cancel_marks_completed_at(self):
        queue = JobQueue(max_size=10)
        job = _job()
        await queue.put(job)

        assert await queue.cancel(job.id) is True

        assert job.status == JobStatus.CANCELLED
        assert job.completed_at is not None
        assert queue.metrics()["by_status"]["cancelled"] == 1
        # The job keeps its slot until the consumer discards it, so the
        # queue depth is honest about occupied capacity.
        assert queue.metrics()["queue_depth"] == 1

    @pytest.mark.asyncio
    async def test_cancel_running_job_sets_cooperative_token(self):
        queue = JobQueue(max_size=10)
        job = _job(status=JobStatus.RUNNING)
        await queue.put(job)

        assert await queue.cancel(job.id) is True

        assert job.cancel_event.is_set()
        # The job stays running until its handler observes the token.
        assert job.status == JobStatus.RUNNING
        assert queue.metrics()["by_status"]["running"] == 1

    @pytest.mark.asyncio
    async def test_cancelled_jobs_no_longer_block_deduplication(self):
        queue = JobQueue(max_size=10)
        job = _job(job_type="analysis")
        job.params = {"project_id": "abc"}
        await queue.put(job)

        assert queue.has_pending_for("analysis", project_id="abc") is True
        await queue.cancel(job.id)
        assert queue.has_pending_for("analysis", project_id="abc") is False

    @pytest.mark.asyncio
    async def test_cancelled_jobs_are_cleaned_up(self):
        queue = JobQueue(max_size=10)
        job = _job()
        await queue.put(job)
        await queue.cancel(job.id)
        job.completed_at = time.time() - 7200

        assert queue.cleanup_old(max_age_seconds=3600) == 1
        assert queue.total_count == 0

    @pytest.mark.asyncio
    async def test_cancel_job_notifies_subscribers(self):
        manager = WorkerManager(max_workers=1)
        notifications: list[str] = []
        manager.register_handler("slow", lambda job: "done")
        manager.subscribe("slow", lambda job: notifications.append(job.status))

        try:
            job_id = await manager.submit("slow", {"value": 1})
            assert job_id is not None

            assert await manager.cancel_job(job_id) is True

            status = manager.get_job_status(job_id)
            assert status["status"] == JobStatus.CANCELLED
            assert notifications == [JobStatus.CANCELLED]
        finally:
            await manager.stop()

    @pytest.mark.asyncio
    async def test_cancel_unknown_job_returns_false(self):
        manager = WorkerManager(max_workers=1)

        try:
            assert await manager.cancel_job("missing") is False
        finally:
            await manager.stop()


class TestWorkerApi:
    def test_worker_status_includes_metrics(self):
        client = TestClient(create_app())

        response = client.get("/api/worker/status")

        assert response.status_code == 200
        payload = response.json()
        assert set(payload) == {"jobs", "watchers", "metrics"}
        assert payload["metrics"]["by_status"]["pending"] >= 0
        assert payload["metrics"]["max_workers"] == 2
        assert "durations" in payload["metrics"]

    def test_cancel_unknown_job_returns_404(self, monkeypatch):
        monkeypatch.setattr(app_module.worker_manager, "get_job", lambda job_id: None)
        client = TestClient(create_app())

        response = client.post("/api/worker/jobs/missing/cancel")

        assert response.status_code == 404

    def test_cancel_running_job_requests_cooperative_cancellation(self, monkeypatch):
        running = SimpleNamespace(
            status=JobStatus.RUNNING,
            params={},
            type="analysis",
            cancel_event=threading.Event(),
            to_dict=lambda: {"status": JobStatus.RUNNING},
        )
        monkeypatch.setattr(app_module.worker_manager, "get_job", lambda job_id: running)

        async def cancel(job_id: str) -> bool:
            running.cancel_event.set()
            return True

        monkeypatch.setattr(app_module.worker_manager, "cancel_job", cancel)
        client = TestClient(create_app())

        response = client.post("/api/worker/jobs/running/cancel")

        assert response.status_code == 200
        assert response.json()["status"] == "cancelling"
        assert running.cancel_event.is_set()

    def test_cancel_pending_analysis_marks_project_cancelled(self, monkeypatch):
        job = _job(job_type="analysis")
        job.params = {"project_id": "project-cancel"}
        monkeypatch.setattr(app_module.worker_manager, "get_job", lambda job_id: job)

        async def cancel(job_id: str) -> bool:
            job.status = JobStatus.CANCELLED
            return True

        monkeypatch.setattr(app_module.worker_manager, "cancel_job", cancel)
        analysis_routes._active_jobs["project-cancel"] = {
            "status": "running",
            "job_id": job.id,
        }

        try:
            client = TestClient(create_app())
            response = client.post(f"/api/worker/jobs/{job.id}/cancel")

            assert response.status_code == 200
            assert response.json()["status"] == "cancelled"
            assert response.json()["job"]["status"] == JobStatus.CANCELLED
            assert analysis_routes._active_jobs["project-cancel"]["status"] == "cancelled"
            # Correlation survives the status update.
            assert analysis_routes._active_jobs["project-cancel"]["job_id"] == job.id

            status = client.get("/api/projects/project-cancel/analysis/status").json()
            assert status["status"] == "cancelled"
            assert status["job_id"] == job.id
        finally:
            analysis_routes._active_jobs.pop("project-cancel", None)

    def test_get_single_job_returns_status(self, monkeypatch):
        job = _job()
        monkeypatch.setattr(
            app_module.worker_manager,
            "get_job_status",
            lambda job_id: job.to_dict() if job_id == job.id else None,
        )
        client = TestClient(create_app())

        found = client.get(f"/api/worker/jobs/{job.id}")
        missing = client.get("/api/worker/jobs/missing")

        assert found.status_code == 200
        assert found.json()["id"] == job.id
        assert missing.status_code == 404
