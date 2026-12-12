from __future__ import annotations

import json
from dataclasses import dataclass
from typing import Any

from .findings import collect_model_findings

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
    """Backward-compatible alias for the shared findings collector."""
    return collect_model_findings(model)


@dataclass(frozen=True, slots=True)
class SARIFExporter:
    """Export APKG smells, SOLID violations, and vulnerabilities as OASIS SARIF 2.1.0."""

    tool_name: str = "APKG"
    tool_version: str = "2.6.0"

    def build_sarif(
        self,
        model: dict[str, Any],
        *,
        baseline_findings: list[dict[str, Any]] | None = None,
        suppressions: list[dict[str, Any]] | None = None,
    ) -> dict[str, Any]:
        """Build SARIF, optionally honoring baseline + suppressions (EXP-05).

        * ``baseline_findings``: findings present in the baseline model get
          ``baselineState: "unchanged"``; the rest are ``"new"`` (SARIF
          2.1.0 §3.27.9). Without a baseline every result is ``"new"`` is
          *not* claimed — the field is omitted, per spec examples.
        * ``suppressions``: actively suppressed findings are emitted with
          SARIF ``suppressions`` (kind ``external``) instead of being
          dropped, so CI consumers see *why* a result is muted. Expired
          suppressions do not apply.
        """
        findings = _collect_findings(model)
        rules_by_id: dict[str, dict[str, Any]] = {}
        results: list[dict[str, Any]] = []

        baseline_ids: set[str] | None = None
        if baseline_findings is not None:
            baseline_ids = {str(f.get("finding_id")) for f in baseline_findings if f.get("finding_id")}

        suppression_by_id: dict[str, dict[str, Any]] = {}
        if suppressions:
            from apkg.analysis.suppressions import is_suppression_active

            for record in suppressions:
                fid = str(record.get("finding_id") or "")
                if fid and is_suppression_active(record):
                    suppression_by_id[fid] = record

        for finding in findings:
            rule_id = str(finding.get("rule_id") or finding.get("type") or finding.get("smell_type") or "apkg:finding")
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

            result: dict[str, Any] = {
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
            finding_id = str(finding.get("finding_id") or "")
            if baseline_ids is not None and finding_id:
                result["baselineState"] = "unchanged" if finding_id in baseline_ids else "new"
            suppression = suppression_by_id.get(finding_id)
            if suppression is not None:
                result["suppressions"] = [
                    {
                        "kind": "external",
                        "status": "accepted",
                        "justification": str(suppression.get("reason") or "Suppressed in APKG")[:1000],
                    }
                ]
            results.append(result)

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

    def export(
        self,
        model: dict[str, Any],
        *,
        baseline_findings: list[dict[str, Any]] | None = None,
        suppressions: list[dict[str, Any]] | None = None,
    ) -> str:
        return json.dumps(
            self.build_sarif(model, baseline_findings=baseline_findings, suppressions=suppressions),
            indent=2,
            ensure_ascii=False,
        )
