"""
PDF Audit Report Exporter - Executive Architecture Audit
Generates a professional architecture audit report with score, smells, insights, and recommendations.
Focused on executive and architect audience.
"""
from __future__ import annotations

import json
import logging
from dataclasses import dataclass
from io import BytesIO
from typing import Any

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.platypus import (
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

from apkg import __version__ as APKG_VERSION
from apkg.ui import THEME

from .summary_json_exporter import SummaryJSONExporter
from .pdf_enrichment_helper import enrich_pdf_with_architecture_analysis
from .pdf_modern_selection import modern_pdf_requested
from .report_locale import current_report_language, pdf_language_context, t

logger = logging.getLogger(__name__)

# Import necessary styles and helpers from pdf_report_exporter
from .pdf_report_exporter import (
    STYLES,
    BLUE, GREEN, AMBER, ROSE, TEAL,
    BLUE_S, GREEN_S, AMBER_S, ROSE_S, TEAL_S,
    CARD,
    PAGE_TITLE,
    _escape,
    _heading,
    _key_value_table,
    _pill_table,
    _metric_cards,
    _table,
    _bullet_list,
    HRFlowable,
)


def _summary(model: dict[str, Any]) -> dict[str, Any]:
    """Generate summary with enriched architecture_analysis data"""
    summary = json.loads(SummaryJSONExporter().export(model))
    
    # Enrich with architecture_analysis if available
    if "architecture_analysis" in model:
        arch_analysis = enrich_pdf_with_architecture_analysis(model)
        if arch_analysis:
            if "architecture" not in summary:
                summary["architecture"] = {}
            
            summary["architecture"]["score"] = arch_analysis.get("score", {})
            summary["architecture"]["graph"] = arch_analysis.get("graph", {})
            summary["architecture"]["smells_new"] = arch_analysis.get("smells", {})
            summary["architecture"]["insights_new"] = arch_analysis.get("insights", {})
            summary["architecture"]["recommendations"] = arch_analysis.get("recommendations", [])
            summary["architecture"]["has_enriched_analysis"] = True
    
    return summary


def _cover_story(overview: dict[str, Any], traceability: dict[str, Any], architecture: dict[str, Any] = None) -> list[Any]:
    """Generate audit report cover page"""
    header = Table(
        [[Paragraph(f"<b>APKG v{_escape(traceability['apkg_version'])}</b> · Auditoría Arquitectónica", STYLES["table_header"])]],
        colWidths=[178 * mm],
    )
    header.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), BLUE_S),
        ("LEFTPADDING", (0, 0), (-1, -1), 12),
        ("RIGHTPADDING", (0, 0), (-1, -1), 12),
        ("TOPPADDING", (0, 0), (-1, -1), 9),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
    ]))
    
    story = [
        header,
        Spacer(1, 10),
        Paragraph(t("AUDITORÍA ARQUITECTÓNICA"), STYLES["cover_subtitle"]),
        Paragraph(_escape(overview["project_name"]), STYLES["cover_title"]),
        Paragraph(t("Evaluación profesional de la calidad arquitectónica, smells, riesgos y recomendaciones de mejora."),
                 STYLES["cover_body"]),
        Spacer(1, 6),
        _key_value_table([
            [t("Fecha de análisis"), traceability["generated_at"]],
            [t("Versión APKG"), traceability["apkg_version"]],
            [t("Tipo de informe"), t("Auditoría Arquitectónica (Ejecutivo)")],
            ["Analizado por", "APKG — Automatic Project Knowledge Graph"],
        ], [42 * mm, 130 * mm]),
        Spacer(1, 10),
    ]
    
    # Architecture health score if available
    arch = architecture or {}
    if arch.get("has_enriched_analysis"):
        score = arch.get("score", {})
        overall = score.get("overall", 0)
        grade = score.get("grade", "F")
        health = score.get("health_status", "Desconocido")
        
        def _score_color(s: int) -> colors.Color:
            if s >= 85:
                return GREEN
            elif s >= 70:
                return TEAL
            elif s >= 55:
                return AMBER
            else:
                return ROSE
        
        story.extend([
            Paragraph("<b>📊 ARCHITECTURE HEALTH SCORE</b>", STYLES["subsection"]),
            Spacer(1, 3),
            _metric_cards([
                ("Score Global", f"{overall}/100", f"Grado: {grade}", _score_color(int(overall))),
                (t("Estado de Salud"), health, t("Evaluación general"), _score_color(int(overall))),
            ]),
            Spacer(1, 8),
        ])
    
    story.extend([
        HRFlowable(width="100%", color=CARD, thickness=0.8),
        PageBreak(),
    ])
    
    return story


@dataclass(frozen=True, slots=True)
class PDFAuditReportExporter:
    """
    Exports architecture audit report as PDF.
    Executive-focused: score, smells, insights, recommendations.
    """
    
    def export(self, model: dict[str, Any], *, language: str | None = None) -> bytes:
        """Generate PDF audit report"""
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
                    from .pdf_audit_report_exporter_modern import ModernPDFAuditReportExporter

                    return ModernPDFAuditReportExporter().export(model)
                except Exception as exc:  # pragma: no cover - depends on browser/runtime
                    logger.warning(
                        "Modern audit PDF renderer unavailable (%s); falling back to ReportLab",
                        exc,
                    )

            return self._export_reportlab(model)

    def _export_reportlab(self, model: dict[str, Any]) -> bytes:
        summary = _summary(model)
        overview = summary["overview"]
        architecture = summary["architecture"]
        traceability = summary["traceability"]
        risks = summary["risks"]
        next_steps = summary["next_steps"]
        
        buffer = BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=A4,
            rightMargin=15 * mm,
            leftMargin=15 * mm,
            topMargin=15 * mm,
            bottomMargin=15 * mm,
            title=f"Audit Report · {overview['project_name']}",
            author="APKG",
            subject=t("Auditoría Arquitectónica (Ejecutivo)"),
            lang=current_report_language(),
        )
        
        # Import section generators from pdf_report_exporter
        from .pdf_report_exporter import (
            _executive_summary_story,
            _score_story,
            _smells_story,
            _insights_story,
            _risks_story,
            _next_steps_story,
            _conclusions_story,
        )
        
        # PDF27-02: real trend vs baseline when the export route attached
        # one (WS-06 compare). Absent baseline → declared, never invented.
        trend = model.get("_baseline_trend") if isinstance(model, dict) else None
        trend_paragraphs: list[Any] = []
        if isinstance(trend, dict) and isinstance(trend.get("score"), dict):
            score_delta = trend["score"]
            try:
                delta_value = float(score_delta.get("delta") or 0)
            except (TypeError, ValueError):
                delta_value = 0.0
            sign = "+" if delta_value > 0 else ""
            trend_paragraphs.append(
                Paragraph(
                    _escape(
                        t("Tendencia vs baseline: score {sign}{delta} ({to}) desde {frm}.").format(
                            sign=sign, delta=delta_value, to=score_delta.get("to"), frm=score_delta.get("from")
                        )
                    ),
                    STYLES["body"],
                )
            )
        else:
            trend_paragraphs.append(
                Paragraph(_escape(t("Sin baseline configurado: no hay tendencia que mostrar.")), STYLES["body"])
            )

        story: list[Any] = []
        story.extend(_cover_story(overview, traceability, architecture))
        story.extend(trend_paragraphs)
        story.extend(_executive_summary_story(overview, summary["communications"], architecture))
        story.extend([
            *_heading(t("EVALUACIÓN ARQUITECTÓNICA"), t("Análisis detallado de la calidad y salud del código"), level=0),
            Spacer(1, 4),
        ])
        story.extend(_score_story(architecture))
        story.extend(_smells_story(architecture))
        story.extend(_insights_story(architecture))
        
        # Recommendations from enriched analysis
        if architecture.get("has_enriched_analysis"):
            recommendations = architecture.get("recommendations", [])
            if recommendations:
                story.extend([
                    *_heading("Recomendaciones prioritarias", t("Acciones sugeridas para mejorar la arquitectura"), level=0),
                    *_bullet_list(recommendations[:10]),  # Top 10
                    Spacer(1, 8),
                ])
        
        story.extend(_risks_story(risks))
        story.extend(_risk_effort_matrix_story(architecture))
        story.extend(_next_steps_story(next_steps))
        story.extend(_conclusions_story(overview, architecture))
        
        # Build PDF
        doc.build(story)
        buffer.seek(0)
        return buffer.read()


def _risk_effort_matrix_story(architecture: dict[str, Any]) -> list[Any]:
    """PDF27-02: risk×effort matrix over real recommendation signals.

    Rows reuse the ``impact``/``estimated_effort`` bands already derived
    by the summary from real evidence (layer violations, heavy classes,
    instability). Nothing is re-estimated here: the matrix only sorts
    those bands into high/low effort quadrants and declares the rule.
    Without enriched analysis there is nothing honest to plot.
    """
    # Real home of the bands: legacy `recommendations` key or, in
    # current summaries, the insight engine payload.
    def _src_list(container: dict[str, Any], key: str) -> list[dict[str, Any]]:
        value = container.get(key)
        return [r for r in value if isinstance(r, dict)] if isinstance(value, list) else []

    engine = architecture.get("insight_engine") or {}
    recommendations = _src_list(architecture, "recommendations") or _src_list(engine, "recommendations")
    antipatterns = _src_list(architecture, "antipattern_rules") or _src_list(engine, "antipattern_rules")
    _has_signal = bool(recommendations or antipatterns)

    def _band(value: Any) -> str:
        text = str(value or "").strip().lower()
        if any(k in text for k in ("crítica", "alta", "alto")):
            return "alto"
        if "medio" in text or "media" in text:
            return "medio"
        if "bajo" in text or "baja" in text:
            return "bajo"
        return ""

    def _effort_band(value: Any) -> str:
        text = str(value or "")
        nums = [int(n) for n in __import__("re").findall(r"\d+", text)]
        if not nums:
            return ""
        return "alto" if max(nums) > 6 else "bajo"

    quadrants: dict[tuple[str, str], list[str]] = {
        ("alto", "bajo"): [],
        ("alto", "alto"): [],
        ("medio", "bajo"): [],
        ("medio", "alto"): [],
    }
    for rec in recommendations:
        risk_band = _band(rec.get("impact")) or _band(rec.get("priority"))
        effort_band = _effort_band(rec.get("estimated_effort"))
        label = str(rec.get("subject") or rec.get("topic") or "").strip()
        if risk_band in ("alto", "medio") and effort_band and label:
            quadrants[(risk_band, effort_band)].append(label)
    for rule in antipatterns:
        risk_band = _band(rule.get("severity"))
        effort_band = _effort_band(rule.get("estimated_effort"))
        label = str(rule.get("instance") or rule.get("pattern") or "").strip()
        if risk_band in ("alto", "medio") and effort_band and label:
            quadrants[(risk_band, effort_band)].append(label)

    if not _has_signal or not any(quadrants.values()):
        return [
            *_heading(
                t("Matriz riesgo×esfuerzo"),
                t("Bandas derivadas de la evidencia del análisis."),
                level=0,
            ),
            Paragraph(_escape(t("Sin datos: no hay análisis enriquecido para priorizar.")), STYLES["body"]),
            Spacer(1, 6),
        ]

    rows = [
        [
            t("Riesgo alto · esfuerzo bajo (hacer primero)"),
            ", ".join(quadrants[("alto", "bajo")]) or "—",
        ],
        [
            t("Riesgo alto · esfuerzo alto (planificar)"),
            ", ".join(quadrants[("alto", "alto")]) or "—",
        ],
        [
            t("Riesgo medio · esfuerzo bajo (oportunidades)"),
            ", ".join(quadrants[("medio", "bajo")]) or "—",
        ],
        [
            t("Riesgo medio · esfuerzo alto (vigilar)"),
            ", ".join(quadrants[("medio", "alto")]) or "—",
        ],
    ]
    table = Table(
        [[Paragraph(_escape(c), STYLES["body"]) for c in row] for row in rows],
        colWidths=[62 * mm, 118 * mm],
    )
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#f1f5f9")),
                ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#cbd5e1")),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
                ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]
        )
    )
    return [
        *_heading(
            t("Matriz riesgo×esfuerzo"),
            t("Bandas derivadas de la evidencia del análisis."),
            level=0,
        ),
        table,
        Spacer(1, 4),
        Paragraph(
            _escape(
                t(
                    "Derivación: impacto y banda de esfuerzo provienen de las recomendaciones del análisis (violaciones de capa, clases pesadas e inestabilidad); el esfuerzo se agrupa en bajo (≤6 h) y alto (>6 h) sin estimaciones adicionales."
                )
            ),
            STYLES["note"],
        ),
        Spacer(1, 6),
    ]
