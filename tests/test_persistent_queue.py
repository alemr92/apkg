"""Persistent job queue (PIPE-01): restart recovers pending, fails running."""
from __future__ import annotations

import asyncio
import json
from pathlib import Path

from apkg.worker.job_queue import Job, JobPriority, JobQueue, JobStatus
from apkg.worker.worker_manager import WorkerManager


def _job(job_id: str, status: str = JobStatus.PENDING) -> Job:
    return Job(
        priority=JobPriority.NORMAL,
        created_at=1700000000.0,
        id=job_id,
        type="analysis",
        params={"project_id": "p1", "path": "/tmp/p1"},
        status=status,
    )


def test_put_persists_and_new_queue_recovers_pending(tmp_path: Path) -> None:
    path = tmp_path / "worker_jobs.jsonl"
    queue = JobQueue(max_size=10, persist_path=path)

    async def _run() -> None:
        await queue.put(_job("job-pend"))
        await queue.put(_job("job-done", JobStatus.COMPLETED))

    asyncio.run(_run())
    assert path.is_file()
    lines = [json.loads(l) for l in path.read_text(encoding="utf-8").splitlines() if l.strip()]
    assert {l["id"] for l in lines} == {"job-pend", "job-done"}

    recovered = JobQueue(max_size=10, persist_path=path)
    assert recovered.get_job("job-pend") is not None
    assert recovered.get_job("job-pend").params["project_id"] == "p1"
    stats = recovered.recovery_stats()
    assert stats == {"persisted": True, "recovered_pending": 1, "recovered_running_failed": 0}
    assert recovered.metrics()["persistence"]["persisted"] is True


def test_running_job_is_marked_failed_on_recovery(tmp_path: Path) -> None:
    path = tmp_path / "worker_jobs.jsonl"
    path.write_text(
        json.dumps(
            _job("job-run", JobStatus.RUNNING).to_persisted_dict()
        )
        + "\n",
        encoding="utf-8",
    )

    queue = JobQueue(max_size=10, persist_path=path)
    job = queue.get_job("job-run")
    assert job is not None
    assert job.status == JobStatus.FAILED
    assert "restart" in (job.error or "").lower()
    assert queue.recovery_stats()["recovered_running_failed"] == 1


def test_restore_pending_reenqueues_recovered_jobs(tmp_path: Path) -> None:
    path = tmp_path / "worker_jobs.jsonl"
    first = JobQueue(max_size=10, persist_path=path)
    asyncio.run(first.put(_job("job-pend")))

    recovered = JobQueue(max_size=10, persist_path=path)

    async def _drain() -> int:
        return await recovered.restore_pending()

    assert asyncio.run(_drain()) == 1
    assert recovered.pending_count == 1


def test_no_persist_path_keeps_in_memory_behavior() -> None:
    queue = JobQueue(max_size=10)
    assert queue.recovery_stats()["persisted"] is False
    queue.persist_now()  # must be a harmless no-op


def test_worker_manager_recovers_and_executes_after_restart(tmp_path: Path) -> None:
    path = tmp_path / "worker_jobs.jsonl"
    seen: list[str] = []

    async def _scenario() -> None:
        first = WorkerManager(max_workers=1, max_queue_size=10, persist_path=path)
        first.register_handler("analysis", lambda job: seen.append(job.id))
        await first.queue.put(_job("job-restored"))
        # Simulate a restart: a new manager over the same snapshot.
        second = WorkerManager(max_workers=1, max_queue_size=10, persist_path=path)
        second.register_handler("analysis", lambda job: seen.append(job.id))
        await second.start()
        try:
            for _ in range(50):
                job = second.queue.get_job("job-restored")
                if job is not None and job.status == JobStatus.COMPLETED:
                    break
                await asyncio.sleep(0.05)
        finally:
            await second.stop()

    asyncio.run(_scenario())
    job = json.loads(path.read_text(encoding="utf-8").splitlines()[0])
    assert job["status"] == JobStatus.COMPLETED
    assert seen == ["job-restored"]
