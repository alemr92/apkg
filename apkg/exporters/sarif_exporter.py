from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Any

SARIF_SCHEMA = "https://raw.githubusercontent.com/oasis-tcs/sarif-spec/master/Schemata/sarif-schema-2.1.0.json"

_SEVERITY_TO_LEVEL: dict[str, str] = {
    "critical": "error",
    "high": "error",
    "medium": "warning",
    "low": "note",
    "info": "note",
}


def _normalize_uri(path: Any) -> str:
    if not isinstance(path, str) or not path.strip():
        return "unknown"
    return path.strip().replace("\\", "/").lstrip("/")


def _extract_line(item: dict[str, Any]) -> int:
    span = item.get("source_span")
    if isinstance(span, dict) and isinstance(span.get("start_line"), int) and span["start_line"] > 0:
        return span["start_line"]
    line = item.get("line") or item.get("line_number")
    if isinstance(line, int) and line > 0:
        return line
    return 1


def _collect_findings(model: dict[str, Any]) -> list[dict[str, Any]]:
    findings: list[dict[str, Any]] = []

    smells = (model.get("smell_analysis") or {}).get("smells")
    if not isinstance(smells, list):
        smells = ((model.get("architecture_analysis") or {}).get("smells_new") or {}).get("detected")
    if isinstance(smells, list):
        for item in smells:
            if isinstance(item, dict):
                findings.append(item)

    vulns = model.get("vulnerabilities")
    if isinstance(vulns, list):
        for vuln in vulns:
            if isinstance(vuln, dict):
                findings.append(
                    {
                        "type": vuln.get("rule_id") or vuln.get("id") or "vulnerability",
                        "severity": vuln.get("severity", "high"),
                        "entity": vuln.get("component") or vuln.get("entity") or "",
                        "file_path": vuln.get("file_path") or vuln.get("file") or "",
                        "line": vuln.get("line"),
                        "description": vuln.get("description") or vuln.get("message") or "Security vulnerability",
                        "recommendation": vuln.get("recommendation") or "",
                    }
                )

    return findings


@dataclass(frozen=True, slots=True)
class SARIFExporter:
    """Export APKG smells, SOLID violations, and vulnerabilities as OASIS SARIF 2.1.0."""

    tool_name: str = "APKG"
    tool_version: str = "2.6.0"

    def build_sarif(self, model: dict[str, Any]) -> dict[str, Any]:
        findings = _collect_findings(model)
        rules_by_id: dict[str, dict[str, Any]] = {}
        results: list[dict[str, Any]] = []

        for finding in findings:
            rule_id = str(
                finding.get("rule_id") or finding.get("type") or finding.get("smell_type") or "apkg:finding"
            )
            severity = str(finding.get("severity") or "medium").lower()
            level = _SEVERITY_TO_LEVEL.get(severity, "warning")
            entity = str(finding.get("entity") or "").strip()
            message = str(finding.get("description") or finding.get("message") or rule_id).strip()
            recommendation = str(finding.get("recommendation") or "").strip()

            if rule_id not in rules_by_id:
                rule_entry: dict[str, Any] = {
                    "id": rule_id,
                    "name": rule_id,
                    "shortDescription": {"text": rule_id.replace("_", " ").replace(":", " · ")},
                    "defaultConfiguration": {"level": level},
                }
                if recommendation:
                    rule_entry["help"] = {"text": recommendation}
                rules_by_id[rule_id] = rule_entry

            full_message = f"[{entity}] {message}" if entity else message
            uri = _normalize_uri(finding.get("file_path") or finding.get("file"))
            start_line = _extract_line(finding)

            results.append(
                {
                    "ruleId": rule_id,
                    "level": level,
                    "message": {"text": full_message},
                    "locations": [
                        {
                            "physicalLocation": {
                                "artifactLocation": {"uri": uri},
                                "region": {"startLine": start_line},
                            }
                        }
                    ],
                }
            )

        return {
            "$schema": SARIF_SCHEMA,
            "version": "2.1.0",
            "runs": [
                {
                    "tool": {
                        "driver": {
                            "name": self.tool_name,
                            "version": self.tool_version,
                            "rules": list(rules_by_id.values()),
                        }
                    },
                    "results": results,
                }
            ],
        }

    def export(self, model: dict[str, Any]) -> str:
        return json.dumps(self.build_sarif(model), indent=2, ensure_ascii=False)
