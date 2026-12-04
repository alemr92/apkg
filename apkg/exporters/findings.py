"""Normalize every APKG finding into one shape for exporters.

Smells, vulnerabilities, dead code and duplication used to reach each exporter
through different ad-hoc paths, which meant new detectors were invisible in the
SARIF/CSV reports. This module is the single collector: exporters consume the
same evidence and the same ordering.
"""
from __future__ import annotations

from typing import Any


def _line_of(item: dict[str, Any]) -> Any:
    span = item.get("source_span")
    if isinstance(span, dict) and span.get("start_line"):
        return span.get("start_line")
    return item.get("line") or item.get("line_number") or ""


def _normalize(item: dict[str, Any]) -> dict[str, Any]:
    normalized = dict(item)
    normalized.setdefault("type", "finding")
    normalized.setdefault("severity", "medium")
    normalized.setdefault("entity", "")
    normalized.setdefault("file_path", item.get("file") or "")
    normalized.setdefault("line", _line_of(item))
    normalized.setdefault("description", item.get("message") or "")
    normalized.setdefault("recommendation", "")
    if not normalized.get("confidence"):
        metrics = item.get("metrics")
        if isinstance(metrics, dict):
            normalized["confidence"] = metrics.get("confidence") or ""
    return normalized


def collect_model_findings(model: dict[str, Any]) -> list[dict[str, Any]]:
    """Return deterministically ordered findings from a completed model."""
    findings: list[dict[str, Any]] = []

    smells = (model.get("smell_analysis") or {}).get("smells")
    if not isinstance(smells, list):
        smells = ((model.get("architecture_analysis") or {}).get("smells_new") or {}).get("detected")
    if isinstance(smells, list):
        findings.extend(_normalize(item) for item in smells if isinstance(item, dict))

    vulns = model.get("vulnerabilities")
    if isinstance(vulns, list):
        for vuln in vulns:
            if not isinstance(vuln, dict):
                continue
            findings.append(
                _normalize(
                    {
                        "type": vuln.get("rule_id") or vuln.get("id") or "vulnerability",
                        "severity": vuln.get("severity", "high"),
                        "entity": vuln.get("component") or vuln.get("entity") or "",
                        "file_path": vuln.get("file_path") or vuln.get("file") or "",
                        "line": vuln.get("line"),
                        "description": vuln.get("description")
                        or vuln.get("message")
                        or "Security vulnerability",
                        "recommendation": vuln.get("recommendation") or "",
                    }
                )
            )

    dead_code = (model.get("dead_code_analysis") or {}).get("findings")
    if isinstance(dead_code, list):
        for item in dead_code:
            if not isinstance(item, dict):
                continue
            findings.append(
                _normalize(
                    {
                        "type": "dead_code",
                        "severity": "low",
                        "entity": item.get("symbol") or "",
                        "file_path": item.get("file") or "",
                        "line": item.get("line"),
                        "confidence": item.get("confidence") or "medium",
                        "description": item.get("reason") or "Unreferenced symbol",
                        "recommendation": "Remove the symbol or reference it from an entry point.",
                    }
                )
            )

    duplication = (model.get("duplication_analysis") or {}).get("blocks")
    if isinstance(duplication, list):
        for block in duplication:
            if not isinstance(block, dict):
                continue
            file_a = block.get("file_a") or ""
            file_b = block.get("file_b") or ""
            line_a = block.get("start_line_a") or ""
            line_b = block.get("start_line_b") or ""
            findings.append(
                _normalize(
                    {
                        "type": "duplication",
                        "severity": "low",
                        "entity": f"{file_a} ↔ {file_b}",
                        "file_path": file_b,
                        "line": line_b,
                        "confidence": "high",
                        "description": (
                            f"{block.get('line_count', 0)} duplicated lines "
                            f"({file_a}:{line_a} ↔ {file_b}:{line_b})"
                        ),
                        "recommendation": "Extract the duplicated block into a shared abstraction.",
                    }
                )
            )

    return findings
