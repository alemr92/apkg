"""Regression: /git/branches must not 500 on a valid repo path.

Root cause (QA 2026-12-15): the deferred PEP 562 loader never fired
for in-module global lookups, so every handler using ``git.Repo``
raised NameError -> HTTP 500. This test pins the route end to end.
"""

from __future__ import annotations

from pathlib import Path

from fastapi.testclient import TestClient

from apkg.server.app import create_app

ROOT = Path(__file__).resolve().parents[1]


def test_list_branches_on_example_path_returns_200() -> None:
    client = TestClient(create_app())
    response = client.get(
        "/api/v1/git/branches",
        params={"path": str(ROOT / "examples" / "spring-rest-full")},
    )
    assert response.status_code == 200, response.text
    body = response.json()
    assert body["branches"]
    assert body["current_branch"]


def test_list_branches_blank_path_is_400_not_cwd() -> None:
    client = TestClient(create_app())
    response = client.get("/api/v1/git/branches", params={"path": "  "})
    assert response.status_code == 400, response.text


def test_list_branches_missing_path_is_404_not_500() -> None:
    client = TestClient(create_app())
    response = client.get(
        "/api/v1/git/branches",
        params={"path": str(ROOT / "examples" / "does-not-exist-xyz")},
    )
    assert response.status_code == 404, response.text
