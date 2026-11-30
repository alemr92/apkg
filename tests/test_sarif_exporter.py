from __future__ import annotations

import json

from apkg.exporters import SARIFExporter


def test_sarif_exporter_produces_valid_sarif_2_1_0():
    model = {
        "smell_analysis": {
            "smells": [
                {
                    "type": "god_class",
                    "severity": "high",
                    "entity": "OrderService",
                    "file_path": "src/main/java/com/acme/OrderService.java",
                    "source_span": {"start_line": 42, "end_line": 180},
                    "description": "Class has too many responsibilities",
                    "recommendation": "Split into OrderPricingService and OrderFulfillmentService",
                },
                {
                    "type": "solid:dip",
                    "severity": "medium",
                    "entity": "BillingController",
                    "file": r"src\BillingController.java",
                    "line": 17,
                    "description": "Depends directly on concrete StripeClientImpl",
                },
            ]
        },
        "vulnerabilities": [
            {
                "rule_id": "sec:sql-injection",
                "severity": "critical",
                "component": "UserRepository",
                "file_path": "src/UserRepository.java",
                "line": 88,
                "description": "Unsanitized SQL query concatenation",
            }
        ],
    }

    raw = SARIFExporter().export(model)
    doc = json.loads(raw)

    assert doc["version"] == "2.1.0"
    assert len(doc["runs"]) == 1

    run = doc["runs"][0]
    assert run["tool"]["driver"]["name"] == "APKG"
    rule_ids = {r["id"] for r in run["tool"]["driver"]["rules"]}
    assert rule_ids == {"god_class", "solid:dip", "sec:sql-injection"}

    results = run["results"]
    assert len(results) == 3
    assert results[0]["level"] == "error"
    assert results[0]["locations"][0]["physicalLocation"]["artifactLocation"]["uri"] == (
        "src/main/java/com/acme/OrderService.java"
    )
    assert results[0]["locations"][0]["physicalLocation"]["region"]["startLine"] == 42
    assert results[1]["level"] == "warning"
    assert results[1]["locations"][0]["physicalLocation"]["artifactLocation"]["uri"] == (
        "src/BillingController.java"
    )
    assert results[2]["ruleId"] == "sec:sql-injection"
    assert results[2]["level"] == "error"
