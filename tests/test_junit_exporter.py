"""JUnit XML exporter for CI (EXP-07)."""

from __future__ import annotations

import hashlib
import xml.etree.ElementTree as ET

from apkg.exporters.junit_exporter import JUnitExporter


def _model() -> dict:
    return {
        "smell_analysis": {
            "smells": [
                {
                    "type": "god_class",
                    "severity": "critical",
                    "entity": "OrderService",
                    "file_path": "src/OrderService.java",
                    "line": 10,
                    "confidence": "high",
                    "description": "Too large <script> & friends",
                },
                {
                    "type": "long_method",
                    "severity": "low",
                    "entity": "Helper",
                    "file_path": "src/Helper.java",
                    "line": 3,
                    "description": "Minor",
                },
            ]
        },
        "dead_code_analysis": {
            "findings": [
                {
                    "symbol": "LegacyHelper",
                    "file": "src/LegacyHelper.java",
                    "line": 7,
                    "confidence": "medium",
                    "reason": "Sin referencias entrantes",
                }
            ]
        },
    }


def test_junit_xml_is_well_formed_with_failure_and_error_cases():
    raw = JUnitExporter().export(_model())
    root = ET.fromstring(raw)

    assert root.tag == "testsuites"
    assert root.get("tests") == "3"
    assert root.get("failures") == "1"  # god_class critical
    assert root.get("errors") == "2"  # long_method + dead_code

    suites = {s.get("name"): s for s in root.findall("testsuite")}
    assert set(suites) == {"apkg.dead_code", "apkg.smell"}

    smell_cases = suites["apkg.smell"].findall("testcase")
    god = next(c for c in smell_cases if "OrderService" in c.get("name"))
    failure = god.find("failure")
    assert failure is not None
    assert "Too large" in failure.text
    assert "finding_id:" in failure.text
    assert "rule_id: god_class" in failure.text

    helper = next(c for c in smell_cases if "Helper" in c.get("name"))
    assert helper.find("error") is not None
    assert helper.find("failure") is None


def test_junit_output_is_deterministic_and_escaped():
    first = JUnitExporter().export(_model())
    second = JUnitExporter().export(_model())
    assert first == second
    assert "<script>" not in first
    assert hashlib.sha256(first.encode()).hexdigest() == hashlib.sha256(second.encode()).hexdigest()


def test_empty_model_produces_zero_suites():
    root = ET.fromstring(JUnitExporter().export({}))
    assert root.get("tests") == "0"
    suites = root.findall("testsuite")
    assert len(suites) == 1
    assert suites[0].get("tests") == "0"


def test_junit_route_returns_xml_with_checksum(tmp_path, monkeypatch):
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    from apkg.server.routes import exports as exports_routes
    from apkg.workspace.manager import WorkspaceManager

    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    manager.save_model(project.id, _model())
    monkeypatch.setattr(exports_routes, "_manager", manager)

    app = FastAPI()
    app.include_router(exports_routes.router, prefix="/api")
    client = TestClient(app)

    response = client.get(f"/api/projects/{project.id}/export/junit.xml")
    assert response.status_code == 200
    assert "application/xml" in response.headers["content-type"]
    assert response.headers["x-checksum-sha256"] == hashlib.sha256(response.content).hexdigest()
    root = ET.fromstring(response.text)
    assert root.get("tests") == "3"

    missing = client.get("/api/projects/nope/export/junit.xml")
    assert missing.status_code == 404
