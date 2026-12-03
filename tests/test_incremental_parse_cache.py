"""Tests for incremental hash-based parse cache invalidation (AN-03)."""
from __future__ import annotations

from pathlib import Path

from apkg.pipeline import Pipeline


def test_incremental_parse_cache_only_reparses_changed_files(tmp_path: Path, monkeypatch) -> None:
    repo = tmp_path / "repo"
    out = tmp_path / "out"
    src = repo / "src" / "main" / "java" / "com" / "acme"
    src.mkdir(parents=True)

    file_a = src / "ServiceA.java"
    file_b = src / "ServiceB.java"
    file_a.write_text("package com.acme;\npublic class ServiceA { public void a() {} }\n", encoding="utf-8")
    file_b.write_text("package com.acme;\npublic class ServiceB { public void b() {} }\n", encoding="utf-8")

    pipeline = Pipeline(enable_cache=True, enable_git=False)
    parser = pipeline.parser_registry.get_parser("java")
    assert parser is not None
    parser_cls = type(parser)
    orig_parse = parser_cls.parse_file_safe
    parsed_paths: list[str] = []

    def tracked_parse(self, path: Path, collector=None):
        parsed_paths.append(Path(path).name)
        return orig_parse(self, path, collector=collector)

    monkeypatch.setattr(parser_cls, "parse_file_safe", tracked_parse)

    # Run 1: both files parsed
    pipeline.run(repo, output_dir=out)
    assert sorted(parsed_paths) == ["ServiceA.java", "ServiceB.java"]

    # Run 2: no changes -> 0 files reparsed
    parsed_paths.clear()
    pipeline.run(repo, output_dir=out)
    assert parsed_paths == []

    # Run 3: modify only ServiceB -> only ServiceB reparsed
    parsed_paths.clear()
    file_b.write_text("package com.acme;\npublic class ServiceB { public void b() {} public void b2() {} }\n", encoding="utf-8")
    pipeline.run(repo, output_dir=out)
    assert parsed_paths == ["ServiceB.java"]
