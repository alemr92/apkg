"""Worker manager — orchestrates background jobs and file watchers."""

from __future__ import annotations

import asyncio
import logging
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any, Callable, Optional, Set

from apkg.worker.job_queue import Job, JobPriority, JobQueue, JobStatus, RetryPolicy
from apkg.worker.file_watcher import FileWatcher

logger = logging.getLogger(__name__)


class WorkerManager:
    """
    Central manager for background analysis work.

    Provides:
    - Async job queue with priorities
    - Concurrent job execution (thread pool)
    - File watching with automatic re-analysis
    - Job lifecycle management
    """

    def __init__(
        self,
        max_workers: int = 2,
        max_queue_size: int = 50,
        persist_path: str | Path | None = None,
    ):
        """
        Initialize worker manager.

        Args:
            max_workers: Max concurrent analysis threads
            max_queue_size: Max jobs in queue before rejecting
            persist_path: Optional JSONL snapshot path (PIPE-01). When set,
                pending jobs survive restarts; running jobs are marked
                failed on recovery instead of being silently lost.
        """
        self.queue = JobQueue(max_size=max_queue_size, persist_path=persist_path)
        self._max_workers = max_workers
        self._executor = ThreadPoolExecutor(max_workers=max_workers, thread_name_prefix="apkg-worker")
        self._watchers: dict[str, FileWatcher] = {}
        self._running = False
        self._consumer_task: Optional[asyncio.Task] = None
        self._cleanup_task: Optional[asyncio.Task] = None
        self._job_handlers: dict[str, Callable] = {}
        self._retry_policies: dict[str, RetryPolicy] = {}
        self._retry_tasks: set[asyncio.Task] = set()
        self._subscribers: dict[str, list[Callable]] = {}

    def register_handler(
        self,
        job_type: str,
        handler: Callable,
        retry_policy: Optional[RetryPolicy] = None,
    ) -> None:
        """
        Register a handler function for a job type.

        Handler signature: handler(job: Job) -> Any
        The handler runs in a thread pool (can be blocking).

        Retries are disabled unless ``retry_policy`` is provided; the policy is
        copied onto every submitted job of this type so the API can report the
        retry budget.
        """
        self._job_handlers[job_type] = handler
        self._retry_policies[job_type] = retry_policy or RetryPolicy()

    def subscribe(self, job_type: str, callback: Callable[[Job], None]) -> None:
        """Subscribe to job status changes (for WebSocket broadcasting)."""
        self._subscribers.setdefault(job_type, []).append(callback)

    async def start(self) -> None:
        """Start the worker manager (call after event loop is running)."""
        if self._running:
            return

        # PIPE-01: re-enqueue recovered pending jobs before consuming.
        restored = await self.queue.restore_pending()
        if restored:
            logger.info("WorkerManager restored %d persisted pending job(s)", restored)

        self._running = True
        self._consumer_task = asyncio.create_task(self._consume_jobs())
        self._cleanup_task = asyncio.create_task(self._periodic_cleanup())
        logger.info("WorkerManager started")

    async def stop(self) -> None:
        """Stop all workers and watchers gracefully."""
        self._running = False

        # Stop all file watchers
        for watcher in self._watchers.values():
            await watcher.stop()
        self._watchers.clear()

        # Cancel consumer
        if self._consumer_task:
            self._consumer_task.cancel()
            try:
                await self._consumer_task
            except asyncio.CancelledError:
                pass

        if self._cleanup_task:
            self._cleanup_task.cancel()
            try:
                await self._cleanup_task
            except asyncio.CancelledError:
                pass

        # Cancel pending backoff waits so retries do not fire after shutdown.
        retry_tasks = list(self._retry_tasks)
        for task in retry_tasks:
            task.cancel()
        for task in retry_tasks:
            try:
                await task
            except asyncio.CancelledError:
                pass
        self._retry_tasks.clear()

        self._executor.shutdown(wait=False)
        logger.info("WorkerManager stopped")

    async def submit(
        self,
        job_type: str,
        params: dict[str, Any],
        priority: JobPriority = JobPriority.NORMAL,
        deduplicate: bool = True,
        callback: Optional[Callable] = None,
    ) -> Optional[str]:
        """
        Submit a job to the queue.

        Args:
            job_type: Type of job (must have a registered handler)
            params: Parameters for the handler
            priority: Job priority
            deduplicate: Skip if same job already pending/running
            callback: Optional callback when job completes

        Returns:
            Job ID of the new job, or of the equivalent pending/running job
            when ``deduplicate`` matches one (PIPE-07).
        """
        if job_type not in self._job_handlers:
            raise ValueError(f"No handler registered for job type: {job_type}")

        # PIPE-07: an equivalent pending/running job is the same job — return
        # its ID so callers can correlate progress instead of losing the job.
        if deduplicate:
            existing = self.queue.find_pending_for(job_type, **params)
            if existing is not None:
                logger.debug("Deduplicated job: %s %s -> %s", job_type, params, existing.id)
                return existing.id

        job = Job(
            priority=priority,
            created_at=time.time(),
            type=job_type,
            params=params,
            callback=callback,
        )
        policy = self._retry_policies.get(job_type)
        job.max_retries = policy.max_retries if policy else 0

        await self.queue.put(job)
        logger.info(f"Job submitted: {job.id} type={job_type} priority={priority.name}")
        return job.id

    async def watch_project(self, project_id: str, path: str | Path) -> None:
        """
        Start watching a project directory for changes.

        On file changes, submits a re-analysis job with NORMAL priority.
        """
        if project_id in self._watchers:
            await self._watchers[project_id].stop()

        # Capture the loop that owns this manager. FileWatcher invokes the
        # callback from that loop today, but resolving the loop lazily inside
        # the callback is fragile (and Python 3.14 may raise when no loop is
        # current). The captured loop also makes the callback safe if the
        # watcher implementation later moves to a worker thread.
        loop = asyncio.get_running_loop()

        def on_change(changed_files: Set[Path]) -> None:
            """Queue re-analysis when files change."""
            try:
                asyncio.run_coroutine_threadsafe(
                    self.submit(
                        job_type="analysis",
                        params={"project_id": project_id, "path": str(path), "trigger": "watcher"},
                        priority=JobPriority.NORMAL,
                        deduplicate=True,
                    ),
                    loop,
                )
            except RuntimeError as exc:
                logger.warning("Could not queue watcher analysis for %s: %s", project_id, exc)

        # PIPE-06: debounce bursts (editor saves, git checkout) into one
        # analysis; FileWatcher defaults already coalesce pending changes.
        watcher = FileWatcher(path, on_change=on_change, debounce_seconds=2.0, poll_interval=0.5)
        self._watchers[project_id] = watcher
        await watcher.start()
        logger.info(f"Watching project: {project_id} at {path}")

    async def unwatch_project(self, project_id: str) -> None:
        """Stop watching a project."""
        watcher = self._watchers.pop(project_id, None)
        if watcher:
            await watcher.stop()

    def get_job_status(self, job_id: str) -> Optional[dict[str, Any]]:
        """Get job status as dict."""
        job = self.queue.get_job(job_id)
        return job.to_dict() if job else None

    def get_job(self, job_id: str) -> Optional[Job]:
        """Return the raw job (includes params) for internal callers."""
        return self.queue.get_job(job_id)

    def get_all_jobs(self) -> list[dict[str, Any]]:
        """Get all jobs."""
        return self.queue.get_all_jobs()

    async def cancel_job(self, job_id: str) -> bool:
        """Cancel a pending job and notify subscribers.

        Returns False when the job does not exist or is already running or
        finished. Callers that need to distinguish those cases should read
        ``get_job_status`` first.
        """
        job = self.queue.get_job(job_id)
        if job is None:
            return False
        cancelled = await self.queue.cancel(job_id)
        if cancelled:
            logger.info("Job cancelled: %s type=%s", job.id, job.type)
            self._notify_subscribers(job)
        return cancelled

    def get_metrics(self) -> dict[str, Any]:
        """Observability snapshot for the worker pool and queue."""
        metrics = self.queue.metrics()
        metrics.update(
            {
                "running": self._running,
                "max_workers": self._max_workers,
                "watchers": len(self._watchers),
            }
        )
        return metrics

    def get_watcher_status(self) -> dict[str, Any]:
        """Get file watcher status for all projects."""
        return {
            pid: {
                "running": w.is_running,
                "files": w.watched_file_count,
                "path": str(w.path),
            }
            for pid, w in self._watchers.items()
        }

    async def _consume_jobs(self) -> None:
        """Main consumer loop: dequeue jobs and execute them."""
        loop = asyncio.get_event_loop()

        while self._running:
            try:
                job = await self.queue.get()

                if job.status == JobStatus.CANCELLED:
                    continue

                handler = self._job_handlers.get(job.type)
                if not handler:
                    job.status = JobStatus.FAILED
                    job.error = f"No handler for type: {job.type}"
                    continue

                # Execute in thread pool
                job.attempts += 1
                job.next_attempt_at = None
                if job.cancel_event.is_set():
                    job.status = JobStatus.CANCELLED
                    job.completed_at = time.time()
                    self._notify_subscribers(job)
                    continue
                job.status = JobStatus.RUNNING
                job.started_at = time.time()
                job.completed_at = None
                self._notify_subscribers(job)

                retry_scheduled = False
                retry_delay = 0.0
                try:
                    result = await loop.run_in_executor(self._executor, self._execute_job, handler, job)
                    if job.cancel_event.is_set():
                        job.status = JobStatus.CANCELLED
                        job.error = "Cancelled by the user"
                        job.result = None
                        job.completed_at = time.time()
                        logger.info("Job cancelled while running: %s", job.id)
                    else:
                        job.status = JobStatus.COMPLETED
                        job.result = result
                        job.error = None
                        job.completed_at = time.time()
                        logger.info(f"Job completed: {job.id} in {job.elapsed:.1f}s")
                except Exception as e:
                    job.error = str(e)
                    if job.cancel_event.is_set():
                        job.status = JobStatus.CANCELLED
                        job.completed_at = time.time()
                        logger.info("Job cancelled: %s", job.id)
                    else:
                        policy = self._retry_policies.get(job.type, RetryPolicy())
                        # PIPE-14: deterministic failures (parse/schema/path)
                        # are not retried — they would fail identically.
                        retryable = policy.should_retry(e)
                        if job.attempts <= policy.max_retries and retryable:
                            retry_scheduled = True
                            retry_delay = policy.delay_for(job.attempts)
                            job.status = JobStatus.PENDING
                            job.started_at = None
                            job.completed_at = None
                            job.next_attempt_at = time.time() + retry_delay
                            logger.warning(
                                "Job failed, retrying in %.2fs: %s attempt %d/%d - %s",
                                retry_delay,
                                job.id,
                                job.attempts,
                                policy.max_retries,
                                e,
                            )
                        else:
                            job.status = JobStatus.FAILED
                            job.completed_at = time.time()
                            if not retryable:
                                logger.error("Job failed (non-retryable): %s - %s", job.id, e)
                            else:
                                logger.error(f"Job failed: {job.id} - {e}")

                self._notify_subscribers(job)
                # PIPE-01: snapshot after every terminal/retry transition so
                # a restart recovers pending jobs and fails running ones.
                self.queue.persist_now()

                if retry_scheduled:
                    self._schedule_retry(job, retry_delay)
                    continue

                # Fire completion callback only for terminal states
                if job.callback:
                    try:
                        job.callback(job)
                    except Exception as e:
                        logger.error(f"Job callback error: {e}")

            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"Consumer error: {e}")
                await asyncio.sleep(1)

    def _schedule_retry(self, job: Job, delay: float) -> None:
        """Schedule a failed job to be requeued after the backoff delay."""
        task = asyncio.create_task(self._requeue_after(job, delay))
        self._retry_tasks.add(task)
        task.add_done_callback(self._retry_tasks.discard)

    async def _requeue_after(self, job: Job, delay: float) -> None:
        """Wait for the backoff delay, then requeue the job if still pending.

        Cancellation is cooperative: if the job was cancelled or the manager
        stopped while waiting, the job is not requeued.
        """
        try:
            await asyncio.sleep(delay)
        except asyncio.CancelledError:
            raise

        if not self._running:
            return
        if job.status != JobStatus.PENDING:
            logger.info("Retry skipped for job %s: status=%s", job.id, job.status)
            return

        job.next_attempt_at = None
        await self.queue.put(job)
        logger.info("Job requeued for retry: %s attempt %d", job.id, job.attempts + 1)

    def _execute_job(self, handler: Callable, job: Job) -> Any:
        """Execute a job handler (runs in thread pool)."""
        return handler(job)

    def _notify_subscribers(self, job: Job) -> None:
        """Notify subscribers of job status change."""
        for callback in self._subscribers.get(job.type, []):
            try:
                callback(job)
            except Exception as e:
                logger.error(f"Subscriber notification error: {e}")

    async def _periodic_cleanup(self) -> None:
        """Periodically clean up old completed jobs."""
        while self._running:
            try:
                await asyncio.sleep(300)  # Every 5 minutes
                removed = self.queue.cleanup_old(max_age_seconds=3600)
                if removed:
                    logger.debug(f"Cleaned up {removed} old jobs")
            except asyncio.CancelledError:
                break
            except Exception:
                pass
