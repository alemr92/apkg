from __future__ import annotations

from pathlib import Path

from apkg.analysis.watch_runner import IncrementalWatchState


def test_incremental_watch_state_detects_add_modify_remove(tmp_path: Path):
    src = tmp_path / "src"
    src.mkdir()
    order_file = src / "OrderService.java"
    order_file.write_text("class OrderService {}", encoding="utf-8")

    state = IncrementalWatchState(root=tmp_path)
    first = state.poll()
    assert first.added == ["src/OrderService.java"]
    assert first.modified == []
    assert first.removed == []

    # No change -> empty delta
    assert state.poll().has_changes is False

    # Modify file
    order_file.write_text("class OrderService { void run() {} }", encoding="utf-8")
    second = state.poll()
    assert second.modified == ["src/OrderService.java"]
    assert second.has_changes is True

    # Remove file
    order_file.unlink()
    third = state.poll()
    assert third.removed == ["src/OrderService.java"]
