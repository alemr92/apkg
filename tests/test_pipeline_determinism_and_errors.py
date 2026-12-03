"""Tests for pipeline determinism (AN-18) and visible parser errors (AN-20)."""
from __future__ import annotations

import json
from pathlib import Path

from apkg.pipeline import Pipeline


def _strip_volatile(obj):
    if isinstance(obj, dict):
        return {
            k: _strip_volatile(v)
            for k, v in obj.items()
            if k not in {"timestamp", "analyzed_at", "generated_at", "duration", "duration_seconds"}
        }
    if isinstance(obj, list):
        return [_strip_volatile(v) for v in obj]
    return obj


def test_pipeline_produces_byte_identical_models_for_same_input(tmp_path: Path) -> None:
    src = tmp_path / "src" / "main" / "java" / "com" / "acme"
    src.mkdir(parents=True)
    (src / "OrderService.java").write_text(
        "package com.acme;\n"
        "public class OrderService {\n"
        "  public void createOrder() {}\n"
        "}\n",
        encoding="utf-8",
    )
    (src / "OrderController.java").write_text(
        "package com.acme;\n"
        "public class OrderController {\n"
        "  private OrderService service;\n"
        "  public void postOrder() { service.createOrder(); }\n"
        "}\n",
        encoding="utf-8",
    )

    run1 = Pipeline(enable_cache=False, enable_git=False).run(tmp_path)
    run2 = Pipeline(enable_cache=False, enable_git=False).run(tmp_path)

    assert run1["model"] is not None
    assert run2["model"] is not None

    norm1 = json.dumps(_strip_volatile(run1["model"]), sort_keys=True, ensure_ascii=False)
    norm2 = json.dumps(_strip_volatile(run2["model"]), sort_keys=True, ensure_ascii=False)
    assert norm1 == norm2


def test_pipeline_records_visible_parser_errors_and_continues(tmp_path: Path, monkeypatch) -> None:
    src = tmp_path / "src" / "main" / "java" / "com" / "acme"
    src.mkdir(parents=True)
    good_file = src / "GoodService.java"
    bad_file = src / "BrokenFile.java"
    good_file.write_text(
        "package com.acme;\npublic class GoodService { public void ok() {} }\n",
        encoding="utf-8",
    )
    bad_file.write_text("public class BrokenFile {", encoding="utf-8")

    pipeline = Pipeline(enable_cache=False, enable_git=False)
    parser = pipeline.parser_registry.get_parser("java")
    assert parser is not None
    parser_cls = type(parser)
    orig_parse = parser_cls.parse_file_safe

    def flaky_parse(self, path: Path, collector=None):
        if Path(path).name == "BrokenFile.java":
            if collector is not None:
                from apkg.errors import ErrorCode
                collector.add_error(
                    ErrorCode.PARSE_001,
                    "Unexpected EOF while parsing BrokenFile.java",
                    file=str(path),
                    step="parse",
                )
            return {}
        return orig_parse(self, path, collector=collector)

    monkeypatch.setattr(parser_cls, "parse_file_safe", flaky_parse)

    result = pipeline.run(tmp_path)
    model = result["model"]
    assert model is not None
    parser_errors = model["metadata"]["parser_errors"]
    assert len(parser_errors) == 1
    assert "BrokenFile.java" in str(parser_errors[0]["file"])
    assert str(parser_errors[0]["language"]).lower() == "java"
    assert "Unexpected EOF" in str(parser_errors[0]["cause"])

    class_names = {c.get("name") for c in (model.get("universal") or {}).get("classes", [])}
    assert "GoodService" in class_names
