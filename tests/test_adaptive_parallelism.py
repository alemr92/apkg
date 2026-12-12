"""Adaptive parse parallelism (PERF-03): choice logic + result equivalence."""

from __future__ import annotations

from pathlib import Path

from apkg.pipeline import Pipeline
from apkg.pipeline.pipeline import adaptive_parse_workers


class TestAdaptiveChoice:
    def test_explicit_value_is_honored(self):
        assert adaptive_parse_workers(4, 100, cpu_count=2) == 4
        assert adaptive_parse_workers(1, 100, cpu_count=16) == 1

    def test_auto_is_sequential_for_tiny_repos(self):
        assert adaptive_parse_workers(None, 3, cpu_count=16) == 1
        assert adaptive_parse_workers(0, 7, cpu_count=16) == 1

    def test_auto_scales_with_cpus_and_files(self):
        assert adaptive_parse_workers(None, 100, cpu_count=4) == 4
        assert adaptive_parse_workers(0, 100, cpu_count=64) == 8  # cap
        assert adaptive_parse_workers(None, 10, cpu_count=64) == 5  # files//2

    def test_auto_single_cpu_stays_sequential(self):
        assert adaptive_parse_workers(None, 500, cpu_count=1) == 1

    def test_negative_means_auto(self):
        assert adaptive_parse_workers(-1, 100, cpu_count=2) == 2


def _repo(tmp_path: Path, files: int = 12) -> Path:
    tmp_path.mkdir(parents=True, exist_ok=True)
    src = tmp_path / "src"
    src.mkdir()
    for index in range(files):
        (src / f"Demo{index}.java").write_text(
            "package demo;\n"
            f"public class Demo{index} {{\n"
            "  public int add(int a, int b) { return a + b; }\n"
            "}\n",
            encoding="utf-8",
        )
    return tmp_path


def _class_names(model: dict) -> list[str]:
    return sorted(c.get("name", "") for c in (model.get("universal") or {}).get("classes") or [] if isinstance(c, dict))


def test_parallel_and_sequential_produce_same_model(tmp_path):
    sequential = Pipeline(parse_workers=1, enable_cache=False, enable_git=False, enable_semgrep=False).run(
        _repo(tmp_path / "seq")
    )
    parallel = Pipeline(parse_workers=4, enable_cache=False, enable_git=False, enable_semgrep=False).run(
        _repo(tmp_path / "par")
    )

    assert sequential["model"] is not None and parallel["model"] is not None
    assert _class_names(sequential["model"]) == _class_names(parallel["model"])
    assert len(_class_names(parallel["model"])) == 12


def test_default_workers_are_adaptive_and_work(tmp_path):
    result = Pipeline(enable_cache=False, enable_git=False, enable_semgrep=False).run(_repo(tmp_path, files=10))
    assert result["model"] is not None
    assert len(_class_names(result["model"])) == 10
