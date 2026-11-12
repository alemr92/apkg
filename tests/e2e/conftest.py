"""Fixtures for the end-to-end smoke suite.

The suite runs against a live dashboard, so it needs a real project in the
workspace. Locally you usually already have one. CI starts from an empty
workspace, so when ``APKG_E2E_SEED`` is enabled this fixture registers and
analyzes ``examples/spring-basic`` through the public API before the tests
run. It never fabricates data: everything comes from the real pipeline.

Environment:

    APKG_E2E_URL            Dashboard URL (required by the tests).
    APKG_E2E_API_URL        API URL. Defaults to the dashboard URL, relying on
                            the Vite ``/api`` proxy.
    APKG_E2E_SEED           Set to ``1``/``true`` to seed the workspace.
    APKG_E2E_ANALYSIS_TIMEOUT  Seconds to wait for the seeded analysis (300).
"""
from __future__ import annotations

import json
import os
import time
import urllib.error
import urllib.request
from pathlib import Path

import pytest

DASHBOARD_URL = os.getenv("APKG_E2E_URL", "").rstrip("/")
API_URL = (os.getenv("APKG_E2E_API_URL") or DASHBOARD_URL).rstrip("/")
SEED_ENABLED = os.getenv("APKG_E2E_SEED", "").strip().lower() in {"1", "true", "yes"}
ANALYSIS_TIMEOUT = float(os.getenv("APKG_E2E_ANALYSIS_TIMEOUT", "300"))

EXAMPLE_PROJECT = Path(__file__).resolve().parents[2] / "examples" / "spring-basic"


def _call(method: str, path: str, payload: dict | None = None):
    """Call the API with the standard library, keeping the suite dependency-free."""
    body = json.dumps(payload).encode("utf-8") if payload is not None else None
    request = urllib.request.Request(
        f"{API_URL}/api{path}",
        data=body,
        method=method,
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=30) as response:
        raw = response.read().decode("utf-8")
    return json.loads(raw) if raw else None


def _wait_for_api(attempts: int = 30) -> None:
    last_error: Exception | None = None
    for _ in range(attempts):
        try:
            _call("GET", "/projects")
            return
        except (urllib.error.URLError, OSError) as error:  # pragma: no cover - CI timing
            last_error = error
            time.sleep(1)
    raise RuntimeError(f"API at {API_URL} did not become ready: {last_error}")


def _analyzed_project() -> dict | None:
    for project in _call("GET", "/projects") or []:
        if project.get("last_analysis_at"):
            return project
    return None


def _seed_project() -> dict:
    project = _call(
        "POST",
        "/projects",
        {"name": "spring-basic", "path": str(EXAMPLE_PROJECT)},
    )
    _call("POST", f"/projects/{project['id']}/analyze")

    deadline = time.monotonic() + ANALYSIS_TIMEOUT
    while time.monotonic() < deadline:
        status = _call("GET", f"/projects/{project['id']}/analysis/status") or {}
        state = status.get("status")
        if state == "completed":
            return _call("GET", f"/projects/{project['id']}")
        if state == "failed":
            raise RuntimeError(f"Seeded analysis failed: {status.get('error')}")
        time.sleep(2)

    raise RuntimeError(
        f"Seeded analysis did not finish in {ANALYSIS_TIMEOUT:.0f}s"
    )


@pytest.fixture(scope="session", autouse=True)
def workspace_project() -> dict | None:
    """Ensure the workspace holds at least one analyzed project."""
    if not DASHBOARD_URL or not SEED_ENABLED:
        return None

    _wait_for_api()
    return _analyzed_project() or _seed_project()
