"""Tests for CPD duplication detector (AN-08) and dead code detector (AN-09)."""
from __future__ import annotations

from pathlib import Path

from apkg.analysis.cpd_detector import detect_duplication
from apkg.analysis.dead_code_detector import detect_dead_code


def test_cpd_detector_finds_duplicated_blocks_with_percentage(tmp_path: Path) -> None:
    block = "\n".join(
        [
            "public int calculate(int a, int b) {",
            "  int sum = a + b;",
            "  int doubled = sum * 2;",
            "  if (doubled > 100) {",
            "    return 100;",
            "  }",
            "  return doubled;",
            "}",
        ]
    )
    (tmp_path / "Alpha.java").write_text(f"public class Alpha {{\n{block}\n}}\n", encoding="utf-8")
    (tmp_path / "Beta.java").write_text(f"public class Beta {{\n{block}\n}}\n", encoding="utf-8")

    report = detect_duplication(tmp_path, min_lines=6)
    assert report["total_files"] == 2
    assert report["duplication_pct"] > 0.0
    assert len(report["blocks"]) >= 1
    first = report["blocks"][0]
    assert first["file_a"] == "Alpha.java"
    assert first["file_b"] == "Beta.java"
    assert first["line_count"] == 6


def test_dead_code_detector_reports_unreferenced_symbols_with_confidence() -> None:
    model = {
        "entities": {
            "controllers": [
                {"name": "OrderController", "stereotype": "controller", "dependencies": ["OrderService"]}
            ],
            "services": [
                {"name": "OrderService", "stereotype": "service", "dependencies": []},
                {"name": "OrphanHelper", "stereotype": "service", "file_path": "src/OrphanHelper.java", "line": 3},
            ],
        },
        "architecture_analysis": {
            "graph": {
                "edges": [{"source": "OrderController", "target": "OrderService"}]
            }
        },
    }

    findings = detect_dead_code(model)
    assert len(findings) == 1
    assert findings[0]["symbol"] == "OrphanHelper"
    assert findings[0]["file"] == "src/OrphanHelper.java"
    assert findings[0]["confidence"] == "medium"
    assert findings[0]["reason"]
