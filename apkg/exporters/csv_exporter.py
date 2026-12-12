"""Stable CSV exporter for architectural smells and findings (RP-15, EXP-06).

Published column contract (v1, append-only):

====================  =====================================================
``severity``          critical | high | medium | low | info
``type``              rule type (god_class, dead_code, duplication, …)
``entity``            owning symbol/entity, or ``A ↔ B`` for duplication
``file_path``         evidence file (forward slashes)
``line``              evidence start line, empty when unknown
``confidence``        high | medium | low, empty when the detector did
                      not report one (never invented)
``description``       human-readable finding text
``rule_id``           stable rule identifier (equals ``type`` today)
``source``            smell | vulnerability | dead_code | duplication
``evidence``          ``file_path:line`` of the primary evidence
``finding_id``        deterministic ``finding:<source>:<12-hex>``
====================  =====================================================

Determinism (EXP-11): same model → byte-identical output. Findings are
collected in source order (smells → vulnerabilities → dead code →
duplication) with ids derived purely from finding content, and every line
ends with ``\\n``. ``bom=True`` prepends a UTF-8 BOM for Excel (EXP-06);
the default stays BOM-less UTF-8.
"""

from __future__ import annotations

import csv
import io
from dataclasses import dataclass
from typing import Any

from .findings import collect_model_findings

CSV_COLUMNS: tuple[str, ...] = (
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
)


@dataclass(frozen=True, slots=True)
class FindingsCSVExporter:
    """Export every normalized finding as deterministic RFC-4180 CSV."""

    bom: bool = False

    def export(self, model: dict[str, Any]) -> str:
        buf = io.StringIO()
        writer = csv.writer(buf, lineterminator="\n")
        # AN-14: provenance columns appended at the end so existing consumers
        # reading the first seven columns keep working unchanged.
        writer.writerow(list(CSV_COLUMNS))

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
        text = buf.getvalue()
        return f"\ufeff{text}" if self.bom else text
