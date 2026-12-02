from __future__ import annotations

import re
from pathlib import Path

from apkg.server.app import create_app


API_CLIENT = Path(__file__).resolve().parents[1] / "dashboard-ui" / "src" / "lib" / "api.ts"


def _normalise_template(raw: str) -> str:
    """Turn a TypeScript API template into an OpenAPI-style path."""
    # Conditional query fragments live inside template expressions, for example
    # `${dimensions ? '?dimensions=true' : ''}`. Remove them before replacing
    # the remaining path parameters.
    raw = re.sub(r"\$\{[^{}]*\?[^{}]*\}", "", raw)
    raw = re.sub(r"\$\{(?:[^{}]|\{[^{}]*\})*\}", "{}", raw)
    return raw.split("?", 1)[0]


def _frontend_api_paths() -> set[str]:
    source = API_CLIENT.read_text(encoding="utf-8")
    paths: set[str] = set()
    for match in re.finditer(
        r"apiFetch(?:<[^;]*?>)?\(\s*(`[^`]+`|'[^']+'|\"[^\"]+\")",
        source,
    ):
        path = _normalise_template(match.group(1)[1:-1])
        if path.startswith("/"):
            paths.add(path)
    return paths


def test_frontend_api_paths_are_exposed_by_fastapi() -> None:
    openapi_paths = create_app().openapi().get("paths", {})
    exposed = {
        re.sub(r"\{[^}]+\}", "{}", path)
        for path in openapi_paths
        if path.startswith("/api/")
    }
    expected = {f"/api{path}" for path in _frontend_api_paths()}

    missing = sorted(expected - exposed)

    assert expected, "No frontend API paths were discovered"
    assert not missing, f"Frontend calls API paths that FastAPI does not expose: {missing}"


def test_error_envelope_on_404_422_and_401(monkeypatch) -> None:
    from fastapi.testclient import TestClient

    app = create_app()
    client = TestClient(app)

    # 404 from route handler
    resp_404 = client.get("/api/projects/__nonexistent_project_id__", headers={"X-Request-ID": "req-404"})
    assert resp_404.status_code == 404
    assert resp_404.headers.get("X-Request-ID") == "req-404"
    body_404 = resp_404.json()
    assert body_404["code"] == "not_found"
    assert isinstance(body_404["message"], str) and body_404["message"]
    assert body_404["request_id"] == "req-404"
    assert "details" in body_404

    # 422 from FastAPI request validation
    resp_422 = client.post("/api/projects", json={"name": "only-name"})
    assert resp_422.status_code == 422
    assert resp_422.headers.get("X-Request-ID")
    body_422 = resp_422.json()
    assert body_422["code"] == "validation_error"
    assert body_422["message"] == "Request validation failed"
    assert isinstance(body_422["details"], list) and body_422["details"]
    assert body_422["request_id"] == resp_422.headers["X-Request-ID"]

    # 401 from bearer middleware
    monkeypatch.setenv("APKG_API_TOKEN", "secret-test-token")
    authed_app = create_app()
    authed_client = TestClient(authed_app)
    resp_401 = authed_client.get("/api/projects")
    assert resp_401.status_code == 401
    body_401 = resp_401.json()
    assert body_401["code"] == "unauthorized"
    assert body_401["message"] == "Authentication required"
    assert body_401["request_id"] == resp_401.headers.get("X-Request-ID")


def test_rename_project_endpoint_updates_project_name(tmp_path) -> None:
    from fastapi.testclient import TestClient

    repo_dir = tmp_path / "demo_repo"
    repo_dir.mkdir()
    client = TestClient(create_app())

    created = client.post("/api/projects", json={"name": "BeforeName", "path": str(repo_dir)})
    assert created.status_code == 201
    project_id = created.json()["id"]

    try:
        renamed = client.patch(f"/api/projects/{project_id}", json={"name": "AfterName"})
        assert renamed.status_code == 200
        assert renamed.json()["name"] == "AfterName"
    finally:
        client.delete(f"/api/projects/{project_id}")
