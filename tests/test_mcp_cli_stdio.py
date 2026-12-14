"""INT27-09 regression: `apkg mcp` must answer JSON-RPC over stdio.

The CLI previously imported ``apkg.mcp_server.main``, which does not
exist (the server exposes ``serve_stdio``), so the public command died
with ImportError while handler-level tests stayed green. This test
spawns the real CLI entrypoint and speaks one initialize + tools/list
round-trip through stdin/stdout.
"""

from __future__ import annotations

import json
import subprocess
import sys

def test_mcp_cli_answers_initialize_and_tools_list_over_stdio() -> None:
    requests = [
        {"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}},
        {"jsonrpc": "2.0", "id": 2, "method": "tools/list", "params": {}},
    ]
    payload = "\n".join(json.dumps(r) for r in requests) + "\n"
    proc = subprocess.run(
        [sys.executable, "-m", "apkg", "mcp"],
        input=payload,
        capture_output=True,
        text=True,
        timeout=25,
        check=False,
    )
    assert proc.returncode == 0, proc.stderr
    lines = [line for line in proc.stdout.splitlines() if line.strip()]
    assert len(lines) >= 2, proc.stdout
    responses = [json.loads(line) for line in lines]
    by_id = {r.get("id"): r for r in responses}
    assert by_id[1]["result"]["serverInfo"]["name"] == "apkg-mcp"
    tool_names = {t["name"] for t in by_id[2]["result"]["tools"]}
    # The server's real tool surface today (apkg/mcp_server.py).
    assert {
        "apkg_quality_gate",
        "apkg_solid_violations",
        "apkg_blast_radius",
        "apkg_export_sarif",
    } <= tool_names
