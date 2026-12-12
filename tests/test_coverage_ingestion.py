"""Coverage ingestion: JaCoCo / Cobertura / LCOV (AN-08)."""

from __future__ import annotations

import json
from pathlib import Path

from apkg.analysis.coverage import attach_coverage, parse_coverage_text
from apkg.analysis.quality_signals import attach_quality_signals

JACOCO = """<?xml version="1.0"?>
<report name="demo">
  <package name="com/example">
    <class name="com/example/OrderService" sourcefilename="OrderService.java">
      <method name="charge" desc="()V" line="10">
        <counter type="LINE" missed="1" covered="3"/>
      </method>
      <method name="refund" desc="()V" line="20">
        <counter type="LINE" missed="4" covered="0"/>
      </method>
      <counter type="LINE" missed="5" covered="3"/>
      <counter type="BRANCH" missed="1" covered="1"/>
    </class>
    <sourcefile name="OrderService.java">
      <line nr="10" mi="1" ci="3" mb="0" cb="1"/>
      <counter type="LINE" missed="5" covered="3"/>
      <counter type="BRANCH" missed="1" covered="1"/>
    </sourcefile>
  </package>
</report>
"""

COBERTURA = """<?xml version="1.0"?>
<coverage line-rate="0.5">
  <packages><package name="app"><classes>
    <class name="app/service.py" filename="app/service.py">
      <lines>
        <line number="1" hits="1"/>
        <line number="2" hits="0"/>
        <line number="3" hits="2" branch="true" condition-coverage="50% (1/2)"/>
      </lines>
    </class>
  </classes></package></packages>
</coverage>
"""

LCOV = """TN:
SF:src/app.ts
FN:3,run
FNDA:1,run
DA:3,1
DA:4,0
DA:5,2
end_of_record
"""


def _model() -> dict:
    return {
        "entities": {
            "services": [
                {
                    "name": "OrderService",
                    "file": "src/main/java/com/example/OrderService.java",
                    "file_path": "src/main/java/com/example/OrderService.java",
                }
            ],
            "controllers": [],
            "repositories": [],
            "dtos": [],
            "events": [],
        },
        "universal": {"classes": [{"name": "OrderService", "file": "src/main/java/com/example/OrderService.java"}]},
    }


def test_jacoco_attaches_line_and_method_coverage(tmp_path):
    report = tmp_path / "target" / "site" / "jacoco" / "jacoco.xml"
    report.parent.mkdir(parents=True)
    report.write_text(JACOCO, encoding="utf-8")
    model = _model()

    section = attach_coverage(model, tmp_path)

    assert section["available"] is True
    service = model["entities"]["services"][0]
    assert service["coverage"]["lines_covered"] == 3
    assert service["coverage"]["lines_total"] == 8
    assert service["coverage"]["line_rate"] == 0.375
    assert service["coverage"]["methods"]["charge"]["line_rate"] == 0.75
    assert model["coverage_analysis"]["classes_with_coverage"] == 2
    assert section["line_rate"] == 0.375


def test_cobertura_and_lcov_parse(tmp_path):
    from apkg.analysis.coverage import parse_cobertura, parse_lcov

    cov = parse_cobertura(COBERTURA)
    assert cov["app/service.py"].lines_covered == 2
    assert cov["app/service.py"].lines_total == 3
    assert cov["app/service.py"].branches_covered == 1

    lcov = parse_lcov(LCOV)
    entry = lcov["src/app.ts"]
    assert entry.lines_covered == 2
    assert entry.lines_total == 3
    assert entry.methods["run"]["line_rate"] == 1.0


def test_sniffing_dispatches_by_content():
    assert "OrderService.java" in parse_coverage_text(JACOCO)
    assert "app/service.py" in parse_coverage_text(COBERTURA)
    assert "src/app.ts" in parse_coverage_text(LCOV)


def test_missing_report_leaves_model_untouched(tmp_path):
    model = _model()

    section = attach_coverage(model, tmp_path)

    assert section["available"] is False
    assert "coverage" not in model["entities"]["services"][0]


def test_env_override_points_to_custom_report(tmp_path, monkeypatch):
    report = tmp_path / "custom" / "lcov.info"
    report.parent.mkdir()
    report.write_text(LCOV, encoding="utf-8")
    monkeypatch.setenv("APKG_COVERAGE_PATH", str(report))
    model = _model()
    model["entities"]["services"][0]["file"] = "src/app.ts"

    section = attach_coverage(model, tmp_path)

    assert section["available"] is True
    assert model["entities"]["services"][0]["coverage"]["lines_total"] == 3


def test_quality_signals_report_coverage_status(tmp_path):
    report = tmp_path / "coverage.xml"
    report.write_text(COBERTURA, encoding="utf-8")
    model = _model()
    model["entities"]["services"][0]["file"] = "app/service.py"

    status = attach_quality_signals(model, tmp_path)

    assert status["coverage"]["available"] is True
    assert model["coverage_analysis"]["line_rate"] == 0.6667
    # Serializes cleanly (model must stay JSON-safe for storage/export).
    json.dumps(model["coverage_analysis"])
