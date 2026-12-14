"""LANG27 queue goldens: Kotlin/C#/PHP/Ruby/Swift on the shared contract."""

from __future__ import annotations

import pytest

from apkg.parsers import LanguageRegistry
from apkg.parsers.generic_tree_sitter_parser import SPECS, make_parser

SAMPLES = {
    "kotlin": 'package demo\nimport demo.Repo\nclass UserService(val repo: Repo) { fun getUser(id: Int): String { return repo.find(id) } }',
    "csharp": "namespace Demo; public class UserService { private Repo repo; public string Get(int id) { return repo.Find(id); } }",
    "php": "<?php namespace Demo; class UserService { public function get(int $id) { return $this->repo->find($id); } }",
    "ruby": "module Demo\n class UserService\n  def get(id)\n   find_user(id)\n  end\n end\nend",
    "swift": "import Foundation\nclass UserService { func get(id: Int) -> String { return repo.find(id) } }",
}

EXPECTED_METHOD = {
    "kotlin": "getUser",
    "csharp": "Get",
    "php": "get",
    "ruby": "get",
    "swift": "get",
}


@pytest.mark.parametrize("language", sorted(SAMPLES))
def test_queue_parser_emits_universal_contract(language: str) -> None:
    result = make_parser(language).parse_source(SAMPLES[language], file_path=f"{language}/UserService")
    assert result["universal"]["language"] == language
    assert [c["name"] for c in result["classes"]]
    assert {m["name"] for m in result["methods"]} == {EXPECTED_METHOD[language]}
    assert result["call_graph_data"], f"{language}: expected at least one real call"
    assert all("line" in c for c in result["classes"])


@pytest.mark.parametrize("language", sorted(SAMPLES))
def test_queue_parser_never_raises_on_garbage(language: str) -> None:
    result = make_parser(language).parse_source("\x00@@@ not code {{{", file_path=f"{language}/broken")
    assert result["universal"]["language"] == language
    assert isinstance(result["classes"], list)


def test_registry_resolves_queue_languages() -> None:
    registry = LanguageRegistry()
    for language in ("kotlin", "csharp", "php", "ruby", "swift", "c#"):
        parser = registry.get_parser(language)
        assert parser is not None
        assert registry.extensions_for(language)
    assert set(SPECS) == {"kotlin", "csharp", "php", "ruby", "swift"}


@pytest.mark.parametrize(
    "example",
    ["kotlin-basic", "csharp-basic", "php-basic", "ruby-basic", "swift-basic"],
)
def test_queue_examples_run_through_pipeline(example: str) -> None:
    from pathlib import Path

    from apkg.pipeline.pipeline import Pipeline

    root = Path(__file__).resolve().parents[2] / "examples" / example
    result = Pipeline(
        enable_cache=False, enable_semgrep=False, enable_git=False
    ).run(root)
    assert result.get("errors", []) == []
    model = result.get("model") or {}
    classes = (model.get("universal") or {}).get("classes") or model.get("classes") or []
    assert classes, f"{example}: pipeline produced no classes"


def test_capabilities_announce_queue_languages() -> None:
    from fastapi.testclient import TestClient

    from apkg.server.app import create_app

    payload = TestClient(create_app()).get("/api/v1/capabilities").json()
    ids = {entry["id"] for entry in payload["languages"]}
    assert {"kotlin", "csharp", "php", "ruby", "swift"} <= ids
