"""Exporter package — lazy by design (PERF-08).

Importing ``apkg.exporters`` must not drag in ReportLab and every exporter
module: the API server imports this package at startup (via route modules)
and cold-start budget is <1s. Each public name resolves on first access via
``__getattr__`` (PEP 562).
"""

from __future__ import annotations

import importlib
from typing import Any

_LAZY: dict[str, str] = {
    "ApplicationDossierExporter": "application_dossier_exporter",
    "ArchitectureExporter": "architecture_exporter",
    "ComponentsExporter": "components_exporter",
    "ConfluenceExporter": "confluence_exporter",
    "DataFlowExporter": "dataflow_exporter",
    "DiffReportExporter": "diff_report_exporter",
    "EndpointsExporter": "endpoints_exporter",
    "EvidenceBundleExporter": "evidence_bundle",
    "FindingsCSVExporter": "csv_exporter",
    "HTMLReportExporter": "html_report_exporter",
    "InteractiveHTMLExporter": "interactive_html_exporter",
    "JSONExporter": "json_exporter",
    "JUnitExporter": "junit_exporter",
    "MarkdownExporter": "markdown_exporter",
    "MermaidExporter": "mermaid_exporter",
    "MermaidStandaloneExporter": "mermaid_standalone_exporter",
    "OpenAPIExporter": "openapi_exporter",
    "PDFAuditReportExporter": "pdf_audit_report_exporter",
    "PDFOnboardingReportExporter": "pdf_onboarding_report_exporter",
    "PDFReportExporter": "pdf_report_exporter",
    "PDFTechnicalReportExporter": "pdf_technical_report_exporter",
    "SARIFExporter": "sarif_exporter",
    "SBOMExporter": "sbom_exporter",
    "SummaryJSONExporter": "summary_json_exporter",
    "collect_model_findings": "findings",
    "generate_adr_from_diff": "adr_generator",
}

__all__ = list(_LAZY)


def __getattr__(name: str) -> Any:
    module_name = _LAZY.get(name)
    if module_name is None:
        raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
    module = importlib.import_module(f".{module_name}", __package__)
    value = getattr(module, name)
    globals()[name] = value
    return value


def __dir__() -> list[str]:
    return sorted(list(globals()) + list(_LAZY))
