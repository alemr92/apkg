"""Resumable pipeline stages (PIPE-03): checkpoint reuse across retries."""
from __future__ import annotations

from pathlib import Path

import pytest

from apkg.pipeline import Pipeline
from apkg.pipeline.stage_checkpoints import StageCheckpointStore, repo_signature


def _repo(tmp_path: Path) -> tuple[Path, Path, Path]:
    repo = tmp_path / "repo"
    out = tmp_path / "out"
    src = repo / "src" / "main" / "java" / "com" / "acme"
    src.mkdir(parents=True)
    (src / "ServiceA.java").write_text(
        "package com.acme;\npublic class ServiceA { public void a() {} }\n", encoding="utf-8"
    )
    file_b = src / "ServiceB.java"
    file_b.write_text(
        "package com.acme;\npublic class ServiceB { public void b() {} }\n", encoding="utf-8"
    )
    return repo, out, file_b


def test_store_roundtrip_and_signature_mismatch(tmp_path: Path) -> None:
    store = StageCheckpointStore(tmp_path)
    assert store.save("detector", {"language": {"name": "java"}}, "sig-1") is True
    assert store.load("detector", "sig-1") == {"language": {"name": "java"}}
    assert store.load("detector", "sig-2") is None
    assert store.load("parser", "sig-1") is None


def test_second_run_resumes_detector_and_parser(tmp_path: Path, monkeypatch) -> None:
    repo, out, _ = _repo(tmp_path)
    pipeline = Pipeline(enable_cache=True, enable_git=False)
    parser_cls = type(pipeline.parser_registry.get_parser("java"))
    orig_parse = parser_cls.parse_file_safe
    parsed: list[str] = []

    def tracked(self, path: Path, collector=None):
        parsed.append(Path(path).name)
        return orig_parse(self, path, collector=collector)

    monkeypatch.setattr(parser_cls, "parse_file_safe", tracked)

    r1 = pipeline.run(repo, output_dir=out)
    assert sorted(parsed) == ["ServiceA.java", "ServiceB.java"]
    assert r1["timing"].get("resumed_stages") == []

    parsed.clear()
    r2 = pipeline.run(repo, output_dir=out)
    assert parsed == [], "checkpointed parser output must be reused wholesale"
    assert set(r2["timing"].get("resumed_stages") or []) == {"detector", "parser"}

    names1 = sorted(e["name"] for e in r1["model"]["entities"]["services"])
    names2 = sorted(e["name"] for e in r2["model"]["entities"]["services"])
    assert names1 == names2


def test_source_change_invalidates_checkpoints(tmp_path: Path) -> None:
    repo, out, file_b = _repo(tmp_path)
    pipeline = Pipeline(enable_cache=True, enable_git=False)
    pipeline.run(repo, output_dir=out)

    file_b.write_text(
        "package com.acme;\npublic class ServiceB { public void b() {} public void b2() {} }\n",
        encoding="utf-8",
    )
    r2 = pipeline.run(repo, output_dir=out)

    assert r2["timing"].get("resumed_stages") == []
    assert r2["model"] is not None


def test_checkpoints_can_be_disabled(tmp_path: Path) -> None:
    repo, out, _ = _repo(tmp_path)
    pipeline = Pipeline(
        enable_cache=True, enable_git=False, enable_stage_checkpoints=False
    )
    pipeline.run(repo, output_dir=out)
    r2 = pipeline.run(repo, output_dir=out)

    assert r2["timing"].get("resumed_stages") == []
    ckpt_dir = out / "stage_checkpoints"
    assert not ckpt_dir.exists() or not list(ckpt_dir.glob("*.json"))


def test_retry_after_downstream_failure_reuses_parser(tmp_path: Path, monkeypatch) -> None:
    """Fail once in enrichment; the retry must reuse the parser checkpoint."""
    from apkg.pipeline import pipeline as pipeline_module

    repo, out, _ = _repo(tmp_path)
    pipeline = Pipeline(enable_cache=True, enable_git=False)

    parser_cls = type(pipeline.parser_registry.get_parser("java"))
    orig_parse = parser_cls.parse_file_safe
    parsed: list[str] = []

    def tracked(self, path: Path, collector=None):
        parsed.append(Path(path).name)
        return orig_parse(self, path, collector=collector)

    monkeypatch.setattr(parser_cls, "parse_file_safe", tracked)

    calls = {"n": 0}
    real_enrich = pipeline_module.enrich_model

    def flaky_enrich(model):
        calls["n"] += 1
        if calls["n"] == 1:
            raise RuntimeError("transient enrichment boom")
        return real_enrich(model)

    monkeypatch.setattr(pipeline_module, "enrich_model", flaky_enrich)

    r1 = pipeline.run(repo, output_dir=out)
    # best_effort: enrichment error is recorded but a model still returns;
    # the parser checkpoint was saved before the failure point.
    assert r1["model"] is not None
    assert sorted(parsed) == ["ServiceA.java", "ServiceB.java"]

    parsed.clear()
    r2 = pipeline.run(repo, output_dir=out)
    assert parsed == [], "retry must reuse the parser checkpoint, not reparse"
    assert "parser" in (r2["timing"].get("resumed_stages") or [])
    assert r2["errors"] == []
