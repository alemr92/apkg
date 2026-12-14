from __future__ import annotations

import json
import base64
from dataclasses import dataclass
from io import BytesIO
import os
import re
import shutil
import subprocess
import tempfile
from typing import Any
from pathlib import Path
from urllib.request import urlopen

try:
    from pygments import lex as _pygments_lex
    from pygments.lexers import get_lexer_by_name as _get_lexer
    from pygments.token import Token as _Token

    _PYGMENTS_OK = True
except ImportError:
    _PYGMENTS_OK = False

from reportlab.graphics.charts.barcharts import VerticalBarChart
from reportlab.graphics.charts.piecharts import Pie
from reportlab.graphics.shapes import Drawing, Rect, String
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    HRFlowable,
    Image,
    KeepTogether,
    PageBreak,
    Paragraph,
    Preformatted,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
    LongTable,
)
from reportlab.platypus.tableofcontents import TableOfContents

from apkg import __version__ as APKG_VERSION

from apkg.ui import THEME

from .summary_json_exporter import SummaryJSONExporter
from .pdf_enrichment_helper import enrich_pdf_with_architecture_analysis
from .pdf_advanced_metrics import render_advanced_metrics_section
from .report_locale import current_report_language, pdf_language_context, t

# ─── Pygments token → color (light background) ───────────────────────────────

_TOKEN_COLORS: dict[Any, str] = {}
if _PYGMENTS_OK:
    _TOKEN_COLORS = {
        _Token.Keyword: "#2563eb",
        _Token.Keyword.Declaration: "#2563eb",
        _Token.Keyword.Namespace: "#7c3aed",
        _Token.Keyword.Type: "#2563eb",
        _Token.Name.Class: "#7c3aed",
        _Token.Name.Decorator: "#d97706",
        _Token.Name.Builtin: "#7c3aed",
        _Token.Name.Function: "#0f766e",
        _Token.String: "#16a34a",
        _Token.String.Doc: "#64748b",
        _Token.Comment: "#64748b",
        _Token.Comment.Single: "#64748b",
        _Token.Comment.Multiline: "#64748b",
        _Token.Literal.Number: "#0891b2",
        _Token.Literal.Number.Integer: "#0891b2",
        _Token.Literal.Number.Float: "#0891b2",
        _Token.Operator: "#374151",
        _Token.Punctuation: "#374151",
    }


def _tok_color(ttype: Any) -> str | None:
    for tt, clr in _TOKEN_COLORS.items():
        if ttype is tt or ttype in tt:
            return clr
    return None


PAGE_TITLE = "Informe visual de onboarding APKG"
PDF_LABEL = f"Generado por APKG v{APKG_VERSION}"
SOURCE_SNIPPET_UNAVAILABLE = "Fragmento fuente no disponible"
STATUS_NOT_FOUND = "No encontrado"
STATUS_BAD_REQUEST = "Solicitud incorrecta"
STATUS_UNAUTHORIZED = "No autorizado"
STATUS_CONFLICT = "Conflicto"
# EXP-02b: these module constants are frozen at import time (Spanish);
# render sites resolve them through t() so `en` sees the dictionary.
LABEL_CREATE = "Alta / creación"
LABEL_UPDATE = "Actualización"
LABEL_DELETE = "Eliminación"
LABEL_EXPECTED_OPTIONAL = "Opcional según configuración"
LABEL_DETECTED_METHODS = "Métodos detectados"
NOT_CAPTURED = "No capturado"
NO_METHODS_DETECTED = "Sin métodos detectados"
DISTINCT_METHOD_LABEL = "Método"
SIGNAL_LABEL = "Señal"
DARK = colors.HexColor(THEME.text)  # #0f172a — texto principal
MID = colors.HexColor(THEME.text_muted)  # #334155 — texto secundario
LIGHT = colors.HexColor(THEME.text_muted)  # alias compat
BG = colors.HexColor(THEME.bg)  # #f8fafc — fondo página
CARD = colors.HexColor(THEME.border)  # #cbd5e1 — borde tarjeta
# Tonos suaves: para fondos de tarjetas con texto oscuro
BLUE = colors.HexColor(THEME.info_soft)  # #dbeafe
GREEN = colors.HexColor(THEME.success_soft)  # #dcfce7
AMBER = colors.HexColor(THEME.warning_soft)  # #fef3c7
TEAL = colors.HexColor(THEME.teal_soft)  # #ccfbf1
ROSE = colors.HexColor(THEME.danger_soft)  # #ffe4e6
# Tonos fuertes: para fondos con texto blanco (diagramas, gráficos)
BLUE_S = colors.HexColor(THEME.info)  # #2563eb
GREEN_S = colors.HexColor(THEME.success)  # #2a9d8f
AMBER_S = colors.HexColor(THEME.warning)  # #d97706
TEAL_S = colors.HexColor(THEME.teal)  # #14b8a6
ROSE_S = colors.HexColor(THEME.danger)  # #e11d48


def _summary(model: dict[str, Any]) -> dict[str, Any]:
    summary = json.loads(SummaryJSONExporter().export(model))

    # Enrich with architecture_analysis if available
    if "architecture_analysis" in model:
        arch_analysis = enrich_pdf_with_architecture_analysis(model)
        if arch_analysis:
            # Merge architecture_analysis data into summary
            if "architecture" not in summary:
                summary["architecture"] = {}

            # Update score with new data
            summary["architecture"]["score"] = arch_analysis.get("score", {})
            summary["architecture"]["graph"] = arch_analysis.get("graph", {})
            summary["architecture"]["smells_new"] = arch_analysis.get("smells", {})
            summary["architecture"]["insights_new"] = arch_analysis.get("insights", {})
            summary["architecture"]["recommendations"] = arch_analysis.get("recommendations", [])
            summary["architecture"]["has_enriched_analysis"] = True

    # Add technology stack to overview if available
    if "technology_stack" in model:
        try:
            stack = model["technology_stack"]
            frameworks = stack.get("frameworks", [])
            libraries = stack.get("libraries", [])

            # Build summary text
            stack_parts = []
            if frameworks:
                stack_parts.append(", ".join(frameworks[:3]))
            if libraries and len(libraries) > 0:
                stack_parts.append(f"+ {len(libraries)} libs")

            summary_text = " ".join(stack_parts) if stack_parts else "No detectado"
            stack["summary"] = summary_text

            summary["overview"]["technology_stack"] = stack
        except Exception:
            pass

    return summary


def _escape(value: Any) -> str:
    return str(value).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def _text(value: Any, default: str = "") -> str:
    return default if value is None else str(value)


def _short_label(value: Any, limit: int = 20) -> str:
    text = _text(value, "").strip()
    if not text:
        return "-"
    short = text.split(".")[-1].split("$")[-1]
    if len(short) > limit:
        return short[: max(0, limit - 1)] + "…"
    return short


def _kind_title(kind: str) -> str:
    return {
        "controllers": t("Controladores"),
        "services": t("Servicios"),
        "repositories": t("Repositorios"),
        "dtos": "DTOs",
    }.get(kind, kind.title())


def _kind_label(kind: str) -> str:
    return {
        "controllers": t("controlador"),
        "services": t("servicio"),
        "repositories": t("repositorio"),
        "dtos": "DTO",
    }.get(kind, kind.rstrip("s"))


def _as_list(value: Any) -> list[Any]:
    return [] if value is None else list(value)


def _styles() -> dict[str, ParagraphStyle]:
    styles = getSampleStyleSheet()
    return {
        "cover_title": ParagraphStyle(
            "APKGCoverTitle",
            parent=styles["Title"],
            fontName="Helvetica-Bold",
            fontSize=26,
            leading=30,
            textColor=DARK,
            alignment=TA_LEFT,
            spaceAfter=8,
        ),
        "cover_subtitle": ParagraphStyle(
            "APKGCoverSubtitle",
            parent=styles["BodyText"],
            fontName="Helvetica",
            fontSize=11,
            leading=15,
            textColor=MID,
            alignment=TA_LEFT,
            spaceAfter=8,
        ),
        "cover_body": ParagraphStyle(
            "APKGCoverBody",
            parent=styles["BodyText"],
            fontName="Helvetica",
            fontSize=10,
            leading=13,
            textColor=DARK,
            alignment=TA_LEFT,
        ),
        "section": ParagraphStyle(
            "APKGSection",
            parent=styles["Heading2"],
            fontName="Helvetica-Bold",
            fontSize=16,
            leading=19,
            textColor=DARK,
            spaceBefore=6,
            spaceAfter=4,
        ),
        "subsection": ParagraphStyle(
            "APKGSubsection",
            parent=styles["Heading3"],
            fontName="Helvetica-Bold",
            fontSize=11.5,
            leading=14,
            textColor=DARK,
            spaceBefore=4,
            spaceAfter=3,
        ),
        "subsubsection": ParagraphStyle(
            "APKGSubsubsection",
            parent=styles["Heading4"],
            fontName="Helvetica-Bold",
            fontSize=10.2,
            leading=12,
            textColor=DARK,
            spaceBefore=3,
            spaceAfter=2,
        ),
        "section_sub": ParagraphStyle(
            "APKGSectionSub",
            parent=styles["BodyText"],
            fontName="Helvetica",
            fontSize=9,
            leading=12,
            textColor=LIGHT,
            spaceAfter=8,
        ),
        "body": ParagraphStyle(
            "APKGBody",
            parent=styles["BodyText"],
            fontName="Helvetica",
            fontSize=9.1,
            leading=12.3,
            textColor=DARK,
        ),
        "note": ParagraphStyle(
            "APKGNote",
            parent=styles["BodyText"],
            fontName="Helvetica",
            fontSize=8.2,
            leading=11,
            textColor=MID,
        ),
        "code": ParagraphStyle(
            "APKGCode",
            parent=styles["Code"],
            fontName="Courier",
            fontSize=7.9,
            leading=9.4,
            textColor=DARK,
        ),
        "small": ParagraphStyle(
            "APKGSmall",
            parent=styles["BodyText"],
            fontName="Helvetica",
            fontSize=8,
            leading=10,
            textColor=MID,
        ),
        "table_header": ParagraphStyle(
            "APKGTableHeader",
            parent=styles["BodyText"],
            fontName="Helvetica-Bold",
            fontSize=8,
            leading=10,
            textColor=colors.white,
        ),
        "card_title": ParagraphStyle(
            "APKGCardTitle",
            parent=styles["BodyText"],
            fontName="Helvetica-Bold",
            fontSize=8.4,
            leading=10,
            textColor=LIGHT,
            alignment=TA_CENTER,
        ),
        "card_value": ParagraphStyle(
            "APKGCardValue",
            parent=styles["BodyText"],
            fontName="Helvetica-Bold",
            fontSize=14,
            leading=16,
            textColor=DARK,
            alignment=TA_CENTER,
        ),
        "card_hint": ParagraphStyle(
            "APKGCardHint",
            parent=styles["BodyText"],
            fontName="Helvetica",
            fontSize=7.4,
            leading=9,
            textColor=MID,
            alignment=TA_CENTER,
        ),
        "toc_title": ParagraphStyle(
            "APGKTocTitle",
            parent=styles["Heading1"],
            fontName="Helvetica-Bold",
            fontSize=18,
            leading=22,
            textColor=DARK,
            spaceAfter=6,
        ),
    }


STYLES = _styles()


def _heading(title: str, subtitle: str = "", level: int = 0) -> list[Any]:
    if level == 0:
        style_name = "section"
    elif level == 1:
        style_name = "subsection"
    else:
        style_name = "subsubsection"
    heading = Paragraph(_escape(title), STYLES[style_name])
    # EXP-12: ReportLab outline entries need a stable, unique destination
    # key; titles repeat across sections (e.g. per-app headings), so the
    # bookmark name is slugified title + a document-unique suffix.
    slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-") or "section"
    heading._bookmark_name = slug  # type: ignore[attr-defined]
    items: list[Any] = [heading]
    if subtitle:
        items.append(Paragraph(_escape(subtitle), STYLES["section_sub"]))
    return items


def _bullet_list(items: list[str]) -> list[Any]:
    return [Paragraph(f"• {_escape(item)}", STYLES["body"]) for item in items]


def _key_value_table(rows: list[list[str]], widths: list[float]) -> Table:
    table = Table(rows, colWidths=widths)
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), colors.white),
                ("GRID", (0, 0), (-1, -1), 0.45, CARD),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
                ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ]
        )
    )
    return table


def _table(headers: list[str], rows: list[list[str]], col_widths: list[float] | None = None) -> Table | LongTable:
    """Tabla genérica. Usa LongTable para tablas grandes (>15 filas) para división entre páginas."""
    data = [[Paragraph(_escape(header), STYLES["table_header"]) for header in headers]]
    for row in rows:
        # DEBUG: Verificar contenido de celdas que causan problemas
        processed_row = []
        for i, value in enumerate(row):
            # Truncar strings muy largos (más de 500 caracteres)
            value_str = str(value)
            if len(value_str) > 500:
                # String demasiado largo - truncar y advertir
                value_str = value_str[:500] + f"... (truncated {len(value_str)-500} chars)"
            processed_row.append(Paragraph(_escape(value_str), STYLES["small"]))
        data.append(processed_row)

    # Usar LongTable para tablas grandes que pueden dividirse entre páginas
    use_long_table = len(rows) > 15

    if use_long_table:
        table = LongTable(data, colWidths=col_widths, repeatRows=1)
    else:
        table = Table(data, colWidths=col_widths)

    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), DARK),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("GRID", (0, 0), (-1, -1), 0.4, CARD),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor(THEME.surface_alt)]),
                ("LEFTPADDING", (0, 0), (-1, -1), 6),
                ("RIGHTPADDING", (0, 0), (-1, -1), 6),
                ("TOPPADDING", (0, 0), (-1, -1), 5),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ]
        )
    )
    return table


def _pill_table(items: list[tuple[str, str, colors.Color]]) -> Table:
    cells = []
    for label, value, bg in items:
        cells.append(
            [
                Paragraph(_escape(label), STYLES["card_title"]),
                Spacer(1, 2),
                Paragraph(_escape(value), STYLES["card_value"]),
            ]
        )
    table = Table([cells], colWidths=[56 * mm] * len(cells))
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), BG),
                ("GRID", (0, 0), (-1, -1), 0.6, CARD),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                ("TOPPADDING", (0, 0), (-1, -1), 8),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    for index, (_, _, bg) in enumerate(items):
        table.setStyle(TableStyle([("BACKGROUND", (index, 0), (index, 0), bg)]))
    return table


def _metric_cards(metrics: list[tuple[str, str, str, colors.Color]]) -> Table:
    cells = []
    for title, value, hint, _bg in metrics:
        cells.append(
            [
                Paragraph(_escape(title), STYLES["card_title"]),
                Spacer(1, 2),
                Paragraph(_escape(value), STYLES["card_value"]),
                Spacer(1, 2),
                Paragraph(_escape(hint), STYLES["card_hint"]),
            ]
        )
    table = Table([cells], colWidths=[56 * mm] * len(cells))
    table.setStyle(
        TableStyle(
            [
                ("GRID", (0, 0), (-1, -1), 0.6, CARD),
                ("BACKGROUND", (0, 0), (-1, -1), colors.white),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                ("TOPPADDING", (0, 0), (-1, -1), 8),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    for index, (_, _, _, bg) in enumerate(metrics):
        table.setStyle(TableStyle([("BACKGROUND", (index, 0), (index, 0), bg)]))
    return table


def _flow_strip(steps: list[tuple[str, str, colors.Color]]) -> Table:
    row: list[Any] = []
    widths: list[float] = []
    for index, (title, subtitle, bg) in enumerate(steps):
        row.append(
            [
                Paragraph(_escape(title), STYLES["card_title"]),
                Spacer(1, 2),
                Paragraph(_escape(subtitle), STYLES["body"]),
            ]
        )
        widths.append(31 * mm)
        if index < len(steps) - 1:
            row.append(Paragraph("→", STYLES["card_value"]))
            widths.append(8 * mm)
    table = Table([row], colWidths=widths)
    style_commands = [
        ("GRID", (0, 0), (-1, -1), 0.6, CARD),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ]
    for index in range(0, len(row), 2):
        style_commands.append(("BACKGROUND", (index, 0), (index, 0), steps[index // 2][2]))
    table.setStyle(TableStyle(style_commands))
    return table


def _footer(canvas, doc) -> None:
    canvas.saveState()
    canvas.setFillColor(LIGHT)
    canvas.setFont("Helvetica", 8)
    # EXP-02b: resolve the title/label through t() at render time (the
    # module constants above are frozen at import time in Spanish).
    # Call sites may pass an already-translated page_title; only translate
    # when the value is the frozen Spanish default constant.
    raw_title = getattr(doc, "report_page_title", PAGE_TITLE)
    page_title = t(raw_title) if raw_title == PAGE_TITLE else raw_title
    pdf_label = t("Generado por APKG v") + APKG_VERSION
    canvas.drawString(18 * mm, 10 * mm, f"{page_title} · {pdf_label}")
    canvas.drawRightString(A4[0] - 18 * mm, 10 * mm, t("Página ") + str(canvas.getPageNumber()))
    canvas.restoreState()


class _ReportDocTemplate(SimpleDocTemplate):
    def __init__(self, *args, toc: TableOfContents | None = None, page_title: str = PAGE_TITLE, **kwargs):
        super().__init__(*args, **kwargs)
        self._toc = toc
        self.report_page_title = page_title
        self._bookmark_index = 0
        self._used_bookmarks: set[str] = set()
        self._outline_level = -1

    def afterFlowable(self, flowable):  # type: ignore[override]
        if not isinstance(flowable, Paragraph):
            return
        # Styles are named APKGSection/APKGSubsection/APKGSubsubsection
        # (see _styles); the old check compared against the dict keys
        # ("section", ...) which never matched, so no outline/TOC entry
        # was ever emitted (EXP-12).
        style_name = getattr(flowable.style, "name", "").lower()
        text = flowable.getPlainText()
        level = None
        if (
            style_name.endswith("section")
            and not style_name.endswith("subsection")
            and not style_name.endswith("subsubsection")
        ):
            level = 0
        elif style_name.endswith("subsubsection"):
            level = 2
        elif style_name.endswith("subsection"):
            level = 1
        if level is None:
            return
        # EXP-12: destination keys must be unique per document — repeated
        # section titles (per-app headings) would alias onto one outline
        # entry. Dedupe with a numeric suffix; multiBuild replays flowables
        # across passes, so the used-set resets per pass instead of minting
        # new names on every pass.
        base = getattr(flowable, "_bookmark_name", None) or f"heading-{self._bookmark_index}"
        bookmark_name = base
        suffix = 2
        while bookmark_name in self._used_bookmarks:
            bookmark_name = f"{base}-{suffix}"
            suffix += 1
        self._used_bookmarks.add(bookmark_name)
        self._bookmark_index += 1
        self.canv.bookmarkPage(bookmark_name)
        # ReportLab forbids level jumps greater than +1 (e.g. first heading
        # is a subsection before any section). Clamp to the next legal
        # level instead of crashing the export.
        effective_level = min(level, self._outline_level + 1)
        if effective_level < 0:
            effective_level = 0
        self.canv.addOutlineEntry(text, bookmark_name, level=effective_level, closed=False)
        self._outline_level = effective_level
        if self._toc is not None:
            self.notify("TOCEntry", (level, text, self.page))

    def handle_documentBegin(self) -> None:  # type: ignore[override]
        # multiBuild runs several passes; each pass re-emits bookmarks, so
        # the dedupe set must restart from empty to keep names stable.
        self._used_bookmarks = set()
        self._bookmark_index = 0
        self._outline_level = -1
        super().handle_documentBegin()


def _entity_method_rows(item: dict[str, Any]) -> list[str]:
    methods = [_text(method, "").strip() for method in item.get("methods", []) or [] if _text(method, "").strip()]
    return methods or [t(NO_METHODS_DETECTED)]


def _method_intent(method: str) -> str:
    lowered = method.lower()
    if lowered.startswith(("get", "list", "find", "fetch", "read")):
        return "Lectura / consulta"
    if lowered.startswith(("create", "add", "save", "insert", "post")):
        return t(LABEL_CREATE)
    if lowered.startswith(("update", "edit", "set", "put", "patch")):
        return t(LABEL_UPDATE)
    if lowered.startswith(("delete", "remove", "clear", "drop")):
        return t(LABEL_DELETE)
    if lowered.startswith(("is", "has", "can", "check", "validate")):
        return t("Validación / decisión")
    return t("Lógica de negocio")


def _method_table(methods: list[Any]) -> Table:
    if methods and isinstance(methods[0], dict):
        rows = [
            [
                _text(method.get("name"), "Sin nombre"),
                _text(method.get("intent"), "Desconocido"),
                f"{int(round(float(method.get('score', 0.0) or 0.0) * 100))}%",
            ]
            for method in methods
        ]
        rows = rows or [[t("Sin métodos detectados"), "", ""]]
        return _table([DISTINCT_METHOD_LABEL, t("Intención probable"), "Peso"], rows, [58 * mm, 92 * mm, 30 * mm])

    rows = [[method, _method_intent(method)] for method in methods] or [[NO_METHODS_DETECTED, ""]]
    return _table([DISTINCT_METHOD_LABEL, t("Intención probable")], rows, [62 * mm, 118 * mm])


def _entity_overview_table(items: list[dict[str, Any]], kind_label: str) -> Table | LongTable:
    """Tabla overview de entidades. Usa LongTable si hay muchas entidades."""
    rows = []
    for item in items:
        source = item.get("source", {}) or {}
        # Limitar métodos mostrados a 4 para evitar celdas gigantes
        all_methods = item.get("methods", [])

        # BUGFIX: Los nombres de métodos pueden venir como strings serializados de dicts
        # Extraer el nombre real de cada método
        method_names = []
        for method in all_methods:
            if isinstance(method, dict):
                method_name = method.get("name", "")
                # Si el nombre es un dict serializado como string, parsear
                if isinstance(method_name, str) and method_name.startswith("{"):
                    try:
                        import ast

                        method_dict = ast.literal_eval(method_name)
                        method_name = method_dict.get("name", method_name)
                    except:
                        # Si falla el parseo, extraer el nombre con regex
                        import re

                        match = re.search(r"'name':\s*'([^']+)'", method_name)
                        if match:
                            method_name = match.group(1)
                method_names.append(method_name)
            elif isinstance(method, str):
                method_names.append(method)

        methods_display = ", ".join(method_names[:4]) if method_names else t("Sin métodos")
        if len(method_names) > 4:
            methods_display += f" (+{len(method_names) - 4} más)"

        if kind_label == "controllers":
            endpoint_count = len(item.get("endpoints", []) or [])
            methods_display = (
                f"{methods_display} | {endpoint_count} endpoint(s)" if method_names else f"{endpoint_count} endpoint(s)"
            )

        rows.append(
            [
                item.get("name", "Desconocido"),
                _text(source.get("file"), NOT_CAPTURED),
                _text(source.get("line"), "?"),
                methods_display,
                _text(item.get("confidence"), "0"),
            ]
        )
    if not rows:
        rows = [["Sin entidades capturadas", "", "", "", ""]]
    return _table(
        ["Nombre", t("Archivo"), t("Línea"), t("Métodos / detalle"), "Confianza"],
        rows,
        [35 * mm, 43 * mm, 18 * mm, 68 * mm, 18 * mm],
    )


def _entity_detail_block(item: dict[str, Any], kind_label: str) -> list[Any]:
    source = item.get("source", {}) or {}
    methods = _entity_method_rows(item)
    method_profiles = _as_list(item.get("method_profiles", []))
    method_summary = item.get("method_summary", {}) or {}

    # Get description if available (from DescriptionGenerator)
    description = item.get("description", {}) or {}
    has_description = bool(description)

    details = []

    # Add narrative summary if available
    if has_description and description.get("summary"):
        details.extend(
            [
                Paragraph(t("<b>Descripción</b>"), STYLES["subsection"]),
                Paragraph(_escape(description.get("summary", "")), STYLES["body"]),
                Spacer(1, 4),
            ]
        )
    else:
        details.extend(
            [
                Paragraph(_escape(item.get("summary", "")), STYLES["body"]),
                Spacer(1, 3),
            ]
        )

    # Add responsibilities if available
    if has_description and description.get("responsibilities"):
        responsibilities = description.get("responsibilities", [])
        if responsibilities:
            details.extend(
                [
                    Paragraph("<b>Responsabilidades</b>", STYLES["subsection"]),
                    Spacer(1, 2),
                    *_bullet_list(responsibilities),
                    Spacer(1, 4),
                ]
            )

    # Basic information table
    details.extend(
        [
            Paragraph(t("<b>Información General</b>"), STYLES["subsection"]),
            Spacer(1, 2),
            _key_value_table(
                [
                    [t("Archivo"), _text(source.get("file"), NOT_CAPTURED)],
                    [t("Línea"), _text(source.get("line"), "?")],
                    ["Rol", _text(item.get("role"), "")],
                    ["Responsabilidad", _text(item.get("responsibility"), "")],
                    [t("Pista de lectura"), _text(item.get("reading_hint"), "")],
                    ["Confianza", f"{_text(item.get('confidence'), '0')}"],
                ],
                [36 * mm, 140 * mm],
            ),
            Spacer(1, 4),
        ]
    )

    # Add dependencies description if available
    if has_description and description.get("dependencies_description"):
        details.extend(
            [
                Paragraph("<b>Dependencias</b>", STYLES["subsection"]),
                Paragraph(_escape(description.get("dependencies_description", "")), STYLES["body"]),
                Spacer(1, 4),
            ]
        )

    # Add complexity assessment if available
    if has_description and description.get("complexity_assessment"):
        complexity = description.get("complexity_assessment", "")
        complexity_color = ROSE if "Alta" in complexity else (AMBER if "Media" in complexity else GREEN)
        details.extend(
            [
                Paragraph("<b>Complejidad</b>", STYLES["subsection"]),
                _pill_table([(t("Evaluación"), complexity, complexity_color)]),
                Spacer(1, 4),
            ]
        )

    # Add risks if available
    if has_description and description.get("risks"):
        risks = description.get("risks", [])
        if risks:
            details.extend(
                [
                    Paragraph("<b>Riesgos Identificados</b>", STYLES["subsection"]),
                    Spacer(1, 2),
                    *_bullet_list(risks),
                    Spacer(1, 4),
                ]
            )

    # Add recommendations if available
    if has_description and description.get("recommendations"):
        recommendations = description.get("recommendations", [])
        if recommendations:
            details.extend(
                [
                    Paragraph("<b>Recomendaciones</b>", STYLES["subsection"]),
                    Spacer(1, 2),
                    *_bullet_list(recommendations),
                    Spacer(1, 4),
                ]
            )

    # Key methods with descriptions
    if has_description and description.get("key_methods"):
        key_methods = description.get("key_methods", [])
        if key_methods:
            details.extend(
                [
                    Paragraph(t("<b>Métodos Clave</b>"), STYLES["subsection"]),
                    Spacer(1, 2),
                ]
            )
            for method_info in key_methods:
                method_name = method_info.get("name", "")
                method_desc = method_info.get("description", "")
                details.append(Paragraph(f"• <b>{_escape(method_name)}</b>: {_escape(method_desc)}", STYLES["body"]))
                details.append(Spacer(1, 2))
            details.append(Spacer(1, 2))

    # All methods table
    details.extend(
        [
            Paragraph(t("Métodos detectados"), STYLES["subsection"]),
            _method_table(method_profiles or methods),
        ]
    )

    primary_intent = _text(method_summary.get("primary_intent"), "")
    top_methods = _as_list(method_summary.get("top_methods", []))
    if primary_intent or top_methods:
        details.extend(
            [
                Spacer(1, 4),
                Paragraph(t("Lectura guiada"), STYLES["subsection"]),
                Paragraph(
                    _escape(
                        f"Intención dominante: {primary_intent or 'Desconocida'}. Métodos clave: {', '.join(str(method) for method in top_methods) if top_methods else 'No capturados'}."
                    ),
                    STYLES["body"],
                ),
            ]
        )
    if kind_label == "controllers":
        endpoints = item.get("endpoints", []) or []
        if endpoints:
            details.extend(
                [
                    Spacer(1, 4),
                    Paragraph("Endpoints asociados", STYLES["subsection"]),
                    *_bullet_list(
                        [
                            f"{ep.get('method', 'DESCONOCIDO')} {ep.get('route', '/')}: {ep.get('description', '')}"
                            for ep in endpoints
                        ]
                    ),
                ]
            )
    return details


def _cover_story(
    overview: dict[str, Any],
    traceability: dict[str, Any],
    architecture: dict[str, Any] = None,
    *,
    title_override: str | None = None,
    subtitle_override: str | None = None,
) -> list[Any]:
    # Banda de color en la parte superior de la portada
    header = Table(
        [
            [
                Paragraph(
                    "<b>APKG v" + _escape(traceability['apkg_version']) + t("</b> · Análisis de proyecto"),
                    STYLES["table_header"],
                )
            ]
        ],
        colWidths=[178 * mm],
    )
    header.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), BLUE_S),
                ("LEFTPADDING", (0, 0), (-1, -1), 12),
                ("RIGHTPADDING", (0, 0), (-1, -1), 12),
                ("TOPPADDING", (0, 0), (-1, -1), 9),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
            ]
        )
    )

    story = [
        header,
        Spacer(1, 10),
        Paragraph(_escape(t(PAGE_TITLE)), STYLES["cover_subtitle"]),
        Paragraph(
            _escape(title_override or overview["project_name"]), STYLES["cover_title"]
        ),
        Paragraph(
            _escape(subtitle_override or overview["summary"]), STYLES["cover_body"]
        ),
        Spacer(1, 6),
        _key_value_table(
            [
                [t("Fecha de análisis"), traceability["generated_at"]],
                [t("Versión APKG"), traceability["apkg_version"]],
                ["Analizado por", "APKG — Automatic Project Knowledge Graph"],
                [t("Fidelidad"), traceability["fidelity"]],
            ],
            [42 * mm, 130 * mm],
        ),
        Spacer(1, 10),
        _pill_table(
            [
                ("Idioma", overview["language"], BLUE),
                ("Frameworks", ", ".join(overview["frameworks"]) or "Desconocido", GREEN),
                (t("Herramienta de build"), overview["build_tool"], AMBER),
            ]
        ),
        Spacer(1, 8),
    ]

    # Add architecture score if available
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

        story.extend(
            [
                Spacer(1, 4),
                Paragraph("<b>📊 ARCHITECTURE HEALTH SCORE</b>", STYLES["subsection"]),
                Spacer(1, 3),
                _metric_cards(
                    [
                        ("Score Global", f"{overall}/100", f"Grado: {grade}", _score_color(int(overall))),
                        (t("Estado"), health, t("Salud arquitectónica"), _score_color(int(overall))),
                    ]
                ),
                Spacer(1, 4),
            ]
        )

    # Original metrics
    story.extend(
        [
            _metric_cards(
                [
                    ("Archivos Java", str(overview["java_files"]), "Archivos analizados", BLUE),
                    (t("Líneas de código"), str(overview["code_lines"]), t("Estimación total"), GREEN),
                    ("Confianza", overview["confidence"], t("Puntuación heurística"), AMBER),
                    (t("Duración"), overview["analysis_duration"], t("Tiempo de análisis"), TEAL),
                ]
            ),
            Spacer(1, 8),
            Paragraph(_escape(overview["analysis_scope"]), STYLES["body"]),
            HRFlowable(width="100%", color=CARD, thickness=0.8),
            PageBreak(),
        ]
    )

    return story


def _toc_story(toc: TableOfContents) -> list[Any]:
    return [
        *_heading(t("Índice"), t("Mapa de lectura del documento."), level=0),
        Spacer(1, 4),
        toc,
        PageBreak(),
    ]


def _intro_story(overview: dict[str, Any]) -> list[Any]:
    return [
        *_heading(
            t("Qué te da este informe"), t("Un recorrido legible desde el análisis generado hasta el onboarding."), level=0
        ),
        *_bullet_list(overview["takeaways"]),
        Spacer(1, 8),
        *_heading(t("Mapa de lectura"), t("Usa este orden para orientar a una persona nueva rápidamente."), level=0),
    ]


def _methodology_story() -> list[Any]:
    return [
        *_heading(t("Metodología"), t("Cómo se construye y se interpreta este informe desde el análisis estático."), level=0),
        _table(
            ["Fase", t("Descripción")],
            [
                ["1. Escaneo", "Se identifican archivos y extensiones soportadas."],
                ["2. Parsing", t("Se extraen clases, métodos, relaciones y endpoints.")],
                [t("3. Normalización"), t("El modelo canónico agrega contratos, trazabilidad y métricas.")],
                [t("4. Síntesis"), t("Los exportadores construyen la vista ejecutiva, técnica y visual.")],
            ],
            [40 * mm, 134 * mm],
        ),
        Spacer(1, 8),
    ]


def _executive_summary_story(
    overview: dict[str, Any], communications: dict[str, Any], architecture: dict[str, Any] = None
) -> list[Any]:
    story = [
        *_heading(t("Resumen ejecutivo"), t("Lectura de una sola pasada para decidir dónde profundizar primero."), level=0),
        Paragraph(_escape(overview["summary"]), STYLES["body"]),
        Spacer(1, 4),
    ]

    # Add architecture health summary if available
    arch = architecture or {}
    if arch.get("has_enriched_analysis"):
        score = arch.get("score", {})
        overall = score.get("overall", 0)
        grade = score.get("grade", "F")
        health = score.get("health_status", "Desconocido")

        smells = arch.get("smells_new", {})
        total_smells = smells.get("total", 0)
        critical_smells = smells.get("critical_count", 0)

        insights_data = arch.get("insights_new", {})
        summary_insights = insights_data.get("summary", {})
        risks_count = summary_insights.get("by_type", {}).get("risk", 0)

        # Get hotspots from graph data
        graph = arch.get("graph", {})
        hotspots = graph.get("hotspots", [])[:3]  # Top 3 hotspots
        hotspot_names = [h.get("name", "") if isinstance(h, dict) else str(h) for h in hotspots]
        hotspots_text = ", ".join(hotspot_names) if hotspot_names else "Sin hotspots detectados"

        # Get stack info from overview
        stack_info = overview.get("technology_stack", {})
        frameworks = stack_info.get("frameworks", [])
        stack_summary = stack_info.get("summary", "")
        if not stack_summary and frameworks:
            stack_summary = ", ".join(frameworks[:3])
        if not stack_summary:
            stack_summary = "No detectado"

        story.extend(
            [
                Paragraph(t("<b>Vista rápida del sistema</b>"), STYLES["subsection"]),
                Spacer(1, 3),
                _table(
                    ["Aspecto", t("Estado")],
                    [
                        [t("Stack Tecnológico"), stack_summary],
                        [t("Score Arquitectónico"), f"{overall}/100 (Grado {grade}) - {health}"],
                        [
                            "Smells Detectados",
                            (
                                f"{total_smells} total ({critical_smells} críticos)"
                                if total_smells > 0
                                else "✅ Sin smells detectados"
                            ),
                        ],
                        [
                            "Riesgos Identificados",
                            (
                                f"{risks_count} riesgos arquitectónicos"
                                if risks_count > 0
                                else "✅ Sin riesgos identificados"
                            ),
                        ],
                        [t("Hotspots de Complejidad"), hotspots_text],
                        ["Flujo dominante", communications["summary"]],
                    ],
                    [48 * mm, 129 * mm],
                ),
                Spacer(1, 6),
            ]
        )

        # Add top insights
        top_insights = insights_data.get("top", [])[:3]  # Top 3
        if top_insights:
            story.extend(
                [
                    Paragraph(t("<b>Hallazgos Clave</b>"), STYLES["subsection"]),
                    Spacer(1, 3),
                ]
            )
            for insight in top_insights:
                priority = insight.get("priority", "low").upper()
                title = insight.get("title", "")
                desc = insight.get("description", "")
                if len(desc) > 120:
                    desc = desc[:120] + "..."
                story.append(Paragraph(f"• <b>[{priority}]</b> {_escape(title)}: {_escape(desc)}", STYLES["body"]))
                story.append(Spacer(1, 2))
            story.append(Spacer(1, 4))

        # Add top recommendations
        recommendations = arch.get("recommendations", [])[:5]  # Top 5
        if recommendations:
            story.extend(
                [
                    Paragraph("<b>Recomendaciones Prioritarias</b>", STYLES["subsection"]),
                    Spacer(1, 3),
                ]
            )
            for rec in recommendations:
                # Handle both old and new recommendation formats
                if isinstance(rec, dict):
                    title = rec.get("title", rec.get("recommendation", ""))
                    priority = rec.get("priority", "MEDIUM")
                    category = rec.get("category", "")
                    if isinstance(priority, str):
                        priority_text = priority
                    else:
                        priority_text = priority.value if hasattr(priority, "value") else str(priority)
                else:
                    title = str(rec)
                    priority_text = "MEDIUM"
                    category = ""

                cat_label = f" [{category}]" if category else ""
                story.append(Paragraph(f"• <b>{priority_text}{cat_label}</b>: {_escape(title)}", STYLES["body"]))
                story.append(Spacer(1, 2))
            story.append(Spacer(1, 4))
    else:
        # Original table
        story.extend(
            [
                _table(
                    [t("Señal"), t("Lectura rápida")],
                    [
                        ["Entrada principal", overview["takeaways"][0]],
                        ["Flujo dominante", communications["summary"]],
                        [t("Criterio de lectura"), overview["takeaways"][1]],
                    ],
                    [48 * mm, 129 * mm],
                ),
                Spacer(1, 8),
            ]
        )

    return story


def _map_story(document_map: list[dict[str, Any]]) -> list[Any]:
    return [
        _table(
            [t("Sección"), t("Propósito")],
            [[item["section"], item["purpose"]] for item in document_map],
            [45 * mm, 137 * mm],
        ),
        Spacer(1, 8),
    ]


def _architecture_story(architecture: dict[str, Any]) -> list[Any]:
    return [
        *_heading(t("Arquitectura de un vistazo"), architecture["summary"], level=0),
        _flow_strip(
            [
                ("Cliente", t("Inicia la petición"), BLUE),
                (t("Controlador"), "Recibe HTTP y delega", BLUE),
                (t("Servicio"), t("Aplica reglas de negocio"), GREEN),
                (t("Repositorio"), "Lee o escribe datos", AMBER),
                (t("Base de datos"), t("Almacena el estado"), TEAL),
            ]
        ),
        Spacer(1, 6),
        _table(
            ["Capa", "Responsabilidad", "Rol visual"],
            [[layer["name"], layer["responsibility"], layer["visual_role"]] for layer in architecture["layers"]],
            [32 * mm, 98 * mm, 49 * mm],
        ),
        Spacer(1, 6),
        *_bullet_list(architecture["why_it_matters"]),
        Spacer(1, 8),
    ]


_SMELL_DESCRIPTIONS: dict[str, tuple[str, str]] = {
    "fat_controller": (
        "Fat Controller",
        t(
            "Controlador con demasiada lógica propia. Señal: más de 8–10 métodos. "
            "Riesgo: difícil de mantener y de testear. "
            "Acción: mover la lógica a servicios especializados."
        ),
    ),
    "fat_service": (
        "Fat Service",
        t(
            "Servicio demasiado grande que mezcla múltiples responsabilidades. "
            "Riesgo: múltiples motivos de cambio, alta superficie de fallo. "
            "Acción: dividir por caso de uso o subdomain."
        ),
    ),
    "god_class": (
        "God Class",
        t(
            "Clase con responsabilidades excesivas que viola el principio SRP. "
            "Riesgo: alto acoplamiento, bajo testability, cambios costosos. "
            "Acción: extraer colaboradores y redistribuir lógica."
        ),
    ),
    "heavy_class": (
        "Clase pesada",
        t(
            "Clase con más métodos de lo esperado para su capa. "
            "Riesgo: complejidad cognitiva elevada. "
            "Acción: revisar si helpers o métodos auxiliares pueden moverse."
        ),
    ),
    "unstable": (
        "Entidad inestable",
        t(
            "Depende de muchas entidades externas y pocas dependen de ella. "
            "Riesgo: cambios externos generan cascada de cambios aquí. "
            "Acción: introducir interfaz o abstracción para estabilizar las dependencias."
        ),
    ),
}


def _score_story(architecture: dict[str, Any]) -> list[Any]:
    # Check if we have enriched analysis
    if architecture.get("has_enriched_analysis"):
        score_data = architecture.get("score", {})
        overall = int(score_data.get("overall", 0))
        grade = score_data.get("grade", "F")
        health = score_data.get("health_status", "Desconocido")
        dimensions = score_data.get("dimensions", {})
        signals = score_data.get("signals", {})

        def _sc(v: int) -> colors.Color:
            if v >= 85:
                return GREEN
            elif v >= 70:
                return TEAL
            elif v >= 55:
                return AMBER
            else:
                return ROSE

        def _sl(v: int) -> str:
            if v >= 85:
                return "Excelente"
            elif v >= 70:
                return "Bueno"
            elif v >= 55:
                return "Aceptable"
            else:
                return t("Crítico")

        return [
            *_heading(
                t("Score arquitectónico"),
                t("Evaluación objetiva de calidad: ") + f"{overall}/100 (Grado {grade}) - {health}",
                level=0,
            ),
            _metric_cards(
                [
                    ("Score global", f"{overall}/100", f"Grado: {grade}", _sc(overall)),
                    (t("Estado"), health, "Salud general", _sc(overall)),
                ]
            ),
            Spacer(1, 4),
            Paragraph("<b>Dimensiones evaluadas</b>", STYLES["subsection"]),
            Spacer(1, 3),
            _metric_cards(
                [
                    (
                        "Maintainability",
                        f"{int(dimensions.get('maintainability', 0))}/100",
                        _sl(int(dimensions.get("maintainability", 0))),
                        _sc(int(dimensions.get("maintainability", 0))),
                    ),
                    (
                        "Modularity",
                        f"{int(dimensions.get('modularity', 0))}/100",
                        _sl(int(dimensions.get("modularity", 0))),
                        _sc(int(dimensions.get("modularity", 0))),
                    ),
                    (
                        "Complexity",
                        f"{int(dimensions.get('complexity', 0))}/100",
                        _sl(int(dimensions.get("complexity", 0))),
                        _sc(int(dimensions.get("complexity", 0))),
                    ),
                ]
            ),
            Spacer(1, 4),
            _metric_cards(
                [
                    (
                        "Layering",
                        f"{int(dimensions.get('layering', 0))}/100",
                        _sl(int(dimensions.get("layering", 0))),
                        _sc(int(dimensions.get("layering", 0))),
                    ),
                    (
                        "Coupling",
                        f"{int(dimensions.get('coupling', 0))}/100",
                        _sl(int(dimensions.get("coupling", 0))),
                        _sc(int(dimensions.get("coupling", 0))),
                    ),
                ]
            ),
            Spacer(1, 6),
            _table(
                [t("Señal de diagnóstico"), t("Valor")],
                [
                    ["Nodos analizados", str(signals.get("nodes", "—"))],
                    ["Relaciones detectadas", str(signals.get("edges", "—"))],
                    [t("Densidad del grafo"), f"{float(signals.get('density', 0)):.3f}"],
                    ["Ciclos detectados", str(signals.get("cycles", 0))],
                    [t("Hotspots arquitectónicos"), str(signals.get("hotspots", 0))],
                    ["Nodos aislados", str(signals.get("isolated", 0))],
                ],
                [60 * mm, 110 * mm],
            ),
            Spacer(1, 8),
        ]

    # Fallback to original format
    score = architecture.get("score", {}) or {}
    subscores = score.get("subscores", {}) or {}
    signals = score.get("signals", {}) or {}
    overall = int(score.get("overall") or 0)
    severity = str(score.get("severity") or "—")

    def _sc(v: int) -> colors.Color:
        return GREEN if v >= 80 else (AMBER if v >= 55 else ROSE)

    def _sl(v: int) -> str:
        return "Bueno" if v >= 80 else ("Moderado" if v >= 55 else t("Crítico"))

    def _sv(key: str) -> int:
        return int(subscores.get(key) or 0)

    return [
        *_heading(
            t("Score arquitectónico"), t("Una lectura compacta de salud estructural, acoplamiento y complejidad."), level=0
        ),
        _metric_cards(
            [
                ("Score global", str(overall), severity.upper(), _sc(overall)),
                ("Acoplamiento", str(_sv("coupling")), _sl(_sv("coupling")), _sc(_sv("coupling"))),
                ("Modularidad", str(_sv("modularity")), _sl(_sv("modularity")), _sc(_sv("modularity"))),
            ]
        ),
        Spacer(1, 4),
        _metric_cards(
            [
                ("Complejidad", str(_sv("complexity")), _sl(_sv("complexity")), _sc(_sv("complexity"))),
                ("Capas", str(_sv("layering")), _sl(_sv("layering")), _sc(_sv("layering"))),
                ("Inestabilidad", str(_sv("instability")), _sl(_sv("instability")), _sc(_sv("instability"))),
            ]
        ),
        Spacer(1, 6),
        _table(
            [t("Señal de diagnóstico"), t("Valor")],
            [
                ["Nodos analizados", str(signals.get("nodes") or "—")],
                ["Relaciones detectadas", str(signals.get("edges") or "—")],
                [t("Densidad del grafo"), f"{float(signals.get('density') or 0):.3f}"],
                ["Ciclos detectados", str(signals.get("cycles") or 0)],
                [t("Incidencias de capa"), str(signals.get("layer_issues") or 0)],
                ["Clases pesadas", str(signals.get("heavy_classes") or 0)],
                ["Entidades inestables", str(signals.get("unstable_entities") or 0)],
            ],
            [60 * mm, 110 * mm],
        ),
        Spacer(1, 8),
    ]


def _smells_story(architecture: dict[str, Any]) -> list[Any]:
    # Check if we have enriched analysis with new smells
    if architecture.get("has_enriched_analysis"):
        smells_data = architecture.get("smells_new", {})
        total = smells_data.get("total", 0)
        detected = smells_data.get("detected", [])

        if total == 0:
            return [
                *_heading(t("Antipatrones arquitectónicos"), t("✅ Sin antipatrones detectados en este análisis."), level=0),
                Paragraph(
                    t("No se detectaron smells arquitectónicos significativos. El código muestra una distribución saludable de responsabilidades."),
                    STYLES["body"],
                ),
                Spacer(1, 8),
            ]

        story: list[Any] = [
            *_heading(
                t("Antipatrones arquitectónicos"),
                f"{total}" + t(" antipatrón(es) detectado(s). Revisa cada smell señalado antes de introducir nuevos cambios."),
                level=0,
            ),
        ]

        # Group by severity
        by_severity = {}
        for smell in detected:
            sev = smell.get("severity", "low")
            if sev not in by_severity:
                by_severity[sev] = []
            by_severity[sev].append(smell)

        # Show smells by severity (critical first)
        for severity in ["critical", "high", "medium", "low"]:
            smells_list = by_severity.get(severity, [])
            if not smells_list:
                continue

            severity_label = {"critical": t("🔴 CRÍTICO"), "high": "🟠 ALTO", "medium": "🟡 MEDIO", "low": "🟢 BAJO"}.get(
                severity, severity.upper()
            )

            story.extend(_heading(f"Severidad {severity_label}", "", level=1))

            for smell in smells_list[:10]:  # Max 10 per severity
                smell_type = smell.get("type", "unknown")
                entity = smell.get("entity", "")
                description = smell.get("description", "")
                recommendation = smell.get("recommendation", "")
                confidence = smell.get("confidence", 0.0)

                # Translate smell types to Spanish
                type_labels = {
                    "god_class": "God Class",
                    "fat_controller": "Fat Controller",
                    "fat_service": "Fat Service",
                    "high_complexity": "Alta Complejidad",
                    "excessive_dependencies": "Dependencias Excesivas",
                    "layer_violation": t("Violación de Capas"),
                }

                type_label = type_labels.get(smell_type, smell_type)

                story.append(
                    _key_value_table(
                        [
                            ["Tipo", type_label],
                            ["Entidad afectada", entity],
                            [t("Descripción"), description],
                            [t("Recomendación"), recommendation],
                            ["Confianza", f"{confidence * 100:.0f}%"],
                        ],
                        [40 * mm, 130 * mm],
                    )
                )
                story.append(Spacer(1, 4))

            if len(smells_list) > 10:
                story.append(
                    Paragraph(f"<i>... y {len(smells_list) - 10} smell(s) más de esta severidad.</i>", STYLES["note"])
                )
                story.append(Spacer(1, 4))

        story.append(Spacer(1, 8))
        return story

    # Fallback to original format
    smells = architecture.get("smells", {}) or {}
    total = int(smells.get("total") or 0)
    if total == 0:
        return [
            *_heading(t("Antipatrones arquitectónicos"), t("Sin antipatrones detectados en este análisis."), level=0),
            Paragraph(
                t("No se detectaron smells arquitectónicos significativos. El código muestra una distribución saludable de responsabilidades."),
                STYLES["body"],
            ),
            Spacer(1, 8),
        ]

    story: list[Any] = [
        *_heading(
            t("Antipatrones arquitectónicos"),
            f"{total}" + t(" antipatrón(es) detectado(s). Revisa cada clase señalada antes de introducir nuevos cambios."),
            level=0,
        ),
    ]

    smell_groups: list[tuple[str, str]] = [
        ("fat_controllers", "fat_controller"),
        ("fat_services", "fat_service"),
        ("god_classes", "god_class"),
        ("other_heavy", "heavy_class"),
    ]
    for key, smell_type in smell_groups:
        items = smells.get(key, []) or []
        if not items:
            continue
        label, description = _SMELL_DESCRIPTIONS[smell_type]
        story.extend(_heading(label, "", level=1))
        story.append(Paragraph(description, STYLES["note"]))
        story.append(Spacer(1, 4))
        rows = [
            [
                _text(item.get("name"), "—"),
                str(item.get("method_count", "—")),
                _text(item.get("severity", "—")),
                _text(item.get("layer", "—")),
            ]
            for item in items
        ]
        story.append(_table(["Clase", t("Métodos"), "Severidad", "Capa"], rows, [62 * mm, 20 * mm, 30 * mm, 58 * mm]))
        story.append(Spacer(1, 6))

    unstable = smells.get("unstable_entities", []) or []
    if unstable:
        label, description = _SMELL_DESCRIPTIONS["unstable"]
        story.extend(_heading(label, "", level=1))
        story.append(Paragraph(description, STYLES["note"]))
        story.append(Spacer(1, 4))
        rows = [
            [
                _text(u.get("name"), "—"),
                f"{float(u.get('instability') or 0):.0%}",
                str(u.get("efferent", "—")),
                str(u.get("afferent", "—")),
            ]
            for u in unstable[:20]
        ]
        story.append(
            _table(
                ["Clase", "Inestabilidad", "Deps. salientes", "Deps. entrantes"],
                rows,
                [62 * mm, 30 * mm, 30 * mm, 30 * mm],
            )
        )
        story.append(Spacer(1, 8))

    return story


def _entity_insight_story(insight: dict[str, Any]) -> list[Any]:
    findings = insight.get("findings", []) or []
    if not findings:
        return []
    rows = [[_text(f.get("kind"), "—").upper(), _text(f.get("message"), "")] for f in findings]
    responsibilities = ", ".join(str(r) for r in _as_list(insight.get("responsibilities", []))[:4]) or "No inferidas"
    confidence = f"{float(insight.get('semantic_confidence') or 0) * 100:.0f}%"
    signals = insight.get("semantic_signals", {}) or {}
    signal_reasons = "; ".join(str(r) for r in _as_list(signals.get("reasons", []))[:2]) or t("Sin trazabilidad")
    semantic = _key_value_table(
        [
            [t("Intención inferida"), _text(insight.get("intent"), t("No inferida"))],
            [t("Responsabilidades"), responsibilities],
            [t("Confianza semántica"), confidence],
            [t("Trazabilidad"), signal_reasons],
            [t("Métodos detectados"), str(insight.get("method_count", "—"))],
        ],
        [34 * mm, 136 * mm],
    )
    return [
        Spacer(1, 4),
        *_heading(t("Lectura semántica"), "", level=2),
        semantic,
        Spacer(1, 4),
        *_heading(t("Hallazgos de calidad"), "", level=2),
        _table(["Tipo", t("Análisis y acción recomendada")], rows, [22 * mm, 146 * mm]),
        Spacer(1, 4),
    ]


def _insights_story(architecture: dict[str, Any]) -> list[Any]:
    # Check if we have enriched analysis with new insights
    if architecture.get("has_enriched_analysis"):
        insights_data = architecture.get("insights_new", {})
        all_insights = insights_data.get("all", [])
        top_insights = insights_data.get("top", [])
        summary = insights_data.get("summary", {})

        if not all_insights:
            story: list[Any] = [
                *_heading("Insights", t("Hallazgos y recomendaciones derivadas del grafo y del score."), level=0),
                Paragraph("No se generaron insights adicionales.", STYLES["body"]),
                Spacer(1, 8),
            ]
            return story

        total = summary.get("total", 0)
        by_type = summary.get("by_type", {})
        by_priority = summary.get("by_priority", {})

        story: list[Any] = [
            *_heading(
                "Insights",
                f"{total}" + t(" insight(s) automático(s) detectado(s). Lectura de riesgos, observaciones y puntos fuertes."),
                level=0,
            ),
        ]

        # Summary table
        story.append(
            _table(
                [t("Métrica"), t("Valor")],
                [
                    ["Total insights", str(total)],
                    ["Riesgos", str(by_type.get("risk", 0))],
                    ["Observaciones", str(by_type.get("observation", 0))],
                    ["Recomendaciones", str(by_type.get("recommendation", 0))],
                    ["Puntos fuertes", str(by_type.get("strength", 0))],
                    ["Prioridad alta", str(by_priority.get("high", 0))],
                    ["Prioridad media", str(by_priority.get("medium", 0))],
                ],
                [60 * mm, 110 * mm],
            )
        )
        story.append(Spacer(1, 6))

        # Show top insights
        story.extend(_heading("Top Insights (priorizados)", "", level=1))
        story.append(
            Paragraph(
                "Los siguientes insights fueron identificados como prioritarios basados en su impacto y confianza.",
                STYLES["note"],
            )
        )
        story.append(Spacer(1, 4))

        for i, insight in enumerate(top_insights[:10], 1):
            insight_type = insight.get("type", "observation")
            priority = insight.get("priority", "low")
            category = insight.get("category", "")
            title = insight.get("title", "")
            description = insight.get("description", "")
            recommendation = insight.get("recommendation", "")
            confidence = insight.get("confidence", 0.0)
            affected = ", ".join(insight.get("affected_entities", [])[:5])

            # Icons and labels
            type_icons = {"risk": "⚠️", "observation": "ℹ️", "recommendation": "💡", "strength": "✅"}

            priority_labels = {"high": "🔴 ALTA", "medium": "🟡 MEDIA", "low": "🟢 BAJA"}

            icon = type_icons.get(insight_type, "•")
            priority_label = priority_labels.get(priority, priority.upper())

            story.append(Paragraph(f"<b>{icon} Insight #{i} - {_escape(title)}</b>", STYLES["subsection"]))
            story.append(Spacer(1, 2))
            story.append(
                _key_value_table(
                    [
                        ["Tipo", insight_type.upper()],
                        ["Prioridad", priority_label],
                        [t("Categoría"), category],
                        [t("Descripción"), description],
                        [t("Recomendación"), recommendation or "—"],
                        ["Confianza", f"{confidence * 100:.0f}%"],
                        ["Entidades afectadas", affected or "—"],
                    ],
                    [45 * mm, 125 * mm],
                )
            )
            story.append(Spacer(1, 6))

        if len(top_insights) > 10:
            story.append(
                Paragraph(
                    "<i>... y " + str(len(top_insights) - 10) + t(" insight(s) más disponibles en el análisis completo.</i>"),
                    STYLES["note"],
                )
            )
            story.append(Spacer(1, 4))

        story.append(Spacer(1, 8))
        return story

    # Fallback to original format
    insights = architecture.get("insights", []) or []
    story: list[Any] = [
        *_heading("Insights", t("Hallazgos y recomendaciones derivadas del grafo y del score."), level=0),
        *(
            _bullet_list(
                [
                    f"{_text(item.get('kind'), 'hallazgo').capitalize()}: {_text(item.get('subject'), 'Desconocido')} — {_text(item.get('message'), '')}"
                    for item in insights
                    if isinstance(item, dict)
                ]
            )
            if insights
            else [Paragraph("No se generaron insights adicionales.", STYLES["body"])]
        ),
    ]

    engine = architecture.get("insight_engine", {}) or {}

    # Reglas narrativas de antipatrones críticos
    antipattern_rules = _as_list(engine.get("antipattern_rules", []))
    if antipattern_rules:
        story.extend(
            [
                Spacer(1, 6),
                *_heading(
                    t("Reglas de antipatrón detectadas"), t("Patrones críticos que requieren atención inmediata."), level=1
                ),
            ]
        )
        for rule in antipattern_rules:
            if not isinstance(rule, dict):
                continue
            story.append(
                _key_value_table(
                    [
                        [t("Patrón"), _text(rule.get("pattern"), "—")],
                        ["Severidad", _text(rule.get("severity"), "—").upper()],
                        ["Regla", _text(rule.get("rule"), "—")],
                        ["Instancia", _text(rule.get("instance"), "—")],
                        [t("Por qué importa"), _text(rule.get("why"), "—")],
                        [t("Cómo corregir"), _text(rule.get("fix"), "—")],
                        ["Esfuerzo estimado", _text(rule.get("estimated_effort"), "—")],
                    ],
                    [40 * mm, 130 * mm],
                )
            )
            story.append(Spacer(1, 4))

    # Recomendaciones priorizadas
    recs = _as_list(engine.get("recommendations", []))
    if recs:
        story.extend(
            [
                Spacer(1, 4),
                *_heading(
                    "Insight engine (acciones priorizadas)",
                    t("Prioriza estas acciones para reducir riesgo arquitectónico."),
                    level=1,
                ),
                _table(
                    ["Prioridad", "Impacto", "Tema", t("Acción recomendada"), "Esfuerzo"],
                    [
                        [
                            _text(r.get("priority"), "—").upper(),
                            _text(r.get("impact"), "—"),
                            _text(r.get("topic"), "—"),
                            _text(r.get("action"), "—"),
                            _text(r.get("estimated_effort"), "—"),
                        ]
                        for r in recs
                        if isinstance(r, dict)
                    ],
                    [20 * mm, 18 * mm, 28 * mm, 72 * mm, 32 * mm],
                ),
            ]
        )

    story.append(Spacer(1, 8))
    return story


def _communication_story(communications: dict[str, Any]) -> list[Any]:
    return [
        *_heading(t("Flujo de comunicación"), communications["summary"], level=0),
        _flow_strip(
            [
                ("Cliente", t("Petición HTTP"), BLUE),
                (
                    communications["controllers"][0] if communications["controllers"] else t("Controlador"),
                    t("Punto de entrada"),
                    BLUE,
                ),
                (
                    communications["services"][0] if communications["services"] else t("Servicio"),
                    t("Flujo de negocio"),
                    GREEN,
                ),
                (
                    communications["repositories"][0] if communications["repositories"] else t("Repositorio"),
                    "Persistencia",
                    AMBER,
                ),
                ("Respuesta", "DTO / payload JSON", TEAL),
            ]
        ),
        Spacer(1, 6),
        *_bullet_list(communications["request_lifecycle"]),
        Spacer(1, 8),
    ]


def _conclusions_story(overview: dict[str, Any], architecture: dict[str, Any]) -> list[Any]:
    score = architecture.get("score", {}) or {}
    return [
        *_heading(
            "Conclusiones ejecutivas",
            t("Lectura breve para cerrar la auditoría y decidir el siguiente movimiento."),
            level=0,
        ),
        _table(
            [SIGNAL_LABEL, t("Lectura rápida")],
            [
                [t("Patrón dominante"), overview["takeaways"][0]],
                [
                    t("Salud estructural"),
                    "Score " + str(_text(score.get('overall'), '—')) + t(" con foco en ") + str(_text(score.get('severity'), '—')) + ".",
                ],
                ["Siguiente lectura", overview["takeaways"][1]],
            ],
            [48 * mm, 129 * mm],
        ),
        Spacer(1, 4),
        *_bullet_list(
            [
                t("El sistema sigue el patrón controlador -> servicio -> repositorio en los flujos detectados."),
                t("Los insights y el score señalan qué revisar primero antes de profundizar en el código."),
                t("La trazabilidad conserva el vínculo entre el documento y el origen analizado."),
            ]
        ),
        Spacer(1, 8),
    ]


def _entity_story(group_title: str, items: list[dict[str, Any]], kind: str) -> list[Any]:
    story: list[Any] = [
        *_heading(group_title, t("Detalle por clase y método detectado en la capa de ") + group_title.lower() + ".", level=1),
        _entity_overview_table(items, kind),
        Spacer(1, 5),
    ]
    for item in items[:8]:
        block = []
        block.extend(_heading(item.get("name", "Desconocido"), item.get("summary", ""), level=1))
        block.extend(_entity_detail_block(item, kind))
        # NO usar KeepTogether para bloques de entidades grandes
        # Permite que el contenido fluya naturalmente entre páginas
        story.extend(block)
        story.append(Spacer(1, 6))
    story.append(Spacer(1, 4))
    return story


def _entities_story(entities: dict[str, Any]) -> list[Any]:
    return [
        *_heading(
            t("Inventario de entidades"), t("Las clases más importantes y qué papel juegan en la aplicación."), level=0
        ),
        *_entity_story(t("Controladores"), entities["controllers"], "controllers"),
        *_entity_story(t("Servicios"), entities["services"], "services"),
        *_entity_story(t("Repositorios"), entities["repositories"], "repositories"),
        *_entity_story("DTOs", entities["dtos"], "dtos"),
    ]


def _catalog_story(communications: dict[str, Any]) -> list[Any]:
    endpoint_rows = [
        [item["method"], item["route"], item["controller"], item["description"]] for item in communications["endpoints"]
    ]
    if not endpoint_rows:
        endpoint_rows = [["-", t("No se detectaron endpoints"), "-", "-"]]
    return [
        *_heading(t("Catálogo de endpoints"), t("Superficie pública de la API extraída del código."), level=0),
        _table([t("Método"), t("Ruta"), t("Controlador"), t("Descripción")], endpoint_rows, [22 * mm, 40 * mm, 38 * mm, 78 * mm]),
        Spacer(1, 8),
    ]


def _glossary_story(summary: dict[str, Any]) -> list[Any]:
    return [
        *_heading(t("Glosario"), t("Definiciones para leer el informe sin fricción."), level=0),
        _table(
            [t("Término"), t("Definición"), t("Por qué importa")],
            [[item["term"], item["definition"], item["why_it_matters"]] for item in summary["glossary"]],
            [30 * mm, 88 * mm, 72 * mm],
        ),
        Spacer(1, 8),
    ]


def _traceability_story(traceability: dict[str, Any]) -> list[Any]:
    return [
        *_heading(t("Trazabilidad"), t("Por qué este análisis se puede auditar contra el código fuente."), level=0),
        _table(
            [t("Campo"), t("Valor")],
            [
                [t("Generado el"), traceability["generated_at"]],
                [t("Versión de APKG"), traceability["apkg_version"]],
                [t("Modelo fuente"), traceability["source_model"]],
                [t("Fidelidad"), traceability["fidelity"]],
            ],
            [42 * mm, 133 * mm],
        ),
        Spacer(1, 8),
    ]


def _risks_story(risks: list[dict[str, str]]) -> list[Any]:
    return [
        *_heading(t("Riesgos y límites"), t("Qué conviene verificar antes de dar por final la salida."), level=0),
        _table(
            ["Tema", "Detalle"],
            [[item["topic"], item["detail"]] for item in risks],
            [42 * mm, 133 * mm],
        ),
        Spacer(1, 8),
    ]


def _next_steps_story(next_steps: list[str]) -> list[Any]:
    return [
        *_heading(t("Próximos pasos"), t("Acciones recomendadas después de abrir el informe."), level=0),
        *_bullet_list(next_steps),
        Spacer(1, 8),
    ]


def _legend_story(legend: list[dict[str, str]]) -> list[Any]:
    return [
        *_heading("Leyenda visual", t("Cómo leer el lenguaje de color usado en los informes visuales."), level=0),
        _table(
            ["Color", "Significado"],
            [[item["color"], item["meaning"]] for item in legend],
            [35 * mm, 145 * mm],
        ),
    ]


def _cta_story(next_steps: list[str]) -> list[Any]:
    return [
        *_heading(t("Llamada a la acción"), t("Qué hacer justo después de entregar este documento."), level=0),
        *_bullet_list(next_steps[:3]),
        Paragraph(
            _escape(
                t("Si vas a revisar el sistema con otra persona, abre primero REPORT.html, después la tabla de entidades y por último el inventario técnico completo.")
            ),
            STYLES["body"],
        ),
        Spacer(1, 8),
    ]


def _project_root(model: dict[str, Any]) -> Path | None:
    metadata = model.get("metadata", {}) or {}
    project_path = _text(metadata.get("project_path"), "").strip()
    if not project_path:
        return None
    root = Path(project_path)
    return root if root.exists() else None


def _raw_universal(model: dict[str, Any]) -> dict[str, Any]:
    return model.get("universal", {}) or {}


def _raw_classes(model: dict[str, Any]) -> list[dict[str, Any]]:
    return [item for item in _as_list(_raw_universal(model).get("classes", [])) if isinstance(item, dict)]


def _raw_methods(model: dict[str, Any]) -> list[dict[str, Any]]:
    return [item for item in _as_list(_raw_universal(model).get("methods", [])) if isinstance(item, dict)]


def _class_index(model: dict[str, Any]) -> dict[str, dict[str, Any]]:
    return {
        str(
            item.get("name"),
        ): item
        for item in _raw_classes(model)
        if _text(item.get("name"), "").strip()
    }


def _methods_by_parent(model: dict[str, Any]) -> dict[str, list[dict[str, Any]]]:
    index: dict[str, list[dict[str, Any]]] = {}
    for method in _raw_methods(model):
        parent = _text(method.get("parent_class"), "").strip()
        if parent:
            index.setdefault(parent, []).append(method)
    for methods in index.values():
        methods.sort(key=lambda item: (int(item.get("line", 0) or 0), _text(item.get("name"), "")))
    return index


def _annotation_paths(raw_annotations: list[str]) -> list[str]:
    paths: list[str] = []
    for raw in raw_annotations:
        for match in re.findall(r'"([^"]+)"', raw):
            clean = match.strip()
            if clean and clean not in paths:
                paths.append(clean)
    return paths


def _base_path_for_class(raw_class: dict[str, Any]) -> str:
    annotations = _as_list(raw_class.get("annotations_raw", [])) or _as_list(raw_class.get("annotations", []))
    paths = _annotation_paths([str(annotation) for annotation in annotations])
    return paths[0] if paths else "/api"


def _method_signature(method: dict[str, Any]) -> str:
    return_type = _text(method.get("return_type"), "void")
    name = _text(method.get("name"), "sin_nombre")
    params = ", ".join(_as_list(method.get("parameters", [])))
    return f"{return_type} {name}({params})"


def _method_intent_from_name(name: str) -> str:
    lowered = name.lower()
    if lowered.startswith(("get", "list", "find", "fetch", "read", "load", "search")):
        return "Lectura / consulta"
    if lowered.startswith(("create", "add", "save", "insert", "post", "register")):
        return t(LABEL_CREATE)
    if lowered.startswith(("update", "edit", "set", "put", "patch", "modify")):
        return t(LABEL_UPDATE)
    if lowered.startswith(("delete", "remove", "clear", "drop")):
        return t(LABEL_DELETE)
    if lowered.startswith(("is", "has", "can", "check", "validate", "verify")):
        return t("Validación / decisión")
    return t("Lógica de negocio")


def _parameter_table(parameters: list[str]) -> Table:
    rows = []
    for parameter in parameters:
        clean = re.sub(r"^@\w+(?:\([^)]*\))?\s*", "", parameter).strip()
        tokens = clean.split()
        if len(tokens) >= 2:
            param_name = tokens[-1]
            param_type = " ".join(tokens[:-1])
        else:
            param_name = clean or "param"
            param_type = "Object"
        required = "No" if "Optional" in param_type or "defaultValue" in parameter else t("Sí")
        if param_name.lower() in {"page", "size"}:
            description = t("Controla paginación.")
        elif param_name.lower().endswith("id") or param_name.lower() == "id":
            description = t("Identificador de la entidad.")
        elif "query" in parameter.lower():
            description = t("Parámetro de consulta.")
        else:
            description = t("Parámetro del caso de uso.")
        rows.append([param_name, param_type, required, description])
    if not rows:
        rows = [["-", "-", "No", t("No se detectaron parámetros explícitos.")]]
    return _table(["Nombre", "Tipo", "Requerido", t("Descripción")], rows, [25 * mm, 42 * mm, 22 * mm, 92 * mm])


def _source_snippet(path: str, start_line: int, end_line: int | None = None, radius: int = 6) -> str:
    file_path = Path(path)
    if not file_path.is_file():
        return t(SOURCE_SNIPPET_UNAVAILABLE)
    try:
        lines = file_path.read_text(encoding="utf-8", errors="ignore").splitlines()
    except OSError:
        return t(SOURCE_SNIPPET_UNAVAILABLE)
    if end_line is None:
        start = max(1, start_line - radius)
        end = min(len(lines), start_line + radius)
    else:
        start = max(1, start_line)
        end = min(len(lines), end_line)
    numbered = [f"{index:>4} | {lines[index - 1]}" for index in range(start, end + 1)]
    return "\n".join(numbered) if numbered else t(SOURCE_SNIPPET_UNAVAILABLE)


def _entity_name(entity: dict[str, Any]) -> str:
    return _text(entity.get("name"), "")


def _entity_source_path(entity: dict[str, Any], raw_class: dict[str, Any]) -> str:
    return _text(entity.get("file"), _text(raw_class.get("file"), NOT_CAPTURED))


def _entity_source_line(entity: dict[str, Any], raw_class: dict[str, Any]) -> int:
    return int(entity.get("line", raw_class.get("line", 0)) or 0)


def _entity_dependencies(model: dict[str, Any], entity_name: str) -> list[str]:
    deps = []
    for relation_kind in ("calls", "dependencies"):
        for relation in _as_list(model.get("relations", {}).get(relation_kind, [])):
            if not isinstance(relation, dict):
                continue
            if _text(relation.get("from"), "") == entity_name:
                deps.append(_text(relation.get("to"), ""))
    return [item for item in deps if item]


def _method_annotations(method: dict[str, Any]) -> list[str]:
    return [str(item) for item in _as_list(method.get("annotations_raw", []))]


def _annotation_check(annotations: list[str], *keywords: str) -> bool:
    """True si alguna anotación contiene alguna de las keywords."""
    joined = " ".join(str(a) for a in annotations)
    return any(kw in joined for kw in keywords)


_HUMANIZE_PREFIXES: dict[str, str] = {
    "get": "Obtiene",
    "find": "Busca",
    "list": "Lista",
    "fetch": "Recupera",
    "search": "Busca",
    "read": "Lee",
    "load": "Carga",
    "query": "Consulta",
    "create": "Crea",
    "add": t("Añade"),
    "insert": "Inserta",
    "save": "Guarda",
    "register": "Registra",
    "post": t("Envía"),
    "publish": "Publica",
    "send": t("Envía"),
    "update": "Actualiza",
    "set": "Establece",
    "modify": "Modifica",
    "edit": "Edita",
    "delete": "Elimina",
    "remove": "Elimina",
    "purge": "Purga",
    "clear": "Limpia",
    "process": "Procesa",
    "handle": "Gestiona",
    "execute": "Ejecuta",
    "run": "Ejecuta",
    "check": "Verifica",
    "validate": "Valida",
    "is": "Comprueba si",
    "has": "Verifica si tiene",
    "convert": "Convierte",
    "build": "Construye",
    "parse": "Procesa",
    "format": "Formatea",
    "calculate": "Calcula",
    "compute": "Calcula",
    "init": "Inicializa",
    "start": "Inicia",
    "stop": "Detiene",
    "enable": "Habilita",
    "disable": "Deshabilita",
    "notify": "Notifica",
    "subscribe": "Se suscribe a",
    "receive": "Recibe",
    "upload": "Sube",
    "download": "Descarga",
    "import": "Importa",
    "export": "Exporta",
}


def _humanize_method_name(name: str) -> str:
    """Convierte un nombre camelCase a descripción legible en español."""
    # split camelCase
    parts = re.sub(r"([A-Z])", r" \1", name).split()
    if not parts:
        return name
    prefix = parts[0].lower()
    rest_words = " ".join(p.lower() for p in parts[1:])
    translated = _HUMANIZE_PREFIXES.get(prefix, parts[0].capitalize())
    return f"{translated} {rest_words}".strip()


def _find_method_line(file_path: str, method_name: str, fallback: int) -> int:
    """Busca la línea donde aparece la firma de un método en el fuente Java."""
    path = Path(file_path)
    if not path.is_file():
        return fallback
    try:
        lines = path.read_text(encoding="utf-8", errors="ignore").splitlines()
        pattern = re.compile(rf"\b{re.escape(method_name)}\s*\(")
        visibility = ("public", "protected", "private", "@Override")
        for idx, line in enumerate(lines, 1):
            if pattern.search(line) and any(kw in line for kw in visibility):
                return idx
    except OSError:
        pass
    return fallback


def _synthetic_methods(entity: dict[str, Any]) -> list[dict[str, Any]]:
    """Construye dicts de método sintéticos a partir de los method_profiles de la entidad."""
    profiles = _as_list(entity.get("method_profiles", []))
    file_path = _text(entity.get("file"), "")
    class_line = int(entity.get("line", 1) or 1)
    result: list[dict[str, Any]] = []
    for prof in profiles:
        if not isinstance(prof, dict):
            continue
        name = _text(prof.get("name"), "")
        if not name:
            continue
        line = _find_method_line(file_path, name, class_line)
        score_raw = prof.get("score", 0.5)
        score_pct = str(round(float(score_raw or 0.5) * 100))
        result.append(
            {
                "name": name,
                "return_type": "void",
                "parameters": [],
                "annotations_raw": [],
                "file": file_path,
                "line": line,
                "source_span": {"start_line": line, "end_line": line + 14},
                "confidence": score_pct,
                "_intent": _text(prof.get("intent"), ""),
                "_explanation": _text(prof.get("explanation"), ""),
            }
        )
    return result


def _method_http_method(annotations_raw: list[str]) -> str | None:
    for annotation in annotations_raw:
        if "GetMapping" in annotation:
            return "GET"
        if "PostMapping" in annotation:
            return "POST"
        if "PutMapping" in annotation:
            return "PUT"
        if "DeleteMapping" in annotation:
            return "DELETE"
    return None


def _method_related_names(model: dict[str, Any], entity_name: str) -> list[str]:
    related = []
    for relation_kind in ("calls", "dependencies"):
        for relation in _as_list(model.get("relations", {}).get(relation_kind, [])):
            if not isinstance(relation, dict):
                continue
            if _text(relation.get("from"), "") == entity_name:
                related.append(_text(relation.get("to"), ""))
    return [item for item in related if item]


def _code_block(code: str, title: str, max_lines: int = 45, lang: str = "java") -> list[Any]:
    """Bloque de código con syntax highlighting (Pygments) y fondo claro.
    Trunca a max_lines para evitar tablas demasiado altas.
    Si Pygments no está disponible, usa Preformatted como fallback."""
    lines = code.splitlines()
    extra = 0
    if len(lines) > max_lines:
        extra = len(lines) - max_lines
        lines = lines[:max_lines]
    display = "\n".join(lines)

    _code_tbl_style = TableStyle(
        [
            ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F8FAFC")),
            ("BOX", (0, 0), (-1, -1), 0.6, CARD),
            ("LEFTPADDING", (0, 0), (-1, -1), 8),
            ("RIGHTPADDING", (0, 0), (-1, -1), 8),
            ("TOPPADDING", (0, 0), (-1, 0), 6),
            ("TOPPADDING", (0, 1), (-1, -1), 0),
            ("BOTTOMPADDING", (0, 0), (-1, -2), 0),
            ("BOTTOMPADDING", (0, -1), (-1, -1), 6),
        ]
    )

    if _PYGMENTS_OK:
        try:
            lexer = _get_lexer(lang)
            # Build per-line markup lists: [[(color|None, text), ...], ...]
            line_buf: list[list[tuple[str | None, str]]] = [[]]
            for ttype, value in _pygments_lex(display, lexer):
                clr = _tok_color(ttype)
                segs = value.split("\n")
                for i, seg in enumerate(segs):
                    if seg:
                        line_buf[-1].append((clr, seg))
                    if i < len(segs) - 1:
                        line_buf.append([])

            # Convert each line to a ReportLab Paragraph with markup
            code_style = STYLES["code"]
            rows: list[list[Any]] = []
            for lparts in line_buf:
                parts_xml: list[str] = []
                for clr, txt in lparts:
                    escaped = txt.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
                    nbsp = escaped.replace(" ", "&#160;")
                    if clr:
                        parts_xml.append(f'<font color="{clr}">{nbsp}</font>')
                    else:
                        parts_xml.append(nbsp)
                markup = "".join(parts_xml) or "&#160;"
                rows.append([Paragraph(markup, code_style)])

            if rows:
                items: list[Any] = [
                    Paragraph(_escape(title), STYLES["subsection"]),
                    Table(rows, colWidths=[170 * mm], style=_code_tbl_style),
                ]
                if extra:
                    items.append(
                        Paragraph(
                            f"\u2026 {extra} l\u00edneas m\u00e1s (ver c\u00f3digo fuente completo)", STYLES["note"]
                        )
                    )
                items.append(Spacer(1, 5))
                return items
        except Exception:
            pass  # fall through to plain-text

    # ── Fallback: plain Preformatted ──────────────────────────────────────────
    items = [
        Paragraph(_escape(title), STYLES["subsection"]),
        Table(
            [[Preformatted(display, STYLES["code"])]],
            colWidths=[170 * mm],
            style=TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#F8FAFC")),
                    ("BOX", (0, 0), (-1, -1), 0.6, CARD),
                    ("LEFTPADDING", (0, 0), (-1, -1), 8),
                    ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                    ("TOPPADDING", (0, 0), (-1, -1), 8),
                    ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
                ]
            ),
        ),
    ]
    if extra:
        items.append(
            Paragraph(f"\u2026 {extra} l\u00edneas m\u00e1s (ver c\u00f3digo fuente completo)", STYLES["note"])
        )
    items.append(Spacer(1, 5))
    return items


def _flow_diagram(stages: list[str], colors_list: list[colors.Color] | None = None) -> Drawing:
    n = max(len(stages), 1)
    gap = 6  # puntos entre caja y flecha
    arrow_w = 10  # ancho reservado para la flecha
    total_w = 178 * mm  # ancho total del dibujo en puntos
    box_w = (total_w - (n - 1) * (gap * 2 + arrow_w)) / n
    box_h = 22  # altura de cada caja en puntos
    box_y = 4  # desplazamiento vertical
    draw_h = box_h + box_y + 4
    draw = Drawing(total_w, draw_h)
    colors_list = colors_list or [BLUE_S, GREEN_S, AMBER_S, TEAL_S, ROSE_S]
    x = 0.0
    for index, stage in enumerate(stages):
        fill = colors_list[index % len(colors_list)]
        draw.add(Rect(x, box_y, box_w, box_h, strokeColor=CARD, fillColor=fill, strokeWidth=0.7, rx=3, ry=3))
        # texto centrado: x al centro de la caja, y = base estimada para centrado vertical
        label = _short_label(stage, 18)
        text_x = x + box_w / 2
        text_y = box_y + box_h * 0.32  # baseline ≈ 32 % desde abajo centra visualmente
        draw.add(
            String(
                text_x,
                text_y,
                label,
                fontName="Helvetica-Bold",
                fontSize=7,
                fillColor=colors.white,
                textAnchor="middle",
            )
        )
        if index < n - 1:
            # flecha entre cajas: solo el carácter «→» centrado en el hueco
            arrow_x = x + box_w + gap + arrow_w / 2
            arrow_y = box_y + box_h * 0.28
            draw.add(
                String(
                    arrow_x,
                    arrow_y,
                    "\u2192",
                    fontName="Helvetica-Bold",
                    fontSize=10,
                    fillColor=MID,
                    textAnchor="middle",
                )
            )
        x += box_w + gap * 2 + arrow_w
    return draw


def _pie_chart(entities: dict[str, list[dict[str, Any]]]) -> list[Any]:
    data = [
        len(entities.get("controllers", [])),
        len(entities.get("services", [])),
        len(entities.get("repositories", [])),
        len(entities.get("dtos", [])),
    ]
    labels_es = [t("Controladores"), t("Servicios"), t("Repositorios"), "DTOs"]
    chart_colors = [BLUE_S, GREEN_S, AMBER_S, TEAL_S]
    # Si todos son cero poner un valor mínimo para que no falle ReportLab
    if sum(data) == 0:
        data = [1, 1, 1, 1]
    draw = Drawing(130 * mm, 80 * mm)
    chart = Pie()
    chart.x = 10
    chart.y = 8
    chart.width = 68 * mm
    chart.height = 68 * mm
    chart.data = data
    chart.labels = ["" for _ in data]  # sin etiquetas automáticas (evita desbordamiento)
    chart.slices.strokeWidth = 0.5
    for idx, col in enumerate(chart_colors):
        chart.slices[idx].fillColor = col
    draw.add(chart)
    # Leyenda manual a la derecha del gráfico
    legend_x = 76 * mm
    for idx, (label, col) in enumerate(zip(labels_es, chart_colors)):
        ly = 62 * mm - idx * 14
        draw.add(Rect(legend_x, ly, 10, 9, strokeWidth=0, fillColor=col))
        draw.add(
            String(legend_x + 13, ly + 1, f"{label}: {data[idx]}", fontName="Helvetica", fontSize=8, fillColor=DARK)
        )
    return [
        draw,
        Paragraph(
            t("Distribución de componentes por capa. Ayuda a identificar qué capas concentran más clases."), STYLES["note"]
        ),
    ]


def _bar_chart(model: dict[str, Any]) -> list[Any]:
    raw = _raw_universal(model)
    contracts = raw.get("contracts", {})
    entities_list = contracts.get("classes", []) if isinstance(contracts, dict) else _raw_classes(model)
    class_counts: list[tuple[str, int]] = []
    for item in entities_list:
        name = _short_label(item.get("name"), 16)
        count = int(item.get("method_count", len(_as_list(item.get("methods", [])))) or 0)
        if name and name != "-":
            class_counts.append((name, count))
    class_counts.sort(key=lambda item: item[1], reverse=True)
    labels = [item[0] for item in class_counts[:7]] or ["N/A"]
    values = [item[1] for item in class_counts[:7]] or [0]
    max_val = max(values + [1])
    draw = Drawing(170 * mm, 88 * mm)
    chart = VerticalBarChart()
    chart.x = 30  # margen izq para el eje Y
    chart.y = 30  # margen inf para las etiquetas del eje X
    chart.width = 134 * mm
    chart.height = 50 * mm
    chart.data = [values]
    chart.categoryAxis.categoryNames = labels
    chart.categoryAxis.labels.fontName = "Helvetica"
    chart.categoryAxis.labels.fontSize = 7
    chart.categoryAxis.labels.angle = 15  # leve inclinación para que no se monten
    chart.categoryAxis.labels.dy = -6
    chart.valueAxis.valueMin = 0
    chart.valueAxis.valueMax = max_val + 1
    chart.valueAxis.valueStep = max(1, int(max_val / 4))
    chart.valueAxis.labels.fontName = "Helvetica"
    chart.valueAxis.labels.fontSize = 7
    chart.bars[0].fillColor = BLUE_S
    chart.barSpacing = 4
    draw.add(chart)
    draw.add(String(30, 82 * mm, t("Métodos por componente"), fontName="Helvetica-Bold", fontSize=9, fillColor=DARK))
    return [
        draw,
        Paragraph(
            t("Número de métodos por clase. Las barras más altas indican mayor concentración de comportamiento."),
            STYLES["note"],
        ),
    ]


def _request_response_examples(method_name: str, http_method: str | None = None) -> tuple[str, str, list[list[str]]]:
    intent = _method_intent_from_name(method_name)
    if http_method == "POST" or intent == LABEL_CREATE:
        request = '{\n  "name": "Example",\n  "status": "ACTIVE"\n}'
        response = '{\n  "id": 1,\n  "created": true\n}'
        errors = [["400", t(STATUS_BAD_REQUEST), t("Entrada inválida")], ["409", t(STATUS_CONFLICT), t("Duplicado existente")]]
    elif http_method == "DELETE" or intent == LABEL_DELETE:
        request = '{\n  "id": 1\n}'
        response = '{\n  "deleted": true\n}'
        errors = [["404", t(STATUS_NOT_FOUND), t("La entidad no existe")], ["409", t(STATUS_CONFLICT), t("No se puede eliminar")]]
    elif http_method == "PUT" or intent == LABEL_UPDATE:
        request = '{\n  "id": 1,\n  "name": "Updated"\n}'
        response = '{\n  "updated": true\n}'
        errors = [
            ["400", t(STATUS_BAD_REQUEST), t("Carga útil inválida")],
            ["404", t(STATUS_NOT_FOUND), t("Entidad no encontrada")],
        ]
    else:
        request = '{\n  "page": 0,\n  "size": 20\n}'
        response = '{\n  "content": [],\n  "totalElements": 0\n}'
        errors = [
            ["401", t(STATUS_UNAUTHORIZED), t("Token inválido o ausente")],
            ["404", t(STATUS_NOT_FOUND), t("Recurso no encontrado")],
        ]
    return request, response, errors


def _method_page_meta(model: dict[str, Any], entity: dict[str, Any], method: dict[str, Any]) -> dict[str, Any]:
    signature = _method_signature(method)
    method_name = _text(method.get("name"), "sin_nombre")
    source_path = _text(method.get("file"), _text(entity.get("file"), NOT_CAPTURED))
    span = method.get("source_span", {}) if isinstance(method.get("source_span", {}), dict) else {}
    start_line = int(span.get("start_line", method.get("line", entity.get("line", 1))) or 1)
    end_line = int(span.get("end_line", start_line + 10) or start_line + 10)
    annotations_raw = _method_annotations(method)
    http_method = _method_http_method(annotations_raw)
    request_json, response_json, errors = _request_response_examples(method_name, http_method)
    related = _method_related_names(model, _entity_name(entity))
    # Use profile intent if available (synthetic methods carry it)
    profile_intent = _text(method.get("_intent"), "")
    profile_explanation = _text(method.get("_explanation"), "")
    return {
        "signature": signature,
        "method_name": method_name,
        "source_path": source_path,
        "start_line": start_line,
        "end_line": end_line,
        "http_method": http_method,
        "annotations_raw": annotations_raw,
        "request_json": request_json,
        "response_json": response_json,
        "errors": errors,
        "related": related,
        "confidence": _text(method.get("confidence", entity.get("confidence", "0")), "0"),
        "complexity": _text(method.get("complexity_estimate", ""), ""),
        "parameters": [str(item) for item in _as_list(method.get("parameters", []))],
        "intent": profile_intent or _method_intent_from_name(method_name),
        "explanation": profile_explanation,
    }


def _method_page(model: dict[str, Any], entity: dict[str, Any], method: dict[str, Any]) -> list[Any]:
    meta = _method_page_meta(model, entity, method)
    story: list[Any] = [PageBreak()]
    story.extend(_heading(f"Método: {meta['method_name']}", meta["signature"], level=2))
    story.append(
        _key_value_table(
            [
                ["Firma", meta["signature"]],
                ["HTTP", meta["http_method"] or "N/A"],
                [t("Intención"), meta["intent"]],
                [t("Archivo"), meta["source_path"]],
                [t("Línea"), f"{meta['start_line']}-{meta['end_line']}"],
                ["Anotaciones", ", ".join(meta["annotations_raw"]) or "Sin anotaciones capturadas"],
                ["Confianza", f"{meta['confidence']}%"],
            ],
            [34 * mm, 136 * mm],
        )
    )
    if meta["explanation"]:
        story.append(Paragraph(_escape(meta["explanation"]), STYLES["note"]))
        story.append(Spacer(1, 3))
    story.append(Spacer(1, 4))
    story.append(Paragraph(t("Parámetros"), STYLES["subsection"]))
    story.append(_parameter_table(meta["parameters"]))
    story.append(Spacer(1, 4))
    story.extend(
        _code_block(
            _source_snippet(meta["source_path"], meta["start_line"], meta["end_line"]),
            f"Fragmento fuente ({meta['source_path']}:{meta['start_line']})",
        )
    )
    story.append(Paragraph(t("Ejemplo de petición"), STYLES["subsection"]))
    story.extend(_code_block(meta["request_json"], t("Carga de petición")))
    story.append(Paragraph(t("Ejemplo de respuesta"), STYLES["subsection"]))
    story.extend(_code_block(meta["response_json"], t("Carga de respuesta")))
    story.append(Paragraph("Errores posibles", STYLES["subsection"]))
    story.append(_table(["HTTP", t("Estado"), "Significado"], meta["errors"], [18 * mm, 42 * mm, 110 * mm]))
    story.append(Spacer(1, 4))
    story.append(Paragraph("Llamadas relacionadas", STYLES["subsection"]))
    story.extend(_bullet_list(meta["related"][:5] or [t("Sin relación directa capturada en el modelo actual.")]))
    story.append(Spacer(1, 4))
    story.append(Paragraph(t("Flujo de ejecución"), STYLES["subsection"]))
    story.append(_flow_diagram([t("Petición"), t("Validación"), t("Servicio"), "Respuesta"], [BLUE_S, GREEN_S, AMBER_S, TEAL_S]))
    story.append(Spacer(1, 5))
    story.append(
        Paragraph(
            f"Nota: confianza {meta['confidence']}% · complejidad estimada {meta['complexity'] or 'no capturada'}",
            STYLES["note"],
        )
    )
    return story


def _entity_overview_meta(model: dict[str, Any], entity: dict[str, Any], kind: str) -> dict[str, Any]:
    raw_class = _class_index(model).get(_entity_name(entity), {})
    source_path = _entity_source_path(entity, raw_class)
    source_line = _entity_source_line(entity, raw_class)
    methods = [str(item) for item in _as_list(entity.get("methods", []))]
    method_profiles = _as_list(entity.get("method_profiles", []))
    methods_by_parent = _methods_by_parent(model).get(_entity_name(entity), [])
    endpoints = [
        ep
        for ep in _as_list(model.get("endpoints", []))
        if isinstance(ep, dict) and _text(ep.get("controller"), "") in {_entity_name(entity), Path(source_path).stem}
    ]
    base_path = _base_path_for_class(raw_class) if kind == "controllers" else ""
    return {
        "raw_class": raw_class,
        "source_path": source_path,
        "source_line": source_line,
        "methods": methods,
        "method_profiles": method_profiles,
        "methods_by_parent": methods_by_parent,
        "endpoints": endpoints,
        "base_path": base_path,
        "dependencies": _entity_dependencies(model, _entity_name(entity)),
    }


def _entity_overview_header_story(
    meta: dict[str, Any], entity: dict[str, Any], kind: str, title_prefix: str
) -> list[Any]:
    return [
        *_heading(
            f"{title_prefix}: {_entity_name(entity) or 'Desconocido'}", _text(entity.get("summary"), ""), level=1
        ),
        _metric_cards(
            [
                ("Confianza", f"{_text(entity.get('confidence'), '0')}%", t("Puntuación heurística"), BLUE),
                (
                    t("Métodos"),
                    str(len(meta["methods"]) or len(meta["method_profiles"]) or len(meta["methods_by_parent"])),
                    t(LABEL_DETECTED_METHODS),
                    GREEN,
                ),
                (
                    "Fuente",
                    Path(meta["source_path"]).name if meta["source_path"] != NOT_CAPTURED else NOT_CAPTURED,
                    f"Línea {meta['source_line']}",
                    AMBER,
                ),
                (
                    "Rol",
                    _text(entity.get("role"), _kind_label(kind).capitalize()),
                    _text(entity.get("responsibility"), ""),
                    TEAL,
                ),
            ]
        ),
        Spacer(1, 4),
    ]


def _entity_overview_details_story(meta: dict[str, Any], entity: dict[str, Any]) -> list[Any]:
    # Build confidence breakdown string
    breakdown = entity.get("confidence_breakdown") or {}
    breakdown_parts: list[str] = []
    for factor, info in (breakdown.items() if isinstance(breakdown, dict) else []):
        if isinstance(info, dict) and info.get("reason"):
            pct = round(float(info.get("score", 0)) * 100)
            breakdown_parts.append(f"{info['reason']} ({pct}%)")
    confidence_detail = " · ".join(breakdown_parts) if breakdown_parts else t("Heurística de nombre/anotación/ubicación")
    # Detect if generated source
    is_generated = "generated-sources" in _text(meta["source_path"], "")
    generated_note = t(" [generado automáticamente]") if is_generated else ""
    # Detect Impl → Interface
    entity_name = _entity_name(entity)
    impl_note = ""
    if entity_name.endswith("Impl"):
        interface_name = entity_name[:-4]  # strip "Impl"
        impl_note = interface_name
    rows = [
        [t("Archivo"), meta["source_path"] + generated_note],
        [t("Línea"), str(meta["source_line"] or "?")],
        [
            "Anotaciones",
            ", ".join(_as_list(meta["raw_class"].get("annotations", [])))
            or ", ".join(_as_list(meta["raw_class"].get("annotations_raw", [])))
            or "-",
        ],
        ["Ruta base", meta["base_path"] or "-"],
        ["Dependencias", ", ".join(meta["dependencies"][:6]) or "-"],
        ["Endpoints usados", f"{len(meta['endpoints'])}" if meta["endpoints"] else "0"],
        [t("Pista de lectura"), _text(entity.get("reading_hint"), "")],
        ["Motivo confianza", confidence_detail],
    ]
    if impl_note:
        rows.insert(2, ["Implementa interfaz", impl_note])

    story = [
        _key_value_table(rows, [34 * mm, 136 * mm]),
        Spacer(1, 4),
    ]

    # Add enriched description if available
    description = entity.get("description", {}) or {}
    if description:
        # Add description summary
        if description.get("summary"):
            story.extend(
                [
                    Paragraph(t("<b>Descripción</b>"), STYLES["subsection"]),
                    Paragraph(_escape(description.get("summary", "")), STYLES["body"]),
                    Spacer(1, 4),
                ]
            )

        # Add responsibilities
        if description.get("responsibilities"):
            responsibilities = description.get("responsibilities", [])
            if responsibilities:
                story.extend(
                    [
                        Paragraph("<b>Responsabilidades</b>", STYLES["subsection"]),
                        Spacer(1, 2),
                        *_bullet_list(responsibilities[:5]),  # Top 5
                        Spacer(1, 4),
                    ]
                )

        # Add dependencies description
        if description.get("dependencies_description"):
            story.extend(
                [
                    Paragraph("<b>Dependencias</b>", STYLES["subsection"]),
                    Paragraph(_escape(description.get("dependencies_description", "")), STYLES["body"]),
                    Spacer(1, 4),
                ]
            )

        # Add complexity assessment with color coding
        if description.get("complexity_assessment"):
            complexity = description.get("complexity_assessment", "")
            complexity_color = ROSE if "Alta" in complexity else (AMBER if "Media" in complexity else GREEN)
            story.extend(
                [
                    Paragraph(t("<b>Evaluación de Complejidad</b>"), STYLES["subsection"]),
                    _pill_table([("Complejidad", complexity, complexity_color)]),
                    Spacer(1, 4),
                ]
            )

        # Add risks if any
        if description.get("risks"):
            risks = description.get("risks", [])
            if risks:
                story.extend(
                    [
                        Paragraph("<b>⚠️ Riesgos Identificados</b>", STYLES["subsection"]),
                        Spacer(1, 2),
                        *_bullet_list(risks),
                        Spacer(1, 4),
                    ]
                )

        # Add recommendations if any
        if description.get("recommendations"):
            recommendations = description.get("recommendations", [])
            if recommendations:
                story.extend(
                    [
                        Paragraph("<b>💡 Recomendaciones</b>", STYLES["subsection"]),
                        Spacer(1, 2),
                        *_bullet_list(recommendations),
                        Spacer(1, 4),
                    ]
                )

    story.extend(
        [
            Paragraph("Relaciones", STYLES["subsection"]),
            _flow_diagram(
                [_text(entity.get("role"), "Entidad"), t("Servicio/Repo"), "Respuesta", "Usuarios"],
                [BLUE_S, GREEN_S, AMBER_S, TEAL_S],
            ),
            Spacer(1, 4),
            *_code_block(
                _source_snippet(meta["source_path"], meta["source_line"]),
                f"Extracto fuente ({meta['source_path']}:{meta['source_line']})",
            ),
        ]
    )

    return story


def _entity_overview_methods_story(meta: dict[str, Any]) -> list[Any]:
    if not meta["methods"]:
        return []
    method_rows = []
    for idx, method in enumerate(meta["methods"][:8]):
        profile = (
            meta["method_profiles"][idx]
            if idx < len(meta["method_profiles"]) and isinstance(meta["method_profiles"][idx], dict)
            else {}
        )
        score_raw = profile.get("score", "")
        score_str = f"{float(score_raw) * 100:.0f}%" if score_raw not in ("", None) else "-"
        human = _humanize_method_name(method)
        explanation = _text(profile.get("explanation"), "")
        # Short explanation in italic under the human name (truncate to 60 chars)
        detail = explanation[:60] + "…" if len(explanation) > 60 else explanation
        label = f"{method}\n{human}" + (f"\n{detail}" if detail else "")
        intent = _text(profile.get("intent"), _method_intent_from_name(method))
        method_rows.append([label, intent, score_str])
    return [
        Paragraph(t(LABEL_DETECTED_METHODS), STYLES["subsection"]),
        _table([t("Método (descripción)"), t("Intención detectada"), "Peso"], method_rows, [72 * mm, 72 * mm, 26 * mm]),
    ]


def _entity_overview_endpoints_story(meta: dict[str, Any]) -> list[Any]:
    if not meta["endpoints"]:
        return []
    endpoint_rows = [
        [_text(ep.get("method"), ""), _text(ep.get("route"), ""), _text(ep.get("description"), "")]
        for ep in meta["endpoints"]
    ]
    return [
        Spacer(1, 4),
        Paragraph("Endpoints", STYLES["subsection"]),
        _table(["HTTP", t("Ruta"), t("Descripción")], endpoint_rows, [22 * mm, 54 * mm, 94 * mm]),
    ]


def _entity_overview_page(
    model: dict[str, Any],
    entity: dict[str, Any],
    kind: str,
    title_prefix: str,
    entity_insight: dict[str, Any] | None = None,
) -> list[Any]:
    meta = _entity_overview_meta(model, entity, kind)
    story: list[Any] = [PageBreak()]
    story.extend(_entity_overview_header_story(meta, entity, kind, title_prefix))
    if entity_insight:
        story.extend(_entity_insight_story(entity_insight))
    story.extend(_entity_overview_details_story(meta, entity))
    story.extend(_entity_overview_methods_story(meta))
    if kind == "controllers":
        story.extend(_entity_overview_endpoints_story(meta))
    return story


def _entity_group_story(
    model: dict[str, Any],
    summary_items: list[dict[str, Any]],
    kind: str,
    title: str,
    entity_insights: list[dict[str, Any]] | None = None,
) -> list[Any]:
    # Separate generated-source entities from hand-written ones
    hand_written = [
        i
        for i in summary_items
        if "generated-sources" not in _text(i.get("file"), "")
        and "target" not in _text(i.get("file"), "").replace("\\", "/").split("/")
    ]
    generated = [i for i in summary_items if i not in hand_written]

    if not summary_items:
        return [
            *_heading(title, "Sin datos capturados.", level=0),
            Paragraph(t("No se capturaron entidades para esta capa."), STYLES["body"]),
        ]

    display_items = hand_written if hand_written else summary_items
    note = (
        f"{len(generated)}" + t(" entidades adicionales generadas automáticamente (OpenAPI/target) excluidas del detalle.")
        if generated
        else ""
    )

    # Build insight lookup by entity name
    insights_by_name: dict[str, dict[str, Any]] = {
        i["name"]: i for i in (entity_insights or []) if isinstance(i, dict) and i.get("name")
    }

    story: list[Any] = [
        *_heading(title, f"Detalle de {len(display_items)} elemento(s) detectado(s). {note}".strip(), level=0)
    ]
    story.append(
        _table(
            ["Nombre", t("Archivo"), t("Línea"), t("Métodos"), "Confianza"],
            [
                [
                    _text(item.get("name"), ""),
                    Path(_text(item.get("file"), NOT_CAPTURED)).name,
                    _text(item.get("line"), "?"),
                    ", ".join([str(m) for m in _as_list(item.get("methods", []))][:4]) or NO_METHODS_DETECTED,
                    f"{round(float(item.get('confidence') or 0) * 100)}%",
                ]
                for item in display_items
            ],
            [42 * mm, 44 * mm, 16 * mm, 52 * mm, 16 * mm],
        )
    )
    story.append(Spacer(1, 5))
    # PDF27-05 poda: full per-entity pages only for entities with insight
    # or the first 10 of the group; the rest stay in the table above
    # ("ver modelo") instead of emitting entity+method pages each.
    _MAX_DETAILED_PER_GROUP = 10
    _detailed: list[dict[str, Any]] = []
    _deferred = 0
    for item in display_items:
        ei = insights_by_name.get(_text(item.get("name"), ""))
        if ei is not None or len(_detailed) < _MAX_DETAILED_PER_GROUP:
            _detailed.append(item)
        else:
            _deferred += 1
    for item in _detailed:
        ei = insights_by_name.get(_text(item.get("name"), ""))
        story.extend(_entity_overview_page(model, item, kind, title.rstrip("s"), ei))
        for method in _synthetic_methods(item)[:6]:
            story.extend(_method_page(model, item, method))
    if _deferred:
        story.append(
            Paragraph(
                t(f"{_deferred} entidad(es) adicional(es) en este grupo: ver en el modelo (tabla anterior)."),
                STYLES["body"],
            )
        )
        story.append(Spacer(1, 5))
    return story


_TECH_PURPOSE: dict[str, str] = {
    "Spring Boot": t("Framework principal de la aplicación"),
    "Apache Kafka": t("Mensajería / streaming de eventos"),
    "Azure": t("Servicios cloud Microsoft Azure"),
    "AWS SDK": t("Servicios cloud Amazon Web Services"),
    "GCP": t("Servicios cloud Google Cloud Platform"),
    "RabbitMQ": t("Mensajería AMQP"),
    "ActiveMQ": t("Mensajería JMS"),
    "Redis": t("Caché distribuida"),
    "Elasticsearch": t("Motor de búsqueda / analítica"),
    "MongoDB": t("Base de datos documental"),
    "PostgreSQL": t("Base de datos relacional"),
    "MySQL": t("Base de datos relacional"),
    "OpenAPI Generator": t("Generación de clientes/DTOs desde spec"),
    "Spring Security": t("Autenticación y autorización"),
    "Flyway": t("Migraciones de base de datos"),
    "Liquibase": t("Migraciones de base de datos"),
    "Spring Actuator": t("Métricas y health-checks"),
}


def _architecture_tech_table(overview: dict[str, Any]) -> Any:
    rows: list[list[str]] = [
        [overview["language"], t("Lenguaje de implementación"), "Detectado"],
        [overview["build_tool"], t("Herramienta de build"), "Detectado"],
    ]
    detected_names: set[str] = {overview["language"].lower(), (overview["build_tool"] or "").lower()}
    for fw in overview.get("frameworks", []):
        purpose = _TECH_PURPOSE.get(fw, "Biblioteca / framework")
        rows.append([fw, purpose, "Detectado"])
        detected_names.add(fw.lower())
    # Add expected/optional infra if not already detected
    optional_infra = [
        ("PostgreSQL", t("Base de datos relacional")),
        ("Redis", t("Caché distribuida")),
        ("Spring Security", t("Autenticación y autorización")),
    ]
    for name, purpose in optional_infra:
        if name.lower() not in detected_names:
            rows.append([name, purpose + " (si configurada)", t(LABEL_EXPECTED_OPTIONAL)])
    return _table([t("Tecnología"), t("Propósito"), "Origen"], rows, [40 * mm, 100 * mm, 42 * mm])


def _architecture_overview_story(summary: dict[str, Any]) -> list[Any]:
    architecture = summary["architecture"]
    overview = summary["overview"]
    return [
        *_heading(
            t("Parte 1: Vista general de arquitectura"),
            t("Cómo se organiza la aplicación y cómo fluye la petición principal."),
            level=0,
        ),
        *_heading(t("1.1 Arquitectura del sistema"), architecture["summary"], level=1),
        _flow_diagram(
            ["Cliente", t("Controlador"), t("Servicio"), t("Repositorio"), t("Base de datos")],
            [BLUE_S, BLUE_S, GREEN_S, AMBER_S, TEAL_S],
        ),
        Spacer(1, 4),
        _table(
            ["Capa", "Responsabilidad", "Rol visual"],
            [[layer["name"], layer["responsibility"], layer["visual_role"]] for layer in architecture["layers"]],
            [36 * mm, 108 * mm, 40 * mm],
        ),
        Spacer(1, 5),
        *_heading(
            t("1.2 Stack tecnológico"), t("Tecnologías detectadas o esperadas según la estructura del proyecto."), level=1
        ),
        _architecture_tech_table(overview),
        Spacer(1, 5),
        *_heading(t("1.3 Patrones de diseño"), t("Patrones que ayudan a leer el análisis con menos fricción."), level=1),
        *_bullet_list(
            [
                t("MVC: el controlador recibe la petición y delega la orquestación al servicio."),
                t("Patrón DTO: sep ara el contrato de transporte del modelo interno."),
                t("Patrón Repository: encapsula el acceso a datos."),
                t("Arquitectura por capas: ordena la aplicación por responsabilidades."),
            ]
        ),
        Spacer(1, 4),
        *_heading(t("1.4 Arquitectura de despliegue"), t("La ruta lógica desde desarrollo hasta producción."), level=1),
        _flow_diagram(["Desarrollo", "Preprod", t("Producción")], [GREEN_S, AMBER_S, ROSE_S]),
        Spacer(1, 4),
        *_bullet_list(
            [
                "Pipeline CI/CD: compilar → probar → empaquetar → desplegar.",
                t("Infraestructura: servidor de aplicaciones, base de datos, caché y observabilidad."),
                t("Estrategia de release: promover el mismo artefacto entre entornos."),
            ]
        ),
    ]


def _flows_story(model: dict[str, Any]) -> list[Any]:
    """
    Genera sección de análisis de flows entre capas.

    Muestra flujos de ejecución, violaciones de arquitectura,
    y diagramas de secuencia para flujos críticos.
    """
    flow_analysis = model.get("flow_analysis")
    if not flow_analysis:
        return []

    story: list[Any] = []

    # Título de sección
    story.extend(_heading(t("Análisis de Flujos"), "", level=1))
    story.append(Spacer(1, 6 * mm))

    # Introducción
    intro_text = t(
        "Este análisis identifica los flujos de ejecución entre capas arquitectónicas "
        "(Controller → Service → Repository) y detecta violaciones de separación de responsabilidades."
    )
    story.append(Paragraph(intro_text, STYLES["body"]))
    story.append(Spacer(1, 4 * mm))

    # Resumen del análisis
    summary = flow_analysis.get("summary", {})
    total_flows = summary.get("total_flows", 0)
    flows_with_violations = summary.get("flows_with_violations", 0)
    total_violations = summary.get("total_violations", 0)
    violation_rate = summary.get("violation_rate", 0)
    complexity_distribution = summary.get("complexity_distribution", {})

    # Tabla de resumen
    story.extend(_heading(t("Resumen"), "", level=2))
    story.append(Spacer(1, 3 * mm))

    summary_data = [
        [t("Métrica"), t("Valor")],
        [t("Total de flujos analizados"), str(total_flows)],
        [t("Flujos con violaciones"), str(flows_with_violations)],
        [t("Total de violaciones"), str(total_violations)],
        [t("Tasa de violación"), f"{violation_rate * 100:.1f}%"],
        [t("Flujos de complejidad alta"), str(complexity_distribution.get("Alta", 0))],
        [t("Flujos de complejidad media"), str(complexity_distribution.get("Media", 0))],
        [t("Flujos de complejidad baja"), str(complexity_distribution.get("Baja", 0))],
    ]

    summary_table = Table(summary_data, colWidths=[80 * mm, 60 * mm])
    summary_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), BLUE_S),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("ALIGN", (0, 0), (-1, 0), "LEFT"),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, 0), 9),
                ("BOTTOMPADDING", (0, 0), (-1, 0), 8),
                ("TOPPADDING", (0, 0), (-1, 0), 8),
                ("BACKGROUND", (0, 1), (-1, -1), colors.white),
                ("GRID", (0, 0), (-1, -1), 0.5, LIGHT),
                ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
                ("FONTSIZE", (0, 1), (-1, -1), 9),
                ("ALIGN", (1, 1), (1, -1), "CENTER"),
            ]
        )
    )
    story.append(summary_table)
    story.append(Spacer(1, 6 * mm))

    # Flujos críticos
    critical_flows = flow_analysis.get("critical_flows", [])
    if critical_flows:
        story.extend(_heading(t("Flujos Críticos"), "", level=2))
        story.append(Spacer(1, 3 * mm))

        critical_intro = t(
            "Los siguientes flujos requieren atención especial por su complejidad "
            "o por violar los principios de arquitectura en capas:"
        )
        story.append(Paragraph(critical_intro, STYLES["body"]))
        story.append(Spacer(1, 4 * mm))

        for idx, flow_data in enumerate(critical_flows[:10], 1):
            story.extend(_render_flow(flow_data, idx))
            story.append(Spacer(1, 4 * mm))

    # Tipos de violaciones
    violations_by_type = summary.get("violations_by_type", {})
    if violations_by_type and any(count > 0 for count in violations_by_type.values()):
        story.append(PageBreak())
        story.extend(_heading(t("Tipos de Violaciones Detectadas"), "", level=2))
        story.append(Spacer(1, 3 * mm))

        violation_labels = {
            "layer_skip": t("Salto de capas (Controller → Repository directo)"),
            "reverse_call": "Llamadas inversas (capa superior → inferior)",
            "wrong_order": t("Orden incorrecto de invocaciones"),
            "other": "Otras violaciones",
        }

        violations_data = [[t("Tipo de Violación"), "Ocurrencias"]]
        for vtype, count in violations_by_type.items():
            if count > 0:
                label = violation_labels.get(vtype, vtype)
                violations_data.append([label, str(count)])

        if len(violations_data) > 1:
            violations_table = Table(violations_data, colWidths=[120 * mm, 40 * mm])
            violations_table.setStyle(
                TableStyle(
                    [
                        ("BACKGROUND", (0, 0), (-1, 0), ROSE),
                        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                        ("ALIGN", (0, 0), (-1, 0), "LEFT"),
                        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                        ("FONTSIZE", (0, 0), (-1, 0), 9),
                        ("BOTTOMPADDING", (0, 0), (-1, 0), 8),
                        ("TOPPADDING", (0, 0), (-1, 0), 8),
                        ("BACKGROUND", (0, 1), (-1, -1), colors.white),
                        ("GRID", (0, 0), (-1, -1), 0.5, LIGHT),
                        ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
                        ("FONTSIZE", (0, 1), (-1, -1), 9),
                        ("ALIGN", (1, 1), (1, -1), "CENTER"),
                    ]
                )
            )
            story.append(violations_table)

    story.append(PageBreak())
    return story


def _render_flow(flow_data: dict[str, Any], index: int) -> list[Any]:
    """Renderiza un flujo individual con su diagrama de secuencia."""
    story: list[Any] = []

    name = flow_data.get("name", "Unknown")
    entry_point = flow_data.get("entry_point", "")
    steps = flow_data.get("steps", [])
    violations = flow_data.get("violations", [])
    complexity = flow_data.get("complexity", "Baja")

    # Título del flujo
    flow_title = f"Flujo {index}: {name}"
    story.extend(_heading(flow_title, "", level=3))
    story.append(Spacer(1, 2 * mm))

    # Entry point
    if entry_point:
        entry_text = f"<b>Entry Point:</b> {entry_point}"
        story.append(Paragraph(entry_text, STYLES["body"]))
        story.append(Spacer(1, 2 * mm))

    # Complejidad con color
    complexity_colors = {"Alta": ROSE, "Media": AMBER, "Baja": GREEN}
    complexity_color = complexity_colors.get(complexity, LIGHT)

    complexity_pill = Table([[f"Complejidad: {complexity}"]], colWidths=[50 * mm])
    complexity_pill.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), complexity_color),
                ("TEXTCOLOR", (0, 0), (-1, -1), colors.white),
                ("FONTNAME", (0, 0), (-1, -1), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 8),
                ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.append(complexity_pill)
    story.append(Spacer(1, 3 * mm))

    # Diagrama de secuencia (simplificado con tabla)
    if steps:
        sequence_data = [["#", "Clase", t("Método"), "Capa"]]
        for step in steps:
            sequence_data.append(
                [
                    str(step.get("order", 0) + 1),
                    _short_label(step.get("entity", ""), 30),
                    _short_label(step.get("method", ""), 30),
                    step.get("layer", "unknown"),
                ]
            )

        sequence_table = Table(sequence_data, colWidths=[10 * mm, 50 * mm, 50 * mm, 30 * mm])
        sequence_table.setStyle(
            TableStyle(
                [
                    ("BACKGROUND", (0, 0), (-1, 0), BLUE_S),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                    ("ALIGN", (0, 0), (-1, 0), "LEFT"),
                    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                    ("FONTSIZE", (0, 0), (-1, 0), 8),
                    ("BOTTOMPADDING", (0, 0), (-1, 0), 6),
                    ("TOPPADDING", (0, 0), (-1, 0), 6),
                    ("BACKGROUND", (0, 1), (-1, -1), colors.white),
                    ("GRID", (0, 0), (-1, -1), 0.5, LIGHT),
                    ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
                    ("FONTSIZE", (0, 1), (-1, -1), 8),
                    ("ALIGN", (0, 0), (0, -1), "CENTER"),
                ]
            )
        )
        story.append(sequence_table)
        story.append(Spacer(1, 3 * mm))

    # Violaciones
    if violations:
        story.append(Paragraph("<b>⚠️ Violaciones Detectadas:</b>", STYLES["body"]))
        story.append(Spacer(1, 2 * mm))

        for violation in violations:
            bullet = ListItem(Paragraph(violation, STYLES["body"]), bulletColor=ROSE, value="")
            story.append(bullet)

        story.append(Spacer(1, 2 * mm))

    return story


def _charts_story(model: dict[str, Any]) -> list[Any]:
    entities = model["entities"]
    return [
        *_heading(
            t("Gráficos y visualizaciones"), t("Los gráficos resumen densidad, distribución y confianza de lectura."), level=0
        ),
        *_architecture_mermaid_story(model),
        Spacer(1, 5),
        *_pie_chart(entities),
        Spacer(1, 6),
        *_bar_chart(model),
    ]


def _architecture_mermaid_story(model: dict[str, Any]) -> list[Any]:
    """Renderiza el grafo de llamadas como Mermaid->PNG para embeber en PDF.

    Si el servicio externo no está disponible o no hay grafo suficiente,
    usa un fallback textual para no bloquear la generación del PDF.
    """
    mermaid = _build_architecture_mermaid(model)
    if not mermaid:
        return []

    png_bytes, render_source = _render_mermaid_png(mermaid)
    if not png_bytes:
        return [
            Paragraph(t("Diagrama de arquitectura (Mermaid)"), STYLES["subsection"]),
            Paragraph(
                t("No fue posible renderizar la imagen del diagrama en este entorno; se mantiene el resto del informe."),
                STYLES["note"],
            ),
            *_code_block(mermaid, t("Fallback textual del diagrama Mermaid"), max_lines=70, lang="text"),
        ]

    image = Image(BytesIO(png_bytes))
    max_width = 170 * mm
    max_height = 95 * mm
    scale = min(max_width / float(image.imageWidth), max_height / float(image.imageHeight))
    image.drawWidth = float(image.imageWidth) * scale
    image.drawHeight = float(image.imageHeight) * scale
    image.hAlign = "LEFT"

    return [
        Paragraph(t("Diagrama de arquitectura (Mermaid)"), STYLES["subsection"]),
        Paragraph(
            f"Renderizado con: {render_source}.",
            STYLES["note"],
        ),
        image,
    ]


def _build_architecture_mermaid(model: dict[str, Any]) -> str:
    calls = [c for c in _as_list(model.get("relations", {}).get("calls", [])) if isinstance(c, dict)]
    if not calls:
        return ""

    layer_of: dict[str, str] = {}
    for item in _as_list(model.get("entities", {}).get("controllers", [])):
        if isinstance(item, dict):
            layer_of[_text(item.get("name"), "")] = "ctrl"
    for item in _as_list(model.get("entities", {}).get("services", [])):
        if isinstance(item, dict):
            layer_of[_text(item.get("name"), "")] = "svc"
    for item in _as_list(model.get("entities", {}).get("repositories", [])):
        if isinstance(item, dict):
            layer_of[_text(item.get("name"), "")] = "repo"

    degree: dict[str, int] = {}
    for call in calls:
        src = _text(call.get("from"), "")
        dst = _text(call.get("to"), "")
        if not src or not dst:
            continue
        if src not in layer_of or dst not in layer_of:
            continue
        degree[src] = degree.get(src, 0) + 1
        degree[dst] = degree.get(dst, 0) + 1
    if not degree:
        return ""

    top_nodes = {name for name, _ in sorted(degree.items(), key=lambda kv: kv[1], reverse=True)[:20]}

    seen: set[str] = set()
    edges: list[tuple[str, str]] = []
    for call in calls:
        src = _text(call.get("from"), "")
        dst = _text(call.get("to"), "")
        if src not in top_nodes or dst not in top_nodes:
            continue
        key = f"{src}->{dst}"
        if key in seen:
            continue
        seen.add(key)
        edges.append((src, dst))
        if len(edges) >= 30:
            break
    if not edges:
        return ""

    used_nodes: set[str] = set()
    for src, dst in edges:
        used_nodes.add(src)
        used_nodes.add(dst)

    def _node_id(name: str) -> str:
        return "n" + re.sub(r"\W", "_", name)

    lines = ["flowchart LR"]
    for node in sorted(used_nodes):
        layer = layer_of.get(node, "svc")
        label = _short_label(node, limit=24)
        node_id = _node_id(node)
        if layer == "repo":
            lines.append(f"  {node_id}[({label})]:::{layer}")
        else:
            lines.append(f"  {node_id}[{label}]:::{layer}")
    for src, dst in edges:
        lines.append(f"  {_node_id(src)} --> {_node_id(dst)}")
    lines.append("  classDef ctrl fill:#3b82f6,stroke:#1d4ed8,color:#fff")
    lines.append("  classDef svc fill:#8b5cf6,stroke:#6d28d9,color:#fff")
    lines.append("  classDef repo fill:#10b981,stroke:#047857,color:#fff")
    return "\n".join(lines)


def _render_mermaid_png(mermaid_source: str) -> tuple[bytes | None, str]:
    """Render strategy: mmdc local -> mermaid.ink remoto -> fallback textual.

    Returns:
      (png_bytes, source_label)
      - source_label: "mmdc", "mermaid.ink" o "fallback"
    """
    if not mermaid_source.strip():
        return None, "fallback"

    local_png = _render_mermaid_png_with_mmdc(mermaid_source)
    if local_png:
        return local_png, "mmdc"

    remote_png = _render_mermaid_png_with_mermaid_ink(mermaid_source)
    if remote_png:
        return remote_png, "mermaid.ink"

    return None, "fallback"


def _render_mermaid_png_with_mmdc(mermaid_source: str) -> bytes | None:
    mmdc = shutil.which("mmdc")
    if not mmdc:
        return None

    try:
        with tempfile.TemporaryDirectory(prefix="apkg_mermaid_") as tmp:
            in_path = Path(tmp) / "diagram.mmd"
            out_path = Path(tmp) / "diagram.png"
            in_path.write_text(mermaid_source, encoding="utf-8")
            result = subprocess.run(
                [mmdc, "-i", str(in_path), "-o", str(out_path), "-b", "transparent"],
                capture_output=True,
                text=True,
                timeout=20,
                check=False,
            )
            if result.returncode != 0 or not out_path.is_file():
                return None
            data = out_path.read_bytes()
            if data.startswith(b"\x89PNG"):
                return data
    except (OSError, subprocess.SubprocessError):
        return None
    return None


def _render_mermaid_png_with_mermaid_ink(mermaid_source: str) -> bytes | None:
    # SEC-16: never send diagram source to a third party by default.
    # The mermaid.ink fallback is opt-in via APKG_ALLOW_MERMAID_INK=1.
    import os as _os

    if _os.environ.get("APKG_ALLOW_MERMAID_INK", "").strip().lower() not in {"1", "true", "yes"}:
        return None
    payload = base64.urlsafe_b64encode(mermaid_source.encode("utf-8")).decode("ascii").rstrip("=")
    url = f"https://mermaid.ink/img/{payload}"
    try:
        with urlopen(url, timeout=8) as response:
            data = response.read()
        if data.startswith(b"\x89PNG"):
            return data
    except OSError:
        return None
    return None


def _configuration_story(model: dict[str, Any]) -> list[Any]:
    root = _project_root(model)
    found_paths: list[str] = []
    if root is not None:
        for pattern in [
            "application.properties",
            "application.yml",
            "pom.xml",
            "Dockerfile",
            "application-dev.properties",
            "application-prod.properties",
        ]:
            for path in root.rglob(pattern):
                found_paths.append(str(path))
    found_paths = sorted(set(found_paths))
    rows = [[Path(p).name, p, "Detectado" if Path(p).is_file() else "No encontrado"] for p in found_paths[:8]]
    if not rows:
        rows = [["application.properties", t("Sin archivo de configuración capturado"), "N/A"]]

    story: list[Any] = [
        *_heading(
            t("Parte 4: Configuración y despliegue"), t("Configuración, ejecución y despliegue de la aplicación."), level=0
        ),
        *_heading(t("4.1 Archivos de configuración"), t("Archivos que definen base de datos, seguridad y logging."), level=1),
        _table([t("Archivo"), t("Ruta"), t("Estado")], rows, [36 * mm, 110 * mm, 30 * mm]),
        Spacer(1, 5),
    ]

    # Muestra el contenido real de los archivos de propiedades
    for path_str in found_paths:
        path = Path(path_str)
        if path.is_file() and path.suffix in (".properties", ".yml", ".yaml"):
            try:
                content = path.read_text(encoding="utf-8", errors="ignore")
                if content.strip():
                    masked = re.sub(
                        r"(password|secret|key|token)\s*[=:]\s*\S+",
                        r"\1=***",
                        content,
                        flags=re.IGNORECASE,
                    )
                    story.extend(_code_block(masked[:1800], f"Contenido de {path.name}"))
            except OSError:
                pass

    story.extend(
        [
            *_heading(t("4.2 Variables de entorno"), t("Configuración sensible que debe salir del código fuente."), level=1),
            _table(
                ["Variable", t("Descripción"), "Ejemplo"],
                [
                    ["DB_HOST", t("Servidor de base de datos"), "localhost"],
                    ["DB_PORT", t("Puerto de la base de datos"), "5432"],
                    ["DB_NAME", t("Nombre de la base de datos"), "myapp_db"],
                    ["DB_USER", t("Usuario de la base de datos"), "postgres"],
                    ["DB_PASSWORD", t("Contraseña (usar gestor de secretos)"), "***"],
                    ["SPRING_PROFILES_ACTIVE", t("Perfil activo de Spring"), "prod"],
                    ["JWT_SECRET", "Clave secreta JWT (si aplica)", "***"],
                    ["REDIS_HOST", t("Dirección de Redis (si aplica)"), "localhost"],
                ],
                [52 * mm, 78 * mm, 48 * mm],
            ),
            Spacer(1, 4),
            *_heading(t("4.3 Ejecución local"), t("Pasos para levantar el sistema localmente."), level=1),
            *_bullet_list(
                [
                    "1. Instala Java (11+) y Maven (3.6+).",
                    t("2. Configura la base de datos y actualiza application.properties."),
                    "3. mvn clean install",
                    "4. mvn spring-boot:run",
                    "5. Accede a http://localhost:8080",
                ]
            ),
            Spacer(1, 4),
            *_heading("4.4 Despliegue", t("Estrategia de promoción entre entornos."), level=1),
            _flow_diagram(["Desarrollo", "CI/CD", "Preprod", t("Producción")], [BLUE_S, GREEN_S, AMBER_S, TEAL_S]),
            Spacer(1, 4),
            *_bullet_list(
                [
                    t("Usar variables de entorno para todos los secretos."),
                    t("No incluir credenciales en el repositorio de código."),
                    t("Activar el perfil de Spring correcto: -Dspring.profiles.active=prod"),
                    t("Usar Docker para garantizar la reproducibilidad del entorno."),
                ]
            ),
        ]
    )
    return story


def _testing_story(model: dict[str, Any]) -> list[Any]:
    root = _project_root(model)
    tests_found = []
    if root is not None:
        for pattern in ["*Test.java", "*Tests.java", "test_*.py", "*_test.py"]:
            tests_found.extend(root.rglob(pattern))
    tests_found = sorted({str(path) for path in tests_found})
    return [
        *_heading(t("Parte 5: Pruebas y calidad"), t("Cobertura, regresión y validación de calidad."), level=0),
        *_heading(t("5.1 Estrategia de pruebas"), t("Qué tipos de pruebas conviene buscar primero."), level=1),
        _table(
            ["Tipo", t("Por qué importa")],
            [
                ["Pruebas unitarias", t("Verifican la lógica aislada.")],
                [t("Pruebas de integración"), t("Validan colaboración entre piezas.")],
                [t("Pruebas de regresión (golden)"), t("Detectan cambios de salida.")],
                [t("Análisis de seguridad"), t("Revisan dependencias y puntos de ataque.")],
            ],
            [52 * mm, 118 * mm],
        ),
        Spacer(1, 5),
        *_heading(t("5.2 Calidad del código"), t("Señales de calidad observables en el análisis."), level=1),
        *_bullet_list(
            [
                t("Archivos con pruebas detectados: ") + str(len(tests_found)),
                t("Usa el score de confianza como pista de priorización, no como verdad absoluta."),
                t("Combina este PDF con el resumen JSON para consumo automático."),
            ]
        ),
        Spacer(1, 4),
        *_heading(t("5.3 Ejecución de pruebas"), t("Comandos habituales para validar el proyecto."), level=1),
        *_bullet_list(
            ["mvn test", "mvn -DskipTests package", t("Usa tu pipeline de CI para imponer puertas de calidad.")]
        ),
    ]


def _onboarding_story(summary: dict[str, Any]) -> list[Any]:
    overview = summary["overview"]
    story: list[Any] = [
        *_heading(t("Parte 6: Guía de incorporación"), t("Qué leer primero para entrar al proyecto con contexto."), level=0),
        *_heading("6.1 Primera semana", t("Ruta recomendada para los primeros días."), level=1),
        *_bullet_list(
            [
                t("Días 1-2: lee las secciones de arquitectura y comunicación de este PDF."),
                t("Días 3-4: inspecciona los controladores, servicios y repositorios detallados."),
                t("Día 5: toma una tarea pequeña y sigue el flujo de extremo a extremo."),
            ]
        ),
        Spacer(1, 4),
        *_heading("6.2 Comandos habituales", t("Los comandos que el equipo repite más."), level=1),
        _table(
            ["Comando", t("Descripción")],
            [
                ["mvn clean install", t("Compila y empaqueta el proyecto desde cero.")],
                ["mvn test", t("Ejecuta la suite de pruebas unitarias e integración.")],
                ["mvn spring-boot:run", t("Levanta la aplicación en modo desarrollo.")],
                ["mvn package -DskipTests", t("Genera el JAR sin ejecutar pruebas.")],
                ["mvn dependency:tree", t("Muestra el árbol de dependencias del proyecto.")],
                ["apkg analyze <proyecto> --out <dir>", t("Regenera este informe APKG.")],
            ],
            [72 * mm, 108 * mm],
        ),
        Spacer(1, 4),
        *_heading(t("6.3 Flujo de desarrollo"), t("Cómo conectar ramas, revisiones y despliegue."), level=1),
        *_bullet_list(
            [
                t("Crea una rama de funcionalidad antes de modificar comportamiento existente."),
                t("Usa commits pequeños y descriptivos (ej.: feat: add user endpoint)."),
                t("Abre un Pull Request y solicita revisión de código al equipo."),
                t("Conserva el PDF y el resumen JSON juntos para las revisiones."),
            ]
        ),
        Spacer(1, 4),
        *_heading(t("6.4 Depuración"), t("Cómo localizar y resolver problemas frecuentes."), level=1),
        *_bullet_list(
            [
                t("Activa el logging DEBUG: logging.level.root=DEBUG en application.properties"),
                "Para Spring Security: logging.level.org.springframework.security=DEBUG",
                t("Usa /actuator/health y /actuator/env para inspeccionar el estado del runtime."),
                t("Configura el IDE para pausar en excepciones no controladas (Exception Breakpoints)."),
                "Consola H2 (si BD en memoria): http://localhost:8080/h2-console",
                "Depurador remoto: mvn spring-boot:run -Dspring-boot.run.jvmArguments=-agentlib:jdwp,transport=dt_socket,server=y,suspend=n,address=5005",
            ]
        ),
        Spacer(1, 4),
        *_heading("6.5 Tareas comunes", t("Operaciones que el equipo repite habitualmente."), level=1),
        _table(
            ["Tarea", "Pasos resumidos"],
            [
                [
                    t("Añadir endpoint"),
                    t("1. Método en @RestController  2. @GetMapping/@PostMapping  3. Lógica en @Service  4. Test"),
                ],
                [t("Añadir entidad BD"), "1. Clase @Entity  2. JpaRepository  3. @Service  4. @RestController  5. DTO"],
                [
                    "Modificar esquema BD",
                    t("1. Modifica @Entity  2. Script de migración  3. Rebuild  4. Verifica con /actuator"),
                ],
                [t("Añadir test"), "1. Crea *Test.java  2. @SpringBootTest o @WebMvcTest  3. @Test  4. mvn test"],
                ["Desplegar", "1. mvn package  2. Docker build  3. Push al registry  4. Deploy  5. /actuator/health"],
                [
                    "Depurar 404",
                    t("1. Verifica ruta en @RequestMapping  2. Comprueba filtros de seguridad  3. Revisa logs"),
                ],
            ],
            [45 * mm, 133 * mm],
        ),
        Spacer(1, 4),
        *_heading("6.6 Obtener ayuda", t("Recursos para no quedarse bloqueado."), level=1),
        *_bullet_list(
            [
                t("Documentación oficial Spring Boot: https://spring.io/guides"),
                "Spring Security: https://docs.spring.io/spring-security/reference/",
                "JPA / Hibernate: https://docs.jboss.org/hibernate/orm/current/userguide/html_single/",
                "Stack Overflow: busca '[spring-boot] tu-problema'",
                "Genera Javadoc: mvn javadoc:javadoc",
                t("Revisa el README, CONTRIBUTING.md y el historial de commits del proyecto."),
            ]
        ),
        Spacer(1, 4),
        Paragraph(_escape(t("Foco del proyecto: ") + str(overview['summary'])), STYLES["body"]),
    ]
    return story


def _appendices_story(summary: dict[str, Any], model: dict[str, Any]) -> list[Any]:
    communications = summary["communications"]
    glossary = summary["glossary"]
    traceability = summary["traceability"]
    risks = summary["risks"]
    root = _project_root(model)
    java_files: list[Path] = []
    config_files: list[Path] = []
    if root is not None:
        for path in sorted(root.rglob("*.java"))[:6]:
            java_files.append(path)
        for pattern in (
            "application.properties",
            "application.yml",
            "application-dev.properties",
            "application-prod.properties",
        ):
            for path in root.rglob(pattern):
                if path not in config_files:
                    config_files.append(path)

    endpoint_rows = [
        [item["method"], item["route"], item["controller"], item.get("description", "")]
        for item in communications["endpoints"][:12]
    ]

    story: list[Any] = [
        *_heading(t("Parte 7: Apéndices"), t("Material de referencia para profundizar y compartir con el equipo."), level=0),
        *_heading(t("A. Referencia de endpoints de la API"), t("Superficie pública resumida."), level=1),
        _table(
            [t("Método"), t("Ruta"), t("Controlador"), t("Descripción")],
            endpoint_rows or [["-", "Sin endpoints capturados", "-", "-"]],
            [18 * mm, 50 * mm, 42 * mm, 70 * mm],
        ),
        Spacer(1, 5),
    ]

    # B. Código fuente completo de las clases Java
    story.extend(
        [*_heading(t("B. Código fuente de las clases principales"), t("Clases Java detectadas en el proyecto."), level=1)]
    )
    if java_files:
        for java_path in java_files:
            try:
                content = java_path.read_text(encoding="utf-8", errors="ignore")
                snippet = content[:2500]
                if len(content) > 2500:
                    snippet += f"\n... ({len(content) - 2500} caracteres adicionales)"
                story.extend(_code_block(snippet, f"{java_path.name}"))
            except OSError:
                story.append(Paragraph(f"No se pudo leer {java_path.name}.", STYLES["note"]))
    else:
        story.append(Paragraph("No se detectaron archivos Java accesibles.", STYLES["body"]))
    story.append(Spacer(1, 5))

    # C. Archivos de configuración
    story.extend(
        [*_heading(t("C. Archivos de configuración"), t("Contenido de los archivos de configuración detectados."), level=1)]
    )
    if config_files:
        for cfg in config_files[:3]:
            try:
                content = cfg.read_text(encoding="utf-8", errors="ignore")
                masked = re.sub(
                    r"(password|secret|key|token)\s*[=:]\s*\S+",
                    r"\1=***",
                    content,
                    flags=re.IGNORECASE,
                )
                story.extend(_code_block(masked[:1500], f"{cfg.name}"))
            except OSError:
                pass
    else:
        story.append(Paragraph(t("No se encontraron archivos de configuración accesibles."), STYLES["body"]))
    story.append(Spacer(1, 5))

    # D. Glosario
    story.extend(
        [
            *_heading("D. Glosario", t("Términos para leer el informe sin fricción."), level=1),
            _table(
                [t("Término"), t("Definición"), t("Por qué importa")],
                [[item["term"], item["definition"], item["why_it_matters"]] for item in glossary],
                [28 * mm, 86 * mm, 66 * mm],
            ),
            Spacer(1, 5),
            *_heading("E. Trazabilidad", t("Auditoría del documento y vínculo con el análisis."), level=1),
            _table(
                [t("Campo"), t("Valor")],
                [
                    [t("Generado el"), traceability["generated_at"]],
                    [t("Versión de APKG"), traceability["apkg_version"]],
                    [t("Modelo fuente"), traceability["source_model"]],
                    [t("Fidelidad"), traceability["fidelity"]],
                ],
                [40 * mm, 132 * mm],
            ),
            Spacer(1, 5),
            *_heading(t("F. Riesgos y límites del análisis"), t("Qué conviene verificar manualmente."), level=1),
            _table(
                ["Tema", "Detalle"],
                [[item["topic"], item["detail"]] for item in risks],
                [42 * mm, 130 * mm],
            ),
        ]
    )
    return story


def _data_models_story(model: dict[str, Any], summary: dict[str, Any]) -> list[Any]:
    """Secci\u00f3n 2.4 \u2014 Modelos de datos, relaciones entre entidades y DTOs."""
    entities = summary["entities"]
    calls = _as_list(model.get("relations", {}).get("calls", []))
    dtos = _as_list(entities.get("dtos", []))

    # Tabla de tipos de entidad
    entity_rows: list[list[str]] = []
    for kind in ("controllers", "services", "repositories", "dtos", "events"):
        items = _as_list(entities.get(kind, []))
        if items:
            names = ", ".join(str(i.get("name", "")) for i in items[:4])
            entity_rows.append([_kind_title(kind), str(len(items)), names])
    if not entity_rows:
        entity_rows = [["Sin datos detectados", "0", ""]]

    story: list[Any] = [
        *_heading(
            t("2.4 Modelos de datos y DTOs"), t("Entidades detectadas, relaciones y contratos de transferencia."), level=1
        ),
        *_heading(t("Inventario de tipos de entidad"), "", level=2),
        _table(["Tipo", "Cantidad", "Nombres detectados"], entity_rows, [35 * mm, 20 * mm, 123 * mm]),
        Spacer(1, 5),
    ]

    # Diagrama de relaciones de llamada
    if calls:
        story.extend(
            [
                *_heading(
                    "Relaciones entre componentes",
                    t("Grafo de llamadas extra\u00eddo del an\u00e1lisis est\u00e1tico."),
                    level=2,
                ),
                _table(
                    ["Componente origen", "Componente destino", "Tipo"],
                    [
                        [c.get("from", ""), c.get("to", ""), t("Llamada directa / inyecci\u00f3n")]
                        for c in calls
                        if isinstance(c, dict)
                    ],
                    [60 * mm, 60 * mm, 58 * mm],
                ),
                Spacer(1, 4),
            ]
        )
        # Construye un flujo visual único con los nodos del grafo
        unique_nodes: list[str] = []
        for c in calls:
            if isinstance(c, dict):
                for key in ("from", "to"):
                    node = str(c.get(key, "")).strip()
                    if node and node not in unique_nodes:
                        unique_nodes.append(node)
        if unique_nodes:
            palette = [BLUE_S, GREEN_S, AMBER_S, TEAL_S, ROSE_S]
            colors_for_nodes = [palette[i % len(palette)] for i in range(len(unique_nodes[:6]))]
            story.extend([_flow_diagram(unique_nodes[:6], colors_for_nodes), Spacer(1, 5)])

    # DTOs
    story.extend([*_heading("Data Transfer Objects (DTOs)", t("Contratos de transporte entre capas."), level=2)])
    if dtos:
        for dto in dtos[:8]:
            name = _text(dto.get("name"), "Desconocido")
            summary_text = _text(dto.get("summary"), t("Sin descripci\u00f3n disponible."))
            methods = _as_list(dto.get("methods", []))
            story.append(Paragraph(f"<b>{_escape(name)}</b>: {_escape(summary_text)}", STYLES["body"]))
            if methods:
                story.extend(_bullet_list([f"M\u00e9todo/campo: {m}" for m in methods[:6]]))
            story.append(Spacer(1, 3))
    else:
        story.append(
            Paragraph(
                t("No se detectaron DTOs en este proyecto. Los controladores pueden estar usando entidades directamente."),
                STYLES["body"],
            )
        )

    # PDF27-03: bounded ERD/UML view over the same real entities. The
    # static model carries names/kinds/methods only (no columns), so the
    # diagram lists classes and their methods; fields are never invented
    # and the class count is capped with a declared remainder.
    class_rows: list[list[str]] = []
    for kind in ("controllers", "services", "repositories", "dtos", "events"):
        for item in _as_list(entities.get(kind, [])):
            if not isinstance(item, dict):
                continue
            methods = _as_list(item.get("methods", []))
            class_rows.append(
                [
                    _text(item.get("name"), "Desconocido"),
                    _kind_title(kind),
                    ", ".join(str(m) for m in methods[:6]),
                ]
            )
    story.extend(
        [
            Spacer(1, 4),
            *_heading(
                t("ERD/UML acotado por módulo"),
                t("Clases reales detectadas con sus métodos; sin columnas inventadas."),
                level=2,
            ),
        ]
    )
    if class_rows:
        capped = class_rows[:25]
        story.append(_table(["Clase", "Tipo", "Métodos"], capped, [62 * mm, 32 * mm, 84 * mm]))
        if len(class_rows) > 25:
            story.append(
                Paragraph(
                    _escape(
                        t(
                            "Mostradas 25 de {total} clases; el resto completo está en model.json."
                        ).format(total=len(class_rows))
                    ),
                    STYLES["note"],
                )
            )
    else:
        story.append(
            Paragraph(_escape(t("Sin datos: no se detectaron clases para el diagrama.")), STYLES["body"])
        )
    story.append(Spacer(1, 3))

    story.extend(
        [
            Spacer(1, 4),
            Paragraph(
                t(
                    "Nota: El an\u00e1lisis est\u00e1tico no extrae los campos individuales (@Column, @Id). "
                    "Para un ERD completo usa spring.jpa.properties.javax.persistence.schema-generation o "
                    "una herramienta como Flyway o Liquibase."
                ),
                STYLES["note"],
            ),
        ]
    )
    return story


def _exception_handling_story(model: dict[str, Any]) -> list[Any]:
    """Parte 2.5 — Detección de excepciones personalizadas y tabla de referencia HTTP."""
    root = _project_root(model)
    exception_classes: list[tuple[str, str]] = []
    advice_classes: list[str] = []

    if root is not None:
        for java_file in sorted(root.rglob("*.java")):
            try:
                text = java_file.read_text(encoding="utf-8", errors="ignore")
                stem = java_file.stem
                if "ControllerAdvice" in text or "ExceptionHandler" in text:
                    if stem not in advice_classes:
                        advice_classes.append(stem)
                if stem.endswith("Exception"):
                    http_status = "500 Internal Error"
                    if "NotFound" in stem:
                        http_status = "404 Not Found"
                    elif any(k in stem for k in ("Unauthorized", "Auth")):
                        http_status = "401 Unauthorized"
                    elif any(k in stem for k in ("Forbidden", "Access")):
                        http_status = "403 Forbidden"
                    elif any(k in stem for k in ("BadRequest", "Invalid", "Validation")):
                        http_status = "400 Bad Request"
                    elif any(k in stem for k in ("Conflict", "Duplicate", "Exists")):
                        http_status = "409 Conflict"
                    exception_classes.append((stem, http_status))
            except OSError:
                pass

    story: list[Any] = [
        *_heading(
            t("2.5 Gestión de excepciones"), t("Clases de excepción detectadas y estrategia de errores HTTP."), level=1
        ),
    ]
    if advice_classes:
        story.extend(
            [
                Paragraph(t("Manejadores globales de errores (@ControllerAdvice):"), STYLES["subsection"]),
                *_bullet_list(advice_classes),
                Spacer(1, 4),
            ]
        )
    if exception_classes:
        story.extend(
            [
                Paragraph("Excepciones personalizadas detectadas:", STYLES["subsection"]),
                _table(
                    [t("Excepción"), "HTTP Status inferido"],
                    [[cls, status] for cls, status in exception_classes[:12]],
                    [95 * mm, 83 * mm],
                ),
                Spacer(1, 4),
            ]
        )
    else:
        story.extend(
            [
                Paragraph(t("No se detectaron clases de excepción personalizadas en el árbol fuente."), STYLES["body"]),
                Spacer(1, 3),
            ]
        )
    story.extend(
        [
            *_heading(t("Tabla de referencia de códigos HTTP"), "", level=2),
            _table(
                [t("Código"), "Tipo", t("Cuándo usarlo")],
                [
                    ["200 OK", t("Éxito"), t("La operación se completó correctamente.")],
                    ["201 Created", t("Creación"), "Un nuevo recurso fue creado."],
                    ["204 No Content", t("Eliminación / vacío"), t("Operación correcta sin cuerpo en la respuesta.")],
                    ["400 Bad Request", t("Validación"), t("La entrada del cliente es inválida o malformada.")],
                    ["401 Unauthorized", t("Autenticación"), t("Token ausente, inválido o expirado.")],
                    ["403 Forbidden", t("Autorización"), "El usuario autenticado no tiene permisos."],
                    ["404 Not Found", "Recurso", "El recurso solicitado no existe."],
                    ["409 Conflict", "Integridad", "Estado inconsistente o recurso duplicado."],
                    ["422 Unprocessable", t("Semántica"), t("Datos bien formados pero semánticamente inválidos.")],
                    ["500 Internal Error", "Sistema", t("Error inesperado en el servidor.")],
                    ["503 Service Unavail.", "Disponibilidad", t("El servicio está temporalmente fuera de línea.")],
                ],
                [30 * mm, 40 * mm, 108 * mm],
            ),
        ]
    )
    return story


def _data_flows_story(model: dict[str, Any], summary: dict[str, Any]) -> list[Any]:
    """Parte 3 — Flujos de datos, casos de uso y comunicación entre servicios."""
    _ = summary  # reservado para extensiones futuras
    endpoints = model.get("endpoints", [])
    calls = _as_list(model.get("relations", {}).get("calls", []))

    story: list[Any] = [
        *_heading(
            t("Parte 3: Flujos de datos y comunicación"),
            t("Cómo circulan los datos entre capas y casos de uso principales."),
            level=0,
        ),
        *_heading(
            t("3.1 Casos de uso principales"),
            t("Flujos de extremo a extremo inferidos de los endpoints detectados."),
            level=1,
        ),
    ]

    if endpoints:
        for ep in endpoints[:6]:
            method = _text(ep.get("method"), "GET")
            route = _text(ep.get("route"), "/")
            controller = _text(ep.get("controller"), t("Controlador"))
            route_short = route.rstrip("/").split("/")[-1].replace("{", "").replace("}", "")
            label = f"{method} {route_short or route}"
            if method == "POST":
                steps = [
                    t("1. El cliente envía ") + f"{method} {route}" + t(" con el cuerpo de la petición."),
                    f"2. {controller}" + t(" recibe y valida el formato de entrada."),
                    t("3. El servicio aplica las reglas de negocio."),
                    t("4. El repositorio persiste los datos en la base de datos."),
                    t("5. Se devuelve HTTP 201 Created con el recurso creado."),
                ]
            elif method == "DELETE":
                steps = [
                    t("1. El cliente envía ") + f"{method} {route}.",
                    f"2. {controller}" + t(" verifica identidad y autorización."),
                    t("3. El servicio verifica la existencia del recurso."),
                    t("4. El repositorio elimina el registro."),
                    "5. Se devuelve HTTP 204 No Content.",
                ]
            elif method in ("PUT", "PATCH"):
                steps = [
                    t("1. El cliente envía ") + f"{method} {route}" + t(" con los cambios."),
                    f"2. {controller}" + t(" valida los datos de entrada."),
                    t("3. El servicio carga la entidad actual y aplica los cambios."),
                    t("4. El repositorio actualiza el registro en la base de datos."),
                    t("5. Se devuelve el recurso actualizado con HTTP 200."),
                ]
            else:
                steps = [
                    t("1. El cliente envía ") + f"{method} {route}.",
                    f"2. {controller}" + t(" extrae los parámetros de la petición."),
                    t("3. El servicio consulta el repositorio (o caché si aplica)."),
                    t("4. El repositorio ejecuta la consulta en la base de datos."),
                    t("5. El servicio mapea la entidad a DTO y devuelve HTTP 200."),
                ]
            story.extend(
                [
                    *_heading(label, f"{method} {route} \u2192 {controller}", level=2),
                    _flow_diagram(
                        ["Cliente", controller[:18], t("Servicio"), t("Repositorio"), "BD"],
                        [BLUE_S, BLUE_S, GREEN_S, AMBER_S, TEAL_S],
                    ),
                    Spacer(1, 4),
                    *_bullet_list(steps),
                    Spacer(1, 4),
                ]
            )
    else:
        story.append(Paragraph(t("No se detectaron endpoints para construir casos de uso."), STYLES["body"]))

    story.extend(
        [
            Spacer(1, 4),
            *_heading(
                t("3.2 Ciclo de vida de la petición"), t("Fases internas por las que pasa cada petición HTTP."), level=1
            ),
            _flow_diagram(
                ["HTTP", "Filtros", "Controller", "Service", "Repository", "BD"],
                [BLUE_S, ROSE_S, BLUE_S, GREEN_S, AMBER_S, TEAL_S],
            ),
            Spacer(1, 4),
            _table(
                ["Fase", t("Descripción"), t("Tecnología Spring")],
                [
                    [t("Recepción HTTP"), t("Spring MVC procesa la petición HTTP entrante."), "DispatcherServlet"],
                    ["Filtros / Auth", t("Spring Security valida el token o sesión."), "SecurityFilterChain"],
                    ["Routing", t("El controlador adecuado atiende la ruta."), "@RequestMapping"],
                    [t("Validación"), t("Validación del cuerpo y los parámetros."), "@Valid / BindingResult"],
                    ["Negocio", t("El servicio orquesta reglas y dependencias."), "@Service"],
                    ["Persistencia", t("El repositorio ejecuta consultas JPA."), "JpaRepository / JPQL"],
                    [t("Serialización"), t("El DTO se convierte a JSON y se envía."), "Jackson / HttpMessageConverter"],
                ],
                [35 * mm, 88 * mm, 55 * mm],
            ),
            Spacer(1, 5),
            *_heading(
                t("3.3 Comunicación entre componentes"),
                t("Dependencias de llamada detectadas en el grafo del proyecto."),
                level=1,
            ),
        ]
    )

    if calls:
        rows = [
            [c.get("from", ""), c.get("to", ""), t("Inyección de dependencias (@Autowired / constructor)")]
            for c in calls
            if isinstance(c, dict)
        ]
        story.extend(
            [
                _table(
                    ["Componente origen", "Componente destino", t("Tipo de comunicación")],
                    rows,
                    [55 * mm, 55 * mm, 70 * mm],
                ),
                Spacer(1, 4),
            ]
        )
    else:
        story.append(Paragraph(t("No se detectaron relaciones de llamada entre componentes."), STYLES["body"]))

    story.extend(
        [
            Spacer(1, 4),
            *_heading(t("3.4 Flujo de errores"), t("Cómo propagar y manejar las excepciones correctamente."), level=1),
            _flow_diagram(
                [t("Petición"), t("Validación"), "@Service", "@ExceptionHandler", "Respuesta JSON"],
                [BLUE_S, AMBER_S, GREEN_S, ROSE_S, TEAL_S],
            ),
            Spacer(1, 4),
            *_bullet_list(
                [
                    t("Usar @ControllerAdvice para centralizar el manejo de errores."),
                    t("Devolver siempre un cuerpo JSON con mensaje y código HTTP coherente."),
                    t("No exponer trazas de pila completas en producción."),
                    t("Registrar el error con Logger antes de devolver la respuesta al cliente."),
                ]
            ),
        ]
    )
    return story


def _build_story(
    model: dict[str, Any],
    summary: dict[str, Any],
    *,
    template: dict[str, Any] | None = None,
) -> list[Any]:
    overview = summary["overview"]
    architecture = summary["architecture"]
    communications = summary["communications"]
    entities = summary["entities"]
    document_map = summary["document_map"]
    traceability = summary["traceability"]
    risks = summary["risks"]
    next_steps = summary["next_steps"]
    legend = summary["visual_legend"]

    # EXP-04: section selection from the resolved template (default=all).
    # No template (or no sections key) renders the historic full report.
    from apkg.exporters.report_template import ONBOARDING_SECTIONS, filter_sections

    _sections = list((template or {}).get("sections") or [])
    wanted = set(filter_sections(_sections) if _sections else ONBOARDING_SECTIONS)

    def _wanted(*names: str) -> bool:
        return any(name in wanted for name in names)

    story: list[Any] = []
    if _wanted("cover"):
        story.extend(
            _cover_story(
                overview,
                traceability,
                architecture,
                title_override=(template or {}).get("title_override"),
                subtitle_override=(template or {}).get("subtitle_override"),
            )
        )
    if _wanted("toc"):
        story.extend(_toc_story(summary["toc"]))
    if _wanted("executive_summary"):
        story.extend(_executive_summary_story(overview, communications, architecture))
    if _wanted("intro"):
        story.extend(_intro_story(overview))
    if _wanted("map"):
        story.extend(_map_story(document_map))
    if _wanted("methodology"):
        story.extend(_methodology_story())
    if _wanted("architecture_overview"):
        story.extend(_architecture_overview_story(summary))
    if _wanted("architecture"):
        story.extend(_architecture_story(architecture))
    if _wanted("score"):
        story.extend(_score_story(architecture))
    if _wanted("smells"):
        story.extend(_smells_story(architecture))
    if _wanted("insights"):
        story.extend(_insights_story(architecture))
    # Add advanced metrics section (cohesion/coupling)
    if _wanted("advanced_metrics"):
        story.extend(render_advanced_metrics_section(model))
    if _wanted("flows"):
        story.extend(_flows_story(model))
    if _wanted("charts"):
        story.extend(_charts_story(model))
    if _wanted("communication"):
        story.extend(_communication_story(communications))
    if _wanted("entities"):
        story.extend(_entities_story(entities))
    entity_insights = architecture.get("entity_insights", []) or []
    if _wanted("entity_groups"):
        story.extend(
            _entity_group_story(model, entities.get("controllers", []), "controllers", t("Controladores"), entity_insights)
        )
        story.extend(_entity_group_story(model, entities.get("services", []), "services", t("Servicios"), entity_insights))
        story.extend(
            _entity_group_story(model, entities.get("repositories", []), "repositories", t("Repositorios"), entity_insights)
        )
        story.extend(_entity_group_story(model, entities.get("dtos", []), "dtos", "DTOs", entity_insights))
    if _wanted("data_models"):
        story.extend(_data_models_story(model, summary))
    if _wanted("exception_handling"):
        story.extend(_exception_handling_story(model))
    # Eventos (si el an\u00e1lisis los detect\u00f3)
    _events = entities.get("events", [])
    if _events and _wanted("entity_groups"):
        story.extend(_entity_group_story(model, _events, "events", "Eventos"))
    if _wanted("catalog"):
        story.extend(_catalog_story(communications))
    if _wanted("data_flows"):
        story.extend(_data_flows_story(model, summary))
    if _wanted("configuration"):
        story.extend(_configuration_story(model))
    if _wanted("testing"):
        story.extend(_testing_story(model))
    if _wanted("onboarding"):
        story.extend(_onboarding_story(summary))
    if _wanted("appendices"):
        story.extend(_appendices_story(summary, model))
    if _wanted("conclusions"):
        story.extend(_conclusions_story(overview, architecture))
    if _wanted("glossary"):
        story.extend(_glossary_story(summary))
    if _wanted("traceability"):
        story.extend(_traceability_story(traceability))
    if _wanted("risks"):
        story.extend(_risks_story(risks))
    if _wanted("next_steps"):
        story.extend(_next_steps_story(next_steps))
    if _wanted("cta"):
        story.extend(_cta_story(next_steps))
    if _wanted("legend"):
        story.extend(_legend_story(legend))
    return story


@dataclass(frozen=True, slots=True)
class PDFReportExporter:
    def export(
        self,
        model: dict[str, Any],
        *,
        language: str | None = None,
        template: dict[str, Any] | str | None = None,
    ) -> bytes:
        # EXP-02b: honor an explicit language or the active context (the API
        # wraps generation in pdf_language_context). Default stays es.
        # EXP-04: `template` selects sections/cover overrides; None = default.
        from apkg.exporters.report_template import resolve_template

        resolved = resolve_template(template) if isinstance(template, str) else template
        if resolved is not None and not isinstance(template, dict):
            resolved = resolve_template(str(template)) if template else None
        lang = language or current_report_language()
        with pdf_language_context(lang):
            return self._export_translated(model, template=resolved)

    def _export_translated(
        self, model: dict[str, Any], *, template: dict[str, Any] | None = None
    ) -> bytes:
        summary = _summary(model)
        buffer = BytesIO()
        toc = TableOfContents()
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
            ParagraphStyle(
                "TOCLevel3",
                fontName="Helvetica",
                fontSize=8,
                leading=10,
                leftIndent=42,
                firstLineIndent=-14,
                spaceBefore=1,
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
            title=summary["overview"]["project_name"],
            author="APKG",
            subject=t("Informe visual de onboarding"),
            lang=current_report_language(),
            toc=toc,
        )

        summary["toc"] = toc
        story = _build_story(model, summary, template=template)
        doc.multiBuild(story, onFirstPage=_footer, onLaterPages=_footer)
        return buffer.getvalue()


__all__ = ["PDFReportExporter"]
