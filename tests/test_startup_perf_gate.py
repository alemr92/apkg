"""PERF-08: API cold-start budget gate (median of 3 < 2.0s).

Marked slow-ish (spawns uvicorn 3 times); still runs in the default suite
but can be skipped with ``-m "not slow"`` in constrained environments.
"""

from __future__ import annotations

import subprocess
import sys
import time
import urllib.request
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
PORT = 4299
BUDGET_SECONDS = 2.0


def _measure_once(port: int = PORT, timeout: float = 30.0) -> float:
    proc = subprocess.Popen(
        [
            sys.executable,
            "-m",
            "uvicorn",
            "apkg.server.app:create_app",
            "--factory",
            "--host",
            "127.0.0.1",
            "--port",
            str(port),
        ],
        cwd=str(ROOT),
        stdout=subprocess.DEVNULL,
        stderr=subprocess.STDOUT,
    )
    started = time.perf_counter()
    try:
        while True:
            try:
                with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/health", timeout=1) as resp:
                    resp.read()
                    break
            except Exception:
                if time.perf_counter() - started > timeout:
                    raise TimeoutError(f"API did not start within {timeout}s")
                time.sleep(0.05)
        return time.perf_counter() - started
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=10)
        except subprocess.TimeoutExpired:
            proc.kill()
        time.sleep(0.5)


@pytest.mark.slow
def test_api_cold_start_within_budget():
    samples = sorted(_measure_once() for _ in range(3))
    median = samples[1]
    assert median < BUDGET_SECONDS, (
        f"median cold start {median:.2f}s exceeds budget {BUDGET_SECONDS}s; "
        "check eager imports in apkg.server.app / routes / pipeline"
    )
