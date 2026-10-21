"""Priority job queue for background analysis tasks."""

from __future__ import annotations

import asyncio
import time
import uuid
from dataclasses import dataclass, field
from enum import IntEnum, auto
from typing import Any, Callable, Optional


class JobPriority(IntEnum):
    """Job priority levels (lower = higher priority)."""
    CRITICAL = 1   # User-triggered analysis
    HIGH = 2       # PR analysis, branch compare
    NORMAL = 3     # File watcher triggered re-analysis
    LOW = 4        # Evolution analysis, background tasks


class JobStatus:
    """Job status constants."""
    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


@dataclass(order=True)
class Job:
    """A unit of work to be processed by the worker."""

    priority: JobPriority
    created_at: float = field(compare=True)
    id: str = field(default_factory=lambda: str(uuid.uuid4())[:8], compare=False)
    type: str = field(default="analysis", compare=False)
    params: dict[str, Any] = field(default_factory=dict, compare=False)
    status: str = field(default=JobStatus.PENDING, compare=False)
    progress: str = field(default="", compare=False)
    result: Any = field(default=None, compare=False, repr=False)
    error: Optional[str] = field(default=None, compare=False)
    started_at: Optional[float] = field(default=None, compare=False)
    completed_at: Optional[float] = field(default=None, compare=False)
    callback: Optional[Callable] = field(default=None, compare=False, repr=False)

    @property
    def elapsed(self) -> Optional[float]:
        """Elapsed time in seconds."""
        if self.started_at is None:
            return None
        end = self.completed_at or time.time()
        return end - self.started_at

    def to_dict(self) -> dict[str, Any]:
        """Serialize job to dict (for API responses)."""
        return {
            "id": self.id,
            "type": self.type,
            "priority": self.priority.name,
            "status": self.status,
            "progress": self.progress,
            "error": self.error,
            "created_at": self.created_at,
            "started_at": self.started_at,
            "completed_at": self.completed_at,
            "elapsed": self.elapsed,
        }


class JobQueue:
    """
    Async priority queue for background jobs.
    
    Thread-safe: can be fed from any thread, consumed from the asyncio loop.
    """

    def __init__(self, max_size: int = 100):
        self._queue: asyncio.PriorityQueue[Job] = asyncio.PriorityQueue(maxsize=max_size)
        self._jobs: dict[str, Job] = {}
        self._lock = asyncio.Lock()

    async def put(self, job: Job) -> str:
        """Add a job to the queue. Returns job ID."""
        async with self._lock:
            self._jobs[job.id] = job
        await self._queue.put(job)
        return job.id

    async def get(self) -> Job:
        """Get the highest priority job (blocks until available)."""
        job = await self._queue.get()
        return job

    def get_job(self, job_id: str) -> Optional[Job]:
        """Get job by ID (non-blocking)."""
        return self._jobs.get(job_id)

    def get_all_jobs(self) -> list[dict[str, Any]]:
        """Get all jobs as dicts."""
        return [j.to_dict() for j in self._jobs.values()]

    def get_active_jobs(self) -> list[Job]:
        """Get running jobs."""
        return [j for j in self._jobs.values() if j.status == JobStatus.RUNNING]

    def get_pending_jobs(self) -> list[Job]:
        """Get pending jobs."""
        return [j for j in self._jobs.values() if j.status == JobStatus.PENDING]

    async def cancel(self, job_id: str) -> bool:
        """Cancel a pending job."""
        job = self._jobs.get(job_id)
        if job and job.status == JobStatus.PENDING:
            job.status = JobStatus.CANCELLED
            return True
        return False

    def cleanup_old(self, max_age_seconds: float = 3600) -> int:
        """Remove completed/failed jobs older than max_age_seconds."""
        cutoff = time.time() - max_age_seconds
        to_remove = [
            jid for jid, j in self._jobs.items()
            if j.status in (JobStatus.COMPLETED, JobStatus.FAILED, JobStatus.CANCELLED)
            and j.completed_at and j.completed_at < cutoff
        ]
        for jid in to_remove:
            del self._jobs[jid]
        return len(to_remove)

    @property
    def pending_count(self) -> int:
        return self._queue.qsize()

    @property
    def total_count(self) -> int:
        return len(self._jobs)

    def has_pending_for(self, job_type: str, **params) -> bool:
        """Check if there's already a pending/running job of this type with these params."""
        for job in self._jobs.values():
            if (
                job.type == job_type
                and job.status in (JobStatus.PENDING, JobStatus.RUNNING)
                and all(job.params.get(k) == v for k, v in params.items())
            ):
                return True
        return False
