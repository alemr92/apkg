"""Model response caching and compression (PERF-06)."""
from __future__ import annotations

from types import SimpleNamespace

from apkg.server.routes import projects as projects_routes


class _FakeManager:
    def __init__(self) -> None:
        self._model_cache = {"p1": {"project": "p1", "entities": []}}

    def get_project(self, project_id):
        return {"id": project_id} if project_id == "p1" else None


def _request(headers):
    return SimpleNamespace(headers=headers, query_params={})


def test_model_response_has_etag_and_supports_conditional_get(monkeypatch):
    monkeypatch.setattr(projects_routes, "_manager", _FakeManager())

    first = projects_routes.get_project_model("p1", _request({}))

    assert first.status_code == 200
    etag = first.headers["etag"]
    assert etag.startswith('"') and etag.endswith('"')
    assert first.headers["cache-control"] == "private, no-cache"

    cached = projects_routes.get_project_model(
        "p1", _request({"if-none-match": etag})
    )

    assert cached.status_code == 304
    assert cached.headers["etag"] == etag
    assert cached.body == b""
