from __future__ import annotations

import json
from pathlib import Path

import pytest

from apkg.model.model_builder import MODEL_SCHEMA_V1
from apkg.pipeline import Pipeline, run_analyze

REPO_ROOT = Path(__file__).resolve().parents[2]
SPRING_BASIC = REPO_ROOT / "examples" / "spring-basic"
BASELINE_DIR = Path(__file__).resolve().parent / "baselines" / "spring-basic"
EXPECTED_PATH = BASELINE_DIR / "expected.json"


@pytest.fixture(scope="module")
def expected() -> dict:
    return json.loads(EXPECTED_PATH.read_text(encoding="utf-8"))


@pytest.fixture(scope="module")
def analysis(tmp_path_factory) -> dict:
    if not SPRING_BASIC.is_dir():
        pytest.skip("examples/spring-basic not found")

    out_dir = tmp_path_factory.mktemp("spring_basic_golden")
    result = Pipeline().run(SPRING_BASIC)
    model = result["model"]
    assert model is not None, result.get("errors")

    run_analyze(SPRING_BASIC, out_dir)
    return {
        "result": result,
        "model": model,
        "out_dir": out_dir,
    }


def test_golden_spring_basic_analysis(analysis: dict, expected: dict) -> None:
    model = analysis["model"]
    entities = model["entities"]

    controller_names = [e["name"] for e in entities["controllers"]]
    service_names = [e["name"] for e in entities["services"]]
    repo_names = [e["name"] for e in entities["repositories"]]

    assert expected["controllers"] == controller_names
    assert expected["services"] == service_names
    assert expected["repositories"] == repo_names

    calls = model["relations"]["calls"]
    for rel in expected["relations_calls"]:
        assert rel in calls

    endpoints = model.get("endpoints", [])
    route_labels = [f'{ep.get("method", "")} {ep.get("route", "")}'.strip() for ep in endpoints]
    assert any("GET" in label and "/api/users" in label for label in route_labels), route_labels
    for pattern in expected["endpoint_patterns"]:
        assert any(pattern in label or pattern in ep.get("route", "") for label, ep in zip(route_labels, endpoints))


def test_golden_output_files_exist(analysis: dict) -> None:
    out = analysis["out_dir"]
    analysis_dir = out / "analysis" if (out / "analysis").is_dir() else out
    assert (analysis_dir / "model.json").is_file()
    assert (analysis_dir / "README.md").is_file()
    assert (analysis_dir / "architecture.mmd").is_file()
    assert (analysis_dir / "analysis_report.json").is_file()


def test_golden_markdown_contains_controllers(analysis: dict, expected: dict) -> None:
    out = analysis["out_dir"]
    analysis_dir = out / "analysis" if (out / "analysis").is_dir() else out
    md = (analysis_dir / "README.md").read_text(encoding="utf-8")
    for snippet in expected["markdown_contains"]:
        assert snippet in md


def test_golden_json_valid_schema(analysis: dict) -> None:
    jsonschema = pytest.importorskip("jsonschema")
    from jsonschema import Draft202012Validator

    out = analysis["out_dir"]
    analysis_dir = out / "analysis" if (out / "analysis").is_dir() else out
    data = json.loads((analysis_dir / "model.json").read_text(encoding="utf-8"))
    subset = {
        "schema_version": data["schema_version"],
        "metadata": data["metadata"],
        "entities": data["entities"],
        "relations": data["relations"],
    }
    Draft202012Validator(MODEL_SCHEMA_V1).validate(subset)


def test_golden_mermaid_diagram_valid(analysis: dict, expected: dict) -> None:
    out = analysis["out_dir"]
    analysis_dir = out / "analysis" if (out / "analysis").is_dir() else out
    mermaid = (analysis_dir / "architecture.mmd").read_text(encoding="utf-8")
    for snippet in expected["mermaid_contains"]:
        assert snippet in mermaid
    assert "UserController" in mermaid and "UserService" in mermaid
    assert "-->" in mermaid
