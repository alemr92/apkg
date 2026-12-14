"""Runtime capability inventory for optional analyzers and renderers.

The UI uses this endpoint to disclose what is actually available in the
environment instead of assuming that every optional tool is installed.
"""
from __future__ import annotations

import importlib.util
import platform
import shutil
from typing import Any

from fastapi import APIRouter

from apkg import __version__ as APKG_VERSION
from apkg.exporters.pdf_modern_selection import modern_pdf_requested
from apkg.parsers import LanguageRegistry

router = APIRouter(tags=["capabilities"])


def _module_available(name: str) -> bool:
    try:
        return importlib.util.find_spec(name) is not None
    except (ImportError, ValueError):
        return False


def _capability(
    identifier: str,
    name: str,
    available: bool,
    kind: str,
    detail: str,
    **extra: Any,
) -> dict[str, Any]:
    return {
        "id": identifier,
        "name": name,
        "available": available,
        "kind": kind,
        "detail": detail,
        **extra,
    }


@router.get("/capabilities")
def get_capabilities() -> dict[str, Any]:
    """Return the optional capabilities detected in this runtime."""
    semgrep_available = shutil.which("semgrep") is not None
    playwright_available = _module_available("playwright")
    reportlab_available = _module_available("reportlab")

    from apkg.semgrep.scanner import semgrep_timeout_seconds

    _postgres_available = _module_available("psycopg2") or _module_available("psycopg")
    analyzers = [
        _capability(
            "semgrep",
            "Semgrep",
            semgrep_available,
            "security",
            "Análisis de seguridad y reglas personalizadas."
            if semgrep_available
            else "CLI no instalada; los hallazgos de seguridad pueden estar incompletos.",
            timeout_seconds=semgrep_timeout_seconds(),
            sandbox=True,
        ),
        _capability(
            "pydriller",
            "PyDriller",
            _module_available("pydriller"),
            "git-history",
            "Historial de commits, autores y hotspots.",
        ),
        _capability(
            "lizard",
            "Lizard",
            _module_available("lizard"),
            "complexity",
            "Complejidad ciclomática por función.",
            timeout_seconds=120,
        ),
        _capability(
            "postgres",
            "PostgreSQL",
            _postgres_available,
            "storage",
            "Persistencia compartida del workspace."
            if _postgres_available
            else "Sin driver psycopg/psycopg2 instalado; se usa SQLite local.",
        ),
        _capability(
            "git",
            "GitPython",
            _module_available("git"),
            "git",
            "Ramas, comparación y evolución del repositorio.",
        ),
        _capability(
            "tree-sitter",
            "tree-sitter",
            _module_available("tree_sitter"),
            "parser",
            "Parsing estructural del código fuente.",
        ),
    ]

    renderers = [
        _capability(
            "pdf-modern",
            "PDF moderno (Playwright)",
            playwright_available,
            "pdf",
            "Informes HTML con Chromium; renderizador preferente.",
        ),
        _capability(
            "pdf-reportlab",
            "PDF ReportLab",
            reportlab_available,
            "pdf",
            "Fallback determinista y offline.",
        ),
        _capability(
            "pdf-weasyprint",
            "PDF WeasyPrint",
            _module_available("weasyprint"),
            "pdf",
            "Alternativa HTML-to-PDF sin navegador.",
        ),
    ]

    registry = LanguageRegistry()
    languages = [
        {
            "id": name,
            "extensions": list(registry.extensions_for(name)),
        }
        for name in registry.languages()
    ]

    return {
        "apkg_version": APKG_VERSION,
        "python_version": platform.python_version(),
        "pdf_renderer": "modern" if modern_pdf_requested() else "legacy",
        "analyzers": analyzers,
        "renderers": renderers,
        "languages": languages,
    }
