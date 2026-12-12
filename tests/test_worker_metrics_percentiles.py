"""Worker duration percentiles + stage timing (PIPE-10)."""

from __future__ import annotations

import time

import pytest

from apkg.worker.job_queue import Job, JobPriority, JobQueue, JobStatus, _percentile
from apkg.worker.worker_manager import WorkerManager


class TestPercentile:
    def test_nearest_rank(self):
        ordered = [1.0, 2.0, 3.0, 4.0, 5.0]
        assert _percentile(ordered, 0.0) == 1.0
        assert _percentile(ordered, 0.5) == 3.0
        assert _percentile(ordered, 0.95) == 5.0
        assert _percentile(ordered, 1.0) == 5.0
        assert _percentile([], 0.5) == 0.0


def _finished(job_type: str, started: float, elapsed: float) -> Job:
    job = Job(
        priority=JobPriority.NORMAL,
        created_at=started - 1,
        type=job_type,
    )
    job.status = JobStatus.COMPLETED
    job.started_at = started
    job.completed_at = started + elapsed
    return job


@pytest.mark.asyncio
async def test_duration_stats_include_percentiles_and_by_type():
    queue = JobQueue(max_size=10)
    await queue.put(_finished("analysis", 100.0, 10.0))
    await queue.put(_finished("analysis", 200.0, 20.0))
    await queue.put(_finished("git_compare", 300.0, 2.0))

    durations = queue.get_duration_stats()

    assert durations["samples"] == 3
    assert durations["p50_seconds"] == 10.0
    assert durations["p95_seconds"] == 20.0
    assert durations["by_type"]["analysis"]["samples"] == 2
    assert durations["by_type"]["git_compare"]["average_seconds"] == 2.0
    assert queue.metrics()["durations"]["p95_seconds"] == 20.0


@pytest.mark.asyncio
async def test_stage_timing_stats_and_cap():
    queue = JobQueue(max_size=5)
    for seconds in (1.0, 2.0, 3.0, 4.0):
        queue.record_stage_timing("parser", seconds)
    queue.record_stage_timing("negative", -1.0)

    stats = queue.get_stage_timing_stats()

    assert stats["parser"]["samples"] == 4
    assert stats["parser"]["p50_seconds"] == 2.0
    assert stats["parser"]["p95_seconds"] == 4.0
    assert "negative" not in stats
    assert queue.metrics()["stage_timing"]["parser"]["samples"] == 4

    # Cap: old samples are dropped instead of growing forever.
    for _ in range(500):
        queue.record_stage_timing("git", 0.5)
    assert queue.get_stage_timing_stats()["git"]["samples"] == JobQueue._STAGE_SAMPLE_LIMIT


@pytest.mark.asyncio
async def test_worker_status_exposes_stage_timing(monkeypatch):
    manager = WorkerManager(max_workers=1)
    manager.queue.record_stage_timing("git", 1.25)
    metrics = manager.get_metrics()
    assert metrics["stage_timing"]["git"]["p50_seconds"] == 1.25
    assert metrics["durations"]["samples"] == 0
    assert metrics["durations"]["p50_seconds"] is None
