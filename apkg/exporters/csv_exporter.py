"""Stable CSV exporter for architectural smells and findings (RP-15)."""
from __future__ import annotations

import csv
import io
from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True, slots=True)
class FindingsCSVExporter:
    """Export architectural smells and vulnerabilities as deterministic RFC-4180 CSV."""

    def export(self, model: dict[str, Any]) -> str:
        buf = io.StringIO()
        writer = csv.writer(buf, lineterminator="\n")
        writer.writerow(["severity", "type", "entity", "file_path", "line", "confidence", "description"])

        smells = (model.get("smell_analysis") or {}).get("smells") or []
        for s in smells:
            if not isinstance(s, dict):
                continue
            span = s.get("source_span") or {}
            line = span.get("start_line") or s.get("line") or ""
            metrics = s.get("metrics") or {}
            confidence = s.get("confidence") or metrics.get("confidence") or ""
            writer.writerow([
                str(s.get("severity") or "medium"),
                str(s.get("type") or "finding"),
                str(s.get("entity") or ""),
                str(s.get("file_path") or s.get("file") or ""),
                str(line),
                str(confidence),
                str(s.get("description") or ""),
            ])
        return buf.getvalue()
