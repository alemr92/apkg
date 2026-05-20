from __future__ import annotations

from apkg.exporters import MarkdownExporter


def _sample_model() -> dict:
    return {
        "schema_version": "1.0",
        "metadata": {"generated_at": "2026-05-20T00:00:00Z", "apkg_version": "1.0.0"},
        "entities": {
            "controllers": [
                {"name": "HelloController", "file": "HelloController.java", "line": 1}
            ],
            "services": [{"name": "UserService", "file": "UserService.java", "line": 1}],
            "repositories": [
                {"name": "UserRepository", "file": "UserRepository.java", "line": 1}
            ],
            "dtos": [{"name": "UserDTO", "file": "UserDTO.java", "line": 1}],
        },
        "relations": {
            "calls": [{"from": "HelloController", "to": "UserService"}],
            "dependencies": [],
        },
        "endpoints": [
            {"method": "GET", "route": "/api/hello", "controller": "HelloController"}
        ],
    }


def test_export_markdown_structure() -> None:
    md = MarkdownExporter().export(_sample_model())

    assert md.startswith("# APKG Knowledge Model")
    assert "## Summary" in md
    assert "## Entities" in md
    assert "## Relations" in md
    assert "## Endpoints" in md


def test_include_all_entities() -> None:
    md = MarkdownExporter().export(_sample_model())

    assert "HelloController" in md
    assert "UserService" in md
    assert "UserRepository" in md
    assert "UserDTO" in md


def test_format_endpoints_as_table() -> None:
    md = MarkdownExporter().export(_sample_model())

    assert "| Method | Route | Controller |" in md
    assert "| GET | /api/hello | HelloController |" in md


def test_include_relationships() -> None:
    md = MarkdownExporter().export(_sample_model())

    assert "HelloController -> UserService" in md

