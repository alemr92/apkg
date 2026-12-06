"""Tests for the background worker module."""

import asyncio
import time
import tempfile
from pathlib import Path
from unittest.mock import MagicMock, patch

import pytest

from apkg.worker.job_queue import Job, JobPriority, JobQueue, JobStatus
from apkg.worker.worker_manager import WorkerManager
from apkg.worker.file_watcher import FileWatcher


# ============================================================
# JobQueue tests
# ============================================================


class TestJobQueue:
    """Tests for priority job queue."""

    @pytest.fixture
    def queue(self):
        return JobQueue(max_size=10)

    @pytest.mark.asyncio
    async def test_put_and_get(self, queue):
        job = Job(priority=JobPriority.NORMAL, created_at=time.time(), type="test")
        await queue.put(job)
        assert queue.pending_count == 1
        
        got = await queue.get()
        assert got.id == job.id

    @pytest.mark.asyncio
    async def test_priority_ordering(self, queue):
        """Higher priority jobs (lower number) come out first."""
        low = Job(priority=JobPriority.LOW, created_at=time.time(), type="low")
        high = Job(priority=JobPriority.HIGH, created_at=time.time(), type="high")
        critical = Job(priority=JobPriority.CRITICAL, created_at=time.time(), type="critical")
        
        await queue.put(low)
        await queue.put(critical)
        await queue.put(high)
        
        first = await queue.get()
        second = await queue.get()
        third = await queue.get()
        
        assert first.type == "critical"
        assert second.type == "high"
        assert third.type == "low"

    @pytest.mark.asyncio
    async def test_fifo_within_same_priority(self, queue):
        """Jobs with same priority are FIFO (earlier created_at first)."""
        j1 = Job(priority=JobPriority.NORMAL, created_at=1.0, type="first")
        j2 = Job(priority=JobPriority.NORMAL, created_at=2.0, type="second")
        
        await queue.put(j1)
        await queue.put(j2)
        
        first = await queue.get()
        assert first.type == "first"

    @pytest.mark.asyncio
    async def test_get_job_by_id(self, queue):
        job = Job(priority=JobPriority.NORMAL, created_at=time.time(), type="test")
        await queue.put(job)
        
        found = queue.get_job(job.id)
        assert found is not None
        assert found.id == job.id

    @pytest.mark.asyncio
    async def test_cancel_pending_job(self, queue):
        job = Job(priority=JobPriority.NORMAL, created_at=time.time(), type="test")
        await queue.put(job)
        
        result = await queue.cancel(job.id)
        assert result is True
        assert job.status == JobStatus.CANCELLED

    @pytest.mark.asyncio
    async def test_cancel_running_job_sets_token(self, queue):
        job = Job(priority=JobPriority.NORMAL, created_at=time.time(), type="test")
        job.status = JobStatus.RUNNING
        await queue.put(job)

        result = await queue.cancel(job.id)
        assert result is True
        assert job.cancel_event.is_set()

    @pytest.mark.asyncio
    async def test_has_pending_for(self, queue):
        job = Job(
            priority=JobPriority.NORMAL,
            created_at=time.time(),
            type="analysis",
            params={"project_id": "abc"},
        )
        await queue.put(job)
        
        assert queue.has_pending_for("analysis", project_id="abc") is True
        assert queue.has_pending_for("analysis", project_id="xyz") is False
        assert queue.has_pending_for("git_compare", project_id="abc") is False

    @pytest.mark.asyncio
    async def test_cleanup_old(self, queue):
        job = Job(priority=JobPriority.NORMAL, created_at=time.time(), type="test")
        job.status = JobStatus.COMPLETED
        job.completed_at = time.time() - 7200  # 2 hours ago
        await queue.put(job)
        
        removed = queue.cleanup_old(max_age_seconds=3600)
        assert removed == 1
        assert queue.total_count == 0

    @pytest.mark.asyncio
    async def test_get_all_jobs(self, queue):
        j1 = Job(priority=JobPriority.NORMAL, created_at=time.time(), type="a")
        j2 = Job(priority=JobPriority.HIGH, created_at=time.time(), type="b")
        await queue.put(j1)
        await queue.put(j2)
        
        all_jobs = queue.get_all_jobs()
        assert len(all_jobs) == 2
        assert all(isinstance(j, dict) for j in all_jobs)


# ============================================================
# Job tests
# ============================================================


class TestJob:
    def test_to_dict(self):
        job = Job(
            priority=JobPriority.HIGH,
            created_at=1000.0,
            type="analysis",
            params={"path": "/tmp"},
        )
        d = job.to_dict()
        assert d["type"] == "analysis"
        assert d["priority"] == "HIGH"
        assert d["status"] == "pending"

    def test_elapsed_not_started(self):
        job = Job(priority=JobPriority.NORMAL, created_at=time.time())
        assert job.elapsed is None

    def test_elapsed_running(self):
        job = Job(priority=JobPriority.NORMAL, created_at=time.time())
        job.started_at = time.time() - 5.0
        elapsed = job.elapsed
        assert elapsed is not None
        assert elapsed >= 4.9


# ============================================================
# WorkerManager tests
# ============================================================


class TestWorkerManager:
    @pytest.fixture
    def manager(self):
        return WorkerManager(max_workers=2, max_queue_size=20)

    @pytest.mark.asyncio
    async def test_start_stop(self, manager):
        await manager.start()
        assert manager._running is True
        await manager.stop()
        assert manager._running is False

    @pytest.mark.asyncio
    async def test_submit_without_handler_raises(self, manager):
        await manager.start()
        try:
            with pytest.raises(ValueError, match="No handler"):
                await manager.submit("nonexistent", {})
        finally:
            await manager.stop()

    @pytest.mark.asyncio
    async def test_submit_and_execute(self, manager):
        results = []

        def handler(job: Job):
            results.append(job.params["value"])
            return "done"

        manager.register_handler("test", handler)
        await manager.start()
        
        try:
            job_id = await manager.submit("test", {"value": 42}, priority=JobPriority.CRITICAL)
            assert job_id is not None
            
            # Wait for execution
            await asyncio.sleep(0.5)
            
            assert results == [42]
            status = manager.get_job_status(job_id)
            assert status["status"] == "completed"
        finally:
            await manager.stop()

    @pytest.mark.asyncio
    async def test_deduplication(self, manager):
        def handler(job: Job):
            return "ok"

        manager.register_handler("analysis", handler)
        await manager.start()
        
        try:
            id1 = await manager.submit("analysis", {"project_id": "abc"})
            id2 = await manager.submit("analysis", {"project_id": "abc"})
            
            assert id1 is not None
            assert id2 is None  # Deduplicated
        finally:
            await manager.stop()

    @pytest.mark.asyncio
    async def test_failed_job(self, manager):
        def failing_handler(job: Job):
            raise RuntimeError("Something broke")

        manager.register_handler("fail", failing_handler)
        await manager.start()
        
        try:
            job_id = await manager.submit("fail", {})
            await asyncio.sleep(0.5)
            
            status = manager.get_job_status(job_id)
            assert status["status"] == "failed"
            assert "Something broke" in status["error"]
        finally:
            await manager.stop()

    @pytest.mark.asyncio
    async def test_subscriber_notified(self, manager):
        notifications = []

        def handler(job: Job):
            return "ok"

        def subscriber(job: Job):
            notifications.append(job.status)

        manager.register_handler("test", handler)
        manager.subscribe("test", subscriber)
        await manager.start()
        
        try:
            await manager.submit("test", {"x": 1})
            await asyncio.sleep(0.5)
            
            assert "running" in notifications
            assert "completed" in notifications
        finally:
            await manager.stop()

    @pytest.mark.asyncio
    async def test_get_all_jobs(self, manager):
        def handler(job: Job):
            return "ok"

        manager.register_handler("a", handler)
        manager.register_handler("b", handler)
        await manager.start()
        
        try:
            await manager.submit("a", {"x": 1})
            await manager.submit("b", {"x": 2})
            await asyncio.sleep(0.5)
            
            jobs = manager.get_all_jobs()
            assert len(jobs) == 2
        finally:
            await manager.stop()


# ============================================================
# FileWatcher tests
# ============================================================


class TestFileWatcher:
    @pytest.mark.asyncio
    async def test_start_stop(self, tmp_path):
        callback = MagicMock()
        watcher = FileWatcher(tmp_path, on_change=callback)
        
        await watcher.start()
        assert watcher.is_running is True
        
        await watcher.stop()
        assert watcher.is_running is False

    @pytest.mark.asyncio
    async def test_detects_new_file(self, tmp_path):
        changes_detected = []

        def on_change(changed: set):
            changes_detected.extend(changed)

        # Create initial file
        (tmp_path / "App.java").write_text("class App {}")
        
        watcher = FileWatcher(
            tmp_path,
            on_change=on_change,
            debounce_seconds=0.3,
            poll_interval=0.2,
        )
        await watcher.start()
        
        try:
            # Wait for initial scan
            await asyncio.sleep(0.3)
            
            # Create a new file
            (tmp_path / "New.java").write_text("class New {}")
            
            # Wait for detection + debounce
            await asyncio.sleep(1.0)
            
            assert len(changes_detected) >= 1
            assert any("New.java" in str(p) for p in changes_detected)
        finally:
            await watcher.stop()

    @pytest.mark.asyncio
    async def test_detects_modified_file(self, tmp_path):
        changes_detected = []

        def on_change(changed: set):
            changes_detected.extend(changed)

        (tmp_path / "App.java").write_text("class App {}")
        
        watcher = FileWatcher(
            tmp_path,
            on_change=on_change,
            debounce_seconds=0.3,
            poll_interval=0.2,
        )
        await watcher.start()
        
        try:
            await asyncio.sleep(0.3)
            
            # Modify existing file
            (tmp_path / "App.java").write_text("class App { void run() {} }")
            
            await asyncio.sleep(1.0)
            
            assert len(changes_detected) >= 1
            assert any("App.java" in str(p) for p in changes_detected)
        finally:
            await watcher.stop()

    @pytest.mark.asyncio
    async def test_ignores_non_watched_files(self, tmp_path):
        changes_detected = []

        def on_change(changed: set):
            changes_detected.extend(changed)

        watcher = FileWatcher(
            tmp_path,
            on_change=on_change,
            debounce_seconds=0.3,
            poll_interval=0.2,
        )
        await watcher.start()
        
        try:
            await asyncio.sleep(0.3)
            
            # Create non-watched file types
            (tmp_path / "readme.md").write_text("# readme")
            (tmp_path / "data.csv").write_text("a,b,c")
            
            await asyncio.sleep(1.0)
            
            assert len(changes_detected) == 0
        finally:
            await watcher.stop()

    @pytest.mark.asyncio
    async def test_ignores_git_directory(self, tmp_path):
        changes_detected = []

        def on_change(changed: set):
            changes_detected.extend(changed)

        git_dir = tmp_path / ".git" / "objects"
        git_dir.mkdir(parents=True)
        
        watcher = FileWatcher(
            tmp_path,
            on_change=on_change,
            debounce_seconds=0.3,
            poll_interval=0.2,
        )
        await watcher.start()
        
        try:
            await asyncio.sleep(0.3)
            
            # Create file inside .git
            (git_dir / "pack.java").write_text("ignored")
            
            await asyncio.sleep(1.0)
            
            assert len(changes_detected) == 0
        finally:
            await watcher.stop()

    def test_scan_files_counts_java(self, tmp_path):
        (tmp_path / "A.java").write_text("class A {}")
        (tmp_path / "B.java").write_text("class B {}")
        (tmp_path / "readme.md").write_text("hi")
        
        watcher = FileWatcher(tmp_path, on_change=lambda x: None)
        files = watcher._scan_files()
        
        assert len(files) == 2
        assert all("java" in str(p) for p in files.keys())
