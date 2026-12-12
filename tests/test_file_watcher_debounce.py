"""Watcher debounce semantics (PIPE-06): bursts coalesce, stop discards."""

from __future__ import annotations

import asyncio
from pathlib import Path

import pytest

from apkg.cache.file_watcher import FileWatcher as CacheFileWatcher
from apkg.worker.file_watcher import FileWatcher


def test_cache_watcher_is_the_same_class():
    assert CacheFileWatcher is FileWatcher


@pytest.mark.asyncio
async def test_burst_of_saves_produces_one_callback(tmp_path: Path):
    calls: list[set] = []

    def on_change(changed):
        calls.append(set(changed))

    watcher = FileWatcher(
        tmp_path,
        on_change=on_change,
        debounce_seconds=0.4,
        poll_interval=0.1,
    )
    await watcher.start()
    try:
        await asyncio.sleep(0.25)
        for index in range(3):
            (tmp_path / f"File{index}.java").write_text("class X {}\n", encoding="utf-8")
            await asyncio.sleep(0.05)

        # Debounce window coalesces the burst.
        assert watcher.pending_change_count >= 1

        deadline = asyncio.get_running_loop().time() + 3.0
        while not calls and asyncio.get_running_loop().time() < deadline:
            await asyncio.sleep(0.05)

        assert len(calls) == 1
        names = {p.name for p in calls[0]}
        assert names == {"File0.java", "File1.java", "File2.java"}
        assert watcher.pending_change_count == 0
    finally:
        await watcher.stop()


@pytest.mark.asyncio
async def test_stop_discards_pending_without_firing(tmp_path: Path):
    calls: list[set] = []

    watcher = FileWatcher(
        tmp_path,
        on_change=lambda changed: calls.append(set(changed)),
        debounce_seconds=5.0,  # long window: only stop() can discard now
        poll_interval=0.1,
    )
    await watcher.start()
    try:
        await asyncio.sleep(0.25)
        (tmp_path / "New.java").write_text("class New {}\n", encoding="utf-8")
        await asyncio.sleep(0.25)
        assert watcher.pending_change_count == 1

        await watcher.stop()
        await asyncio.sleep(0.3)

        assert calls == []
        assert watcher.pending_change_count == 0
    finally:
        await watcher.stop()


@pytest.mark.asyncio
async def test_flush_pending_fires_immediately_once(tmp_path: Path):
    calls: list[set] = []

    watcher = FileWatcher(
        tmp_path,
        on_change=lambda changed: calls.append(set(changed)),
        debounce_seconds=60.0,
        poll_interval=0.1,
    )
    await watcher.start()
    try:
        await asyncio.sleep(0.25)
        (tmp_path / "New.java").write_text("class New {}\n", encoding="utf-8")
        await asyncio.sleep(0.25)

        assert watcher.flush_pending() is True
        assert watcher.flush_pending() is False  # already drained
        assert len(calls) == 1
        assert {p.name for p in calls[0]} == {"New.java"}
    finally:
        await watcher.stop()
