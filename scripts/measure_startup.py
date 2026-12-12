#!/usr/bin/env python3
"""Measure API cold-start time (PERF-08).

Starts uvicorn as a subprocess on a scratch port, polls ``/api/health``
until it answers, and reports the elapsed wall-clock time. Runs three
attempts and reports the median. Budget: < 2.0 s median (see
``tests/test_startup_perf_gate.py``). The previous eager-import baseline
was 2.4-3.7 s; lazy ``apkg.exporters``, networkx and GitPython imports
brought the median to ~1.9 s.
"""

from __future__ import annotations

import subprocess
import sys
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PORT = 4299
BUDGET_SECONDS = 2.0


def measure_once(port: int = PORT, timeout: float = 30.0) -> float:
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


def main(argv: list[str] | None = None) -> int:
    attempts = 3
    samples = [measure_once() for _ in range(attempts)]
    samples_sorted = sorted(samples)
    median = samples_sorted[len(samples_sorted) // 2]
    print(f"cold-start samples: {[f'{s:.2f}s' for s in samples]}")
    print(f"median: {median:.2f}s (budget {BUDGET_SECONDS}s)")
    if median > BUDGET_SECONDS:
        print(f"FAIL: median cold start {median:.2f}s exceeds budget {BUDGET_SECONDS}s", file=sys.stderr)
        return 1
    print("OK: within cold-start budget")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
