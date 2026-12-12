"""Priority job queue for background analysis tasks."""

from __future__ import annotations

import asyncio
import threading
import time
import uuid
from dataclasses import dataclass, field
from enum import IntEnum, auto
from typing import Any, Callable, Optional


class JobPriority(IntEnum):
    """Job priority levels (lower = higher priority)."""

    CRITICAL = 1  # User-triggered analysis
    HIGH = 2  # PR analysis, branch compare
    NORMAL = 3  # File watcher triggered re-analysis
    LOW = 4  # Evolution analysis, background tasks


class JobStatus:
    """Job status constants."""

    PENDING = "pending"
    RUNNING = "running"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


def _percentile(ordered: list[float], quantile: float) -> float:
    """Nearest-rank percentile of an ascending list (PIPE-10)."""
    if not ordered:
        return 0.0
    if quantile <= 0:
        return ordered[0]
    if quantile >= 1:
        return ordered[-1]
    # Nearest-rank: ceil(q * n)-th smallest (p50 of [1..5] is the 3rd value).
    import math

    rank = max(1, math.ceil(quantile * len(ordered)))
    return ordered[min(rank, len(ordered)) - 1]


@dataclass(frozen=True)
class RetryPolicy:
    """Retry policy for a job type.

    ``max_retries`` counts additional attempts after the first failure, so the
    default policy disables retries. Delays grow exponentially and are capped
    by ``max_delay`` to avoid unbounded waits.
    """

    max_retries: int = 0
    base_delay: float = 1.0
    max_delay: float = 60.0

    def delay_for(self, attempt: int) -> float:
        """Seconds to wait after ``attempt`` failures (1-based)."""
        if attempt < 1:
            return 0.0
        return min(self.base_delay * (2 ** (attempt - 1)), self.max_delay)

    def should_retry(self, error: BaseException) -> bool:
        """Whether ``error`` is worth another attempt (PIPE-14 matrix).

        Deterministic failures — invalid input, parse/schema errors, missing
        paths, cancellation — will fail identically on every attempt, so
        retrying them only burns the budget. Transient failures (timeouts,
        connection/OS errors, generic runtime errors from external tools)
        are retried. Matching is by error-code prefix in the message (the
        pipeline reports ``SCAN_001``/``PARSE_002``/``MODEL_002``… as text)
        plus exception type when no code is present.
        """
        # Cancellation is handled before this is consulted, but keep the
        # guard so a cancelled job can never be resurrected by a retry.
        name = type(error).__name__
        if name in {"AnalysisCancelled", "CancelledError"}:
            return False

        message = str(error)
        upper = message.upper()
        deterministic_codes = (
            "SCAN_001",
            "PARSE_001",
            "PARSE_002",
            "MODEL_001",
            "MODEL_002",
            "LIMIT_001",
            "BUDGETEXCEEDED",
            "TIME BUDGET EXCEEDED",
            "INVALID_001",
            "PIPELINEERROR",
            "NOT FOUND",
            "NO SUCH FILE",
            "PERMISSION DENIED",
            "INVALID INPUT",
            "VALIDATION",
            "UNSUPPORTED LANGUAGE",
        )
        if any(code in upper for code in deterministic_codes):
            return False

        # Configuration/value errors are deterministic too.
        if isinstance(error, (ValueError, TypeError, KeyError, AttributeError)):
            # ...unless the message wraps a transient cause.
            transient_hints = ("TIMEOUT", "TEMPORARILY", "CONNECTION", "RESET BY PEER")
            return any(hint in upper for hint in transient_hints)

        if isinstance(error, (TimeoutError, ConnectionError, OSError)):
            return True

        return True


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
    attempts: int = field(default=0, compare=False)
    max_retries: int = field(default=0, compare=False)
    next_attempt_at: Optional[float] = field(default=None, compare=False)
    cancel_event: threading.Event = field(default_factory=threading.Event, compare=False, repr=False)

    @property
    def retrying(self) -> bool:
        """True while the job waits for its next attempt."""
        return self.status == JobStatus.PENDING and self.next_attempt_at is not None

    @property
    def elapsed(self) -> Optional[float]:
        """Elapsed time in seconds."""
        if self.started_at is None:
            return None
        end = self.completed_at or time.time()
        return end - self.started_at

    @property
    def queue_time(self) -> Optional[float]:
        """Seconds spent waiting in the queue before execution started."""
        if self.started_at is None:
            return None
        return self.started_at - self.created_at

    def to_dict(self) -> dict[str, Any]:
        """Serialize job to dict (for API responses).

        ``params`` is deliberately omitted: it can contain filesystem paths
        and is not needed by the UI to render progress.
        """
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
            "queue_time": self.queue_time,
            "attempts": self.attempts,
            "max_retries": self.max_retries,
            "next_attempt_at": self.next_attempt_at,
            "retrying": self.retrying,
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
        self._stage_samples: dict[str, list[float]] = {}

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
        """Request cancellation of a pending or running job.

        Pending jobs are removed from the work set immediately. Running jobs
        execute in a thread pool, so they cannot be killed; the queue sets a
        cooperative token that handlers check between stages. The job keeps the
        ``running`` status until the handler returns and the worker marks it
        ``cancelled``.
        """
        job = self._jobs.get(job_id)
        if job is None:
            return False
        if job.status == JobStatus.PENDING:
            job.status = JobStatus.CANCELLED
            job.completed_at = time.time()
            job.next_attempt_at = None
            return True
        if job.status == JobStatus.RUNNING:
            job.cancel_event.set()
            return True
        return False

    def get_status_counts(self) -> dict[str, int]:
        """Count jobs by status, including empty statuses."""
        counts = {
            JobStatus.PENDING: 0,
            JobStatus.RUNNING: 0,
            JobStatus.COMPLETED: 0,
            JobStatus.FAILED: 0,
            JobStatus.CANCELLED: 0,
        }
        for job in self._jobs.values():
            counts[job.status] = counts.get(job.status, 0) + 1
        return counts

    def get_duration_stats(self) -> dict[str, Any]:
        """Execution duration statistics for finished jobs (PIPE-10).

        Includes p50/p95/p99 percentiles across all finished jobs and a
        per-job-type breakdown so slow stages (git, enrichment, PDFs) are
        visible instead of hidden inside one average.
        """
        finished = [job for job in self._jobs.values() if job.started_at is not None and job.completed_at is not None]
        durations = [job.elapsed for job in finished if job.elapsed is not None]
        if not durations:
            return {
                "samples": 0,
                "last_seconds": None,
                "average_seconds": None,
                "max_seconds": None,
                "p50_seconds": None,
                "p95_seconds": None,
                "p99_seconds": None,
                "by_type": {},
            }

        finished.sort(key=lambda job: job.completed_at or 0.0)
        last = finished[-1].elapsed
        ordered = sorted(durations)
        by_type: dict[str, list[float]] = {}
        for job in finished:
            if job.elapsed is not None:
                by_type.setdefault(job.type, []).append(job.elapsed)
        return {
            "samples": len(durations),
            "last_seconds": round(last, 3) if last is not None else None,
            "average_seconds": round(sum(durations) / len(durations), 3),
            "max_seconds": round(max(durations), 3),
            "p50_seconds": round(_percentile(ordered, 0.50), 3),
            "p95_seconds": round(_percentile(ordered, 0.95), 3),
            "p99_seconds": round(_percentile(ordered, 0.99), 3),
            "by_type": {
                job_type: {
                    "samples": len(values),
                    "average_seconds": round(sum(values) / len(values), 3),
                    "p50_seconds": round(_percentile(sorted(values), 0.50), 3),
                    "p95_seconds": round(_percentile(sorted(values), 0.95), 3),
                }
                for job_type, values in sorted(by_type.items())
            },
        }

    def get_retry_stats(self) -> dict[str, Any]:
        """Retry counters for the queue.

        ``scheduled`` counts jobs waiting for their next attempt, ``attempts``
        totals every execution attempt and ``exhausted`` counts failed jobs
        that used their whole retry budget.
        """
        scheduled = [job for job in self._jobs.values() if job.retrying]
        exhausted = [
            job
            for job in self._jobs.values()
            if job.status == JobStatus.FAILED and job.max_retries > 0 and job.attempts > job.max_retries
        ]
        return {
            "scheduled": len(scheduled),
            "attempts": sum(job.attempts for job in self._jobs.values()),
            "exhausted": len(exhausted),
        }

    # In-memory stage timing samples (PIPE-10): stage -> recent durations.
    # Populated via record_stage_timing() from analysis handlers; capped so
    # metrics stay O(1)-ish and never grow unboundedly.
    _STAGE_SAMPLE_LIMIT = 200

    def record_stage_timing(self, stage: str, seconds: float) -> None:
        if seconds is None or seconds < 0:
            return
        samples = self._stage_samples.setdefault(stage, [])
        samples.append(float(seconds))
        if len(samples) > self._STAGE_SAMPLE_LIMIT:
            del samples[: len(samples) - self._STAGE_SAMPLE_LIMIT]

    def get_stage_timing_stats(self) -> dict[str, Any]:
        """Per-stage duration percentiles from recorded samples (PIPE-10)."""
        stats: dict[str, Any] = {}
        for stage, values in sorted(self._stage_samples.items()):
            if not values:
                continue
            ordered = sorted(values)
            stats[stage] = {
                "samples": len(values),
                "average_seconds": round(sum(values) / len(values), 3),
                "p50_seconds": round(_percentile(ordered, 0.50), 3),
                "p95_seconds": round(_percentile(ordered, 0.95), 3),
                "p99_seconds": round(_percentile(ordered, 0.99), 3),
                "max_seconds": round(max(values), 3),
            }
        return stats

    def metrics(self) -> dict[str, Any]:
        """Snapshot of queue depth, job counts and execution durations."""
        pending = [job for job in self._jobs.values() if job.status == JobStatus.PENDING]
        oldest_pending = round(time.time() - min(job.created_at for job in pending), 3) if pending else None
        return {
            "queue_depth": self._queue.qsize(),
            "queue_capacity": self._queue.maxsize,
            "total": len(self._jobs),
            "by_status": self.get_status_counts(),
            "oldest_pending_seconds": oldest_pending,
            "durations": self.get_duration_stats(),
            "retries": self.get_retry_stats(),
            # PIPE-10: pipeline-stage percentiles (parser, enrichment, git…)
            "stage_timing": self.get_stage_timing_stats(),
        }

    def cleanup_old(self, max_age_seconds: float = 3600) -> int:
        """Remove completed/failed jobs older than max_age_seconds."""
        cutoff = time.time() - max_age_seconds
        to_remove = [
            jid
            for jid, j in self._jobs.items()
            if j.status in (JobStatus.COMPLETED, JobStatus.FAILED, JobStatus.CANCELLED)
            and j.completed_at
            and j.completed_at < cutoff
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
        return self.find_pending_for(job_type, **params) is not None

    def find_pending_for(self, job_type: str, **params) -> Optional[Job]:
        """Return the pending/running job matching type+params, if any (PIPE-07)."""
        for job in self._jobs.values():
            if (
                job.type == job_type
                and job.status in (JobStatus.PENDING, JobStatus.RUNNING)
                and all(job.params.get(k) == v for k, v in params.items())
            ):
                return job
        return None

    def find_active_for_project(self, job_type: str, project_id: str) -> Optional[Job]:
        """Return the pending/running job for a project (PIPE-05 lock key)."""
        return self.find_pending_for(job_type, project_id=project_id)
