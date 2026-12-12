"""Time-budget guardrails (PIPE-04)."""

from __future__ import annotations

import threading
import time
from pathlib import Path

import pytest

from apkg.errors import ErrorCode
from apkg.pipeline import BudgetExceeded, Pipeline
from apkg.worker.job_queue import RetryPolicy


def _java_repo(tmp_path: Path, files: int = 1) -> Path:
    src = tmp_path / "src"
    src.mkdir()
    for index in range(files):
        (src / f"Demo{index}.java").write_text(
            "package demo;\n"
            f"public class Demo{index} {{\n"
            "  public int add(int a, int b) { return a + b; }\n"
            "}\n",
            encoding="utf-8",
        )
    return tmp_path


def test_budget_from_env_parses_and_defaults_unlimited(monkeypatch):
    from apkg.pipeline.pipeline import _time_budget_from_env

    monkeypatch.delenv("APKG_TIME_BUDGET_SECONDS", raising=False)
    assert _time_budget_from_env() is None

    monkeypatch.setenv("APKG_TIME_BUDGET_SECONDS", "120")
    assert _time_budget_from_env() == 120.0

    monkeypatch.setenv("APKG_TIME_BUDGET_SECONDS", "not-a-number")
    assert _time_budget_from_env() is None

    monkeypatch.setenv("APKG_TIME_BUDGET_SECONDS", "0")
    assert _time_budget_from_env() is None


def test_zero_budget_never_fails(tmp_path):
    result = Pipeline(
        enable_cache=False,
        enable_git=False,
        enable_semgrep=False,
        time_budget_seconds=0,
    ).run(_java_repo(tmp_path))
    assert result["model"] is not None


def test_global_budget_fails_fast_with_limit_001(tmp_path):
    # A 1ms budget cannot survive even the scanner->detector checkpoints.
    result = Pipeline(
        enable_cache=False,
        enable_git=False,
        enable_semgrep=False,
        time_budget_seconds=0.001,
    ).run(_java_repo(tmp_path, files=5))

    assert result["model"] is None
    codes = [e.get("code") for e in result["errors"]]
    assert ErrorCode.LIMIT_001.value in codes
    messages = " ".join(e.get("message", "") for e in result["errors"])
    assert "budget" in messages.lower()


def test_stage_budget_uses_timing_key(tmp_path):
    result = Pipeline(
        enable_cache=False,
        enable_git=False,
        enable_semgrep=False,
        stage_budgets={"parser": 0.000_001},
    ).run(_java_repo(tmp_path, files=3))

    assert result["model"] is None
    assert ErrorCode.LIMIT_001.value in [e.get("code") for e in result["errors"]]


def test_slow_progress_callback_burns_budget_deterministically(tmp_path):
    def slow(message: str) -> None:
        time.sleep(0.05)

    result = Pipeline(
        progress=slow,
        enable_cache=False,
        enable_git=False,
        enable_semgrep=False,
        time_budget_seconds=0.01,
    ).run(_java_repo(tmp_path))

    assert result["model"] is None
    assert ErrorCode.LIMIT_001.value in [e.get("code") for e in result["errors"]]


def test_budget_exceeded_is_not_retried():
    policy = RetryPolicy(max_retries=3)
    error = BudgetExceeded("git", 61.0, 60.0)
    assert policy.should_retry(error) is False
    assert policy.should_retry(RuntimeError(str(error))) is False


def test_cancellation_still_wins_over_budget(tmp_path):
    token = threading.Event()
    token.set()
    with pytest.raises(Exception) as excinfo:
        Pipeline(
            enable_cache=False,
            enable_git=False,
            enable_semgrep=False,
            time_budget_seconds=3600,
            cancel_event=token,
        ).run(_java_repo(tmp_path))
    assert "cancel" in str(excinfo.value).lower()
