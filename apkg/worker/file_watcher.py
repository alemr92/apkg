"""File system watcher for automatic re-analysis on changes."""

from __future__ import annotations

import asyncio
import logging
import time
from pathlib import Path
from typing import Callable, Optional, Set

logger = logging.getLogger(__name__)


class FileWatcher:
    """
    Watch a project directory for file changes and trigger re-analysis.

    Uses polling (cross-platform compatible) with debouncing to avoid
    triggering too many analyses on rapid changes (e.g. git checkout).
    """

    # File patterns to watch
    WATCH_PATTERNS = {"*.java", "*.py", "*.ts", "*.js"}

    # Directories to ignore
    IGNORE_DIRS = {
        ".git",
        "__pycache__",
        "node_modules",
        ".idea",
        "target",
        "build",
        "dist",
        ".gradle",
        ".mvn",
        "venv",
        ".venv",
        "env",
    }

    def __init__(
        self,
        path: str | Path,
        on_change: Callable[[Set[Path]], None],
        debounce_seconds: float = 2.0,
        poll_interval: float = 1.0,
    ):
        """
        Initialize file watcher.

        Args:
            path: Directory to watch
            on_change: Callback when files change (receives set of changed paths)
            debounce_seconds: Wait this long after last change before triggering
            poll_interval: How often to poll for changes (seconds)
        """
        self.path = Path(path)
        self.on_change = on_change
        self.debounce_seconds = debounce_seconds
        self.poll_interval = poll_interval

        self._running = False
        self._task: Optional[asyncio.Task] = None
        self._file_mtimes: dict[Path, float] = {}
        self._pending_changes: Set[Path] = set()
        self._last_change_time: float = 0

    async def start(self) -> None:
        """Start watching for file changes."""
        if self._running:
            return

        self._running = True
        self._file_mtimes = self._scan_files()
        self._task = asyncio.create_task(self._watch_loop())
        logger.info(f"FileWatcher started: {self.path} ({len(self._file_mtimes)} files)")

    async def stop(self) -> None:
        """Stop watching and discard any pending debounced callback.

        A pending change set must never fire after stop(): the consumer
        that queued the on_change closure (WorkerManager) may already be
        shut down, and a late analysis would resurrect stopped work.
        """
        self._running = False
        if self._task:
            self._task.cancel()
            try:
                await self._task
            except asyncio.CancelledError:
                pass
            self._task = None
        discarded = len(self._pending_changes)
        self._pending_changes.clear()
        self._last_change_time = 0
        logger.info(f"FileWatcher stopped: {self.path} (discarded {discarded} pending)")

    @property
    def pending_change_count(self) -> int:
        """Number of changed files waiting for the debounce window (PIPE-06)."""
        return len(self._pending_changes)

    def flush_pending(self) -> bool:
        """Fire the pending callback immediately; False when nothing pending.

        Cancels the debounce wait so a burst of saves produces exactly one
        callback with the full changed set (PIPE-06). Safe to call from the
        event loop thread; used by tests and by ``stop(flush=True)`` paths.
        """
        if not self._pending_changes:
            return False
        changed = self._pending_changes.copy()
        self._pending_changes.clear()
        self._last_change_time = 0
        self.on_change(changed)
        return True

    @property
    def is_running(self) -> bool:
        return self._running

    @property
    def watched_file_count(self) -> int:
        return len(self._file_mtimes)

    async def _watch_loop(self) -> None:
        """Main polling loop."""
        while self._running:
            try:
                await asyncio.sleep(self.poll_interval)
                changes = self._detect_changes()

                if changes:
                    self._pending_changes.update(changes)
                    self._last_change_time = time.time()

                # Fire callback after debounce period
                if self._pending_changes and (time.time() - self._last_change_time) >= self.debounce_seconds:
                    changed = self._pending_changes.copy()
                    self._pending_changes.clear()
                    logger.info(f"FileWatcher: {len(changed)} files changed, triggering callback")
                    try:
                        self.on_change(changed)
                    except Exception as e:
                        logger.error(f"FileWatcher callback error: {e}")

            except asyncio.CancelledError:
                break
            except Exception as e:
                logger.error(f"FileWatcher error: {e}")
                await asyncio.sleep(self.poll_interval * 5)

    def _detect_changes(self) -> Set[Path]:
        """Detect changed/new/deleted files since last scan."""
        current = self._scan_files()
        changes: Set[Path] = set()

        # New or modified files
        for path, mtime in current.items():
            old_mtime = self._file_mtimes.get(path)
            if old_mtime is None or mtime > old_mtime:
                changes.add(path)

        # Deleted files
        for path in self._file_mtimes:
            if path not in current:
                changes.add(path)

        self._file_mtimes = current
        return changes

    def _scan_files(self) -> dict[Path, float]:
        """Scan directory for watched files and their modification times."""
        result: dict[Path, float] = {}

        if not self.path.exists():
            return result

        try:
            for item in self.path.rglob("*"):
                if not item.is_file():
                    continue

                # Skip ignored directories
                if any(part in self.IGNORE_DIRS for part in item.parts):
                    continue

                # Check if file matches watch patterns
                if any(item.match(pat) for pat in self.WATCH_PATTERNS):
                    try:
                        result[item] = item.stat().st_mtime
                    except OSError:
                        pass
        except OSError:
            pass

        return result
