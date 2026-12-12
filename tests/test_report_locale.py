"""Report language contract (EXP-02): declaration + honest refusal."""

from __future__ import annotations

import hashlib
from pathlib import Path

import pytest

from apkg.exporters.report_locale import (
    SUPPORTED_REPORT_LANGUAGES,
    declared_pdf_language,
    normalize_report_language,
    pdf_lang_metadata,
)


class TestNormalize:
    def test_spanish_variants_normalize(self):
        assert normalize_report_language("es") == "es"
        assert normalize_report_language("es-ES") == "es"
        assert normalize_report_language(" ES ") == "es"
        assert normalize_report_language(None) == "es"
        assert normalize_report_language("") == "es"

    def test_unsupported_language_is_refused_not_faked(self):
        with pytest.raises(ValueError, match="not supported"):
            normalize_report_language("en")
        with pytest.raises(ValueError, match="not supported"):
            normalize_report_language("fr")


def test_pdf_lang_metadata_roundtrip_and_validity():
    from io import BytesIO

    from pypdf import PdfReader

    from apkg.exporters.pdf_audit_report_exporter import PDFAuditReportExporter

    model = {
        "metadata": {"project_name": "demo"},
        "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "events": []},
        "relations": {"calls": [], "dependencies": []},
        "universal": {"classes": []},
    }
    raw = PDFAuditReportExporter().export(model)
    tagged = pdf_lang_metadata(raw, "es")

    assert declared_pdf_language(tagged) == "es"
    reader = PdfReader(BytesIO(tagged))
    assert len(reader.pages) >= 1
    assert tagged.startswith(b"%PDF-")


def test_non_pdf_input_is_unchanged():
    assert pdf_lang_metadata(b"not a pdf", "es") == b"not a pdf"
    assert declared_pdf_language(b"not a pdf") is None


def test_export_route_declares_language_and_rejects_unsupported(tmp_path, monkeypatch):
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    from apkg.server.routes import exports as exports_routes
    from apkg.workspace.manager import WorkspaceManager

    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    manager.save_model(
        project.id,
        {
            "metadata": {"project_name": "demo"},
            "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "events": []},
            "relations": {"calls": [], "dependencies": []},
            "universal": {"classes": []},
        },
    )
    monkeypatch.setattr(exports_routes, "_manager", manager)
    monkeypatch.setattr(exports_routes, "_generate_pdf", lambda model, kind: b"%PDF-1.4 fake")

    app = FastAPI()
    app.include_router(exports_routes.router, prefix="/api")
    client = TestClient(app)

    ok = client.post(f"/api/projects/{project.id}/export", json={"type": "audit", "lang": "es"})
    assert ok.status_code == 200, ok.text
    assert ok.headers["content-language"] == "es"
    assert ok.headers["x-checksum-sha256"] == hashlib.sha256(ok.content).hexdigest()

    rejected = client.post(f"/api/projects/{project.id}/export", json={"type": "audit", "lang": "en"})
    assert rejected.status_code == 422
    assert "not supported" in rejected.json()["detail"]

    assert SUPPORTED_REPORT_LANGUAGES == ("es",)
