"""Configurable architecture rules DSL (AN-09)."""

from __future__ import annotations

from pathlib import Path

from apkg.analysis.architecture_rules import (
    attach_architecture_rules,
    evaluate_architecture_rules,
    load_architecture_rules,
)
from apkg.analysis.quality_signals import attach_quality_signals
from apkg.exporters.findings import collect_model_findings


def _model() -> dict:
    return {
        "entities": {
            "controllers": [
                {
                    "name": "OrderController",
                    "package": "com.example.web",
                    "file": "src/main/java/com/example/web/OrderController.java",
                    "line": 12,
                    "dependencies": ["com.example.repo.OrderRepository"],
                }
            ],
            "services": [
                {
                    "name": "OrderService",
                    "package": "com.example.domain",
                    "file": "src/main/java/com/example/domain/OrderService.java",
                    "line": 8,
                    "dependencies": ["com.example.infra.StripeGateway"],
                }
            ],
            "repositories": [
                {
                    "name": "OrderRepository",
                    "package": "com.example.repo",
                    "file": "src/main/java/com/example/repo/OrderRepository.java",
                    "line": 5,
                }
            ],
            "dtos": [],
            "events": [],
        },
        "relations": {
            "calls": [{"from": "com.example.web.OrderController", "to": "com.example.repo.OrderRepository"}],
            "dependencies": [{"from": "com.example.domain.OrderService", "to": "com.example.infra.StripeGateway"}],
        },
    }


def test_no_domain_to_infra_rule_fires_with_evidence():
    rules = (
        {
            "id": "no-domain-infra",
            "from": ["**/domain/**"],
            "to": ["**/infra/**"],
            "severity": "high",
            "message": "Domain must not depend on infrastructure",
        },
    )

    violations = evaluate_architecture_rules(_model(), rules)

    assert len(violations) == 1
    violation = violations[0]
    assert violation["rule_id"] == "architecture:no-domain-infra"
    assert violation["from_entity"] == "com.example.domain.OrderService"
    assert violation["to_entity"] == "com.example.infra.StripeGateway"
    assert "Domain must not depend" in violation["reason"]
    assert violation["severity"] == "high"


def test_controller_to_repository_rule_matches_by_name_glob():
    rules = (
        {
            "id": "no-ctrl-repo",
            "from": ["*Controller"],
            "to": ["*Repository"],
            "severity": "critical",
            "message": "Controllers must go through services",
        },
    )

    violations = evaluate_architecture_rules(_model(), rules)

    assert len(violations) == 1
    assert violations[0]["symbol"] == "com.example.web.OrderController"
    assert violations[0]["file"].endswith("OrderController.java")
    assert violations[0]["line"] == 12


def test_clean_edges_produce_no_violations():
    rules = (
        {
            "id": "no-domain-infra",
            "from": ["**/domain/**"],
            "to": ["**/infra/**"],
            "severity": "high",
            "message": "Domain must not depend on infrastructure",
        },
    )
    model = _model()
    model["entities"]["services"][0]["dependencies"] = []
    model["relations"]["dependencies"] = []

    assert evaluate_architecture_rules(model, rules) == []


def test_load_rules_from_toml(tmp_path: Path, monkeypatch):
    monkeypatch.delenv("APKG_ARCH_RULES", raising=False)
    (tmp_path / "apkg.toml").write_text(
        "[rules.architecture.no-ctrl-repo]\n"
        'from = ["**/*Controller*"]\n'
        'to = ["**/*Repository*"]\n'
        'severity = "critical"\n'
        'message = "Controllers must go through services"\n',
        encoding="utf-8",
    )

    rules = load_architecture_rules(tmp_path)

    assert len(rules) == 1
    assert rules[0]["id"] == "no-ctrl-repo"
    assert rules[0]["severity"] == "critical"
    assert rules[0]["from"] == ["**/*Controller*"]


def test_load_rules_from_env_override(tmp_path: Path, monkeypatch):
    monkeypatch.setenv("APKG_ARCH_RULES", "**/domain/**>**/infra/**:medium")

    rules = load_architecture_rules(tmp_path)

    assert len(rules) == 1
    assert rules[0]["severity"] == "medium"
    assert rules[0]["to"] == ["**/infra/**"]


def test_broken_toml_degrades_without_rules(tmp_path: Path, monkeypatch):
    monkeypatch.delenv("APKG_ARCH_RULES", raising=False)
    (tmp_path / "apkg.toml").write_text("this is [not toml", encoding="utf-8")

    assert load_architecture_rules(tmp_path) == ()


def test_quality_signals_and_collector_surface_violations(tmp_path: Path, monkeypatch):
    monkeypatch.delenv("APKG_ARCH_RULES", raising=False)
    (tmp_path / "apkg.toml").write_text(
        "[rules.architecture.no-ctrl-repo]\n"
        'from = ["**/*Controller*"]\n'
        'to = ["**/*Repository*"]\n'
        'severity = "critical"\n',
        encoding="utf-8",
    )
    model = _model()

    status = attach_quality_signals(model, tmp_path)

    assert status["architecture_rules"]["count"] == 1
    assert status["architecture_rules"]["rules"] == 1
    section = model["architecture_rules_analysis"]
    assert section["violations"][0]["rule"] == "no-ctrl-repo"

    findings = collect_model_findings(model)
    arch = [f for f in findings if f["source"] == "architecture_rule"]
    assert len(arch) == 1
    assert arch[0]["rule_id"] == "architecture:no-ctrl-repo"
    assert arch[0]["finding_id"].startswith("finding:architecture_rule:")


def test_attach_is_noop_without_rules(tmp_path: Path, monkeypatch):
    monkeypatch.delenv("APKG_ARCH_RULES", raising=False)
    model = _model()

    section = attach_architecture_rules(model, tmp_path)

    assert section["rules"] == []
    assert section["count"] == 0
