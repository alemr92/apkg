"""Integration tests for duplication and dead-code signals (AN-08, AN-09)."""
from __future__ import annotations

from pathlib import Path

from apkg.analysis.quality_signals import attach_quality_signals
from apkg.pipeline import Pipeline


def _write_duplicate_classes(root: Path) -> None:
    body = """
    public int calculate(int a, int b) {
        int sum = a + b;
        int doubled = sum * 2;
        if (doubled > 100) {
            return 100;
        }
        return doubled;
    }
"""
    (root / "Alpha.java").write_text(f"public class Alpha {{{body}}}\n", encoding="utf-8")
    (root / "Beta.java").write_text(f"public class Beta {{{body}}}\n", encoding="utf-8")


def test_attach_quality_signals_reports_real_findings(tmp_path: Path) -> None:
    _write_duplicate_classes(tmp_path)
    model = {
        "entities": {
            "controllers": [],
            "services": [{"name": "OrphanService"}],
            "repositories": [],
            "dtos": [],
            "events": [],
        },
        "architecture_analysis": {"graph": {"edges": []}},
    }

    status = attach_quality_signals(model, tmp_path)

    assert status["duplication"]["available"] is True
    assert status["duplication"]["blocks"] >= 1
    assert model["duplication_analysis"]["blocks"][0]["line_count"] == 6

    assert status["dead_code"]["available"] is True
    symbols = {finding["symbol"] for finding in model["dead_code_analysis"]["findings"]}
    assert "OrphanService" in symbols
    assert model["quality_signals_status"] == status


def test_pipeline_attaches_quality_signals_to_the_real_model(tmp_path: Path) -> None:
    _write_duplicate_classes(tmp_path)
    result = Pipeline(
        enable_cache=False,
        incremental=False,
        enable_semgrep=False,
        enable_git=False,
        parse_workers=1,
    ).run(tmp_path)

    model = result["model"]
    assert model is not None
    assert "duplication_analysis" in model
    assert "dead_code_analysis" in model
    assert "quality_signals_status" in model
    assert "quality_signals" in result["timing"]
    assert model["quality_signals_status"]["duplication"]["available"] is True
