"""Per-file enriched parse reuse (AN-17).

The pipeline already skipped *parsing* unchanged files; AN-17 persists the
enriched per-file extraction (classes/methods/universal/call-graph) so a
rerun reuses it instead of re-deriving it, and proves it via timing:
``parser_cache_reused_files`` / ``parser_cache_reparsed_files``.
"""
from __future__ import annotations

from pathlib import Path

from apkg.pipeline import Pipeline


def _repo(tmp_path: Path) -> tuple[Path, Path, Path]:
    repo = tmp_path / "repo"
    out = tmp_path / "out"
    src = repo / "src" / "main" / "java" / "com" / "acme"
    src.mkdir(parents=True)
    (src / "ServiceA.java").write_text(
        "package com.acme;\npublic class ServiceA { public void a() {} }\n", encoding="utf-8"
    )
    (src / "ServiceB.java").write_text(
        "package com.acme;\npublic class ServiceB { public void b() {} }\n", encoding="utf-8"
    )
    return repo, out, src / "ServiceB.java"


def test_second_run_reuses_every_enriched_file(tmp_path: Path, monkeypatch) -> None:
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
    assert r1["timing"]["parser_cache_reused_files"] == 0
    assert r1["timing"]["parser_cache_reparsed_files"] == 2

    parsed.clear()
    r2 = pipeline.run(repo, output_dir=out)
    assert parsed == [], "unchanged files must not be reparsed"
    # PIPE-03: a stage-level checkpoint resume takes precedence over the
    # per-file counters (documented in pipeline.py); the per-file path is
    # exercised with stage checkpoints disabled in the companion test.
    assert "parser" in (r2["timing"].get("resumed_stages") or [])
    assert r2["timing"]["parser_cache_reused_files"] == 0
    assert r2["timing"]["parser_cache_reparsed_files"] == 0

    names1 = sorted(e["name"] for e in r1["model"]["entities"]["services"])
    names2 = sorted(e["name"] for e in r2["model"]["entities"]["services"])
    assert names1 == names2


def test_per_file_reuse_without_stage_checkpoints(tmp_path: Path) -> None:
    """With stage checkpoints off, the AN-17 per-file counters must move."""
    repo, out, _ = _repo(tmp_path)
    pipeline = Pipeline(
        enable_cache=True, enable_git=False, enable_stage_checkpoints=False
    )
    pipeline.run(repo, output_dir=out)
    r2 = pipeline.run(repo, output_dir=out)
    assert r2["timing"]["parser_cache_reused_files"] == 2
    assert r2["timing"]["parser_cache_reparsed_files"] == 0


def test_one_changed_file_reparses_only_that_file(tmp_path: Path) -> None:
    repo, out, file_b = _repo(tmp_path)
    pipeline = Pipeline(enable_cache=True, enable_git=False)

    pipeline.run(repo, output_dir=out)
    file_b.write_text(
        "package com.acme;\npublic class ServiceB { public void b() {} public void b2() {} }\n",
        encoding="utf-8",
    )
    r2 = pipeline.run(repo, output_dir=out)

    assert r2["timing"]["parser_cache_reused_files"] == 1
    assert r2["timing"]["parser_cache_reparsed_files"] == 1
    assert r2["model"] is not None


def test_cached_and_uncached_models_agree(tmp_path: Path) -> None:
    repo, out, _ = _repo(tmp_path)
    cached = Pipeline(enable_cache=True, enable_git=False)
    cached.run(repo, output_dir=out)
    r_cached = cached.run(repo, output_dir=out)

    plain_out = tmp_path / "out_plain"
    r_plain = Pipeline(enable_cache=False, enable_git=False).run(repo, output_dir=plain_out)

    def services(model: dict) -> list[str]:
        return sorted(e["name"] for e in model["entities"]["services"])

    assert services(r_cached["model"]) == services(r_plain["model"])
    assert sorted(c["name"] for c in r_cached["model"]["universal"]["classes"]) == sorted(
        c["name"] for c in r_plain["model"]["universal"]["classes"]
    )
