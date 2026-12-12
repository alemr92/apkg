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


CSV_HEADER = [
    "severity",
    "type",
    "entity",
    "file_path",
    "line",
    "confidence",
    "description",
    "rule_id",
    "source",
    "evidence",
    "finding_id",
]


def test_every_finding_carries_uniform_provenance() -> None:
    findings = collect_model_findings(_model())
    by_type = {f["type"]: f for f in findings}

    for finding in findings:
        assert finding["rule_id"]
        assert finding["source"] in {"smell", "vulnerability", "dead_code", "duplication"}
        assert "confidence" in finding
        evidence = finding["evidence"]
        assert evidence["file_path"]
        assert evidence["line"] != ""
        assert finding["finding_id"].startswith(f"finding:{finding['source']}:")
        assert len(finding["finding_id"].rsplit(":", 1)[-1]) == 12

    assert by_type["god_class"]["source"] == "smell"
    assert by_type["god_class"]["rule_id"] == "god_class"
    assert by_type["dead_code"]["source"] == "dead_code"
    assert by_type["duplication"]["source"] == "duplication"
    # Deterministic: re-collecting yields identical IDs.
    again = collect_model_findings(_model())
    assert [f["finding_id"] for f in again] == [f["finding_id"] for f in findings]


def test_csv_output_is_deterministic_and_bom_is_opt_in() -> None:
    """EXP-06/EXP-11: same model → identical bytes; BOM only on request."""
    import hashlib

    first = FindingsCSVExporter().export(_model())
    second = FindingsCSVExporter().export(_model())

    assert first == second
    assert hashlib.sha256(first.encode("utf-8")).hexdigest() == hashlib.sha256(second.encode("utf-8")).hexdigest()
    assert not first.startswith("\ufeff")

    with_bom = FindingsCSVExporter(bom=True).export(_model())
    assert with_bom.startswith("\ufeff")
    assert with_bom.lstrip("\ufeff") == first


def test_csv_and_sarif_include_dead_code_and_duplication() -> None:
    rows = list(csv.reader(io.StringIO(FindingsCSVExporter().export(_model()))))
    assert rows[0] == CSV_HEADER
    assert [row[1] for row in rows[1:]] == ["god_class", "dead_code", "duplication"]
    # Provenance columns: rule_id, source, evidence file:line, finding id.
    for row in rows[1:]:
        assert row[7] == row[1]
        assert row[8] in {"smell", "dead_code", "duplication"}
        assert ":" in row[9]
        assert row[10].startswith("finding:")

    sarif = json.loads(SARIFExporter().export(_model()))
    rule_ids = {rule["id"] for rule in sarif["runs"][0]["tool"]["driver"]["rules"]}
    assert {"god_class", "dead_code", "duplication"} <= rule_ids
    assert len(sarif["runs"][0]["results"]) == 3
