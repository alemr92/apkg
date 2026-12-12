"""Evidence bundle ZIP (EXP-13): model + findings formats + manifest.

One downloadable archive containing everything needed to audit a result
offline: the full model JSON, deterministic CSV (EXP-06), SARIF (EXP-05),
JUnit XML (EXP-07), a SHA256SUMS manifest and a README describing the
contract. Entries are added in a fixed order with fixed timestamps where
the format allows, so re-exporting the same model is byte-stable enough
for checksum comparison in CI (entry-level determinism; ZIP container
metadata may still vary by level — the SHA256SUMS are the contract).
"""

from __future__ import annotations

import hashlib
import io
import json
import zipfile
from dataclasses import dataclass
from typing import Any

from .csv_exporter import FindingsCSVExporter
from .junit_exporter import JUnitExporter
from .sarif_exporter import SARIFExporter

# Fixed DOS-epoch timestamp: entries differ only when content differs.
_FIXED_DATE = (1980, 1, 1, 0, 0, 0)


def _zip_info(name: str) -> zipfile.ZipInfo:
    info = zipfile.ZipInfo(filename=name, date_time=_FIXED_DATE)
    info.compress_type = zipfile.ZIP_DEFLATED
    info.external_attr = 0o644 << 16
    return info


@dataclass(frozen=True, slots=True)
class EvidenceBundleExporter:
    """Build a deterministic evidence ZIP from a completed model."""

    def build(
        self,
        model: dict[str, Any],
        *,
        project_id: str,
        baseline_findings: list[dict[str, Any]] | None = None,
        suppressions: list[dict[str, Any]] | None = None,
    ) -> bytes:
        model_json = json.dumps(model, indent=2, sort_keys=True, ensure_ascii=False, default=str)
        csv_text = FindingsCSVExporter().export(model)
        sarif_text = SARIFExporter().export(model, baseline_findings=baseline_findings, suppressions=suppressions)
        junit_text = JUnitExporter().export(model)

        entries: list[tuple[str, bytes]] = [
            ("model.json", model_json.encode("utf-8")),
            ("findings.csv", csv_text.encode("utf-8")),
            ("findings.sarif.json", sarif_text.encode("utf-8")),
            ("findings.junit.xml", junit_text.encode("utf-8")),
        ]

        checksums = "\n".join(f"{hashlib.sha256(data).hexdigest()}  {name}" for name, data in entries)
        readme = (
            "# APKG evidence bundle\n\n"
            f"Project: `{project_id}`\n\n"
            "Contents:\n\n"
            "- `model.json` — full knowledge model (schema_version 1.0)\n"
            "- `findings.csv` — deterministic CSV, append-only columns (EXP-06)\n"
            "- `findings.sarif.json` — SARIF 2.1.0 (EXP-05)\n"
            "- `findings.junit.xml` — JUnit XML for CI reporters (EXP-07)\n"
            "- `SHA256SUMS` — SHA-256 of every entry above\n\n"
            "Verify with: `sha256sum -c SHA256SUMS`\n"
        )

        buffer = io.BytesIO()
        with zipfile.ZipFile(buffer, "w", compression=zipfile.ZIP_DEFLATED) as zf:
            for name, data in entries:
                zf.writestr(_zip_info(name), data)
            zf.writestr(_zip_info("SHA256SUMS"), (checksums + "\n").encode("utf-8"))
            zf.writestr(_zip_info("README.md"), readme.encode("utf-8"))
        return buffer.getvalue()

    def export(self, model: dict[str, Any], *, project_id: str, **kwargs: Any) -> bytes:
        return self.build(model, project_id=project_id, **kwargs)
