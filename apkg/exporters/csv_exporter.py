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
        writer.writerow(["severity", "type", "entity", "file_path", "line", "confidence", "description"])

        for finding in collect_model_findings(model):
            writer.writerow([
                str(finding.get("severity") or "medium"),
                str(finding.get("type") or "finding"),
                str(finding.get("entity") or ""),
                str(finding.get("file_path") or finding.get("file") or ""),
                str(finding.get("line") or ""),
                str(finding.get("confidence") or ""),
                str(finding.get("description") or ""),
            ])
        return buf.getvalue()
