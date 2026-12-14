"""Tests for the runtime capability inventory."""
from __future__ import annotations

from apkg.server.routes import capabilities


def test_capabilities_reports_expected_sections(monkeypatch) -> None:
    monkeypatch.setattr(capabilities, "modern_pdf_requested", lambda: True)

    payload = capabilities.get_capabilities()

    assert payload["pdf_renderer"] == "modern"
    assert payload["apkg_version"]
    assert payload["python_version"]
    assert {item["id"] for item in payload["analyzers"]} >= {
        "semgrep",
        "pydriller",
        "lizard",
        "postgres",
        "git",
        "tree-sitter",
    }
    assert {item["id"] for item in payload["renderers"]} == {
        "pdf-modern",
        "pdf-reportlab",
        "pdf-weasyprint",
    }
    languages = {item["id"]: item["extensions"] for item in payload["languages"]}
    assert {"java", "python", "typescript", "javascript"} <= set(languages)
    assert ".ts" in languages["typescript"]
    assert ".py" in languages["python"]


def test_capabilities_reports_legacy_renderer(monkeypatch) -> None:
    monkeypatch.setattr(capabilities, "modern_pdf_requested", lambda: False)

    payload = capabilities.get_capabilities()

    assert payload["pdf_renderer"] == "legacy"


def test_capability_entries_have_stable_shape() -> None:
    payload = capabilities.get_capabilities()

    for item in payload["analyzers"] + payload["renderers"]:
        # INT27-06: base shape is stable; only declared optionals may appear.
        assert {"id", "name", "available", "kind", "detail"} <= set(item)
        assert set(item) <= {
            "id",
            "name",
            "available",
            "kind",
            "detail",
            "timeout_seconds",
            "sandbox",
        }
        assert isinstance(item["available"], bool)
        assert item["detail"]

    by_id = {item["id"]: item for item in payload["analyzers"]}
    assert by_id["semgrep"]["sandbox"] is True
    assert by_id["semgrep"]["timeout_seconds"] >= 5
    assert by_id["lizard"]["timeout_seconds"] == 120
