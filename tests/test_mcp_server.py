from __future__ import annotations

import json
from pathlib import Path

from apkg.mcp_server import handle_mcp_request
from apkg.workspace.manager import WorkspaceManager


def test_mcp_server_tools_and_blast_radius(tmp_path: Path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    proj = manager.register_project("mcp-demo", str(tmp_path))
    manager.save_model(
        proj.id,
        {
            "architecture_analysis": {"score": {"overall": 88.0}, "graph": {"num_cycles": 0}},
            "entities": {
                "services": [
                    {
                        "name": "OrderService",
                        "dependencies": ["PaymentGatewayImpl"],
                        "methods": [],
                    }
                ]
            },
            "relations": {
                "calls": [
                    {"from": "OrderController", "to": "OrderService"},
                    {"from": "OrderService", "to": "OrderRepo"},
                ]
            },
            "smell_analysis": {"smells": []},
            "vulnerabilities": [],
        },
    )

    tools_resp = handle_mcp_request({"jsonrpc": "2.0", "id": 1, "method": "tools/list"}, manager)
    tool_names = {t["name"] for t in tools_resp["result"]["tools"]}
    # INT27-09: canonical tools plus declared v1 aliases and the two
    # real v1 tools (analyze/compare) implemented on workspace APIs.
    assert tool_names == {
        "apkg_quality_gate",
        "apkg_solid_violations",
        "apkg_blast_radius",
        "apkg_export_sarif",
        "check_gate",
        "get_findings",
        "analyze_project",
        "compare_snapshots",
    }

    blast_resp = handle_mcp_request(
        {
            "jsonrpc": "2.0",
            "id": 2,
            "method": "tools/call",
            "params": {
                "name": "apkg_blast_radius",
                "arguments": {"project_id": proj.id, "entity_name": "OrderRepo"},
            },
        },
        manager,
    )
    impacted = json.loads(blast_resp["result"]["content"][0]["text"])
    assert impacted == [
        {"entity": "OrderService", "hops": 1},
        {"entity": "OrderController", "hops": 2},
    ]
