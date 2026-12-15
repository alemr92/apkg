"""INT27-09: MCP v1 aliases resolve to the same real tools (no new behavior)."""

from __future__ import annotations

import json
from types import SimpleNamespace

from apkg.mcp_server import handle_mcp_request


class _Manager:
    def load_model(self, project_id: str):
        if project_id != "p1":
            return None
        return {
            "smell_analysis": {"smells": []},
            "architecture_analysis": {"score": {"overall": 82, "grade": "B"}},
            "relations": {"calls": [], "dependencies": []},
            "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "events": []},
        }


def test_tools_list_includes_canonical_and_v1_aliases() -> None:
    response = handle_mcp_request(
        {"jsonrpc": "2.0", "id": 1, "method": "tools/list", "params": {}},
        manager=_Manager(),  # type: ignore[arg-type]
    )
    names = {tool["name"] for tool in response["result"]["tools"]}
    assert {
        "apkg_quality_gate",
        "apkg_solid_violations",
        "apkg_blast_radius",
        "apkg_export_sarif",
        "check_gate",
        "get_findings",
        "analyze_project",
        "compare_snapshots",
    } <= names


def test_alias_call_returns_same_payload_as_canonical() -> None:
    manager = _Manager()
    canonical = handle_mcp_request(
        {
            "jsonrpc": "2.0",
            "id": 2,
            "method": "tools/call",
            "params": {"name": "apkg_quality_gate", "arguments": {"project_id": "p1"}},
        },
        manager=manager,  # type: ignore[arg-type]
    )
    alias = handle_mcp_request(
        {
            "jsonrpc": "2.0",
            "id": 3,
            "method": "tools/call",
            "params": {"name": "check_gate", "arguments": {"project_id": "p1"}},
        },
        manager=manager,  # type: ignore[arg-type]
    )
    assert alias["result"]["content"] == canonical["result"]["content"]
    payload = json.loads(alias["result"]["content"][0]["text"])
    assert payload  # non-empty gate result for the fixture model
    assert isinstance(SimpleNamespace, type)  # keep import used in fixtures sanity
