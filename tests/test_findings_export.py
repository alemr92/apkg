"""CSV and SARIF must include every finding source, not only smells (RP-15, RP-04)."""
from __future__ import annotations

import csv
import io
import json

from apkg.exporters import FindingsCSVExporter, SARIFExporter, collect_model_findings


def _model() -> dict:
    return {
        "smell_analysis": {
            "smells": [
                {
                    "type": "god_class",
                    "severity": "high",
                    "entity": "OrderService",
                    "file_path": "src/OrderService.java",
                    "line": 10,
                    "description": "Too large",
                }
            ]
        },
        "dead_code_analysis": {
            "count": 1,
            "findings": [
                {
                    "symbol": "LegacyHelper",
                    "file": "src/LegacyHelper.java",
                    "line": 7,
                    "confidence": "medium",
                    "reason": "Sin referencias entrantes",
                }
            ],
        },
        "duplication_analysis": {
            "blocks": [
                {
                    "file_a": "src/A.java",
                    "start_line_a": 4,
                    "file_b": "src/B.java",
                    "start_line_b": 9,
                    "line_count": 6,
                    "fingerprint": "abc",
                }
            ]
        },
    }


def test_collector_orders_smells_then_dead_code_then_duplication() -> None:
    findings = collect_model_findings(_model())
    assert [finding["type"] for finding in findings] == ["god_class", "dead_code", "duplication"]


def test_csv_and_sarif_include_dead_code_and_duplication() -> None:
    rows = list(csv.reader(io.StringIO(FindingsCSVExporter().export(_model()))))
    assert rows[0] == ["severity", "type", "entity", "file_path", "line", "confidence", "description"]
    assert [row[1] for row in rows[1:]] == ["god_class", "dead_code", "duplication"]

    sarif = json.loads(SARIFExporter().export(_model()))
    rule_ids = {rule["id"] for rule in sarif["runs"][0]["tool"]["driver"]["rules"]}
    assert {"god_class", "dead_code", "duplication"} <= rule_ids
    assert len(sarif["runs"][0]["results"]) == 3
