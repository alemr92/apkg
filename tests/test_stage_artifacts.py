"""Versioned intermediate artifacts (PIPE-08)."""
from __future__ import annotations

import json
from pathlib import Path

from apkg.pipeline import artifacts as artifacts_mod
from apkg.pipeline.artifacts import (
    read_manifest,
    verify_artifacts,
    write_stage_artifacts,
)


def _stages() -> dict:
    return {
        "detector": {"language": {"name": "java"}},
        "parser": {"classes": [{"name": "A"}], "methods": []},
        "analyzer": {"entities": {"services": [{"name": "AService"}]}},
        "model": {"schema_version": "1.0", "endpoints": []},
    }


def test_write_and_verify_roundtrip(tmp_path: Path) -> None:
    manifest = write_stage_artifacts(
        tmp_path,
        apkg_version="2.6.0",
        stages=_stages(),
        stage_timing={"detector": 0.1, "parser": 0.5},
        resumed_stages=["parser"],
    )

    assert manifest is not None
    assert manifest["schema_version"] == "1.0"
    assert manifest["apkg_version"] == "2.6.0"
    by_stage = {a["stage"]: a for a in manifest["artifacts"]}
    assert set(by_stage) == {"detector", "parser", "analyzer", "model"}
    assert by_stage["detector"]["stage_index"] == 3
    assert by_stage["parser"]["resumed"] is True
    assert by_stage["detector"]["duration_seconds"] == 0.1
    assert by_stage["parser"]["sha256"]

    payload = json.loads((tmp_path / "artifacts" / "detector.json").read_text(encoding="utf-8"))
    assert payload == {"language": {"name": "java"}}

    assert read_manifest(tmp_path) == manifest
    assert verify_artifacts(tmp_path) == {"ok": True, "checked": 4, "mismatches": []}


def test_verify_detects_tampering(tmp_path: Path) -> None:
    write_stage_artifacts(tmp_path, apkg_version="2.6.0", stages=_stages())
    (tmp_path / "artifacts" / "parser.json").write_text('{"classes": []}\n', encoding="utf-8")

    result = verify_artifacts(tmp_path)
    assert result["ok"] is False
    assert result["mismatches"] == ["parser.json"]


def test_non_serializable_and_unknown_stages_are_skipped(tmp_path: Path) -> None:
    manifest = write_stage_artifacts(
        tmp_path,
        apkg_version="2.6.0",
        stages={"detector": {"ok": True}, "parser": {"bad": object()}, "bogus": {}},
    )
    assert manifest is not None
    assert [a["stage"] for a in manifest["artifacts"]] == ["detector"]


def test_empty_stages_write_nothing(tmp_path: Path) -> None:
    assert write_stage_artifacts(tmp_path, apkg_version="2.6.0", stages={}) is None
    assert read_manifest(tmp_path) is None
    assert verify_artifacts(tmp_path)["ok"] is False


def test_run_analyze_writes_versioned_artifacts(tmp_path: Path) -> None:
    from apkg.pipeline import run_analyze

    repo = tmp_path / "repo"
    src = repo / "src" / "main" / "java" / "com" / "acme"
    src.mkdir(parents=True)
    (src / "ServiceA.java").write_text(
        "package com.acme;\npublic class ServiceA { public void a() {} }\n", encoding="utf-8"
    )
    out = tmp_path / "out"

    run_analyze(repo, out, include_pdfs=False)

    manifest = read_manifest(out)
    assert manifest is not None
    assert {a["stage"] for a in manifest["artifacts"]} >= {"detector", "parser", "model"}
    assert verify_artifacts(out)["ok"] is True
    assert artifacts_mod.ARTIFACTS_DIRNAME == "artifacts"
