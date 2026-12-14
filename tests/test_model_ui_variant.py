"""UI-lite model variant (PERF-04): compressed payload for the dashboard.

The lite variant drops only the blocks the dashboard never renders from —
the ``universal.contracts`` bundle (which duplicates the flat method/field
catalogs), ``universal.methods``/``universal.fields`` and each class's
``call_graph`` payload — while keeping ``universal.classes``, ``entities``
and every analysis block verbatim. The full variant must stay byte-identical
to the on-disk ``model.json`` and the cached document must never be mutated.
"""
from __future__ import annotations

import json
from types import SimpleNamespace

import pytest

from apkg.server.routes import projects as projects_routes


def _sample_model() -> dict:
    return {
        "schema_version": "1.0",
        "project_name": "demo",
        "metadata": {"version": "2.6.0"},
        "entities": {
            "controllers": [
                {
                    "name": "DemoController",
                    "methods": [{"name": "get", "method_calls": ["DemoService.list"]}],
                    "fields": [],
                }
            ],
            "services": [],
            "repositories": [],
            "dtos": [],
        },
        "universal": {
            "language": "java",
            "classes": [
                {
                    "name": "DemoController",
                    "methods": [{"name": "get", "method_calls": ["DemoService.list"]}],
                    "call_graph": {"calls": {"get": ["DemoService.list"]}, "total_calls": 1},
                },
                {"name": "DemoService", "methods": [], "call_graph": {"calls": {}, "total_calls": 0}},
            ],
            "contracts": {
                "classes": [{"name": "DemoController"}],
                "methods": [{"name": "get"}],
                "fields": [{"name": "demoField"}],
            },
            "methods": [{"name": "get"}],
            "fields": [{"name": "demoField"}],
            "packages": [{"name": "demo"}],
        },
        "architecture_analysis": {"score": {"overall": 87, "grade": "B"}},
        "smell_analysis": {"smells": [{"entity": "DemoController", "severity": "low"}]},
        "summary": {"graph": {"num_nodes": 2}},
    }


class _FakeManager:
    def __init__(self, model: dict) -> None:
        self._model_cache = {"p1": model}

    def get_project(self, project_id):
        return {"id": project_id} if project_id == "p1" else None


def _request(headers=None, query=None):
    return SimpleNamespace(headers=headers or {}, query_params=query or {})


def _body(response) -> dict:
    return json.loads(response.body.decode("utf-8"))


def test_full_variant_is_the_default_and_keeps_every_block(monkeypatch):
    model = _sample_model()
    monkeypatch.setattr(projects_routes, "_manager", _FakeManager(model))

    response = projects_routes.get_project_model("p1", _request())

    assert response.status_code == 200
    assert response.headers["x-apkg-model-variant"] == "full"
    body = _body(response)
    assert body["universal"]["contracts"]["methods"] == [{"name": "get"}]
    assert body["universal"]["methods"] == [{"name": "get"}]
    assert body["universal"]["classes"][0]["call_graph"]["total_calls"] == 1


def test_ui_variant_drops_only_derived_download_payloads(monkeypatch):
    model = _sample_model()
    pristine = json.loads(json.dumps(model))
    monkeypatch.setattr(projects_routes, "_manager", _FakeManager(model))

    response = projects_routes.get_project_model("p1", _request(query={"variant": "ui"}))

    assert response.status_code == 200
    assert response.headers["x-apkg-model-variant"] == "ui"
    body = _body(response)

    # Dropped: duplicated contract bundle, flat catalogs, per-class call graphs.
    assert "contracts" not in body["universal"]
    assert "methods" not in body["universal"]
    assert "fields" not in body["universal"]
    assert all("call_graph" not in cls for cls in body["universal"]["classes"])

    # Kept verbatim: what the dashboard renders from.
    assert body["universal"]["classes"][0]["methods"] == [
        {"name": "get", "method_calls": ["DemoService.list"]}
    ]
    assert body["entities"] == pristine["entities"]
    assert body["architecture_analysis"] == pristine["architecture_analysis"]
    assert body["smell_analysis"] == pristine["smell_analysis"]
    assert body["summary"] == pristine["summary"]
    assert body["universal"]["packages"] == pristine["universal"]["packages"]

    # The cached document is never mutated by the lite derivation.
    assert model == pristine


def test_ui_variant_etag_differs_from_full_and_supports_conditional_get(monkeypatch):
    monkeypatch.setattr(projects_routes, "_manager", _FakeManager(_sample_model()))

    full = projects_routes.get_project_model("p1", _request())
    lite = projects_routes.get_project_model("p1", _request(query={"variant": "ui"}))
    assert lite.headers["etag"] != full.headers["etag"]

    cached = projects_routes.get_project_model(
        "p1", _request(headers={"if-none-match": lite.headers["etag"]}, query={"variant": "ui"})
    )
    assert cached.status_code == 304
    assert cached.headers["etag"] == lite.headers["etag"]
    assert cached.body == b""


def test_unknown_variant_is_rejected_with_422(monkeypatch):
    monkeypatch.setattr(projects_routes, "_manager", _FakeManager(_sample_model()))

    with pytest.raises(projects_routes.HTTPException) as excinfo:
        projects_routes.get_project_model("p1", _request(query={"variant": "raw"}))

    assert excinfo.value.status_code == 422
    assert "raw" in excinfo.value.detail
