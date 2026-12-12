"""Tests for quality gate profiles, debt hours, CSV exporter, MCP resources, and CLI --json."""

from __future__ import annotations

import csv
import io
import json
from pathlib import Path
from typing import Any

from click.testing import CliRunner

from apkg.cli import cli
from apkg.exporters import FindingsCSVExporter
from apkg.mcp_server import handle_mcp_request
from apkg.scoring.quality_gate import QUALITY_GATE_PROFILES, evaluate_quality_gate


class _FakeMgr:
    def __init__(self, model: dict[str, Any]) -> None:
        self._model = model

    def load_model(self, project_id: str) -> dict[str, Any] | None:
        return self._model if project_id == "p1" else None


def _sample_model() -> dict[str, Any]:
    return {
        "architecture_analysis": {
            "score": {"overall": 68.0, "grade": "C"},
            "cycles": [],
        },
        "smell_analysis": {
            "smells": [
                {
                    "type": "god_class",
                    "severity": "high",
                    "entity": "OrderService",
                    "file_path": "src/OrderService.java",
                    "source_span": {"start_line": 10},
                    "confidence": "high",
                    "description": "Too large",
                }
            ]
        },
    }


def test_quality_gate_profiles_and_debt_hours() -> None:
    model = _sample_model()
    assert set(QUALITY_GATE_PROFILES) == {"default", "strict", "legacy"}

    res_default = evaluate_quality_gate(model, profile="default").to_dict()
    res_strict = evaluate_quality_gate(model, profile="strict").to_dict()
    assert res_default["passed"] is True
    assert res_strict["passed"] is False
    assert res_default["technical_debt_minutes"] == 30
    assert res_default["technical_debt_hours"] == 0.5


def test_findings_csv_exporter() -> None:
    raw = FindingsCSVExporter().export(_sample_model())
    rows = list(csv.reader(io.StringIO(raw)))
    # EXP-06: first seven columns are the original contract; provenance
    # columns (AN-14) are appended, never inserted in the middle.
    assert rows[0][:7] == [
        "severity",
        "type",
        "entity",
        "file_path",
        "line",
        "confidence",
        "description",
    ]
    assert rows[1][:7] == [
        "high",
        "god_class",
        "OrderService",
        "src/OrderService.java",
        "10",
        "high",
        "Too large",
    ]


def test_mcp_resources_list_and_read() -> None:
    mgr = _FakeMgr(_sample_model())
    listed = handle_mcp_request({"jsonrpc": "2.0", "id": 1, "method": "resources/list"}, manager=mgr)
    uris = {r["uri"] for r in listed["result"]["resources"]}
    assert "apkg://projects/{project_id}/quality-gate" in uris

    read = handle_mcp_request(
        {
            "jsonrpc": "2.0",
            "id": 2,
            "method": "resources/read",
            "params": {"uri": "apkg://projects/p1/quality-gate"},
        },
        manager=mgr,
    )
    payload = json.loads(read["result"]["contents"][0]["text"])
    assert payload["technical_debt_hours"] == 0.5


def test_cli_check_json_missing_bundle(tmp_path: Path) -> None:
    runner = CliRunner()
    res = runner.invoke(cli, ["check", "--path", str(tmp_path / "missing"), "--json"])
    assert res.exit_code == 2
    parsed = json.loads(res.output)
    assert parsed["exit_code"] == 2
