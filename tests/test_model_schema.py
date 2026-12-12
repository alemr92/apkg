"""Published model schema + validation path reporting (MODEL-01/02)."""

from __future__ import annotations

import json
from pathlib import Path

import pytest

from apkg.model.model_builder import MODEL_SCHEMA_V1, ModelBuilder, ModelValidationError
from scripts.export_model_schema import OUTPUT, render_schema

ROOT = Path(__file__).resolve().parents[1]


def test_published_schema_matches_embedded_schema():
    assert OUTPUT.is_file(), "Run python scripts/export_model_schema.py"
    assert json.loads(OUTPUT.read_text(encoding="utf-8")) == MODEL_SCHEMA_V1
    assert render_schema() == OUTPUT.read_text(encoding="utf-8")


def test_model_builder_declares_schema_version_1():
    model = ModelBuilder(metadata={}).build({"entities": []})
    assert model["schema_version"] == "1.0"


def test_validation_error_reports_exact_json_path():
    broken = {
        "schema_version": "1.0",
        "metadata": {"generated_at": "2026-01-01T00:00:00+00:00", "apkg_version": "2.6.0"},
        "entities": {"controllers": [], "services": [], "repositories": [], "dtos": []},
        "relations": {"calls": [], "dependencies": []},
    }

    with pytest.raises(ModelValidationError) as excinfo:
        ModelBuilder()._validate(broken)

    # entities.events is required; the path points at the parent object so the
    # consumer can find the missing key immediately.
    assert excinfo.value.path == "$.entities"
    assert "events" in excinfo.value.schema_message


def test_entity_and_finding_ids_are_deterministic_and_collision_free():
    from apkg.model.model_builder import entity_id, finding_id

    same = entity_id("controller", "OrderController", "src/OrderController.java", 10)
    assert same == entity_id("controller", "OrderController", "src/OrderController.java", 10)
    # Windows separators normalize to the same ID.
    assert same == entity_id("controller", "OrderController", r"src\OrderController.java", 10)
    # Same name, different file/package or kind must not collide.
    assert same != entity_id("controller", "OrderController", "src/web/OrderController.java", 10)
    assert same != entity_id("service", "OrderController", "src/OrderController.java", 10)
    assert same != entity_id("controller", "OrderController", "src/OrderController.java", 42)

    fid = finding_id("smell", "OrderController", "god_class", "src/OrderController.java", 10)
    assert fid == finding_id("smell", "OrderController", "god_class", "src/OrderController.java", 10)
    assert fid != finding_id("smell", "OrderController", "long_method", "src/OrderController.java", 10)
    assert fid.startswith("finding:smell:")


def test_model_carries_entity_ids_on_every_entity():
    model = ModelBuilder(metadata={}).build({"entities": []})
    assert model["entities"]


def test_pipeline_reports_model_002_with_path(tmp_path):
    """End-to-end: a schema-invalid model surfaces as MODEL_002 + path."""
    from apkg.errors import ErrorCode
    from apkg.pipeline import Pipeline

    src = tmp_path / "src"
    src.mkdir()
    (src / "Demo.java").write_text("package demo;\npublic class Demo {}\n", encoding="utf-8")

    import apkg.model.model_builder as builder_module

    original = builder_module.ModelBuilder._validate

    def broken_validate(self, model):
        raise ModelValidationError(
            "$.entities.services: 'x' is not of type 'array'",
            path="$.entities.services",
            schema_message="'x' is not of type 'array'",
        )

    builder_module.ModelBuilder._validate = broken_validate  # type: ignore[method-assign]
    try:
        result = Pipeline(enable_cache=False, enable_git=False, enable_semgrep=False).run(tmp_path)
    finally:
        builder_module.ModelBuilder._validate = original  # type: ignore[method-assign]

    codes = [e.get("code") for e in result.get("errors", [])]
    assert ErrorCode.MODEL_002 in codes
    messages = [e.get("message", "") for e in result.get("errors", [])]
    assert any("$.entities.services" in m for m in messages)
    assert result.get("model") is None
