"""Cooperative cancellation for the analysis pipeline (AN-18)."""
from __future__ import annotations

import threading

import pytest

from apkg.pipeline import AnalysisCancelled, Pipeline


def _java_repo(tmp_path):
    src = tmp_path / "src"
    src.mkdir()
    (src / "Demo.java").write_text(
        "package demo;\npublic class Demo {\n  public int add(int a, int b) { return a + b; }\n}\n",
        encoding="utf-8",
    )
    return tmp_path


def test_pipeline_stops_before_scanning_when_already_cancelled(tmp_path):
    repo = _java_repo(tmp_path)
    token = threading.Event()
    token.set()

    with pytest.raises(AnalysisCancelled):
        Pipeline(enable_cache=False, enable_git=False, cancel_event=token).run(repo)


def test_pipeline_stops_at_the_next_checkpoint_during_analysis(tmp_path):
    repo = _java_repo(tmp_path)
    token = threading.Event()

    def progress(message: str) -> None:
        if message.startswith("Parsing source files"):
            token.set()

    with pytest.raises(AnalysisCancelled):
        Pipeline(
            progress=progress,
            enable_cache=False,
            enable_git=False,
            cancel_event=token,
        ).run(repo)
