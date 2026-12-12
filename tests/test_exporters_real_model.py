"""Exporters against the real bundled-example model (QA-12).

The exporter matrix historically used a hand-written minimal model, which
cannot catch shape drift in real pipeline output. This suite runs the
actual pipeline once (session fixture) over ``examples/spring-rest-full``
and validates that every deliverable format parses: PDF bytes, JSON/SARIF
documents, CSV rows under the EXP-06 contract, JUnit XML, and the
evidence ZIP with its SHA256SUMS.
"""

from __future__ import annotations

import csv
import hashlib
import io
import json
import zipfile
from pathlib import Path

import pytest

from apkg.exporters.csv_exporter import CSV_COLUMNS, FindingsCSVExporter
from apkg.exporters.evidence_bundle import EvidenceBundleExporter
from apkg.exporters.junit_exporter import JUnitExporter
from apkg.exporters.sarif_exporter import SARIFExporter
from apkg.pipeline import Pipeline

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = ROOT / "examples" / "spring-rest-full"


@pytest.fixture(scope="module")
def real_model() -> dict:
    result = Pipeline(enable_cache=False, enable_git=False, enable_semgrep=False).run(FIXTURE)
    assert result["model"] is not None, result["errors"]
    return result["model"]


def test_real_model_has_expected_shape(real_model):
    assert real_model["schema_version"] == "1.0"
    entities = real_model["entities"]
    total = sum(len(v) for v in entities.values())
    assert total >= 20  # bundled example is non-trivial
    assert real_model["metadata"]["languages_present"] == ["java"]


def test_sarif_parses_and_covers_findings(real_model):
    doc = json.loads(SARIFExporter().export(real_model))
    assert doc["version"] == "2.1.0"
    results = doc["runs"][0]["results"]
    assert len(results) >= 1
    for result in results:
        assert result["ruleId"]
        phys = result["locations"][0]["physicalLocation"]
        assert phys["artifactLocation"]["uri"] != "unknown"
        assert phys["region"]["startLine"] >= 1


def test_csv_matches_published_contract(real_model):
    raw = FindingsCSVExporter().export(real_model)
    rows = list(csv.reader(io.StringIO(raw)))
    assert rows[0] == list(CSV_COLUMNS)
    assert len(rows) >= 2  # header + at least one real finding
    finding_ids = {row[10] for row in rows[1:]}
    assert all(fid.startswith("finding:") for fid in finding_ids)
    # Deterministic: re-export is byte-identical.
    assert FindingsCSVExporter().export(real_model) == raw


def test_junit_xml_is_well_formed(real_model):
    import xml.etree.ElementTree as ET

    root = ET.fromstring(JUnitExporter().export(real_model))
    assert root.tag == "testsuites"
    assert int(root.get("tests") or 0) >= 1


def test_pdfs_are_valid_documents(real_model):
    pytest.importorskip("reportlab")
    from apkg.exporters.pdf_audit_report_exporter import PDFAuditReportExporter
    from apkg.exporters.pdf_report_exporter import PDFReportExporter
    from apkg.exporters.pdf_technical_report_exporter import PDFTechnicalReportExporter

    try:
        from pypdf import PdfReader
    except ImportError:
        pytest.skip("pypdf not installed")

    for exporter_cls in (PDFReportExporter, PDFAuditReportExporter, PDFTechnicalReportExporter):
        payload = exporter_cls().export(real_model)
        assert payload.startswith(b"%PDF-")
        assert len(payload) > 10_000
        reader = PdfReader(io.BytesIO(payload))
        assert len(reader.pages) >= 1


def test_evidence_bundle_roundtrip(real_model):
    payload = EvidenceBundleExporter().build(real_model, project_id="spring-rest-full")
    zf = zipfile.ZipFile(io.BytesIO(payload))
    assert zf.namelist() == [
        "model.json",
        "findings.csv",
        "findings.sarif.json",
        "findings.junit.xml",
        "SHA256SUMS",
        "README.md",
    ]
    assert json.loads(zf.read("model.json"))["schema_version"] == "1.0"
    for line in zf.read("SHA256SUMS").decode().strip().splitlines():
        digest, name = line.split(None, 1)
        assert hashlib.sha256(zf.read(name.strip())).hexdigest() == digest


def test_markdown_html_mermaid_and_openapi_are_nonempty(real_model):
    from apkg.exporters import (
        ArchitectureExporter,
        EndpointsExporter,
        HTMLReportExporter,
        InteractiveHTMLExporter,
        MarkdownExporter,
        MermaidExporter,
        OpenAPIExporter,
    )

    for exporter in (
        MarkdownExporter(),
        ArchitectureExporter(),
        EndpointsExporter(),
        HTMLReportExporter(),
        InteractiveHTMLExporter(),
        MermaidExporter(),
        OpenAPIExporter(),
    ):
        out = exporter.export(real_model)
        assert isinstance(out, str) and len(out.strip()) > 200, type(exporter).__name__
