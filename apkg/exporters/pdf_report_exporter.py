from __future__ import annotations

import json
from dataclasses import dataclass
from io import BytesIO
from typing import Any

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    HRFlowable,
    KeepTogether,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)
from reportlab.platypus.tableofcontents import TableOfContents

from apkg.ui import THEME

from .summary_json_exporter import SummaryJSONExporter


PAGE_TITLE = "Informe visual de onboarding APKG"
NOT_CAPTURED = "No capturado"
NO_METHODS_DETECTED = "Sin métodos detectados"
DISTINCT_METHOD_LABEL = "Método"
SIGNAL_LABEL = "Señal"
DARK = colors.HexColor(THEME.text)
MID = colors.HexColor(THEME.text_muted)
LIGHT = colors.HexColor(THEME.text_muted)
BG = colors.HexColor(THEME.bg)
CARD = colors.HexColor(THEME.border)
BLUE = colors.HexColor(THEME.info_soft)
GREEN = colors.HexColor(THEME.success_soft)
AMBER = colors.HexColor(THEME.warning_soft)
TEAL = colors.HexColor(THEME.teal_soft)
ROSE = colors.HexColor(THEME.danger_soft)


def _summary(model: dict[str, Any]) -> dict[str, Any]:
    return json.loads(SummaryJSONExporter().export(model))


def _escape(value: Any) -> str:
    return str(value).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def _text(value: Any, default: str = "") -> str:
    return default if value is None else str(value)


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
        "small": ParagraphStyle(
            "APKGSmall",
            parent=styles["BodyText"],
            fontName="Helvetica",
            fontSize=8,
            leading=10,
            textColor=MID,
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
    style_name = "section" if level == 0 else "subsection"
    heading = Paragraph(_escape(title), STYLES[style_name])
    heading._bookmark_name = title  # type: ignore[attr-defined]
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


def _table(headers: list[str], rows: list[list[str]], col_widths: list[float] | None = None) -> Table:
    data = [[Paragraph(f"<b>{_escape(header)}</b>", STYLES["small"]) for header in headers]]
    for row in rows:
        data.append([Paragraph(_escape(value), STYLES["small"]) for value in row])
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
    canvas.drawString(18 * mm, 10 * mm, PAGE_TITLE)
    canvas.drawRightString(A4[0] - 18 * mm, 10 * mm, f"Página {canvas.getPageNumber()}")
    canvas.restoreState()


class _ReportDocTemplate(SimpleDocTemplate):
    def __init__(self, *args, toc: TableOfContents | None = None, **kwargs):
        super().__init__(*args, **kwargs)
        self._toc = toc
        self._bookmark_index = 0

    def afterFlowable(self, flowable):  # type: ignore[override]
        if not isinstance(flowable, Paragraph):
            return
        style_name = getattr(flowable.style, "name", "")
        text = flowable.getPlainText()
        level = None
        if style_name == "section":
            level = 0
        elif style_name == "subsection":
            level = 1
        if level is None:
            return
        bookmark_name = getattr(flowable, "_bookmark_name", None) or f"bookmark_{self._bookmark_index}"
        self._bookmark_index += 1
        self.canv.bookmarkPage(bookmark_name)
        self.canv.addOutlineEntry(text, bookmark_name, level=level, closed=False)
        if self._toc is not None:
            self.notify("TOCEntry", (level, text, self.page))


def _entity_method_rows(item: dict[str, Any]) -> list[str]:
    methods = [
        _text(method, "").strip()
        for method in item.get("methods", []) or []
        if _text(method, "").strip()
    ]
    return methods or [NO_METHODS_DETECTED]


def _method_intent(method: str) -> str:
    lowered = method.lower()
    if lowered.startswith(("get", "list", "find", "fetch", "read")):
        return "Lectura / consulta"
    if lowered.startswith(("create", "add", "save", "insert", "post")):
        return "Alta / creación"
    if lowered.startswith(("update", "edit", "set", "put", "patch")):
        return "Actualización"
    if lowered.startswith(("delete", "remove", "clear", "drop")):
        return "Eliminación"
    if lowered.startswith(("is", "has", "can", "check", "validate")):
        return "Validación / decisión"
    return "Lógica de negocio"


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
        rows = rows or [["Sin métodos detectados", "", ""]]
        return _table([DISTINCT_METHOD_LABEL, "Intención probable", "Peso"], rows, [58 * mm, 92 * mm, 30 * mm])

    rows = [[method, _method_intent(method)] for method in methods] or [[NO_METHODS_DETECTED, ""]]
    return _table([DISTINCT_METHOD_LABEL, "Intención probable"], rows, [62 * mm, 118 * mm])


def _entity_overview_table(items: list[dict[str, Any]], kind_label: str) -> Table:
    rows = []
    for item in items:
        source = item.get("source", {}) or {}
        methods = ", ".join(item.get("methods", [])[:4]) if item.get("methods") else "Sin métodos"
        if kind_label == "controllers":
            endpoint_count = len(item.get("endpoints", []) or [])
            methods = f"{methods} | {endpoint_count} endpoint(s)" if item.get("methods") else f"{endpoint_count} endpoint(s)"
        rows.append(
            [
                item.get("name", "Desconocido"),
                _text(source.get("file"), NOT_CAPTURED),
                _text(source.get("line"), "?"),
                methods,
                _text(item.get("confidence"), "0"),
            ]
        )
    if not rows:
        rows = [["Sin entidades capturadas", "", "", "", ""]]
    return _table(["Nombre", "Archivo", "Línea", "Métodos / detalle", "Confianza"], rows, [35 * mm, 43 * mm, 18 * mm, 68 * mm, 18 * mm])


def _entity_detail_block(item: dict[str, Any], kind_label: str) -> list[Any]:
    source = item.get("source", {}) or {}
    methods = _entity_method_rows(item)
    method_profiles = _as_list(item.get("method_profiles", []))
    method_summary = item.get("method_summary", {}) or {}
    details = [
        Paragraph(_escape(item.get("summary", "")), STYLES["body"]),
        Spacer(1, 3),
        _key_value_table(
            [
                ["Archivo", _text(source.get("file"), NOT_CAPTURED)],
                ["Línea", _text(source.get("line"), "?")],
                ["Rol", _text(item.get("role"), "")],
                ["Responsabilidad", _text(item.get("responsibility"), "")],
                ["Pista de lectura", _text(item.get("reading_hint"), "")],
                ["Confianza", f"{_text(item.get('confidence'), '0')}"],
            ],
            [36 * mm, 140 * mm],
        ),
        Spacer(1, 4),
        Paragraph("Métodos detectados", STYLES["subsection"]),
        _method_table(method_profiles or methods),
    ]
    primary_intent = _text(method_summary.get("primary_intent"), "")
    top_methods = _as_list(method_summary.get("top_methods", []))
    if primary_intent or top_methods:
        details.extend(
            [
                Spacer(1, 4),
                Paragraph("Lectura guiada", STYLES["subsection"]),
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
                    *_bullet_list([f"{ep.get('method', 'DESCONOCIDO')} {ep.get('route', '/')}: {ep.get('description', '')}" for ep in endpoints]),
                ]
            )
    return details


def _cover_story(overview: dict[str, Any]) -> list[Any]:
    return [
        Paragraph(_escape(PAGE_TITLE), STYLES["cover_subtitle"]),
        Paragraph(_escape(overview["project_name"]), STYLES["cover_title"]),
        Paragraph(_escape(overview["summary"]), STYLES["cover_body"]),
        Spacer(1, 10),
        _pill_table(
            [
                ("Idioma", overview["language"], BLUE),
                ("Frameworks", ", ".join(overview["frameworks"]) or "Desconocido", GREEN),
                ("Herramienta de build", overview["build_tool"], AMBER),
            ]
        ),
        Spacer(1, 8),
        _metric_cards(
            [
                ("Archivos Java", str(overview["java_files"]), "Archivos analizados", BLUE),
                ("Líneas de código", str(overview["code_lines"]), "Estimación total", GREEN),
                ("Confianza", overview["confidence"], "Puntuación heurística agregada", AMBER),
                ("Duración", overview["analysis_duration"], "Tiempo total de análisis", TEAL),
            ]
        ),
        Spacer(1, 8),
        Paragraph(_escape(overview["analysis_scope"]), STYLES["body"]),
        HRFlowable(width="100%", color=CARD, thickness=0.8),
        PageBreak(),
    ]


def _toc_story(toc: TableOfContents) -> list[Any]:
    return [
        *_heading("Índice", "Mapa de lectura del documento.", level=0),
        Spacer(1, 4),
        toc,
        PageBreak(),
    ]


def _intro_story(overview: dict[str, Any]) -> list[Any]:
    return [
        *_heading("Qué te da este informe", "Un recorrido legible desde el análisis generado hasta el onboarding.", level=0),
        *_bullet_list(overview["takeaways"]),
        Spacer(1, 8),
        *_heading("Mapa de lectura", "Usa este orden para orientar a una persona nueva rápidamente.", level=0),
    ]


def _methodology_story() -> list[Any]:
    return [
        *_heading("Metodología", "Cómo se construye y se interpreta este informe desde el análisis estático.", level=0),
        _table(
            ["Fase", "Descripción"],
            [
                ["1. Escaneo", "Se identifican archivos y extensiones soportadas."],
                ["2. Parsing", "Se extraen clases, métodos, relaciones y endpoints."],
                ["3. Normalización", "El modelo canónico agrega contratos, trazabilidad y métricas."],
                ["4. Síntesis", "Los exportadores construyen la vista ejecutiva, técnica y visual."],
            ],
            [40 * mm, 134 * mm],
        ),
        Spacer(1, 8),
    ]


def _executive_summary_story(overview: dict[str, Any], communications: dict[str, Any]) -> list[Any]:
    return [
        *_heading("Resumen ejecutivo", "Lectura de una sola pasada para decidir dónde profundizar primero.", level=0),
        Paragraph(_escape(overview["summary"]), STYLES["body"]),
        Spacer(1, 4),
        _table(
            ["Señal", "Lectura rápida"],
            [
                ["Entrada principal", overview["takeaways"][0]],
                ["Flujo dominante", communications["summary"]],
                ["Criterio de lectura", overview["takeaways"][1]],
            ],
            [48 * mm, 129 * mm],
        ),
        Spacer(1, 8),
    ]


def _map_story(document_map: list[dict[str, Any]]) -> list[Any]:
    return [
        _table(
            ["Sección", "Propósito"],
            [[item["section"], item["purpose"]] for item in document_map],
            [45 * mm, 137 * mm],
        ),
        Spacer(1, 8),
    ]


def _architecture_story(architecture: dict[str, Any]) -> list[Any]:
    return [
        *_heading("Arquitectura de un vistazo", architecture["summary"], level=0),
        _flow_strip(
            [
                ("Cliente", "Inicia la petición", BLUE),
                ("Controlador", "Recibe HTTP y delega", BLUE),
                ("Servicio", "Aplica reglas de negocio", GREEN),
                ("Repositorio", "Lee o escribe datos", AMBER),
                ("Base de datos", "Almacena el estado", TEAL),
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


def _score_story(architecture: dict[str, Any]) -> list[Any]:
    score = architecture.get("score", {}) or {}
    subscores = score.get("subscores", {}) or {}
    return [
        *_heading("Score arquitectónico", "Una lectura compacta de salud estructural, acoplamiento y complejidad.", level=0),
        _table(
            [SIGNAL_LABEL, "Valor"],
            [
                ["Overall", _text(score.get("overall"), "—")],
                ["Severity", _text(score.get("severity"), "—")],
                ["Coupling", _text(subscores.get("coupling"), "—")],
                ["Modularity", _text(subscores.get("modularity"), "—")],
                ["Complexity", _text(subscores.get("complexity"), "—")],
                ["Layering", _text(subscores.get("layering"), "—")],
            ],
            [35 * mm, 140 * mm],
        ),
        Spacer(1, 8),
    ]


def _insights_story(architecture: dict[str, Any]) -> list[Any]:
    insights = architecture.get("insights", []) or []
    return [
        *_heading("Insights", "Hallazgos y recomendaciones derivadas del grafo y del score.", level=0),
        *(
            _bullet_list([
                f"{_text(item.get('kind'), 'hallazgo').capitalize()}: {_text(item.get('subject'), 'Desconocido')} — {_text(item.get('message'), '')}"
                for item in insights
                if isinstance(item, dict)
            ])
            if insights
            else [Paragraph("No se generaron insights adicionales.", STYLES["body"])]
        ),
        Spacer(1, 8),
    ]


def _communication_story(communications: dict[str, Any]) -> list[Any]:
    return [
        *_heading("Flujo de comunicación", communications["summary"], level=0),
        _flow_strip(
            [
                ("Cliente", "Petición HTTP", BLUE),
                (communications["controllers"][0] if communications["controllers"] else "Controlador", "Punto de entrada", BLUE),
                (communications["services"][0] if communications["services"] else "Servicio", "Flujo de negocio", GREEN),
                (communications["repositories"][0] if communications["repositories"] else "Repositorio", "Persistencia", AMBER),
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
        *_heading("Conclusiones ejecutivas", "Lectura breve para cerrar la auditoría y decidir el siguiente movimiento.", level=0),
        _table(
            [SIGNAL_LABEL, "Lectura rápida"],
            [
                ["Patrón dominante", overview["takeaways"][0]],
                ["Salud estructural", f"Score { _text(score.get('overall'), '—') } con foco en { _text(score.get('severity'), '—') }."],
                ["Siguiente lectura", overview["takeaways"][1]],
            ],
            [48 * mm, 129 * mm],
        ),
        Spacer(1, 4),
        *_bullet_list([
            "El sistema sigue el patrón controlador -> servicio -> repositorio en los flujos detectados.",
            "Los insights y el score señalan qué revisar primero antes de profundizar en el código.",
            "La trazabilidad conserva el vínculo entre el documento y el origen analizado.",
        ]),
        Spacer(1, 8),
    ]


def _entity_story(group_title: str, items: list[dict[str, Any]], kind: str) -> list[Any]:
    story: list[Any] = [
        *_heading(group_title, f"Detalle por clase y método detectado en la capa de {group_title.lower()}.", level=1),
        _entity_overview_table(items, kind),
        Spacer(1, 5),
    ]
    for item in items[:8]:
        block = []
        block.extend(_heading(item.get("name", "Desconocido"), item.get("summary", ""), level=1))
        block.extend(_entity_detail_block(item, kind))
        story.append(KeepTogether(block))
        story.append(Spacer(1, 6))
    story.append(Spacer(1, 4))
    return story


def _entities_story(entities: dict[str, Any]) -> list[Any]:
    return [
        *_heading("Inventario de entidades", "Las clases más importantes y qué papel juegan en la aplicación.", level=0),
        *_entity_story("Controladores", entities["controllers"], "controllers"),
        *_entity_story("Servicios", entities["services"], "services"),
        *_entity_story("Repositorios", entities["repositories"], "repositories"),
        *_entity_story("DTOs", entities["dtos"], "dtos"),
    ]


def _catalog_story(communications: dict[str, Any]) -> list[Any]:
    endpoint_rows = [[item["method"], item["route"], item["controller"], item["description"]] for item in communications["endpoints"]]
    if not endpoint_rows:
        endpoint_rows = [["-", "No se detectaron endpoints", "-", "-"]]
    return [
        *_heading("Catálogo de endpoints", "Superficie pública de la API extraída del código.", level=0),
        _table(["Método", "Ruta", "Controlador", "Descripción"], endpoint_rows, [22 * mm, 40 * mm, 38 * mm, 78 * mm]),
        Spacer(1, 8),
    ]


def _glossary_story(summary: dict[str, Any]) -> list[Any]:
    return [
        *_heading("Glosario", "Definiciones para leer el informe sin fricción.", level=0),
        _table(
            ["Término", "Definición", "Por qué importa"],
            [[item["term"], item["definition"], item["why_it_matters"]] for item in summary["glossary"]],
            [30 * mm, 88 * mm, 72 * mm],
        ),
        Spacer(1, 8),
    ]


def _traceability_story(traceability: dict[str, Any]) -> list[Any]:
    return [
        *_heading("Trazabilidad", "Por qué este análisis se puede auditar contra el código fuente.", level=0),
        _table(
            ["Campo", "Valor"],
            [
                ["Generado el", traceability["generated_at"]],
                ["Versión de APKG", traceability["apkg_version"]],
                ["Modelo fuente", traceability["source_model"]],
                ["Fidelidad", traceability["fidelity"]],
            ],
            [42 * mm, 133 * mm],
        ),
        Spacer(1, 8),
    ]


def _risks_story(risks: list[dict[str, str]]) -> list[Any]:
    return [
        *_heading("Riesgos y límites", "Qué conviene verificar antes de dar por final la salida.", level=0),
        _table(
            ["Tema", "Detalle"],
            [[item["topic"], item["detail"]] for item in risks],
            [42 * mm, 133 * mm],
        ),
        Spacer(1, 8),
    ]


def _next_steps_story(next_steps: list[str]) -> list[Any]:
    return [
        *_heading("Próximos pasos", "Acciones recomendadas después de abrir el informe.", level=0),
        *_bullet_list(next_steps),
        Spacer(1, 8),
    ]


def _legend_story(legend: list[dict[str, str]]) -> list[Any]:
    return [
        *_heading("Leyenda visual", "Cómo leer el lenguaje de color usado en los informes visuales.", level=0),
        _table(
            ["Color", "Significado"],
            [[item["color"], item["meaning"]] for item in legend],
            [35 * mm, 145 * mm],
        ),
    ]


def _cta_story(next_steps: list[str]) -> list[Any]:
    return [
        *_heading("Llamada a la acción", "Qué hacer justo después de entregar este documento.", level=0),
        *_bullet_list(next_steps[:3]),
        Paragraph(
            _escape("Si vas a revisar el sistema con otra persona, abre primero REPORT.html, después la tabla de entidades y por último el inventario técnico completo."),
            STYLES["body"],
        ),
        Spacer(1, 8),
    ]


def _build_story(summary: dict[str, Any]) -> list[Any]:
    overview = summary["overview"]
    architecture = summary["architecture"]
    communications = summary["communications"]
    entities = summary["entities"]
    document_map = summary["document_map"]
    traceability = summary["traceability"]
    risks = summary["risks"]
    next_steps = summary["next_steps"]
    legend = summary["visual_legend"]

    story: list[Any] = []
    story.extend(_cover_story(overview))
    story.extend(_toc_story(summary["toc"]))
    story.extend(_executive_summary_story(overview, communications))
    story.extend(_intro_story(overview))
    story.extend(_map_story(document_map))
    story.extend(_methodology_story())
    story.extend(_architecture_story(architecture))
    story.extend(_score_story(architecture))
    story.extend(_insights_story(architecture))
    story.extend(_communication_story(communications))
    story.extend(_entities_story(entities))
    story.extend(_catalog_story(communications))
    story.extend(_conclusions_story(overview, architecture))
    story.extend(_glossary_story(summary))
    story.extend(_traceability_story(traceability))
    story.extend(_risks_story(risks))
    story.extend(_next_steps_story(next_steps))
    story.extend(_cta_story(next_steps))
    story.extend(_legend_story(legend))
    return story


@dataclass(frozen=True, slots=True)
class PDFReportExporter:
    def export(self, model: dict[str, Any]) -> bytes:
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
            subject="Informe visual de onboarding",
            toc=toc,
        )

        summary["toc"] = toc
        story = _build_story(summary)
        doc.multiBuild(story, onFirstPage=_footer, onLaterPages=_footer)
        return buffer.getvalue()


__all__ = ["PDFReportExporter"]
