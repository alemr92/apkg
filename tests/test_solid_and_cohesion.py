"""Tests for SOLID positive/negative fixtures (AN-05), LCOM4 attribute usage (AN-06), and finding confidence (AN-13)."""
from __future__ import annotations

from apkg.analyzer.cohesion_analyzer import analyze_cohesion_from_parser_output
from apkg.smells.detectors.solid_detector import SolidDetector


def test_solid_detector_has_positive_and_negative_fixtures_for_all_principles() -> None:
    detector = SolidDetector()

    # Positive fixtures: each triggers its exact SOLID rule with confidence & reason
    positive_model = {
        "entities": {
            "services": [
                {
                    "name": "GodOrderService",
                    "stereotype": "service",
                    "lcom4": 3,
                    "methods": [{"name": f"m{i}", "complexity": 2} for i in range(10)]
                    + [{"name": "dispatchPayment", "complexity": 14}],
                    "dependencies": ["RepoA", "RepoB", "RepoC", "RepoD", "RepoE", "LegacyMailImpl"],
                    "extends": "BaseService",
                },
                {
                    "name": "ReadOnlyList",
                    "stereotype": "service",
                    "extends": "AbstractList",
                    "methods": [{"name": "add", "throws_unsupported": True}],
                    "dependencies": [],
                },
                {
                    "name": "GiantPort",
                    "is_interface": True,
                    "methods": [{"name": f"op{i}"} for i in range(11)],
                    "dependencies": [],
                },
            ]
        }
    }

    pos_smells = detector.detect(positive_model)
    principles = {s.metrics.get("solid_principle") for s in pos_smells}
    assert principles == {"SRP", "OCP", "LSP", "ISP", "DIP"}
    for smell in pos_smells:
        assert smell.metrics.get("confidence") in {"high", "medium", "low"}
        assert smell.metrics.get("confidence_reason")

    # Negative (false-positive guard) fixtures: cohesive class, DTO, clean subclass, small interface, interface deps
    negative_model = {
        "entities": {
            "services": [
                {
                    "name": "CohesiveOrderService",
                    "stereotype": "service",
                    "lcom4": 1,
                    "methods": [{"name": f"m{i}", "complexity": 4} for i in range(12)],
                    "dependencies": ["OrderRepo", "PaymentGateway", "AuditLog", "TaxCalc", "Clock", "IdGen"],
                },
                {
                    "name": "OrderDTO",
                    "stereotype": "dto",
                    "methods": [{"name": f"get{i}"} for i in range(12)],
                    "dependencies": ["A", "B", "C", "D", "E", "F"],
                },
                {
                    "name": "CustomService",
                    "extends": "BaseService",
                    "methods": [{"name": "execute", "throws_unsupported": False}],
                    "dependencies": ["PortInterface"],
                },
                {
                    "name": "CompactPort",
                    "is_interface": True,
                    "methods": [{"name": f"op{i}"} for i in range(5)],
                    "dependencies": [],
                },
            ]
        }
    }

    assert detector.detect(negative_model) == []


def test_cohesion_analyzer_uses_real_attribute_accesses_for_lcom4() -> None:
    parser_output = {
        "classes": [
            {
                "name": "SplitResponsibilityClass",
                "attributes": [{"name": "db"}, {"name": "mailer"}],
                "methods": [
                    {"name": "saveUser", "body": "this.db.save(user);"},
                    {"name": "findUser", "body": "return this.db.find(id);"},
                    {"name": "sendWelcome", "body": "this.mailer.send(email);"},
                ],
            },
            {
                "name": "CohesiveClass",
                "attributes": [{"name": "repo"}],
                "methods": [
                    {"name": "create", "attributes_used": ["repo"]},
                    {"name": "update", "attributes_used": ["repo"]},
                ],
            },
        ]
    }

    report = analyze_cohesion_from_parser_output(parser_output)
    by_name = {c["class_name"]: c for c in report["all_classes"]}

    assert by_name["SplitResponsibilityClass"]["lcom4"] == 2
    assert by_name["CohesiveClass"]["lcom4"] == 1
