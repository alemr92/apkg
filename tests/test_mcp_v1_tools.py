"""INT27-09 remainder: analyze_project + compare_snapshots are real tools."""

from __future__ import annotations

import json
from pathlib import Path
from types import SimpleNamespace

from apkg.mcp_server import handle_mcp_request

ROOT = Path(__file__).resolve().parents[1]


class _AnalyzeManager:
    def get_project(self, project_id: str):
        if project_id == "p1":
            return SimpleNamespace(id="p1", path=str(ROOT / "examples" / "go-basic"), name="go-basic")
        return None

    def save_snapshot(self, project_id: str, model: dict) -> None:  # noqa: ARG002
        return None


def test_analyze_project_runs_real_pipeline() -> None:
    response = handle_mcp_request(
        {
            "jsonrpc": "2.0",
            "id": 1,
            "method": "tools/call",
            "params": {"name": "analyze_project", "arguments": {"project_id": "p1"}},
        },
        manager=_AnalyzeManager(),  # type: ignore[arg-type]
    )
    assert "error" not in response, response
    payload = json.loads(response["result"]["content"][0]["text"])
    assert payload["project_id"] == "p1"
    assert payload["classes"] >= 1
    assert payload["errors"] == []


def test_analyze_project_unknown_project_is_honest_error() -> None:
    response = handle_mcp_request(
        {
            "jsonrpc": "2.0",
            "id": 2,
            "method": "tools/call",
            "params": {"name": "analyze_project", "arguments": {"project_id": "nope"}},
        },
        manager=_AnalyzeManager(),  # type: ignore[arg-type]
    )
    assert response["error"]["code"] == -32602
    assert "Project not found" in response["error"]["message"]


class _CompareManager:
    def load_model(self, project_id: str):
        return {"universal": {"classes": []}} if project_id == "p1" else None

    def get_baseline_snapshot(self, project_id: str):  # noqa: ARG002
        return SimpleNamespace(id="snap-a", project_id="p1", analyzed_at="2026-01-01", score=70.0)

    def get_snapshots(self, project_id: str, limit: int = 1):  # noqa: ARG002
        return [SimpleNamespace(id="snap-b", project_id="p1", analyzed_at="2026-02-01", score=80.0)]

    def get_snapshot(self, snapshot_id: str):
        return {"snap-a": self.get_baseline_snapshot("p1"), "snap-b": self.get_snapshots("p1")[0]}.get(snapshot_id)

    def compare_snapshots(self, snap_from, snap_to):  # noqa: ANN001
        return {
            "from": {"id": snap_from.id},
            "to": {"id": snap_to.id},
            "score": {"from": 70.0, "to": 80.0, "delta": 10.0, "trend": "up"},
        }


def test_compare_snapshots_baseline_vs_latest() -> None:
    response = handle_mcp_request(
        {
            "jsonrpc": "2.0",
            "id": 3,
            "method": "tools/call",
            "params": {"name": "compare_snapshots", "arguments": {"project_id": "p1"}},
        },
        manager=_CompareManager(),  # type: ignore[arg-type]
    )
    assert "error" not in response, response
    payload = json.loads(response["result"]["content"][0]["text"])
    assert payload["score"]["delta"] == 10.0
    assert payload["from"]["id"] == "snap-a"


def test_compare_snapshots_without_snapshots_is_honest_error() -> None:
    class _Empty(_CompareManager):
        def get_baseline_snapshot(self, project_id: str):  # noqa: ARG002
            return None

        def get_snapshots(self, project_id: str, limit: int = 1):  # noqa: ARG002
            return []

    response = handle_mcp_request(
        {
            "jsonrpc": "2.0",
            "id": 4,
            "method": "tools/call",
            "params": {"name": "compare_snapshots", "arguments": {"project_id": "p1"}},
        },
        manager=_Empty(),  # type: ignore[arg-type]
    )
    assert response["error"]["code"] == -32602
