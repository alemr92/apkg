from __future__ import annotations

import json
from html import escape
from pathlib import Path
from typing import Any

from apkg.ui import THEME
from .summary_json_exporter import SummaryJSONExporter

from .markdown_exporter import (
    _analysis_confidence,
    _analysis_duration_seconds,
    _format_duration,
    _generated_at_label,
    _project_display_name,
)


NOT_CAPTURED = "No capturado"
DIV_CLOSE = "</div>"
DIAGRAM_GRID_OPEN = '<div class="diagram-grid">'
DIAGRAM_NOTES_OPEN = '<div class="diagram-notes">'


def _as_list(value: Any) -> list[Any]:
    return [] if value is None else list(value)


def _text(value: Any, default: str = "") -> str:
    return default if value is None else str(value)


def _detection_metadata(model: dict[str, Any]) -> dict[str, Any]:
    metadata = model.get("metadata", {}) or {}
    detection = metadata.get("detection", {}) or {}
    return detection if isinstance(detection, dict) else {}


def _project_path_label(model: dict[str, Any]) -> str:
    metadata = model.get("metadata", {}) or {}
    project_path = _text(metadata.get("project_path"), "").strip()
    return project_path or NOT_CAPTURED


def _unique_java_files(model: dict[str, Any]) -> int:
    metadata = model.get("metadata", {}) or {}
    project_path = _text(metadata.get("project_path"), "").strip()
    if not project_path:
        return 0
    root = Path(project_path)
    if not root.is_dir():
        return 0
    try:
        return sum(1 for _ in root.rglob("*.java"))
    except OSError:
        return 0


def _code_line_count(model: dict[str, Any]) -> int:
    metadata = model.get("metadata", {}) or {}
    project_path = _text(metadata.get("project_path"), "").strip()
    if not project_path:
        return 0
    root = Path(project_path)
    if not root.is_dir():
        return 0
    total = 0
    try:
        for java_file in root.rglob("*.java"):
            try:
                total += len(java_file.read_text(encoding="utf-8", errors="ignore").splitlines())
            except OSError:
                continue
    except OSError:
        return 0
    return total


def _join_detected_names(items: Any, fallback: str = "Desconocido") -> str:
    names: list[str] = []
    for item in _as_list(items):
        if isinstance(item, dict):
            name = _text(item.get("name"), "").strip()
            if name:
                names.append(name)
        else:
            name = _text(item, "").strip()
            if name:
                names.append(name)
    return ", ".join(names) if names else fallback


def _summary(model: dict[str, Any]) -> dict[str, Any]:
    return json.loads(SummaryJSONExporter().export(model))


def _controller_methods(controller: dict[str, Any]) -> list[str]:
    methods: list[str] = []
    for method in _as_list(controller.get("methods", [])):
        text = _text(method, "").strip()
        if text:
            methods.append(text)
    return methods


def _method_profiles(item: dict[str, Any]) -> list[dict[str, Any]]:
    profiles = item.get("method_profiles", []) or []
    return [profile for profile in profiles if isinstance(profile, dict)]


def _rich_method_text(item: dict[str, Any]) -> str:
    method_summary = item.get("method_summary", {}) or {}
    primary_intent = _text(method_summary.get("primary_intent"), "")
    top_methods = _as_list(method_summary.get("top_methods", []))
    if not primary_intent and not top_methods:
        return "No se detectó una intención dominante clara."
    method_text = ", ".join(_text(method, "") for method in top_methods if _text(method, "").strip()) or "No capturados"
    return f"Intención dominante: {primary_intent or 'Desconocida'}. Métodos clave: {method_text}."


def _controller_endpoints(model: dict[str, Any], controller: dict[str, Any]) -> list[dict[str, Any]]:
    endpoints = _as_list(model.get("endpoints", []))
    name = _text(controller.get("name"), "")
    file_name = _text(controller.get("file"), "")
    stem = Path(file_name).stem if file_name else ""
    matches: list[dict[str, Any]] = []
    for endpoint in endpoints:
        if not isinstance(endpoint, dict):
            continue
        controller_name = _text(endpoint.get("controller"), "")
        if controller_name and controller_name in {name, stem}:
            matches.append(endpoint)
    return matches


def _flow_card(title: str, subtitle: str, tone: str = "") -> str:
    tone_class = f" {tone}" if tone else ""
    return (
        f'<article class="flow-card{tone_class}">' 
        f'<span class="flow-card__eyebrow">{escape(title)}</span>'
        f'<strong>{escape(subtitle)}</strong>'
        '</article>'
    )


def _architecture_flow_html() -> str:
    stages = [
        ("Repositorio", "Entrada"),
        ("Scanner", "Localiza fuentes Java"),
        ("Detector", "Identifica stack"),
        ("Parser", "Construye árbol"),
        ("Analizador", "Extrae entidades"),
        ("ModelBuilder", "Normaliza el modelo"),
        ("Exportadores", "HTML + JSON + PDF"),
    ]
    parts: list[str] = ['<div class="flow">']
    for index, (title, subtitle) in enumerate(stages):
        tone = "accent" if index in {0, len(stages) - 1} else ""
        parts.append(_flow_card(title, subtitle, tone))
        if index < len(stages) - 1:
            parts.append('<span class="flow-arrow">→</span>')
    parts.append(DIV_CLOSE)
    return "".join(parts)


def _communication_flow_html(model: dict[str, Any]) -> str:
    entities = model.get("entities", {}) or {}
    controllers = _as_list(entities.get("controllers", []))
    services = _as_list(entities.get("services", []))
    repositories = _as_list(entities.get("repositories", []))

    controller_label = _text(controllers[0].get("name"), "Controlador") if controllers else "Controlador"
    service_label = _text(services[0].get("name"), "Servicio") if services else "Servicio"
    repository_label = _text(repositories[0].get("name"), "Repositorio") if repositories else "Repositorio"

    parts: list[str] = ['<div class="flow">']
    cards = [
        _flow_card("Cliente", "Petición HTTP", "accent"),
        _flow_card(controller_label, "Enrutado + orquestación"),
        _flow_card(service_label, "Reglas de negocio"),
        _flow_card(repository_label, "Persistencia"),
        _flow_card("Base de datos", "Estado del sistema", "accent"),
        _flow_card("Respuesta", "DTO / JSON", "accent"),
    ]
    for index, card in enumerate(cards):
        parts.append(card)
        if index < len(cards) - 1:
            parts.append('<span class="flow-arrow">→</span>')
    parts.append(DIV_CLOSE)
    return "".join(parts)


def _render_table(headers: list[str], rows: list[list[str]]) -> str:
    head = "".join(f"<th>{escape(header)}</th>" for header in headers)
    body_rows = []
    for row in rows:
        body_rows.append("<tr>" + "".join(f"<td>{escape(cell)}</td>" for cell in row) + "</tr>")
    return f"<table><thead><tr>{head}</tr></thead><tbody>{''.join(body_rows)}</tbody></table>"


def _metric_card(title: str, value: str, hint: str) -> str:
    return (
        '<article class="metric-card">'
        f'<span class="metric-title">{escape(title)}</span>'
        f'<strong class="metric-value">{escape(value)}</strong>'
        f'<span class="metric-hint">{escape(hint)}</span>'
        '</article>'
    )


def _entity_cards(model: dict[str, Any], title: str, subtitle: str, items: list[dict[str, Any]], kind: str) -> str:
    cards: list[str] = []
    for item in items:
        name = escape(_text(item.get("name"), "Desconocido"))
        source_file = escape(_text(item.get("file"), NOT_CAPTURED))
        source_line = escape(_text(item.get("line"), "?"))
        confidence = float(item.get("confidence", 0.0) or 0.0)
        methods = _controller_methods(item) if kind == "controllers" else [
            _text(method, "").strip()
            for method in _as_list(item.get("methods", []))
            if _text(method, "").strip()
        ]
        method_text = ", ".join(methods[:4]) if methods else "Sin métodos capturados"
        method_summary = _rich_method_text(item)
        role = _text(item.get("role"), subtitle)

        chips = [f'<span class="chip">{escape(method_text)}</span>']
        if kind == "controllers":
            endpoint_count = len(_controller_endpoints(model, item))
            chips.insert(0, f'<span class="chip">{endpoint_count} endpoints</span>')

        cards.append(
            '<article class="entity-card">'
            f'<div class="entity-card__header"><h4>{name}</h4><span class="pill">{confidence:.0%}</span></div>'
            f'<p class="entity-card__meta">{escape(role)}</p>'
            f'<p class="entity-card__meta">{source_file}:{source_line}</p>'
            f'<p class="entity-card__meta">{escape(method_summary)}</p>'
            f'<div class="chip-row">{"".join(chips)}</div>'
            '</article>'
        )

    if not cards:
        cards.append('<article class="entity-card empty">No se capturaron entidades</article>')

    return (
        f'<section class="panel">'
        f'<div class="panel-head"><div><span class="eyebrow">{escape(title)}</span><h2>{escape(title)}</h2><p>{escape(subtitle)}</p></div></div>'
        f'<div class="entity-grid">{"".join(cards)}</div>'
        f'</section>'
    )


def _detail_bullets(items: list[str]) -> str:
    return "".join(f"<li>{escape(item)}</li>" for item in items)


def _summary_list(items: list[str]) -> str:
    return f"<ul class=\"steps\">{_detail_bullets(items)}</ul>"


def _onboarding_steps(model: dict[str, Any]) -> str:
    detection = _detection_metadata(model)
    framework = _join_detected_names(detection.get("frameworks", []), "el framework detectado")
    return (
        '<ol class="steps">'
        f'<li>Abre la aplicación con {escape(framework)} en mente e identifica primero la capa de controladores.</li>'
        '<li>Sigue el recorrido de la petición de controlador a servicio y de servicio a repositorio para entender las fronteras de responsabilidad.</li>'
        '<li>Revisa los endpoints y los metadatos de archivo para seguir el comportamiento hasta el código.</li>'
        '<li>Usa los diagramas de arquitectura y comunicación como mapa compartido del onboarding.</li>'
        '</ol>'
    )


def _section(title: str, subtitle: str, body: str, section_id: str) -> str:
    return (
        f'<section class="panel" id="{escape(section_id)}">'
        f'<div class="panel-head"><div><span class="eyebrow">{escape(title)}</span><h2>{escape(title)}</h2><p>{escape(subtitle)}</p></div></div>'
        f'{body}'
        f'</section>'
    )


def _html_document(body: str) -> str:
    return f"""<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Informe visual APKG</title>
  <style>
    :root {{
      color-scheme: dark;
            --bg: {THEME.bg};
            --panel: rgba(255, 255, 255, 0.88);
            --panel-strong: {THEME.surface};
            --line: {THEME.border};
            --text: {THEME.text};
            --muted: {THEME.text_muted};
            --accent: {THEME.success};
            --accent-2: {THEME.info};
      --shadow: 0 24px 80px rgba(0, 0, 0, 0.32);
    }}
    * {{ box-sizing: border-box; }}
        html {{ background: radial-gradient(circle at top, {THEME.surface_alt} 0%, {THEME.bg} 45%, {THEME.background_soft} 100%); }}
    body {{
      margin: 0;
      color: var(--text);
            font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      line-height: 1.5;
      background:
                radial-gradient(circle at 12% 20%, rgba(42, 157, 143, 0.12), transparent 24%),
                radial-gradient(circle at 88% 10%, rgba(37, 99, 235, 0.10), transparent 26%),
                radial-gradient(circle at 70% 82%, rgba(244, 162, 97, 0.10), transparent 28%),
        var(--bg);
    }}
    a {{ color: inherit; text-decoration: none; }}
    .shell {{ width: min(1320px, calc(100vw - 32px)); margin: 0 auto; padding: 24px 0 42px; }}
    .hero {{
      padding: 34px;
      border: 1px solid var(--line);
      border-radius: 28px;
            background: linear-gradient(180deg, {THEME.hero_start}, {THEME.hero_end});
      box-shadow: var(--shadow);
      /* PDF/UA: backdrop-filter breaks Chromium's structure tagging (veraPDF 7.1.3). */
    }}
    .eyebrow {{ text-transform: uppercase; letter-spacing: 0.18em; font-size: 0.72rem; color: var(--accent-2); font-weight: 700; }}
    .hero h1, .panel h2 {{ margin: 10px 0 8px; font-size: clamp(1.9rem, 4.8vw, 3.6rem); line-height: 1.02; }}
    .hero-lead {{ margin: 0; color: var(--muted); font-size: 1.03rem; max-width: 74ch; }}
    .hero-meta, .chip-row, .stats, .trace-grid, .entity-grid, .layout {{ display: grid; gap: 14px; }}
    .hero-meta {{ grid-template-columns: repeat(auto-fit, minmax(160px, max-content)); margin-top: 18px; }}
    .pill {{
      display: inline-flex; align-items: center; gap: 8px; width: fit-content;
      padding: 8px 12px; border-radius: 999px; border: 1px solid var(--line);
      background: rgba(255, 255, 255, 0.04); color: var(--text); font-size: 0.86rem;
    }}
    .layout {{ grid-template-columns: minmax(250px, 0.7fr) minmax(0, 1.6fr); margin-top: 18px; align-items: start; }}
    .sidebar, .panel, .metric-card, .entity-card, .trace-card {{
      border: 1px solid var(--line); border-radius: 22px; background: var(--panel);
      box-shadow: var(--shadow);
    }}
    .sidebar {{ padding: 20px; position: sticky; top: 16px; background: var(--panel); }}
    .sidebar h3 {{ margin: 0 0 12px; font-size: 1rem; }}
    .sidebar nav {{ display: grid; gap: 8px; }}
    .sidebar a {{
      padding: 10px 12px; border-radius: 14px; border: 1px solid rgba(148, 163, 184, 0.12);
      background: rgba(255, 255, 255, 0.03); color: var(--text);
    }}
    .sidebar a:hover {{ border-color: rgba(124, 196, 255, 0.3); background: rgba(124, 196, 255, 0.09); }}
    .sidebar p {{ color: var(--muted); margin: 10px 0 0; font-size: 0.94rem; }}
    .content {{ display: grid; gap: 18px; }}
    .stats {{ grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); margin: 18px 0; }}
    .metric-card {{ padding: 18px; min-height: 128px; display: flex; flex-direction: column; justify-content: space-between; }}
    .metric-title {{ color: var(--muted); font-size: 0.9rem; text-transform: uppercase; letter-spacing: 0.08em; }}
    .metric-value {{ font-size: 2rem; margin-top: 4px; }}
    .metric-hint {{ color: var(--muted); font-size: 0.92rem; }}
    .panel {{ padding: 24px; background: var(--panel-strong); }}
    .panel-head {{ display: flex; justify-content: space-between; gap: 16px; align-items: end; margin-bottom: 16px; }}
    .panel-head p {{ margin: 0; color: var(--muted); max-width: 80ch; }}
    .panel table {{ width: 100%; border-collapse: collapse; overflow: hidden; border-radius: 18px; }}
    .panel th, .panel td {{ text-align: left; padding: 14px 14px; border-bottom: 1px solid rgba(148, 163, 184, 0.12); vertical-align: top; }}
    .panel th {{ font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; color: var(--muted); background: rgba(255, 255, 255, 0.03); }}
    .diagram-grid {{ display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(260px, 0.7fr); gap: 18px; align-items: start; }}
    .diagram-frame {{ padding: 14px; border: 1px solid rgba(148, 163, 184, 0.14); border-radius: 18px; background: rgba(3, 7, 18, 0.55); overflow: auto; }}
    .diagram-notes {{ padding: 4px 8px; color: var(--muted); }}
    .diagram-notes h3 {{ color: var(--text); margin-top: 0; }}
    .diagram-notes ul, .steps {{ padding-left: 20px; margin: 0; }}
    .steps li {{ margin: 10px 0; }}
    .flow {{ display: flex; align-items: stretch; gap: 12px; overflow-x: auto; padding: 6px 2px; }}
    .flow-card {{
      min-width: 170px; padding: 16px; border-radius: 18px; background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(148, 163, 184, 0.16); display: grid; gap: 8px; box-shadow: 0 10px 30px rgba(0,0,0,0.16);
    }}
    .flow-card.accent {{ background: {THEME.info_soft}; border-color: rgba(37, 99, 235, 0.28); }}
    .flow-card__eyebrow {{ color: var(--accent-2); font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.08em; }}
    .flow-card strong {{ font-size: 1rem; line-height: 1.25; }}
    .flow-arrow {{ display: grid; place-items: center; color: var(--accent); font-size: 1.6rem; font-weight: 700; min-width: 18px; }}
    .entity-grid {{ grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); margin-top: 16px; }}
    .entity-card {{ padding: 18px; background: rgba(7, 13, 24, 0.84); min-height: 180px; }}
    .entity-card.empty {{ display: grid; place-items: center; color: var(--muted); }}
    .entity-card__header {{ display: flex; align-items: start; justify-content: space-between; gap: 12px; }}
    .entity-card__header h4 {{ margin: 0; font-size: 1.1rem; }}
    .entity-card__meta {{ margin: 8px 0 0; color: var(--muted); font-size: 0.94rem; word-break: break-word; }}
    .chip-row {{ grid-auto-flow: column; grid-auto-columns: max-content; align-items: start; margin-top: 14px; flex-wrap: wrap; }}
        .chip {{
      display: inline-flex; padding: 6px 10px; border-radius: 999px; font-size: 0.8rem;
            border: 1px solid rgba(37, 99, 235, 0.16); background: rgba(37, 99, 235, 0.06); color: {THEME.info};
    }}
    .trace-grid {{ grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); margin-top: 18px; }}
    .trace-card {{ padding: 18px; background: rgba(255, 255, 255, 0.03); display: grid; gap: 8px; }}
    .trace-card strong {{ font-size: 2rem; }}
    .trace-card span {{ color: var(--muted); }}
    .footer {{ margin-top: 18px; color: var(--muted); font-size: 0.95rem; }}
    @media (max-width: 980px) {{
      .layout {{ grid-template-columns: 1fr; }}
      .sidebar {{ position: static; }}
      .diagram-grid {{ grid-template-columns: 1fr; }}
      .panel-head {{ align-items: start; flex-direction: column; }}
      .hero {{ padding: 24px; }}
    }}
    @media print {{
      html, body {{ background: white; color: black; }}
      .shell {{ width: 100%; padding: 0; }}
      .hero, .panel, .metric-card, .entity-card, .trace-card, .sidebar {{ box-shadow: none; }}
      .panel, .hero {{ break-inside: avoid; page-break-inside: avoid; }}
      .diagram-frame {{ overflow: visible; }}
      .sidebar {{ position: static; }}
    }}
  </style>
</head>
<body>
{body}
</body>
</html>
"""


def _report_body(model: dict[str, Any]) -> str:  # NOSONAR
    summary = _summary(model)
    entities = model.get("entities", {}) or {}
    controllers = _as_list(entities.get("controllers", []))
    services = _as_list(entities.get("services", []))
    repositories = _as_list(entities.get("repositories", []))
    dtos = _as_list(entities.get("dtos", []))
    endpoints = _as_list(model.get("endpoints", []))
    detection = _detection_metadata(model)
    build_tool = detection.get("build_tool") or {}
    code_lines = _code_line_count(model)
    java_files = _unique_java_files(model)
    confidence = _analysis_confidence(model)
    duration = _analysis_duration_seconds(model)

    stats = [
        _metric_card("Controladores", str(len(controllers)), "Puntos de entrada HTTP"),
        _metric_card("Servicios", str(len(services)), "Reglas de negocio y orquestación"),
        _metric_card("Repositorios", str(len(repositories)), "Persistencia y acceso a datos"),
        _metric_card("Puntos finales", str(len(endpoints)), "Superficie HTTP detectada"),
        _metric_card("DTOs", str(len(dtos)), "Contratos de transporte"),
        _metric_card("Confianza", f"{confidence}%", "Puntuación heurística agregada"),
    ]

    methodology_rows = [
        ["1. Escaneo", "Se identifican archivos y extensiones soportadas."],
        ["2. Parsing", "Se extraen clases, métodos, relaciones y endpoints."],
        ["3. Normalización", "El modelo canónico agrega contratos, trazabilidad y métricas."],
        ["4. Síntesis", "Los exportadores construyen la vista ejecutiva, técnica y visual."],
    ]
    executive_conclusions = [
        "El sistema sigue el patrón controlador -> servicio -> repositorio en la mayoría de los flujos detectados.",
        "Los insights y el score señalan qué revisar primero antes de profundizar en el código.",
        "La trazabilidad conserva el vínculo entre el documento y el origen analizado.",
    ]

    architecture_summary = summary.get("architecture", {}) or {}
    score = architecture_summary.get("score", {}) or {}
    insights = architecture_summary.get("insights", []) or []
    score_rows = [
        ["Overall", str(score.get("overall", "—"))],
        ["Severity", _text(score.get("severity"), "—")],
        ["Coupling", str((score.get("subscores", {}) or {}).get("coupling", "—"))],
        ["Modularity", str((score.get("subscores", {}) or {}).get("modularity", "—"))],
        ["Complexity", str((score.get("subscores", {}) or {}).get("complexity", "—"))],
        ["Layering", str((score.get("subscores", {}) or {}).get("layering", "—"))],
    ]
    insight_cards: list[str] = []
    for item in insights:
        if not isinstance(item, dict):
            continue
        insight_cards.append(
            '<article class="entity-card">'
            f'<div class="entity-card__header"><h4>{escape(_text(item.get("subject"), "Desconocido"))}</h4><span class="pill">{escape(_text(item.get("kind"), "hallazgo"))}</span></div>'
            f'<p class="entity-card__meta">{escape(_text(item.get("message"), ""))}</p>'
            '</article>'
        )
    if not insight_cards:
        insight_cards.append('<article class="entity-card empty">No se generaron insights adicionales</article>')

    stack_rows = [
        ["Idioma", _join_detected_names([detection.get("language", {})], "Desconocido")],
        ["Framework", _join_detected_names(detection.get("frameworks", []), "Desconocido")],
        ["Herramienta de build", _text(build_tool.get("name"), "Desconocido") if isinstance(build_tool, dict) else "Desconocido"],
        ["Ruta del proyecto", _project_path_label(model)],
        ["Archivos Java", str(java_files) if java_files else NOT_CAPTURED],
        ["Líneas de código", str(code_lines) if code_lines else NOT_CAPTURED],
    ]

    endpoint_rows = [
        [
            _text(endpoint.get("method"), "DESCONOCIDO"),
            _text(endpoint.get("route"), "/"),
            _text(endpoint.get("controller"), "Desconocido"),
            _text(endpoint.get("file"), NOT_CAPTURED),
        ]
        for endpoint in endpoints
        if isinstance(endpoint, dict)
    ]
    if not endpoint_rows:
        endpoint_rows.append(["-", "No se detectaron endpoints", "-", "-"])

    body_sections = [
        '<main class="shell">',
        '<header class="hero">',
        '<span class="eyebrow">Informe visual APKG</span>',
        f'<h1>{escape(_project_display_name(model))}</h1>',
        '<p class="hero-lead">Documento visual de onboarding generado a partir de análisis estático, centrado en arquitectura, comunicación y trazabilidad.</p>',
        '<div class="hero-meta">',
        f'<span class="pill">Generado {escape(_generated_at_label(model))}</span>',
        f'<span class="pill">Análisis {_format_duration(duration)}</span>',
        f'<span class="pill">Ruta del proyecto {escape(_project_path_label(model))}</span>',
        DIV_CLOSE,
        '</header>',
        '<section class="stats">',
        *stats,
        '</section>',
        '<section class="layout">',
        '<aside class="sidebar">',
        '<h3>Índice rápido</h3>',
        '<nav>',
        '<a href="#stack">Pila tecnológica</a>',
        '<a href="#arquitectura">Arquitectura</a>',
        '<a href="#comunicacion">Comunicación</a>',
        '<a href="#metodologia">Metodología</a>',
        '<a href="#entidades">Entidades</a>',
        '<a href="#endpoints">Catálogo de endpoints</a>',
        '<a href="#conclusiones">Conclusiones ejecutivas</a>',
        '<a href="#onboarding">Onboarding</a>',
        '<a href="#trazabilidad">Trazabilidad</a>',
        '</nav>',
        '<p>Usa este panel como mapa lateral mientras recorres el informe principal.</p>',
        '</aside>',
        '<div class="content">',
        _section(
            "Pila tecnológica",
            "Metadatos detectados directamente del repositorio y del modelo generado.",
            _render_table(["Capa", "Valor"], stack_rows),
            "stack",
        ),
        _section(
            "Arquitectura",
            "El diagrama muestra el recorrido mínimo desde la entrada hasta la persistencia.",
            DIAGRAM_GRID_OPEN
            + f'<div class="diagram-frame">{_architecture_flow_html()}</div>'
            + DIAGRAM_NOTES_OPEN
            + '<h3>Qué conviene observar</h3>'
            + '<ul>'
            + '<li>Los controladores son la entrada de las peticiones.</li>'
            + '<li>Los servicios coordinan el flujo de negocio.</li>'
            + '<li>Los repositorios aíslan la persistencia.</li>'
            + '<li>Los DTOs separan transporte de dominio.</li>'
            + '</ul>'
            + DIV_CLOSE
            + DIV_CLOSE,
            "arquitectura",
        ),
        _section(
            "Score arquitectónico",
            "Lectura compacta de salud estructural, acoplamiento y complejidad.",
            _render_table(["Señal", "Valor"], score_rows),
            "score-arquitectonico",
        ),
        _section(
            "Insights",
            "Hallazgos y recomendaciones derivadas del grafo y del score.",
            '<div class="entity-grid">' + "".join(insight_cards) + '</div>',
            "insights",
        ),
        _section(
            "Resumen ejecutivo",
            summary["overview"]["summary"],
            DIAGRAM_GRID_OPEN
            + DIAGRAM_NOTES_OPEN
            + '<h3>Qué conviene leer primero</h3>'
            + _summary_list(summary["overview"]["takeaways"])
            + DIV_CLOSE
            + DIAGRAM_NOTES_OPEN
            + '<h3>Mapa de lectura</h3>'
            + _render_table(
                ["Sección", "Propósito"],
                [[item["section"], item["purpose"]] for item in summary["document_map"]],
            )
            + DIV_CLOSE
            + DIV_CLOSE,
            "resumen",
        ),
        _section(
            "Metodología",
            "Cómo se construye y se interpreta este informe desde el análisis estático.",
            _render_table(["Fase", "Descripción"], methodology_rows),
            "metodologia",
        ),
        _section(
            "Comunicación",
            summary["communications"]["summary"],
            DIAGRAM_GRID_OPEN
            + f'<div class="diagram-frame">{_communication_flow_html(model)}</div>'
            + DIAGRAM_NOTES_OPEN
            + '<h3>Recorrido</h3>'
            + _summary_list(summary["communications"]["request_lifecycle"])
            + DIV_CLOSE
            + DIV_CLOSE,
            "comunicacion",
        ),
        _section(
            "Entidades",
            "Las clases principales y qué papel juegan en el sistema.",
            _entity_cards(model, "Controladores", "Puntos de entrada de peticiones detectados por el analizador.", controllers, "controllers")
            + _entity_cards(model, "Servicios", "Capa de orquestación del negocio.", services, "services")
            + _entity_cards(model, "Repositorios", "Capa de persistencia y acceso a datos.", repositories, "repositories")
            + _entity_cards(model, "DTOs", "Contratos de datos y transporte.", dtos, "dtos"),
            "entidades",
        ),
        _section(
            "Catálogo de endpoints",
            "Catálogo de la superficie pública de la API extraída del código base.",
            _render_table(["Método", "Ruta", "Controlador", "Archivo fuente"], endpoint_rows),
            "endpoints",
        ),
        _section(
            "Riesgos y límites",
            "Puntos donde el análisis estático puede perder precisión o contexto.",
            _render_table(["Tema", "Detalle"], [[item["topic"], item["detail"]] for item in summary["risks"]]),
            "riesgos",
        ),
        _section(
            "Onboarding",
            "Una guía corta para que un nuevo miembro del equipo se ubique rápido.",
            _onboarding_steps(model),
            "onboarding",
        ),
        _section(
            "Próximos pasos",
            "Recomendaciones concretas para continuar el análisis sin perder trazabilidad.",
            _summary_list(summary["next_steps"]),
            "proximos-pasos",
        ),
        _section(
            "Conclusiones ejecutivas",
            "Lectura breve para cerrar la auditoría y decidir el siguiente movimiento.",
            '<ul>' + ''.join(f'<li>{escape(item)}</li>' for item in executive_conclusions) + '</ul>',
            "conclusiones",
        ),
        _section(
            "Glosario",
            "Definiciones compactas para leer el informe sin dudas.",
            _render_table(
                ["Término", "Definición", "Por qué importa"],
                [[item["term"], item["definition"], item["why_it_matters"]] for item in summary["glossary"]],
            ),
            "glosario",
        ),
        _section(
            "Trazabilidad",
            "El informe conserva vínculos con archivo y línea para auditar el resultado.",
            '<div class="trace-grid">'
            + f'<div class="trace-card"><strong>{java_files}</strong><span>Archivos Java analizados</span></div>'
            + f'<div class="trace-card"><strong>{code_lines}</strong><span>Líneas de código estimadas</span></div>'
            + f'<div class="trace-card"><strong>{confidence}%</strong><span>Confianza agregada</span></div>'
            + f'<div class="trace-card"><strong>{len(dtos)}</strong><span>DTOs capturados</span></div>'
            + DIV_CLOSE,
            "trazabilidad",
        ),
        _section(
            "Leyenda visual",
            "La misma gramática de color se usa en dashboard, HTML y PDF.",
            _render_table(
                ["Color", "Significado"],
                [[item["color"], item["meaning"]] for item in summary["visual_legend"]],
            ),
            "leyenda",
        ),
        '<footer class="footer">',
        '<p>El HTML es autocontenido y está pensado para abrirse como documento final. Si lo necesitas en PDF, imprímelo desde el navegador.</p>',
        '</footer>',
        DIV_CLOSE,
        '</section>',
        '</main>',
    ]
    return _html_document("".join(body_sections))


class HTMLReportExporter:
    def export(self, model: dict[str, Any]) -> str:
        return _report_body(model)


__all__ = ["HTMLReportExporter"]
