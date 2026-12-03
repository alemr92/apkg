# APKG MCP Server (`apkg.mcp_server`)

APKG exposes a lightweight stdio Model Context Protocol (MCP) server (`2024-11-05`) so AI coding assistants and local tools can query real analysis results from your APKG workspace.

## Starting the Server

```bash
python -m apkg.mcp_server
# or via CLI:
apkg mcp
```

## Available Tools (`MCP_TOOLS`)

| Tool | Required Arguments | Description |
| --- | --- | --- |
| `apkg_quality_gate` | `project_id` | Evaluate the deterministic Quality Gate and technical debt for an analyzed project. |
| `apkg_solid_violations` | `project_id` | List SOLID principle violations (`SRP`, `OCP`, `LSP`, `ISP`, `DIP`) detected in a project. |
| `apkg_blast_radius` | `project_id`, `entity_name` | Compute transitive dependents (blast radius) of a class or service. |
| `apkg_export_sarif` | `project_id` | Export smells, SOLID violations, and vulnerabilities in OASIS SARIF 2.1.0 format. |

## Example JSON-RPC Call

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "tools/call",
  "params": {
    "name": "apkg_quality_gate",
    "arguments": { "project_id": "my-project-id" }
  }
}
```
