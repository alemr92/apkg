"""Structured stage progress events (AN-19)."""
from __future__ import annotations

from pathlib import Path

from apkg.pipeline import Pipeline


def _java_repo(tmp_path: Path) -> Path:
    src = tmp_path / "src"
    src.mkdir()
    (src / "Demo.java").write_text(
        "package demo;\npublic class Demo {\n"
        "  public int add(int a, int b) { return a + b; }\n}\n",
        encoding="utf-8",
    )
    return tmp_path


def test_pipeline_emits_ordered_stage_events(tmp_path):
    events: list[dict] = []
    messages: list[str] = []

    Pipeline(
        progress=messages.append,
        progress_event=events.append,
        enable_cache=False,
        enable_git=False,
        enable_semgrep=False,
    ).run(_java_repo(tmp_path))

    assert events, "expected structured progress events"
    indexes = [event["index"] for event in events]
    assert indexes == sorted(indexes)
    assert events[0]["stage"].startswith("Scanning")
    assert events[-1]["stage"] == "Done."
    assert events[-1]["percent"] == 100
    assert all("total_stages" in event for event in events)
    # The human-readable callback keeps receiving the same texts.
    assert messages and messages[-1] == "Done."


def test_pipeline_reports_file_counts_while_parsing(tmp_path):
    events: list[dict] = []

    Pipeline(
        progress_event=events.append,
        enable_cache=False,
        enable_git=False,
        enable_semgrep=False,
    ).run(_java_repo(tmp_path))

    parsing = next(e for e in events if e["stage"].startswith("Parsing"))
    assert parsing["total"] == 1
    analyzing = next(e for e in events if e["stage"].startswith("Analyzing"))
    assert analyzing["done"] == 1
