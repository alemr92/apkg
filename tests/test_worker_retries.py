"""Tests for worker retry policies and exponential backoff (F2-7)."""

from __future__ import annotations

import asyncio

import pytest
from fastapi.testclient import TestClient

from apkg.server import app as app_module
from apkg.server.app import create_app
from apkg.worker.job_queue import Job, JobPriority, JobQueue, JobStatus, RetryPolicy
from apkg.worker.worker_manager import WorkerManager


async def _wait_until(predicate, timeout: float = 3.0) -> None:
    """Poll ``predicate`` until it is true or the timeout expires."""
    deadline = asyncio.get_running_loop().time() + timeout
    while asyncio.get_running_loop().time() < deadline:
        if predicate():
            return
        await asyncio.sleep(0.01)
    raise AssertionError("condition was not met before the timeout")


class TestRetryMatrix:
    """PIPE-14: deterministic errors are not retried; transient ones are."""

    def test_pipeline_error_codes_are_deterministic(self):
        policy = RetryPolicy(max_retries=3)

        for code in (
            "SCAN_001: Repository path does not exist",
            "PARSE_002: Unsupported language: cobol",
            "MODEL_002: $.entities: 'events' is a required property",
            "LIMIT_001: file budget exceeded",
            "INVALID_001: Provide a valid project directory path",
        ):
            assert policy.should_retry(RuntimeError(code)) is False, code

    def test_value_errors_are_deterministic_unless_transient(self):
        policy = RetryPolicy(max_retries=3)

        assert policy.should_retry(ValueError("bad schema shape")) is False
        assert policy.should_retry(ValueError("connection timeout after 30s")) is True

    def test_transient_errors_are_retried(self):
        policy = RetryPolicy(max_retries=3)

        assert policy.should_retry(TimeoutError("timed out")) is True
        assert policy.should_retry(ConnectionError("reset by peer")) is True
        assert policy.should_retry(RuntimeError("semgrep unavailable")) is True


class TestRetryPolicy:
    def test_delay_grows_exponentially(self):
        policy = RetryPolicy(max_retries=4, base_delay=2.0, max_delay=60.0)

        assert policy.delay_for(0) == 0.0
        assert policy.delay_for(1) == 2.0
        assert policy.delay_for(2) == 4.0
        assert policy.delay_for(3) == 8.0

    def test_delay_is_capped(self):
        policy = RetryPolicy(max_retries=5, base_delay=10.0, max_delay=25.0)

        assert policy.delay_for(1) == 10.0
        assert policy.delay_for(2) == 20.0
        assert policy.delay_for(3) == 25.0

    def test_default_policy_disables_retries(self):
        assert RetryPolicy().max_retries == 0


class TestJobRetryFields:
    def test_to_dict_exposes_retry_state(self):
        job = Job(priority=JobPriority.NORMAL, created_at=1.0, type="analysis")
        job.attempts = 1
        job.max_retries = 2
        job.next_attempt_at = 10.0

        payload = job.to_dict()

        assert payload["attempts"] == 1
        assert payload["max_retries"] == 2
        assert payload["next_attempt_at"] == 10.0
        assert payload["retrying"] is True

    def test_retrying_is_false_for_running_jobs(self):
        job = Job(priority=JobPriority.NORMAL, created_at=1.0, type="analysis")
        job.status = JobStatus.RUNNING
        job.next_attempt_at = 10.0

        assert job.retrying is False

    @pytest.mark.asyncio
    async def test_cancel_clears_pending_retry(self):
        queue = JobQueue(max_size=5)
        job = Job(priority=JobPriority.NORMAL, created_at=1.0, type="analysis")
        job.next_attempt_at = 10.0
        await queue.put(job)

        assert await queue.cancel(job.id) is True

        assert job.next_attempt_at is None
        assert job.retrying is False


class TestRetryMetrics:
    @pytest.mark.asyncio
    async def test_scheduled_and_attempt_counters(self):
        queue = JobQueue(max_size=5)
        retrying = Job(priority=JobPriority.NORMAL, created_at=1.0, type="analysis")
        retrying.attempts = 1
        retrying.max_retries = 2
        retrying.next_attempt_at = 10.0
        exhausted = Job(priority=JobPriority.NORMAL, created_at=1.0, type="analysis")
        exhausted.status = JobStatus.FAILED
        exhausted.attempts = 3
        exhausted.max_retries = 2
        await queue.put(retrying)
        await queue.put(exhausted)

        retries = queue.metrics()["retries"]

        assert retries == {"scheduled": 1, "attempts": 4, "exhausted": 1}


class TestWorkerRetries:
    @pytest.mark.asyncio
    async def test_failed_job_is_retried_until_success(self):
        manager = WorkerManager(max_workers=1)
        calls: list[int] = []

        def handler(job: Job):
            calls.append(job.attempts)
            if len(calls) < 3:
                raise RuntimeError(f"transient {len(calls)}")
            return "recovered"

        manager.register_handler(
            "flaky",
            handler,
            retry_policy=RetryPolicy(max_retries=2, base_delay=0.01, max_delay=0.02),
        )

        await manager.start()
        try:
            job_id = await manager.submit("flaky", {"value": 1})
            assert job_id is not None
            await _wait_until(lambda: manager.get_job_status(job_id)["status"] == JobStatus.COMPLETED)

            status = manager.get_job_status(job_id)
            assert calls == [1, 2, 3]
            assert status["status"] == JobStatus.COMPLETED
            assert status["attempts"] == 3
            assert status["max_retries"] == 2
            assert status["retrying"] is False
            assert status["next_attempt_at"] is None
            assert manager.queue.metrics()["retries"]["attempts"] == 3
        finally:
            await manager.stop()

    @pytest.mark.asyncio
    async def test_retry_budget_is_exhausted(self):
        manager = WorkerManager(max_workers=1)
        calls: list[int] = []

        def handler(job: Job):
            calls.append(job.attempts)
            raise RuntimeError(f"failure {len(calls)}")

        manager.register_handler(
            "broken",
            handler,
            retry_policy=RetryPolicy(max_retries=1, base_delay=0.01, max_delay=0.01),
        )

        await manager.start()
        try:
            job_id = await manager.submit("broken", {})
            assert job_id is not None
            await _wait_until(lambda: manager.get_job_status(job_id)["status"] == JobStatus.FAILED)

            status = manager.get_job_status(job_id)
            assert calls == [1, 2]
            assert status["attempts"] == 2
            assert status["error"] == "failure 2"
            assert status["completed_at"] is not None
            assert manager.queue.metrics()["retries"]["exhausted"] == 1
        finally:
            await manager.stop()

    @pytest.mark.asyncio
    async def test_deterministic_failure_is_not_retried(self):
        """PIPE-14: a parse failure must fail fast even with retry budget."""
        manager = WorkerManager(max_workers=1)
        calls: list[int] = []

        def handler(job: Job):
            calls.append(job.attempts)
            raise RuntimeError("PARSE_002: Unsupported language: cobol")

        manager.register_handler(
            "deterministic",
            handler,
            retry_policy=RetryPolicy(max_retries=3, base_delay=0.01, max_delay=0.01),
        )

        await manager.start()
        try:
            job_id = await manager.submit("deterministic", {})
            assert job_id is not None
            await _wait_until(lambda: manager.get_job_status(job_id)["status"] == JobStatus.FAILED)

            status = manager.get_job_status(job_id)
            assert calls == [1]
            assert status["attempts"] == 1
            assert "PARSE_002" in status["error"]
        finally:
            await manager.stop()

    @pytest.mark.asyncio
    async def test_jobs_without_policy_are_not_retried(self):
        manager = WorkerManager(max_workers=1)
        calls: list[int] = []

        def handler(job: Job):
            calls.append(job.attempts)
            raise RuntimeError("no retries")

        manager.register_handler("once", handler)

        await manager.start()
        try:
            job_id = await manager.submit("once", {})
            assert job_id is not None
            await _wait_until(lambda: manager.get_job_status(job_id)["status"] == JobStatus.FAILED)

            status = manager.get_job_status(job_id)
            assert calls == [1]
            assert status["attempts"] == 1
            assert status["max_retries"] == 0
        finally:
            await manager.stop()

    @pytest.mark.asyncio
    async def test_backoff_window_is_visible_and_cancellable(self):
        manager = WorkerManager(max_workers=1)
        calls: list[int] = []

        def handler(job: Job):
            calls.append(job.attempts)
            raise RuntimeError("always fails")

        manager.register_handler(
            "slow-retry",
            handler,
            retry_policy=RetryPolicy(max_retries=1, base_delay=0.4, max_delay=0.4),
        )

        await manager.start()
        try:
            job_id = await manager.submit("slow-retry", {})
            assert job_id is not None
            await _wait_until(lambda: manager.get_job_status(job_id)["retrying"] is True)

            metrics = manager.get_metrics()
            assert metrics["by_status"][JobStatus.PENDING] == 1
            assert metrics["retries"]["scheduled"] == 1

            assert await manager.cancel_job(job_id) is True
            await asyncio.sleep(0.6)

            status = manager.get_job_status(job_id)
            assert calls == [1]
            assert status["status"] == JobStatus.CANCELLED
            assert status["retrying"] is False
        finally:
            await manager.stop()

    @pytest.mark.asyncio
    async def test_callback_runs_once_after_final_attempt(self):
        manager = WorkerManager(max_workers=1)
        callback_statuses: list[str] = []
        calls: list[int] = []

        def handler(job: Job):
            calls.append(job.attempts)
            if len(calls) == 1:
                raise RuntimeError("first attempt fails")
            return "ok"

        def callback(job: Job):
            callback_statuses.append(job.status)

        manager.register_handler(
            "retry-callback",
            handler,
            retry_policy=RetryPolicy(max_retries=1, base_delay=0.01, max_delay=0.01),
        )

        await manager.start()
        try:
            job_id = await manager.submit("retry-callback", {}, callback=callback)
            assert job_id is not None
            await _wait_until(lambda: manager.get_job_status(job_id)["status"] == JobStatus.COMPLETED)

            assert calls == [1, 2]
            assert callback_statuses == [JobStatus.COMPLETED]
        finally:
            await manager.stop()

    @pytest.mark.asyncio
    async def test_stop_cancels_pending_backoff(self):
        manager = WorkerManager(max_workers=1)
        calls: list[int] = []

        def handler(job: Job):
            calls.append(job.attempts)
            raise RuntimeError("always fails")

        manager.register_handler(
            "long-backoff",
            handler,
            retry_policy=RetryPolicy(max_retries=1, base_delay=5.0, max_delay=5.0),
        )

        await manager.start()
        job_id = await manager.submit("long-backoff", {})
        assert job_id is not None
        await _wait_until(lambda: manager.get_job_status(job_id)["retrying"] is True)

        await manager.stop()
        await asyncio.sleep(0.05)

        assert calls == [1]
        assert manager._retry_tasks == set()


class TestRetryConfiguration:
    def test_app_registers_retry_policies(self):
        with TestClient(create_app()) as client:
            assert client.get("/api/health").status_code == 200

            policies = app_module.worker_manager._retry_policies
            assert policies["analysis"].max_retries == 1
            assert policies["git_compare"].max_retries == 1
            assert policies["git_evolution"].max_retries == 1

            status = client.get("/api/worker/status").json()
            assert "retries" in status["metrics"]
