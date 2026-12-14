"""Lightweight Model Context Protocol (MCP) stdio server for APKG."""

from __future__ import annotations

import json
import sys
from collections import deque
from typing import Any

from apkg.exporters.sarif_exporter import SARIFExporter
from apkg.scoring.quality_gate import evaluate_quality_gate
from apkg.smells.detectors import SolidDetector
from apkg.workspace import WorkspaceManager

MCP_TOOLS: list[dict[str, Any]] = [
    {
        "name": "apkg_quality_gate",
        "description": "Evaluate the deterministic Quality Gate and technical debt for an analyzed APKG project.",
        "inputSchema": {
            "type": "object",
            "properties": {"project_id": {"type": "string"}},
            "required": ["project_id"],
        },
    },
    {
        "name": "apkg_solid_violations",
        "description": "List SOLID principle violations (SRP, OCP, LSP, ISP, DIP) detected in an APKG project.",
        "inputSchema": {
            "type": "object",
            "properties": {"project_id": {"type": "string"}},
            "required": ["project_id"],
        },
    },
    {
        "name": "apkg_blast_radius",
        "description": "Compute transitive dependents (blast radius) of a class or service in an APKG project.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "project_id": {"type": "string"},
                "entity_name": {"type": "string"},
            },
            "required": ["project_id", "entity_name"],
        },
    },
    {
        "name": "apkg_export_sarif",
        "description": "Export APKG smells, SOLID violations, and vulnerabilities in OASIS SARIF 2.1.0 format.",
        "inputSchema": {
            "type": "object",
            "properties": {"project_id": {"type": "string"}},
            "required": ["project_id"],
        },
    },
]

# INT27-09: v1 aliases (roadmap 24 naming) for the same real tools.
# Canonical `apkg_*` names keep working; aliases never invent behavior.
TOOL_ALIASES: dict[str, str] = {
    "check_gate": "apkg_quality_gate",
    "get_findings": "apkg_solid_violations",
}


def _with_aliases(tools: list[dict[str, Any]]) -> list[dict[str, Any]]:
    by_name = {tool["name"]: tool for tool in tools}
    extended = list(tools)
    for alias, canonical in TOOL_ALIASES.items():
        source = by_name.get(canonical)
        if source is not None:
            extended.append({**source, "name": alias})
    return extended


MCP_TOOLS_WITH_ALIASES = _with_aliases(MCP_TOOLS)


def _compute_blast_radius(model: dict[str, Any], entity_name: str) -> list[dict[str, Any]]:
    calls = (model.get("relations") or {}).get("calls") or []
    deps = (model.get("relations") or {}).get("dependencies") or []
    incoming: dict[str, set[str]] = {}
    for rel in [*calls, *deps]:
        if isinstance(rel, dict) and rel.get("from") and rel.get("to"):
            incoming.setdefault(str(rel["to"]), set()).add(str(rel["from"]))

    visited: dict[str, int] = {entity_name: 0}
    queue: deque[str] = deque([entity_name])
    while queue:
        cur = queue.popleft()
        depth = visited[cur]
        for caller in sorted(incoming.get(cur, ())):
            if caller not in visited:
                visited[caller] = depth + 1
                queue.append(caller)

    return [
        {"entity": name, "hops": hops}
        for name, hops in sorted(visited.items(), key=lambda kv: (kv[1], kv[0]))
        if hops > 0
    ]


def handle_mcp_request(
    request: dict[str, Any],
    manager: WorkspaceManager | None = None,
) -> dict[str, Any]:
    req_id = request.get("id")
    method = request.get("method")
    params = request.get("params") or {}
    mgr = manager or WorkspaceManager()

    if method == "initialize":
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "protocolVersion": "2024-11-05",
                "serverInfo": {"name": "apkg-mcp", "version": "1.0.0"},
                "capabilities": {"tools": {}, "resources": {}},
            },
        }

    if method == "resources/list":
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "resources": [
                    {
                        "uri": "apkg://projects/{project_id}/model",
                        "name": "APKG Project Model",
                        "mimeType": "application/json",
                    },
                    {
                        "uri": "apkg://projects/{project_id}/findings",
                        "name": "APKG Project Findings",
                        "mimeType": "application/json",
                    },
                    {
                        "uri": "apkg://projects/{project_id}/quality-gate",
                        "name": "APKG Quality Gate",
                        "mimeType": "application/json",
                    },
                ]
            },
        }

    if method == "resources/read":
        uri = str(params.get("uri") or "")
        parts = uri.removeprefix("apkg://projects/").split("/")
        project_id = parts[0] if len(parts) == 2 else ""
        kind = parts[1] if len(parts) == 2 else ""
        model = mgr.load_model(project_id) if project_id else None
        if not model:
            return {
                "jsonrpc": "2.0",
                "id": req_id,
                "error": {"code": -32602, "message": f"Model not found for URI '{uri}'"},
            }
        if kind == "model":
            res_payload: Any = model
        elif kind == "findings":
            res_payload = (model.get("smell_analysis") or {}).get("smells") or []
        elif kind == "quality-gate":
            res_payload = evaluate_quality_gate(model).to_dict()
        else:
            return {
                "jsonrpc": "2.0",
                "id": req_id,
                "error": {"code": -32602, "message": f"Unknown resource '{uri}'"},
            }
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "contents": [
                    {"uri": uri, "mimeType": "application/json", "text": json.dumps(res_payload, ensure_ascii=False)}
                ]
            },
        }

    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": req_id, "result": {"tools": MCP_TOOLS_WITH_ALIASES}}

    if method == "tools/call":
        name = TOOL_ALIASES.get(str(params.get("name")), params.get("name"))
        args = params.get("arguments") or {}
        project_id = str(args.get("project_id") or "")
        model = mgr.load_model(project_id) if project_id else None
        if not model:
            return {
                "jsonrpc": "2.0",
                "id": req_id,
                "error": {"code": -32602, "message": f"Model not found for project '{project_id}'"},
            }

        if name == "apkg_quality_gate":
            payload: Any = evaluate_quality_gate(model).to_dict()
        elif name == "apkg_solid_violations":
            payload = [s.to_dict() for s in SolidDetector().detect(model)]
        elif name == "apkg_blast_radius":
            entity_name = str(args.get("entity_name") or "")
            payload = _compute_blast_radius(model, entity_name)
        elif name == "apkg_export_sarif":
            payload = SARIFExporter().build_sarif(model)
        else:
            return {
                "jsonrpc": "2.0",
                "id": req_id,
                "error": {"code": -32601, "message": f"Unknown tool '{name}'"},
            }

        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {"content": [{"type": "text", "text": json.dumps(payload, ensure_ascii=False)}]},
        }

    return {
        "jsonrpc": "2.0",
        "id": req_id,
        "error": {"code": -32601, "message": f"Method '{method}' not supported"},
    }


def serve_stdio() -> None:  # pragma: no cover
    manager = WorkspaceManager()
    for line in sys.stdin:
        raw = line.strip()
        if not raw:
            continue
        req = json.loads(raw)
        resp = handle_mcp_request(req, manager)
        sys.stdout.write(json.dumps(resp, ensure_ascii=False) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":  # pragma: no cover
    serve_stdio()
