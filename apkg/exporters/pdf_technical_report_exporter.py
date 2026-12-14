"""
PDF Technical Report Exporter - Technical Documentation and Onboarding
Generates comprehensive technical documentation for developers.
Includes entities, flows, configuration, testing, and appendices.
"""
from __future__ import annotations

import json
import logging
from dataclasses import dataclass
from io import BytesIO
from typing import Any

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import (
    PageBreak,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    tableofcontents,
)

from apkg import __version__ as APKG_VERSION

from .summary_json_exporter import SummaryJSONExporter
from .pdf_modern_selection import modern_pdf_requested
from .report_locale import current_report_language, pdf_language_context, t

logger = logging.getLogger(__name__)
from .pdf_report_exporter import (
    STYLES,
    BLUE_S,
    CARD,
    DARK,
    MID,
    _escape,
    _heading,
    _key_value_table,
    HRFlowable,
    PAGE_TITLE,
    _ReportDocTemplate,
    _footer,
    _toc_story,
    _intro_story,
    _map_story,
    _methodology_story,
    _architecture_overview_story,
    _architecture_story,
    _charts_story,
    _communication_story,
    _entities_story,
    _entity_group_story,
    _data_models_story,
    _exception_handling_story,
    _catalog_story,
    _data_flows_story,
    _configuration_story,
    _testing_story,
    _onboarding_story,
    _appendices_story,
    _glossary_story,
    _traceability_story,
    _legend_story,
)


def _summary(model: dict[str, Any]) -> dict[str, Any]:
    """Generate summary data"""
    return json.loads(SummaryJSONExporter().export(model))


def _cover_story(overview: dict[str, Any], traceability: dict[str, Any]) -> list[Any]:
    """Generate technical report cover page"""
    header = Table(
        [[Paragraph(f"<b>APKG v{_escape(APKG_VERSION)}</b> · Documentación Técnica", STYLES["table_header"])]],
        colWidths=[178 * mm],
    )
    header.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), BLUE_S),
        ("LEFTPADDING", (0, 0), (-1, -1), 12),
        ("RIGHTPADDING", (0, 0), (-1, -1), 12),
        ("TOPPADDING", (0, 0), (-1, -1), 9),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
    ]))
    
    return [
        header,
        Spacer(1, 10),
        Paragraph(t("DOCUMENTACIÓN TÉCNICA Y ONBOARDING"), STYLES["cover_subtitle"]),
        Paragraph(_escape(overview["project_name"]), STYLES["cover_title"]),
        Paragraph(t("Guía completa para desarrolladores: arquitectura, entidades, flujos de datos, configuración y onboarding."),
                 STYLES["cover_body"]),
        Spacer(1, 6),
        _key_value_table([
            [t("Fecha del análisis"), traceability["generated_at"]],
            [t("Versión APKG"), APKG_VERSION],
            [t("Tipo de documento"), t("Documentación Técnica (Developers)")],
            ["Framework", ", ".join(overview.get("frameworks", [])) or "Desconocido"],
        ], [42 * mm, 130 * mm]),
        Spacer(1, 8),
        HRFlowable(width="100%", color=CARD, thickness=0.8),
        PageBreak(),
    ]


@dataclass(frozen=True, slots=True)
class PDFTechnicalReportExporter:
    """
    Exports technical documentation and onboarding guide as PDF.
    Developer-focused: entities, flows, configuration, testing, appendices.
    """
    
    def export(self, model: dict[str, Any], *, language: str | None = None) -> bytes:
        """Generate PDF technical report"""
        lang = language or current_report_language()
        with pdf_language_context(lang):
            # EXP-02b: the Playwright HTML renderer is Spanish-only; under
            # lang=en force the translated ReportLab path (logged) instead
            # of labeling Spanish HTML as English.
            if lang == "en" and modern_pdf_requested():
                logger.warning(
                    "lang=en requested with the modern PDF renderer active; "
                    "using the translated ReportLab renderer instead"
                )
                return self._export_reportlab(model)
            if modern_pdf_requested():
                try:
                    from .pdf_technical_report_exporter_modern import ModernPDFTechnicalReportExporter

                    return ModernPDFTechnicalReportExporter().export(model)
                except Exception as exc:  # pragma: no cover - depends on browser/runtime
                    logger.warning(
                        "Modern technical PDF renderer unavailable (%s); falling back to ReportLab",
                        exc,
                    )

            return self._export_reportlab(model)

    def _export_reportlab(self, model: dict[str, Any]) -> bytes:
        summary = _summary(model)
        overview = summary["overview"]
        architecture = summary["architecture"]
        communications = summary["communications"]
        entities = summary["entities"]
        document_map = summary["document_map"]
        traceability = summary["traceability"]
        legend = summary["visual_legend"]
        
        buffer = BytesIO()
        toc = tableofcontents.TableOfContents()
        toc.levelStyles = [
            ParagraphStyle(
                "TOCLevel1",
                fontName="Helvetica",
                fontSize=10,
                leading=13,
                leftIndent=14,
                firstLineIndent=-14,
                spaceBefore=3,
                textColor=DARK,
            ),
            ParagraphStyle(
                "TOCLevel2",
                fontName="Helvetica",
                fontSize=9,
                leading=11,
                leftIndent=28,
                firstLineIndent=-14,
                spaceBefore=2,
                textColor=MID,
            ),
        ]
        
        doc = _ReportDocTemplate(
            buffer,
            pagesize=A4,
            leftMargin=16 * mm,
            rightMargin=16 * mm,
            topMargin=16 * mm,
            bottomMargin=16 * mm,
            title=f"Technical Report · {overview['project_name']}",
            author="APKG",
            subject=t("Documentación técnica y onboarding"),
            lang=current_report_language(),
            toc=toc,
            page_title=t("Documentación Técnica APKG"),
        )
        
        summary["toc"] = toc
        story: list[Any] = []
        story.extend(_cover_story(overview, traceability))
        story.extend(_toc_story(toc))
        story.extend(_intro_story(overview))
        story.extend(_map_story(document_map))
        story.extend(_methodology_story())
        story.extend(_architecture_overview_story(summary))
        story.extend(_architecture_story(architecture))
        story.extend(_charts_story(model))
        story.extend(_communication_story(communications))
        story.extend(_entities_story(entities))
        
        # Entity groups
        entity_insights = architecture.get("entity_insights", []) or []
        story.extend(_entity_group_story(model, entities.get("controllers", []), "controllers", t("Controladores"), entity_insights))
        story.extend(_entity_group_story(model, entities.get("services", []), "services", t("Servicios"), entity_insights))
        story.extend(_entity_group_story(model, entities.get("repositories", []), "repositories", t("Repositorios"), entity_insights))
        story.extend(_entity_group_story(model, entities.get("dtos", []), "dtos", "DTOs", entity_insights))
        
        story.extend(_data_models_story(model, summary))
        story.extend(_exception_handling_story(model))
        
        # Events if present
        _events = entities.get("events", [])
        if _events:
            story.extend(_entity_group_story(model, _events, "events", "Eventos", entity_insights))
        
        story.extend(_catalog_story(communications))
        story.extend(_data_flows_story(model, summary))
        story.extend(_configuration_story(model))
        story.extend(_testing_story(model))
        story.extend(_onboarding_story(summary))
        story.extend(_appendices_story(summary, model))
        story.extend(_glossary_story(summary))
        story.extend(_traceability_story(traceability))
        story.extend(_legend_story(legend))
        
        # Build PDF
        doc.multiBuild(story, onFirstPage=_footer, onLaterPages=_footer)
        buffer.seek(0)
        return buffer.read()
