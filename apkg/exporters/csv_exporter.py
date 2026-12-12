"""Stable CSV exporter for architectural smells and findings (RP-15)."""

from __future__ import annotations

import csv
import io
from dataclasses import dataclass
from typing import Any

from .findings import collect_model_findings


@dataclass(frozen=True, slots=True)
class FindingsCSVExporter:
    """Export every normalized finding as deterministic RFC-4180 CSV."""

    def export(self, model: dict[str, Any]) -> str:
        buf = io.StringIO()
        writer = csv.writer(buf, lineterminator="\n")
        # AN-14: provenance columns appended at the end so existing consumers
        # reading the first seven columns keep working unchanged.
        writer.writerow(
            [
                "severity",
                "type",
                "entity",
                "file_path",
                "line",
                "confidence",
                "description",
                "rule_id",
                "source",
                "evidence",
                "finding_id",
            ]
        )

        for finding in collect_model_findings(model):
            evidence = finding.get("evidence") or {}
            evidence_text = ""
            if isinstance(evidence, dict):
                ev_file = evidence.get("file_path") or ""
                ev_line = evidence.get("line")
                evidence_text = f"{ev_file}:{ev_line}" if ev_file else ""
            writer.writerow(
                [
                    str(finding.get("severity") or "medium"),
                    str(finding.get("type") or "finding"),
                    str(finding.get("entity") or ""),
                    str(finding.get("file_path") or finding.get("file") or ""),
                    str(finding.get("line") or ""),
                    str(finding.get("confidence") or ""),
                    str(finding.get("description") or ""),
                    str(finding.get("rule_id") or ""),
                    str(finding.get("source") or ""),
                    evidence_text,
                    str(finding.get("finding_id") or ""),
                ]
            )
        return buf.getvalue()
