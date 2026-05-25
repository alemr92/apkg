from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from apkg.ui import ENTITY_TONES, LAYER_LABELS, RELATION_TONES, THEME


APP_TITLE = "APKG Studio"
APP_SUBTITLE = "Dashboard interactivo para explorar el análisis, la documentación y la trazabilidad del proyecto."
DEFAULT_REPO_ROOT = Path(__file__).resolve().parents[2]
DEFAULT_PROJECT_PATH = DEFAULT_REPO_ROOT / "examples" / "spring-basic"
DEFAULT_OUTPUT_DIR = DEFAULT_REPO_ROOT / "demo-output"
HTML_DIV_CLOSE = "</div>"
MODE_GENERATED_LABEL = "".join(("Salida", " generada"))
MODE_ANALYZE_LABEL = "".join(("Analizar", " proyecto nuevo"))
ENTITY_KIND_ORDER = ("controllers", "services", "repositories", "dtos")
ENTITY_KIND_LABELS = LAYER_LABELS
RELATION_KIND_COLORS = RELATION_TONES
RELATION_KIND_LABELS = {
    "calls": "Llamadas",
    "dependencies": "Dependencias",
}
METRIC_METHODS_LABEL = "".join(("Mét", "odos"))
COMPARISON_METRIC_KEY = "métrica"
COMPARISON_STATUS_CHANGED = "".join(("cam", "bió"))
ENTITY_EMPTY_STATE_MESSAGE = "No hay entidades que coincidan con los filtros seleccionados."
ENTITY_EMPTY_SEARCH_MESSAGE = "No hay entidades que coincidan con la búsqueda '{search_term}'."
ENTITY_EMPTY_VISIBLE_MESSAGE = "sin entidades visibles"
RELATIONS_EMPTY_MESSAGE = "no hay relaciones explícitas detectadas"
RAW_SUMMARY_SECTIONS_LABEL = "Secciones del resumen"
SUMMARY_PULSE_CRITICALS_LABEL = "Puntos críticos"
SUMMARY_PULSE_INSIGHTS_LABEL = "Ideas clave"
SESSION_FOCUS_KEY = "dashboard_focus"
MODEL_JSON_FILENAME = "model.json"
APPLICATION_JSON_MIME = "application/json"
COMPARISON_REPORT_FILENAME = "comparison_report.json"
COMPARISON_SUMMARY_FILENAME = "comparison_summary.md"


@dataclass(frozen=True, slots=True)
class DashboardBundle:
    project_path: Path
    output_dir: Path
    model: dict[str, Any]
    summary: dict[str, Any]
    analysis_report: dict[str, Any] | None = None


@dataclass(frozen=True, slots=True)
class DashboardFilters:
    entity_kinds: tuple[str, ...]
    search_term: str
    min_methods: int


def _load_json(path: Path) -> dict[str, Any] | None:
    if not path.is_file():
        return None
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return None


def _dashboard_focus_state(st: Any) -> dict[str, Any]:
    if SESSION_FOCUS_KEY not in st.session_state or not isinstance(st.session_state.get(SESSION_FOCUS_KEY), dict):
        st.session_state[SESSION_FOCUS_KEY] = {"entity": "", "endpoint": "", "source": "", "output_dir": ""}
    return st.session_state[SESSION_FOCUS_KEY]


def _focus_options_index(options: list[str], current_value: str | None) -> int:
    if current_value and current_value in options:
        return options.index(current_value)
    return 0


def _reset_focus_for_output(st: Any, output_dir: Path | str) -> dict[str, Any]:
    output_dir_text = str(output_dir)
    focus_state = _dashboard_focus_state(st)
    if focus_state.get("output_dir") == output_dir_text:
        return focus_state
    st.session_state[SESSION_FOCUS_KEY] = {"entity": "", "endpoint": "", "source": "", "output_dir": output_dir_text}
    return st.session_state[SESSION_FOCUS_KEY]


def _output_paths(output_dir: Path) -> dict[str, Path]:
    analysis_dir = output_dir / "analysis"
    documentation_dir = output_dir / "documentation"
    return {
        "analysis_dir": analysis_dir,
        "documentation_dir": documentation_dir,
        "model": analysis_dir / MODEL_JSON_FILENAME,
        "summary": analysis_dir / "SUMMARY.json",
        "report": analysis_dir / "analysis_report.json",
        "comparison_summary": analysis_dir / COMPARISON_SUMMARY_FILENAME,
        "html": documentation_dir / "REPORT.html",
        "pdf": documentation_dir / "REPORT.pdf",
    }


def _count_entities(model: dict[str, Any]) -> dict[str, int]:
    entities = model.get("entities", {}) or {}
    return {
        "controllers": len(entities.get("controllers", []) or []),
        "services": len(entities.get("services", []) or []),
        "repositories": len(entities.get("repositories", []) or []),
        "dtos": len(entities.get("dtos", []) or []),
    }


def _count_methods(model: dict[str, Any]) -> int:
    total = 0
    entities = model.get("entities", {}) or {}
    for kind in ("controllers", "services", "repositories", "dtos"):
        for item in entities.get(kind, []) or []:
            if isinstance(item, dict):
                total += len(item.get("methods", []) or [])
    return total


def _top_entities(model: dict[str, Any], limit: int = 8) -> list[dict[str, Any]]:
    entities = model.get("entities", {}) or {}
    rows: list[dict[str, Any]] = []
    for kind in ("controllers", "services", "repositories", "dtos"):
        for item in entities.get(kind, []) or []:
            if not isinstance(item, dict):
                continue
            methods = item.get("methods", []) or []
            rows.append(
                {
                    "kind": kind,
                    "name": item.get("name", "Desconocido"),
                    "file": item.get("file", ""),
                    "line": item.get("line", 0),
                    "confidence": item.get("confidence"),
                    "method_count": len(methods),
                    "endpoint_count": len(item.get("endpoints", []) or []),
                    "methods": methods,
                }
            )
    rows.sort(key=lambda row: (row["method_count"], row["endpoint_count"], row["name"]), reverse=True)
    return rows[:limit]


def _endpoint_rows(model: dict[str, Any]) -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    for endpoint in model.get("endpoints", []) or []:
        if not isinstance(endpoint, dict):
            continue
        rows.append(
            {
                "method": endpoint.get("method", "DESCONOCIDO"),
                "route": endpoint.get("route", "/"),
                "controller": endpoint.get("controller", "Desconocido"),
                "file": endpoint.get("file", ""),
            }
        )
    return rows


def _entity_inventory_rows(model: dict[str, Any]) -> list[dict[str, Any]]:
    entities = model.get("entities", {}) or {}
    rows: list[dict[str, Any]] = []
    for kind in ENTITY_KIND_ORDER:
        for item in entities.get(kind, []) or []:
            if not isinstance(item, dict):
                continue
            methods = item.get("methods", []) or []
            rows.append(
                {
                    "kind": kind,
                    "kind_label": ENTITY_KIND_LABELS.get(kind, kind),
                    "name": item.get("name", "Desconocido"),
                    "file": item.get("file", ""),
                    "line": item.get("line", 0),
                    "confidence": item.get("confidence"),
                    "method_count": len(methods),
                    "endpoint_count": len(item.get("endpoints", []) or []),
                    "methods": methods,
                }
            )
    rows.sort(key=lambda row: (ENTITY_KIND_ORDER.index(row["kind"]), -row["method_count"], row["name"]))
    return rows


def _matches_inventory_filters(row: dict[str, Any], filters: DashboardFilters) -> bool:
    if filters.entity_kinds and row["kind"] not in filters.entity_kinds:
        return False
    if row["method_count"] < filters.min_methods:
        return False
    search_term = _text(filters.search_term, "").strip().lower()
    if not search_term:
        return True
    haystack = " ".join(
        [
            _text(row.get("name"), ""),
            _text(row.get("file"), ""),
            _text(row.get("kind_label"), ""),
            " ".join(row.get("methods", []) or []),
        ]
    ).lower()
    return search_term in haystack


def _relation_entries(model: dict[str, Any], relation_kind: str) -> list[dict[str, Any]]:
    relations = model.get("relations", {}) or {}
    entries: list[dict[str, Any]] = []
    for relation in relations.get(relation_kind, []) or []:
        if isinstance(relation, dict):
            entries.append(relation)
    return entries


def _relation_edges_for_names(model: dict[str, Any], names: set[str]) -> list[dict[str, Any]]:
    edges: list[dict[str, Any]] = []
    seen_edges: set[tuple[str, str, str]] = set()
    for relation_kind in ("calls", "dependencies"):
        for relation in _relation_entries(model, relation_kind):
            source = _text(relation.get("from"), "").strip()
            target = _text(relation.get("to"), "").strip()
            if not source or not target or source not in names or target not in names:
                continue
            edge_key = (source, target, relation_kind)
            if edge_key in seen_edges:
                continue
            seen_edges.add(edge_key)
            edges.append(
                {
                    "from": source,
                    "to": target,
                    "kind": relation_kind,
                    "kind_label": "Llamada" if relation_kind == "calls" else "Dependencia",
                }
            )
    return edges


def _entity_relation_rows(model: dict[str, Any], entity_name: str) -> list[dict[str, Any]]:
    if not entity_name:
        return []
    rows: list[dict[str, Any]] = []
    seen: set[tuple[str, str, str]] = set()
    for relation_kind in ("calls", "dependencies"):
        for relation in _relation_entries(model, relation_kind):
            source = _text(relation.get("from"), "").strip()
            target = _text(relation.get("to"), "").strip()
            if entity_name not in (source, target):
                continue
            edge_key = (source, target, relation_kind)
            if edge_key in seen:
                continue
            seen.add(edge_key)
            rows.append(
                {
                    "from": source,
                    "to": target,
                    "kind": relation_kind,
                    "kind_label": RELATION_KIND_LABELS.get(relation_kind, relation_kind),
                    "direction": "sale" if source == entity_name else "entra",
                }
            )
    rows.sort(key=lambda row: (row["kind"], row["from"], row["to"]))
    return rows


def _entity_lookup(model: dict[str, Any]) -> dict[str, dict[str, Any]]:
    lookup: dict[str, dict[str, Any]] = {}
    for row in _entity_inventory_rows(model):
        lookup[row["name"]] = row
    return lookup


def _endpoint_lookup_rows(model: dict[str, Any]) -> list[dict[str, Any]]:
    endpoints = _endpoint_rows(model)
    endpoints.sort(key=lambda row: (row["route"], row["method"], row["controller"]))
    return endpoints


def _endpoint_matches_search(row: dict[str, Any], search_term: str) -> bool:
    term = _text(search_term, "").strip().lower()
    if not term:
        return True
    haystack = " ".join(
        [
            _text(row.get("method"), ""),
            _text(row.get("route"), ""),
            _text(row.get("controller"), ""),
            _text(row.get("file"), ""),
        ]
    ).lower()
    return term in haystack


def _filter_endpoint_rows(rows: list[dict[str, Any]], search_term: str) -> list[dict[str, Any]]:
    return [row for row in rows if _endpoint_matches_search(row, search_term)]


def _endpoint_visibility_message(endpoint_rows: list[dict[str, Any]], filters: DashboardFilters) -> str:
    endpoint_total = len(endpoint_rows)
    controllers = sorted({ _text(row.get("controller"), "").strip() for row in endpoint_rows if _text(row.get("controller"), "").strip() })
    method_counts: dict[str, int] = {}
    for row in endpoint_rows:
        method = _text(row.get("method"), "DESCONOCIDO").strip() or "DESCONOCIDO"
        method_counts[method] = method_counts.get(method, 0) + 1
    method_parts = [f"{method} {count}" for method, count in sorted(method_counts.items())]
    parts = [f"Resumen de endpoints visibles: {endpoint_total} endpoint(s)"]
    if controllers:
        parts.append(f"{len(controllers)} controlador(es)")
    if method_parts:
        parts.append(" · ".join(method_parts))
    search_term = _text(filters.search_term, "").strip()
    if search_term:
        parts.append(f"Búsqueda: {search_term}")
    return " · ".join(parts) + "."


def _endpoint_context_rows(model: dict[str, Any], endpoint_row: dict[str, Any]) -> list[dict[str, Any]]:
    controller_name = _text(endpoint_row.get("controller"), "").strip()
    if not controller_name:
        return []
    controller_relations = _entity_relation_rows(model, controller_name)
    rows: list[dict[str, Any]] = []
    for relation in controller_relations:
        rows.append(
            {
                "from": relation.get("from", ""),
                "to": relation.get("to", ""),
                "kind_label": relation.get("kind_label", "Relación"),
                "direction": relation.get("direction", ""),
            }
        )
    return rows


def _render_endpoint_inspector(st: Any, model: dict[str, Any], endpoint_row: dict[str, Any]) -> None:
    st.markdown("### Detalle del endpoint")
    cols = st.columns(3)
    cols[0].metric("Método", endpoint_row.get("method", "—"))
    cols[1].metric("Ruta", endpoint_row.get("route", "—"))
    cols[2].metric("Controlador", endpoint_row.get("controller", "—"))
    st.caption(f"Archivo: {endpoint_row.get('file', '—')}")

    controller_name = _text(endpoint_row.get("controller"), "").strip()
    entity_lookup = _entity_lookup(model)
    controller = entity_lookup.get(controller_name)
    if controller:
        st.markdown("### Controlador asociado")
        st.table([controller])
        _render_entity_focus_summary(st, model, controller)
    else:
        st.info("No se encontró un controlador asociado en el modelo actual.")

    context_rows = _endpoint_context_rows(model, endpoint_row)
    if context_rows:
        st.markdown("### Relaciones del controlador")
        st.table(context_rows)
    else:
        st.info("No hay relaciones adicionales asociadas al controlador de este endpoint.")


def _method_rows(entity_row: dict[str, Any]) -> list[dict[str, Any]]:
    methods = entity_row.get("methods", []) or []
    rows: list[dict[str, Any]] = []
    for index, method in enumerate(methods, start=1):
        rows.append({"#": index, "method": method})
    return rows


def _render_card_grid(st: Any, cards: list[dict[str, Any]]) -> None:
    if not cards:
        return
    html_cards: list[str] = []
    for card in cards:
        parts = [
            f"<div class='apkg-card' style='--apkg-card-accent: {card.get('accent', THEME.accent)}'>",
            f"<span class='apkg-card__label'>{card['label']}</span>",
            f"<span class='apkg-card__value'>{card['value']}</span>",
            f"<span class='apkg-card__hint'>{card['hint']}</span>",
        ]
        meta = _text(card.get("meta"), "").strip()
        if meta:
            parts.append(f"<span class='apkg-card__meta'>{meta}</span>")
        parts.append("</div>")
        html_cards.append("".join(parts))
    st.markdown("<div class='apkg-card-grid'>" + "".join(html_cards) + HTML_DIV_CLOSE, unsafe_allow_html=True)


def _summary_pulse_cards(snapshot: dict[str, Any]) -> list[dict[str, str]]:
    architecture = snapshot.get("architecture", {}) or {}
    graph = architecture.get("graph", {}) or {}
    score = _score_band(snapshot)
    score_value = score.get("overall", "—")
    if isinstance(score_value, (int, float)):
        numeric_score = float(score_value)
        if numeric_score >= 80:
            score_accent = THEME.success
        elif numeric_score >= 60:
            score_accent = THEME.warning
        else:
            score_accent = THEME.danger
    else:
        score_accent = THEME.accent
    return [
        {
            "label": "Salud arquitectónica",
            "value": str(score_value),
            "hint": f"Severidad {score.get('severity', '—')}",
            "meta": f"{len(graph.get('central_nodes', []) or [])} nodo(s) centrales",
            "accent": score_accent,
        },
        {
            "label": SUMMARY_PULSE_CRITICALS_LABEL,
            "value": str(len(graph.get("hotspots", []) or [])),
            "hint": "Zonas con mayor atención",
            "meta": f"{graph.get('edge_total', 0)} relación(es) analizadas",
            "accent": THEME.warning,
        },
        {
            "label": SUMMARY_PULSE_INSIGHTS_LABEL,
            "value": str(len(architecture.get("insights", []) or [])),
            "hint": "Hallazgos priorizados",
            "meta": f"{len(snapshot.get('risks', []) or [])} riesgo(s) visibles",
            "accent": THEME.info,
        },
        {
            "label": "Cobertura",
            "value": str(snapshot.get("entity_total", 0)),
            "hint": f"{snapshot.get('method_total', 0)} método(s) detectados",
            "meta": f"{snapshot.get('endpoint_total', 0)} endpoint(s) visibles",
            "accent": THEME.teal,
        },
    ]


def _inventory_group_cards(graph_data: dict[str, Any]) -> list[dict[str, Any]]:
    cards: list[dict[str, Any]] = []
    entities = graph_data.get("entities", []) or []
    kind_counts = graph_data.get("kind_counts", {}) or {}
    for kind in ENTITY_KIND_ORDER:
        rows = [row for row in entities if row.get("kind") == kind]
        top_entity = rows[0] if rows else {}
        methods_total = sum(int(row.get("method_count", 0) or 0) for row in rows)
        endpoints_total = sum(int(row.get("endpoint_count", 0) or 0) for row in rows)
        cards.append(
            {
                "label": ENTITY_KIND_LABELS.get(kind, kind),
                "value": str(kind_counts.get(kind, len(rows))),
                "hint": _text(top_entity.get("name"), "Sin elementos visibles"),
                "meta": f"{methods_total} método(s) · {endpoints_total} endpoint(s)",
                "accent": ENTITY_TONES.get(kind, THEME.accent),
            }
        )
    edges = graph_data.get("edges", []) or []
    call_total = sum(1 for edge in edges if edge.get("kind") == "calls")
    dependency_total = sum(1 for edge in edges if edge.get("kind") == "dependencies")
    cards.append(
        {
            "label": "Comunicaciones",
            "value": str(call_total + dependency_total),
            "hint": "Relaciones y flujo entre capas",
            "meta": f"{call_total} llamada(s) · {dependency_total} dependencia(s)",
            "accent": THEME.info,
        }
    )
    return cards


def _graph_pulse_cards(graph_data: dict[str, Any], focus_name: str | None = None) -> list[dict[str, Any]]:
    edges = graph_data.get("edges", []) or []
    call_total = sum(1 for edge in edges if edge.get("kind") == "calls")
    dependency_total = sum(1 for edge in edges if edge.get("kind") == "dependencies")
    cards: list[dict[str, Any]] = [
        {
            "label": "Nodos visibles",
            "value": str(graph_data.get("entity_total", 0)),
            "hint": "Entidades en el grafo actual",
            "meta": f"{len(graph_data.get('entities', []) or [])} fila(s) visibles",
            "accent": THEME.accent,
        },
        {
            "label": "Relaciones visibles",
            "value": str(graph_data.get("edge_total", 0)),
            "hint": "Líneas entre nodos",
            "meta": f"{call_total} llamada(s) · {dependency_total} dependencia(s)",
            "accent": THEME.info,
        },
        {
            "label": "Llamadas",
            "value": str(call_total),
            "hint": "Flujo de ejecución",
            "meta": "Líneas continuas",
            "accent": RELATION_KIND_COLORS.get("calls", THEME.info),
        },
        {
            "label": "Dependencias",
            "value": str(dependency_total),
            "hint": "Acoplamiento estructural",
            "meta": "Líneas punteadas",
            "accent": RELATION_KIND_COLORS.get("dependencies", THEME.warning),
        },
    ]
    if focus_name:
        cards.append(
            {
                "label": "Foco activo",
                "value": focus_name,
                "hint": "Selección contextual",
                "meta": f"{len([edge for edge in edges if focus_name in (edge.get('from'), edge.get('to'))])} relación(es) cercanas",
                "accent": THEME.success,
            }
        )
    return cards


def _graph_context_cards(graph_data: dict[str, Any], focus_name: str | None) -> list[dict[str, Any]]:
    entities = graph_data.get("entities", []) or []
    edges = graph_data.get("edges", []) or []
    if not focus_name:
        return [
            {
                "label": "Selección",
                "value": "Sin foco",
                "hint": "Elige una entidad para profundizar",
                "meta": f"{len(entities)} entidad(es) visibles",
                "accent": THEME.accent,
            },
            {
                "label": "Relaciones",
                "value": str(len(edges)),
                "hint": "Toda la superficie visible",
                "meta": "Pulsa una entidad para ver su vecindario",
                "accent": THEME.info,
            },
        ]

    related_entities = [row for row in entities if row.get("name") == focus_name or any(focus_name in (edge.get("from"), edge.get("to")) and row.get("name") in (edge.get("from"), edge.get("to")) for edge in edges)]
    related_edges = [edge for edge in edges if focus_name in (edge.get("from"), edge.get("to"))]
    incoming = [edge for edge in related_edges if edge.get("to") == focus_name]
    outgoing = [edge for edge in related_edges if edge.get("from") == focus_name]
    focus_row = next((row for row in entities if row.get("name") == focus_name), {})
    return [
        {
            "label": "Entidad foco",
            "value": focus_name,
            "hint": _text(focus_row.get("kind_label"), _text(focus_row.get("kind"), "entidad")),
            "meta": f"{focus_row.get('method_count', 0)} método(s) · {focus_row.get('endpoint_count', 0)} endpoint(s)",
            "accent": THEME.success,
        },
        {
            "label": "Vecindario",
            "value": str(len(related_entities)),
            "hint": "Nodos relacionados directos",
            "meta": f"{len(related_edges)} relación(es) cercanas",
            "accent": THEME.accent,
        },
        {
            "label": "Entrantes",
            "value": str(len(incoming)),
            "hint": "Lo que llama o depende de esta entidad",
            "meta": "Dirección hacia el foco",
            "accent": RELATION_KIND_COLORS.get("dependencies", THEME.warning),
        },
        {
            "label": "Salientes",
            "value": str(len(outgoing)),
            "hint": "Lo que esta entidad llama o usa",
            "meta": "Dirección desde el foco",
            "accent": RELATION_KIND_COLORS.get("calls", THEME.info),
        },
    ]


def _graph_focus_rows(graph_data: dict[str, Any], focus_name: str | None) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    if not focus_name:
        return graph_data["entities"], graph_data["edges"]
    entities = graph_data["entities"]
    edges = graph_data["edges"]
    related_names: set[str] = {focus_name}
    for edge in edges:
        if edge["from"] == focus_name or edge["to"] == focus_name:
            related_names.add(edge["from"])
            related_names.add(edge["to"])
    focused_entities = [row for row in entities if row["name"] in related_names]
    focused_edges = [edge for edge in edges if edge["from"] in related_names and edge["to"] in related_names]
    return focused_entities, focused_edges


def _render_entity_inspector(st: Any, model: dict[str, Any], entity_row: dict[str, Any]) -> None:
    st.markdown("### Detalle contextual")
    left, right = st.columns(2)
    left.metric(METRIC_METHODS_LABEL, entity_row.get("method_count", 0))
    right.metric("Endpoints", entity_row.get("endpoint_count", 0))
    st.caption(f"Archivo: {entity_row.get('file', '—')} | Línea: {entity_row.get('line', '—')} | Confianza: {entity_row.get('confidence', '—')}")

    method_rows = _method_rows(entity_row)
    if method_rows:
        selected_method = st.selectbox(
            "Inspeccionar método",
            options=[row["method"] for row in method_rows],
            index=0,
            key=f"method-inspector-{entity_row.get('name', 'entity')}",
        )
        st.markdown(f"**Método seleccionado:** {selected_method}")
        st.table(method_rows)
    else:
        st.info("Esta entidad no declara métodos visibles en el modelo actual.")

    relations = _entity_relation_rows(model, entity_row.get("name", ""))
    if relations:
        st.markdown("### Relaciones asociadas")
        st.caption("Las relaciones se modelan a nivel de clase; este bloque muestra el contexto del método a través de su clase contenedora.")
        st.table(relations)
    else:
        st.info("No hay relaciones visibles asociadas a esta entidad en el modelo actual.")


def _render_entity_focus_summary(st: Any, model: dict[str, Any], entity_row: dict[str, Any]) -> None:
    relations = _entity_relation_rows(model, entity_row.get("name", ""))
    if not relations:
        return
    incoming = [row for row in relations if row.get("direction") == "entra"]
    outgoing = [row for row in relations if row.get("direction") == "sale"]
    cols = st.columns(2)
    cols[0].metric("Entrantes", len(incoming))
    cols[1].metric("Salientes", len(outgoing))
    st.caption("El grafo se centra en esta entidad y conserva sus vecinos directos para facilitar la navegación contextual.")


def _hex_to_rgba(hex_color: str, alpha: float) -> str:
    color = hex_color.lstrip("#")
    red = int(color[0:2], 16)
    green = int(color[2:4], 16)
    blue = int(color[4:6], 16)
    return f"rgba({red}, {green}, {blue}, {alpha})"


def _analysis_metrics(analysis_report: dict[str, Any] | None) -> dict[str, Any]:
    if not isinstance(analysis_report, dict):
        return {}
    metrics = analysis_report.get("metrics", {}) or {}
    return metrics if isinstance(metrics, dict) else {}


def _snapshot_comparison(analysis_report: dict[str, Any] | None) -> tuple[dict[str, Any], dict[str, Any]]:
    metrics = _analysis_metrics(analysis_report)
    fingerprints = metrics.get("fingerprints", {}) or {}
    return (
        fingerprints if isinstance(fingerprints, dict) else {},
        metrics if isinstance(metrics, dict) else {},
    )


def _snapshot_value(snapshot: dict[str, Any], key_path: tuple[str, ...]) -> Any:
    value: Any = snapshot
    for key in key_path:
        if not isinstance(value, dict):
            return None
        value = value.get(key)
    return value


def _comparison_metric_rows(current_snapshot: dict[str, Any], baseline_snapshot: dict[str, Any]) -> list[dict[str, Any]]:
    def _number_delta(current: Any, baseline: Any) -> Any:
        if isinstance(current, (int, float)) and isinstance(baseline, (int, float)):
            return round(float(current) - float(baseline), 4)
        return "—"

    current_performance = current_snapshot.get("performance", {}) or {}
    baseline_performance = baseline_snapshot.get("performance", {}) or {}
    relation_total_current = current_snapshot.get("relation_calls_total", 0) + current_snapshot.get("relation_dependencies_total", 0)
    relation_total_baseline = baseline_snapshot.get("relation_calls_total", 0) + baseline_snapshot.get("relation_dependencies_total", 0)
    comparisons: list[tuple[str, Any, Any]] = [
        ("Archivos", _snapshot_value(current_performance, ("counts", "files")), _snapshot_value(baseline_performance, ("counts", "files"))),
        ("Entidades", current_snapshot.get("entity_total", "—"), baseline_snapshot.get("entity_total", "—")),
        (METRIC_METHODS_LABEL, current_snapshot.get("method_total", "—"), baseline_snapshot.get("method_total", "—")),
        ("Endpoints", current_snapshot.get("endpoint_total", "—"), baseline_snapshot.get("endpoint_total", "—")),
        ("Relaciones", relation_total_current, relation_total_baseline),
        ("Tiempo total (s)", _snapshot_value(current_performance, ("timing", "total")), _snapshot_value(baseline_performance, ("timing", "total"))),
        ("Throughput (archivos/s)", current_performance.get("throughput_files_per_second", "—"), baseline_performance.get("throughput_files_per_second", "—")),
        ("Nodos", _snapshot_value(current_performance, ("architecture", "node_total")), _snapshot_value(baseline_performance, ("architecture", "node_total"))),
        ("Densidad", _snapshot_value(current_performance, ("architecture", "density")), _snapshot_value(baseline_performance, ("architecture", "density"))),
    ]

    rows: list[dict[str, Any]] = []
    for label, current_value, baseline_value in comparisons:
        rows.append(
            {
                COMPARISON_METRIC_KEY: label,
                "actual": current_value,
                "base": baseline_value,
                "delta": _number_delta(current_value, baseline_value),
            }
        )
    return rows


def _comparison_fingerprint_rows(current_snapshot: dict[str, Any], baseline_snapshot: dict[str, Any]) -> list[dict[str, Any]]:
    current_fingerprints = current_snapshot.get("fingerprints", {}) or {}
    baseline_fingerprints = baseline_snapshot.get("fingerprints", {}) or {}
    rows: list[dict[str, Any]] = []
    for kind in sorted(set(current_fingerprints) | set(baseline_fingerprints)):
        current_hash = current_fingerprints.get(kind, "—")
        baseline_hash = baseline_fingerprints.get(kind, "—")
        rows.append(
            {
                "huella": kind,
                "actual": current_hash,
                "base": baseline_hash,
                "estado": "igual" if current_hash == baseline_hash else COMPARISON_STATUS_CHANGED,
            }
        )
    return rows


def _comparison_module_snapshot_lines(snapshot: dict[str, Any]) -> list[str]:
    architecture = snapshot.get("architecture", {}) or {}
    module_map = architecture.get("module_map", []) if isinstance(architecture, dict) else []
    if not module_map:
        return []

    lines = ["", "## Mapa de módulos", "", f"- Módulos detectados: {len(module_map)}"]
    for module in module_map:
        if not isinstance(module, dict):
            continue
        lines.append(
            f"- {module.get('module', 'Desconocido')}: {module.get('entity_count', '—')} entidad(es), tipos {', '.join(module.get('kinds', []) or []) or '—'}"
        )
    return lines


def _comparison_module_dependency_lines(snapshot: dict[str, Any]) -> list[str]:
    architecture = snapshot.get("architecture", {}) or {}
    module_dependencies = architecture.get("module_dependencies", {}) if isinstance(architecture, dict) else {}
    module_edges = module_dependencies.get("module_edges", []) if isinstance(module_dependencies, dict) else []
    if not module_edges:
        return []

    lines = ["", "## Dependencias entre módulos", "", f"- Relaciones entre módulos: {len(module_dependencies.get('cross_module_relations', []) or [])}"]
    for edge in module_edges:
        if not isinstance(edge, dict):
            continue
        lines.append(f"- {edge.get('from', 'Desconocido')} -> {edge.get('to', 'Desconocido')}")
    return lines


def _comparison_module_names(snapshot: dict[str, Any]) -> set[str]:
    architecture = snapshot.get("architecture", {}) or {}
    module_map = architecture.get("module_map", []) if isinstance(architecture, dict) else []
    names: set[str] = set()
    for module in module_map:
        if isinstance(module, dict):
            name = _text(module.get("module"), "").strip()
            if name:
                names.add(name)
    return names


def _comparison_module_edge_names(snapshot: dict[str, Any]) -> set[str]:
    architecture = snapshot.get("architecture", {}) or {}
    module_dependencies = architecture.get("module_dependencies", {}) if isinstance(architecture, dict) else {}
    module_edges = module_dependencies.get("module_edges", []) if isinstance(module_dependencies, dict) else []
    edges: set[str] = set()
    for edge in module_edges:
        if isinstance(edge, dict):
            source = _text(edge.get("from"), "").strip()
            target = _text(edge.get("to"), "").strip()
            if source and target:
                edges.add(f"{source} -> {target}")
    return edges


def _comparison_audit_payload(snapshot: dict[str, Any], comparison: dict[str, Any]) -> dict[str, Any]:
    audit = comparison.get("audit", {}) if isinstance(comparison, dict) else {}
    baseline_snapshot = comparison.get("baseline_snapshot", {}) if isinstance(comparison, dict) else {}
    current_modules = _comparison_module_names(snapshot)
    baseline_modules = _comparison_module_names(baseline_snapshot) if isinstance(baseline_snapshot, dict) else set()
    current_module_edges = _comparison_module_edge_names(snapshot)
    baseline_module_edges = _comparison_module_edge_names(baseline_snapshot) if isinstance(baseline_snapshot, dict) else set()

    return {
        "current_output": audit.get("current_output", ""),
        "baseline_output": audit.get("baseline_output", ""),
        "report_output": audit.get("report_output") or audit.get("current_output", ""),
        "current_modules": sorted(current_modules),
        "baseline_modules": sorted(baseline_modules),
        "added_modules": sorted(current_modules - baseline_modules),
        "removed_modules": sorted(baseline_modules - current_modules),
        "added_module_dependencies": sorted(current_module_edges - baseline_module_edges),
        "removed_module_dependencies": sorted(baseline_module_edges - current_module_edges),
    }


def _comparison_audit_lines(snapshot: dict[str, Any], comparison: dict[str, Any]) -> list[str]:
    audit = comparison.get("audit", {}) if isinstance(comparison, dict) else {}
    if not audit:
        return []

    audit_payload = _comparison_audit_payload(snapshot, comparison)
    lines = [
        "",
        "## Trazabilidad de auditoría",
        "",
        f"- Salida actual: {audit_payload.get('current_output', '—') or '—'}",
        f"- Salida base: {audit_payload.get('baseline_output', '—') or '—'}",
        f"- Salida del informe: {audit_payload.get('report_output', '—') or '—'}",
    ]
    added_modules = audit_payload.get("added_modules", []) or []
    removed_modules = audit_payload.get("removed_modules", []) or []
    added_edges = audit_payload.get("added_module_dependencies", []) or []
    removed_edges = audit_payload.get("removed_module_dependencies", []) or []
    lines.append(f"- Módulos añadidos: {', '.join(added_modules) if added_modules else 'ninguno'}")
    lines.append(f"- Módulos eliminados: {', '.join(removed_modules) if removed_modules else 'ninguno'}")
    lines.append(f"- Dependencias entre módulos añadidas: {', '.join(added_edges) if added_edges else 'ninguna'}")
    lines.append(f"- Dependencias entre módulos eliminadas: {', '.join(removed_edges) if removed_edges else 'ninguna'}")
    return lines


def _comparison_snapshot(current_snapshot: dict[str, Any], baseline_snapshot: dict[str, Any] | None) -> dict[str, Any]:
    if not isinstance(baseline_snapshot, dict) or not baseline_snapshot:
        return {"available": False, "rows": [], "fingerprint_rows": [], "baseline_label": ""}

    return {
        "available": True,
        "baseline_label": baseline_snapshot.get("project_name", "Salida base"),
        "rows": _comparison_metric_rows(current_snapshot, baseline_snapshot),
        "fingerprint_rows": _comparison_fingerprint_rows(current_snapshot, baseline_snapshot),
        "baseline_snapshot": baseline_snapshot,
    }


def build_dependency_snapshot(model: dict[str, Any], filters: DashboardFilters) -> dict[str, Any]:
    rows = _entity_inventory_rows(model)
    filtered_rows = [row for row in rows if _matches_inventory_filters(row, filters)]
    names = {row["name"] for row in filtered_rows}
    edges = _relation_edges_for_names(model, names)

    return {
        "filters": filters,
        "entities": filtered_rows,
        "entity_total": len(filtered_rows),
        "edge_total": len(edges),
        "edges": edges,
        "kind_counts": {
            kind: sum(1 for row in filtered_rows if row["kind"] == kind)
            for kind in ENTITY_KIND_ORDER
        },
    }


def _graph_positions(graph_data: dict[str, Any]) -> dict[str, dict[str, float]]:
    positions: dict[str, dict[str, float]] = {}
    grouped: dict[str, list[dict[str, Any]]] = {kind: [] for kind in ENTITY_KIND_ORDER}
    for row in graph_data["entities"]:
        grouped[row["kind"]].append(row)
    for kind_index, kind in enumerate(ENTITY_KIND_ORDER):
        rows = grouped[kind]
        if not rows:
            continue
        step = 1.0 / (len(rows) + 1)
        for index, row in enumerate(rows, start=1):
            positions[row["name"]] = {"x": float(kind_index), "y": 1.0 - (index * step)}
    return positions


def _layer_band_shapes() -> list[dict[str, Any]]:
    shapes: list[dict[str, Any]] = []
    for kind_index, kind in enumerate(ENTITY_KIND_ORDER):
        color = ENTITY_TONES.get(kind, THEME.text_muted)
        shapes.append(
            {
                "type": "rect",
                "xref": "x",
                "yref": "y",
                "x0": kind_index - 0.48,
                "x1": kind_index + 0.48,
                "y0": 0.0,
                "y1": 1.0,
                "fillcolor": _hex_to_rgba(color, 0.06),
                "line": {"width": 0},
                "layer": "below",
            }
        )
    return shapes


def _relation_line_trace(go: Any, graph_data: dict[str, Any], positions: dict[str, dict[str, float]], relation_kind: str):
    xs: list[float | None] = []
    ys: list[float | None] = []
    for edge in graph_data["edges"]:
        if edge["kind"] != relation_kind:
            continue
        source = positions.get(edge["from"])
        target = positions.get(edge["to"])
        if source is None or target is None:
            continue
        xs.extend([source["x"], target["x"], None])
        ys.extend([source["y"], target["y"], None])
    if not xs:
        return None
    return go.Scatter(
        x=xs,
        y=ys,
        mode="lines",
        line={
            "color": RELATION_KIND_COLORS.get(relation_kind, THEME.text_muted),
            "width": 2.0,
            "dash": "solid" if relation_kind == "calls" else "dot",
        },
        hoverinfo="skip",
        name=RELATION_KIND_LABELS.get(relation_kind, relation_kind),
        showlegend=True,
    )


def _entity_node_trace(go: Any, kind: str, rows: list[dict[str, Any]], positions: dict[str, dict[str, float]], focus_name: str | None):
    xs = [positions[row["name"]]["x"] for row in rows]
    ys = [positions[row["name"]]["y"] for row in rows]
    hover = [
        f"{row['name']}<br>{row['kind_label']}<br>Métodos: {row['method_count']}<br>Archivo: {row['file']}"
        for row in rows
    ]
    sizes = [24 + min(row["method_count"], 10) if row["name"] == focus_name else 18 + min(row["method_count"], 10) for row in rows]
    colors = [THEME.accent if row["name"] == focus_name else ENTITY_TONES.get(kind, THEME.text_muted) for row in rows]
    line_colors = ["#ffffff" if row["name"] == focus_name else "white" for row in rows]
    widths = [3.0 if row["name"] == focus_name else 1.5 for row in rows]
    return go.Scatter(
        x=xs,
        y=ys,
        mode="markers+text",
        text=[row["name"] for row in rows],
        textposition="top center",
        hovertext=hover,
        hoverinfo="text",
        marker={
            "size": sizes,
            "color": colors,
            "line": {"color": line_colors, "width": widths},
        },
        name=ENTITY_KIND_LABELS.get(kind, kind),
    )


def _dependency_graph_figure(graph_data: dict[str, Any], focus_name: str | None = None):
    try:
        import plotly.graph_objects as go
    except ImportError:
        return None

    if not graph_data["entities"]:
        return None

    positions = _graph_positions(graph_data)
    fig = go.Figure()

    fig.update_layout(shapes=_layer_band_shapes())
    for relation_kind in ("calls", "dependencies"):
        line_trace = _relation_line_trace(go, graph_data, positions, relation_kind)
        if line_trace is not None:
            fig.add_trace(line_trace)

    for kind_index, kind in enumerate(ENTITY_KIND_ORDER):
        rows = [row for row in graph_data["entities"] if row["kind"] == kind]
        if not rows:
            continue
        fig.add_trace(_entity_node_trace(go, kind, rows, positions, focus_name))
        fig.add_annotation(
            x=float(kind_index),
            y=1.08,
            text=f"<b>{ENTITY_KIND_LABELS.get(kind, kind)}</b>",
            showarrow=False,
            font={"color": THEME.text},
        )

    fig.update_layout(
        title="Mapa de dependencias",
        template="plotly_white",
        height=520,
        margin={"l": 10, "r": 10, "t": 80, "b": 10},
        showlegend=True,
        xaxis={"visible": False, "range": [-0.5, 3.5]},
        yaxis={"visible": False, "range": [0.0, 1.15]},
    )
    return fig


def build_dashboard_snapshot(model: dict[str, Any], summary: dict[str, Any] | None = None, analysis_report: dict[str, Any] | None = None) -> dict[str, Any]:
    summary = dict(summary or {})
    metadata = model.get("metadata", {}) or {}
    counts = _count_entities(model)
    relation_calls = (model.get("relations", {}) or {}).get("calls", []) or []
    relation_dependencies = (model.get("relations", {}) or {}).get("dependencies", []) or []
    endpoint_rows = _endpoint_rows(model)
    top_entities = _top_entities(model)
    overview = _snapshot_overview(metadata, counts, summary)
    fingerprints, performance = _snapshot_comparison(analysis_report)

    snapshot = {
        "overview": overview,
        "counts": counts,
        "entity_total": sum(counts.values()),
        "method_total": _count_methods(model),
        "endpoint_total": len(endpoint_rows),
        "relation_calls_total": len(relation_calls),
        "relation_dependencies_total": len(relation_dependencies),
        "top_entities": top_entities,
        "endpoint_rows": endpoint_rows,
        "relation_calls": relation_calls,
        "relation_dependencies": relation_dependencies,
        "document_map": summary.get("document_map", []) or [],
        "architecture": summary.get("architecture", {}) or {},
        "communications": summary.get("communications", {}) or {},
        "risks": summary.get("risks", []) or [],
        "heavy_classes": summary.get("heavy_classes", []) or [],
        "next_steps": summary.get("next_steps", []) or [],
        "traceability": summary.get("traceability", {}) or {},
        "visual_legend": summary.get("visual_legend", []) or [],
        "fingerprints": fingerprints,
        "performance": performance,
        "project_name": overview.get("project_name", "Proyecto"),
        "generated_at": overview.get("generated_at") or metadata.get("generated_at"),
    }
    return snapshot


def _snapshot_overview(metadata: dict[str, Any], counts: dict[str, int], summary: dict[str, Any]) -> dict[str, Any]:
    overview = summary.get("overview", {}) or {}
    if overview:
        return overview
    return _fallback_overview(metadata, counts, summary)


def _fallback_overview(metadata: dict[str, Any], counts: dict[str, int], summary: dict[str, Any]) -> dict[str, Any]:
    return {
        "project_name": metadata.get("project_name") or Path(_text(metadata.get("project_path"), "project")).name,
        "language": metadata.get("language", "Java"),
        "build_tool": metadata.get("build_tool", "Desconocido"),
        "analysis_duration": _format_duration(metadata.get("analysis_duration_seconds")),
        "confidence": metadata.get("confidence", "—"),
        "project_path": metadata.get("project_path", ""),
        "summary": summary.get("summary") or f"Proyecto con {sum(counts.values())} entidad(es) detectada(s).",
        "takeaways": [
            "Los controladores muestran la superficie HTTP del sistema.",
            "Los servicios explican la lógica y el flujo principal.",
            "Los repositorios marcan el borde de persistencia.",
            "Los DTOs aclaran el contrato de transporte.",
        ],
    }


def _format_duration(value: Any) -> str:
    if isinstance(value, (int, float)):
        return f"{float(value):.2f}s"
    if isinstance(value, str) and value.strip():
        return value.strip()
    return "—"


def _text(value: Any, default: str = "") -> str:
    return default if value is None else str(value)


def load_existing_bundle(output_dir: Path) -> DashboardBundle | None:
    paths = _output_paths(Path(output_dir))
    model = _load_json(paths["model"])
    if model is None:
        return None
    summary = _load_json(paths["summary"]) or {}
    analysis_report = _load_json(paths["report"])
    project_path = Path(_text((summary.get("overview", {}) or {}).get("project_path") or model.get("metadata", {}).get("project_path") or output_dir, str(output_dir)))
    return DashboardBundle(project_path=project_path, output_dir=Path(output_dir), model=model, summary=summary, analysis_report=analysis_report)


def _run_analysis(project_path: Path, output_dir: Path) -> DashboardBundle:
    from apkg.pipeline import run_analyze

    run_analyze(project_path, output_dir)
    bundle = load_existing_bundle(output_dir)
    if bundle is None:
        raise RuntimeError("No se pudo cargar la salida generada por el análisis.")
    return bundle


def _entity_chart_spec(snapshot: dict[str, Any]) -> dict[str, list[Any]]:
    labels = ["Controladores", "Servicios", "Repositorios", "DTOs"]
    values = [snapshot["counts"]["controllers"], snapshot["counts"]["services"], snapshot["counts"]["repositories"], snapshot["counts"]["dtos"]]
    return {"labels": labels, "values": values}


def _method_chart_spec(snapshot: dict[str, Any]) -> dict[str, list[Any]]:
    top_entities = snapshot["top_entities"]
    return {
        "labels": [item["name"] for item in top_entities],
        "values": [item["method_count"] for item in top_entities],
    }


def _apply_styles(st: Any) -> None:
    st.markdown(
        f"""
        <style>
            :root {{
                --apkg-bg: {THEME.bg};
                --apkg-surface: {THEME.surface};
                --apkg-surface-alt: {THEME.surface_alt};
                --apkg-text: {THEME.text};
                --apkg-muted: {THEME.text_muted};
                --apkg-border: {THEME.border};
            }}
            .apkg-hero {{
                padding: 1.5rem 1.6rem;
                border-radius: 24px;
                background: linear-gradient(135deg, {THEME.hero_start}, {THEME.hero_end});
                color: {THEME.text};
                border: 1px solid {THEME.border};
                box-shadow: 0 18px 42px rgba(0,0,0,0.18);
            }}
            .apkg-hero h1 {{
                margin: 0;
                font-size: 2.3rem;
                line-height: 1.05;
            }}
            .apkg-hero p {{
                margin: 0.65rem 0 0 0;
                max-width: 70ch;
                color: {THEME.text_muted};
            }}
            .apkg-chip-group {{
                display: flex;
                flex-wrap: wrap;
                gap: 0.4rem;
                margin-top: 0.75rem;
            }}
            .apkg-chip {{
                display: inline-flex;
                align-items: center;
                padding: 0.35rem 0.7rem;
                border-radius: 999px;
                background: {THEME.surface_alt};
                color: {THEME.text};
                font-size: 0.82rem;
            }}
            .apkg-shell {{
                margin-bottom: 1rem;
            }}
            .apkg-strip {{
                display: grid;
                grid-template-columns: repeat(4, minmax(0, 1fr));
                gap: 0.75rem;
                margin: 0.9rem 0 0.6rem 0;
            }}
            .apkg-strip-card {{
                padding: 0.9rem 1rem;
                border-radius: 18px;
                background: linear-gradient(180deg, {THEME.surface}, {THEME.background_soft});
                border: 1px solid {THEME.border};
                box-shadow: 0 10px 22px rgba(15, 23, 42, 0.04);
                min-width: 0;
            }}
            .apkg-strip-card__label {{
                display: block;
                margin-bottom: 0.35rem;
                color: {THEME.text_muted};
                font-size: 0.75rem;
                text-transform: uppercase;
                letter-spacing: 0.08em;
            }}
            .apkg-strip-card__value {{
                display: block;
                color: {THEME.text};
                font-size: 1.02rem;
                font-weight: 700;
                line-height: 1.18;
            }}
            .apkg-strip-card__hint {{
                display: block;
                margin-top: 0.35rem;
                color: {THEME.text_muted};
                font-size: 0.8rem;
                line-height: 1.25;
            }}
            .apkg-nav {{
                display: grid;
                grid-template-columns: repeat(7, minmax(0, 1fr));
                gap: 0.5rem;
                margin: 0.25rem 0 1rem 0;
            }}
            .apkg-nav-card {{
                padding: 0.8rem 0.9rem;
                border-radius: 16px;
                border: 1px solid {THEME.border};
                background: {THEME.surface};
                box-shadow: 0 8px 18px rgba(15, 23, 42, 0.04);
                min-width: 0;
            }}
            .apkg-nav-card__label {{
                display: block;
                color: {THEME.text};
                font-size: 0.88rem;
                font-weight: 700;
                line-height: 1.15;
            }}
            .apkg-nav-card__hint {{
                display: block;
                margin-top: 0.25rem;
                color: {THEME.text_muted};
                font-size: 0.74rem;
                line-height: 1.2;
            }}
            .apkg-kpis {{
                display: grid;
                grid-template-columns: repeat(6, minmax(0, 1fr));
                gap: 0.75rem;
                margin: 1rem 0 0.5rem 0;
            }}
            .apkg-kpi {{
                padding: 0.95rem 1rem;
                border-radius: 18px;
                background: {THEME.surface};
                border: 1px solid {THEME.border};
                box-shadow: 0 8px 18px rgba(15, 23, 42, 0.04);
                min-width: 0;
            }}
            .apkg-kpi__label {{
                display: block;
                margin-bottom: 0.35rem;
                color: {THEME.text_muted};
                font-size: 0.78rem;
                text-transform: uppercase;
                letter-spacing: 0.08em;
            }}
            .apkg-kpi__value {{
                display: block;
                color: {THEME.text};
                font-size: 1.35rem;
                font-weight: 700;
                line-height: 1.05;
            }}
            .apkg-kpi__hint {{
                display: block;
                margin-top: 0.35rem;
                color: {THEME.text_muted};
                font-size: 0.8rem;
                line-height: 1.25;
            }}
            .apkg-card-grid {{
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
                gap: 0.75rem;
                margin: 0.85rem 0 1rem 0;
            }}
            .apkg-card {{
                padding: 0.95rem 1rem;
                border-radius: 18px;
                background: linear-gradient(180deg, {THEME.surface}, {THEME.background_soft});
                border: 1px solid {THEME.border};
                border-top: 4px solid var(--apkg-card-accent, {THEME.accent});
                box-shadow: 0 10px 22px rgba(15, 23, 42, 0.04);
                min-width: 0;
            }}
            .apkg-card__label {{
                display: block;
                margin-bottom: 0.35rem;
                color: {THEME.text_muted};
                font-size: 0.75rem;
                text-transform: uppercase;
                letter-spacing: 0.08em;
            }}
            .apkg-card__value {{
                display: block;
                color: {THEME.text};
                font-size: 1.05rem;
                font-weight: 700;
                line-height: 1.15;
            }}
            .apkg-card__hint {{
                display: block;
                margin-top: 0.35rem;
                color: {THEME.text_muted};
                font-size: 0.8rem;
                line-height: 1.25;
            }}
            .apkg-card__meta {{
                display: block;
                margin-top: 0.45rem;
                color: {THEME.text};
                font-size: 0.76rem;
                line-height: 1.2;
                opacity: 0.88;
            }}
            @media (max-width: 1200px) {{
                .apkg-nav {{
                    grid-template-columns: repeat(4, minmax(0, 1fr));
                }}
                .apkg-strip {{
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                }}
                .apkg-kpis {{
                    grid-template-columns: repeat(3, minmax(0, 1fr));
                }}
            }}
            @media (max-width: 700px) {{
                .apkg-nav {{
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                }}
                .apkg-strip {{
                    grid-template-columns: 1fr;
                }}
                .apkg-kpis {{
                    grid-template-columns: 1fr;
                }}
                .apkg-hero {{
                    padding: 1.15rem 1rem;
                }}
                .apkg-hero h1 {{
                    font-size: 1.8rem;
                }}
                .apkg-hero p {{
                    max-width: none;
                }}
                .apkg-chip {{
                    width: 100%;
                    justify-content: flex-start;
                }}
                .apkg-kpi {{
                    padding: 0.8rem 0.85rem;
                }}
                .apkg-kpi__value {{
                    font-size: 1.2rem;
                }}
            }}
            @media (max-width: 520px) {{
                .apkg-shell {{
                    margin-bottom: 0.75rem;
                }}
                .apkg-nav-card__hint {{
                    font-size: 0.7rem;
                }}
                .apkg-strip-card__hint {{
                    font-size: 0.75rem;
                }}
                .apkg-kpi__hint {{
                    font-size: 0.75rem;
                }}
            }}
        </style>
        """,
        unsafe_allow_html=True,
    )


def _score_band(snapshot: dict[str, Any]) -> dict[str, Any]:
    architecture = snapshot.get("architecture", {}) or {}
    score = architecture.get("score", {}) or {}
    subscores = score.get("subscores", {}) or {}
    return {
        "overall": score.get("overall", "—"),
        "severity": score.get("severity", "—"),
        "coupling": subscores.get("coupling", "—"),
        "modularity": subscores.get("modularity", "—"),
        "complexity": subscores.get("complexity", "—"),
        "layering": subscores.get("layering", "—"),
    }


def _render_hero(st: Any, snapshot: dict[str, Any], comparison: dict[str, Any] | None = None) -> None:
    architecture = snapshot.get("architecture", {}) or {}
    score = _score_band(snapshot)
    chips = [
        f"Proyecto: {snapshot.get('project_name', 'Proyecto')}",
        f"Entidades: {snapshot.get('entity_total', 0)}",
        f"{METRIC_METHODS_LABEL}: {snapshot.get('method_total', 0)}",
        f"Endpoints: {snapshot.get('endpoint_total', 0)}",
        f"Score: {score['overall']}",
        f"Severidad: {score['severity']}",
    ]
    if comparison and comparison.get("available"):
        chips.append(f"Comparado con: {comparison.get('baseline_label', 'Salida base')}")
    summary_text = _text(architecture.get("summary") or snapshot["overview"].get("summary"), "")
    st.markdown(
        f"""
        <div class="apkg-shell">
        <div class="apkg-hero">
            <h1>{snapshot.get('project_name', APP_TITLE)}</h1>
            <p>{APP_SUBTITLE}</p>
            <p>{summary_text}</p>
            <div class="apkg-chip-group">{' '.join(f'<span class="apkg-chip">{chip}</span>' for chip in chips)}</div>
        </div>
        </div>
        """,
        unsafe_allow_html=True,
    )


def _render_kpi_strip(st: Any, snapshot: dict[str, Any]) -> None:
    score = _score_band(snapshot)
    architecture = snapshot.get("architecture", {}) or {}
    graph = architecture.get("graph", {}) or {}
    central_nodes = graph.get("central_nodes", []) or []
    hotspots = graph.get("hotspots", []) or []
    kpis = [
        ("Controladores", snapshot["counts"]["controllers"], "Entradas HTTP detectadas"),
        ("Servicios", snapshot["counts"]["services"], "Orquestación de negocio"),
        ("Repositorios", snapshot["counts"]["repositories"], "Bordes de persistencia"),
        ("DTOs", snapshot["counts"]["dtos"], "Contratos de transporte"),
        (METRIC_METHODS_LABEL, snapshot["method_total"], f"Nodos centrales: {len(central_nodes)}"),
        ("Salud", score["overall"], f"Severidad: {score['severity']} | Hotspots: {len(hotspots)}"),
    ]
    st.markdown(
        "<div class='apkg-kpis'>"
        + "".join(
            f"<div class='apkg-kpi'><span class='apkg-kpi__label'>{label}</span><span class='apkg-kpi__value'>{value}</span><span class='apkg-kpi__hint'>{hint}</span></div>"
            for label, value, hint in kpis
        )
        + HTML_DIV_CLOSE,
        unsafe_allow_html=True,
    )


def _workspace_strip_items(snapshot: dict[str, Any], comparison: dict[str, Any] | None, filters: DashboardFilters) -> list[dict[str, str]]:
    score = _score_band(snapshot)
    graph = snapshot.get("architecture", {}) or {}
    graph_info = graph.get("graph", {}) or {}
    comparison_state = _comparison_status(snapshot, comparison)
    active_filters = _active_filter_chips(filters)
    return [
    {
            "label": "Vista",
            "value": "Exploración activa",
            "hint": f"{snapshot.get('project_name', APP_TITLE)} · {snapshot.get('generated_at', 'sin fecha')}",
        },
        {
            "label": "Cobertura",
            "value": f"{snapshot.get('entity_total', 0)} entidad(es) · {snapshot.get('method_total', 0)} método(s)",
            "hint": f"{snapshot.get('endpoint_total', 0)} endpoint(s) · {graph_info.get('edge_total', 0)} relación(es)",
        },
        {
            "label": "Arquitectura",
            "value": f"Score {score['overall']} · {score['severity']}",
            "hint": f"Hotspots: {len(graph_info.get('hotspots', []) or [])} · Núcleos: {len(graph_info.get('central_nodes', []) or [])}",
        },
        {
            "label": "Estado",
            "value": comparison_state["baseline_label"] if comparison_state["available"] else "Sin baseline",
            "hint": active_filters[0] if active_filters else "Sin filtros activos",
        },
    ]


def _navigation_items(snapshot: dict[str, Any], graph_data: dict[str, Any], comparison: dict[str, Any] | None) -> list[dict[str, str]]:
    score = _score_band(snapshot)
    architecture = snapshot.get("architecture", {}) or {}
    graph = architecture.get("graph", {}) or {}
    comparison_state = _comparison_status(snapshot, comparison)
    return [
        {
            "label": "Resumen",
            "hint": f"{snapshot.get('entity_total', 0)} entidad(es) · score {score['overall']}",
        },
        {
            "label": "Entidades",
            "hint": f"{len(graph_data.get('entities', []) or [])} visibles",
        },
        {
            "label": "Relaciones",
            "hint": f"{len(graph_data.get('edges', []) or [])} visibles",
        },
        {
            "label": "API",
            "hint": f"{snapshot.get('endpoint_total', 0)} endpoints",
        },
        {
            "label": "Grafo",
            "hint": f"{graph.get('node_total', 0)} nodos · {graph.get('edge_total', 0)} aristas",
        },
        {
            "label": "Trazabilidad",
            "hint": f"{len(snapshot.get('fingerprints', {}) or {})} huellas · {comparison_state['changed_metrics']} cambios",
        },
        {
            "label": "Datos",
            "hint": "Modelo y salida cruda",
        },
    ]


def _render_navigation_strip(st: Any, snapshot: dict[str, Any], graph_data: dict[str, Any], comparison: dict[str, Any] | None) -> None:
    items = _navigation_items(snapshot, graph_data, comparison)
    st.markdown(
        "<div class='apkg-nav'>"
        + "".join(
            f"<div class='apkg-nav-card'><span class='apkg-nav-card__label'>{item['label']}</span><span class='apkg-nav-card__hint'>{item['hint']}</span></div>"
            for item in items
        )
        + HTML_DIV_CLOSE,
        unsafe_allow_html=True,
    )


def _render_workspace_strip(st: Any, snapshot: dict[str, Any], comparison: dict[str, Any] | None, filters: DashboardFilters) -> None:
    items = _workspace_strip_items(snapshot, comparison, filters)
    st.markdown(
        "<div class='apkg-strip'>"
        + "".join(
            f"<div class='apkg-strip-card'><span class='apkg-strip-card__label'>{item['label']}</span><span class='apkg-strip-card__value'>{item['value']}</span><span class='apkg-strip-card__hint'>{item['hint']}</span></div>"
            for item in items
        )
        + HTML_DIV_CLOSE,
        unsafe_allow_html=True,
    )


def _comparison_status(snapshot: dict[str, Any], comparison: dict[str, Any] | None) -> dict[str, Any]:
    if not comparison or not comparison.get("available"):
        return {
            "available": False,
            "baseline_label": "Sin baseline",
            "changed_metrics": 0,
            "changed_fingerprints": 0,
            "current_project": snapshot.get("project_name", "Proyecto"),
        }
    changed_metrics = [row for row in comparison.get("rows", []) or [] if row.get("delta") not in (0, 0.0, "0", "0.0", "—")]
    changed_fingerprints = [row for row in comparison.get("fingerprint_rows", []) or [] if row.get("estado") == COMPARISON_STATUS_CHANGED]
    return {
        "available": True,
        "baseline_label": comparison.get("baseline_label", "Salida base"),
        "changed_metrics": len(changed_metrics),
        "changed_fingerprints": len(changed_fingerprints),
        "current_project": snapshot.get("project_name", "Proyecto"),
    }


def _render_comparison_banner(st: Any, snapshot: dict[str, Any], comparison: dict[str, Any] | None = None) -> None:
    status = _comparison_status(snapshot, comparison)
    if not status["available"]:
        st.info("No hay baseline activo. El dashboard muestra solo la salida actual.")
        return
    st.success(
        f"Comparando {status['current_project']} contra {status['baseline_label']} · "
        f"{status['changed_metrics']} métrica(s) cambiada(s) · {status['changed_fingerprints']} huella(s) cambiada(s)"
    )


def _render_focus_banner(st: Any) -> None:
    focus_state = st.session_state.get(SESSION_FOCUS_KEY, {}) if hasattr(st, "session_state") else {}
    if not isinstance(focus_state, dict):
        return
    entity = _text(focus_state.get("entity"), "").strip()
    endpoint = _text(focus_state.get("endpoint"), "").strip()
    source = _text(focus_state.get("source"), "").strip()
    if not entity and not endpoint:
        st.caption("Sin foco activo: selecciona una entidad o un endpoint para centrar la navegación.")
        return
    parts = ["Foco activo"]
    if entity:
        parts.append(f"Entidad: {entity}")
    if endpoint:
        parts.append(f"Endpoint: {endpoint}")
    if source:
        parts.append(f"Origen: {source}")
    st.info(" · ".join(parts))


def _active_filter_chips(filters: DashboardFilters) -> list[str]:
    chips: list[str] = []
    if filters.entity_kinds != ENTITY_KIND_ORDER:
        labels = [ENTITY_KIND_LABELS.get(kind, kind) for kind in filters.entity_kinds]
        chips.append(f"Tipos: {', '.join(labels)}")
    search_term = _text(filters.search_term, "").strip()
    if search_term:
        chips.append(f"Búsqueda: {search_term}")
    if filters.min_methods > 0:
        chips.append(f"Mínimo de métodos: {filters.min_methods}")
    return chips


def _render_filters_banner(st: Any, filters: DashboardFilters) -> None:
    chips = _active_filter_chips(filters)
    if not chips:
        st.caption("Filtros activos: todos los tipos, sin búsqueda y sin mínimo de métodos.")
        return
    st.info("Filtros activos · " + " · ".join(chips))


def _dashboard_welcome_payload(current_bundle: DashboardBundle | None) -> dict[str, Any]:
    mode_label = "salida existente" if current_bundle and load_existing_bundle(current_bundle.output_dir) is not None else "análisis de proyecto"
    return {
        "title": APP_TITLE,
        "subtitle": APP_SUBTITLE,
        "mode_label": mode_label,
        "chips": [
            "HTML y PDF ya salen listos para revisar",
            f"Modo activo: {mode_label}",
            "Usa la barra lateral para abrir una salida o volver a analizar el proyecto",
        ],
        "call_to_action": "Elige una salida existente o analiza de nuevo el proyecto desde la barra lateral.",
    }


def _dashboard_loading_message(project_path: Path, output_dir: Path) -> str:
    return (
        f"Procesando {project_path} y preparando la salida en {output_dir}. "
        "Mantengo el foco y la comparación si la nueva salida usa la misma carpeta."
    )

def _comparison_report_payload(snapshot: dict[str, Any], comparison: dict[str, Any]) -> dict[str, Any]:
    return {
        "schema_version": "1.0",
        "artifact_type": "comparison_report",
        "project_name": snapshot.get("project_name", "Proyecto"),
        "generated_at": snapshot.get("generated_at", ""),
        "baseline_label": comparison.get("baseline_label", ""),
        "overview": snapshot.get("overview", {}),
        "architecture": snapshot.get("architecture", {}),
        "audit": _comparison_audit_payload(snapshot, comparison),
        "metrics": comparison.get("rows", []),
        "fingerprints": comparison.get("fingerprint_rows", []),
    }


def _comparison_summary_markdown(snapshot: dict[str, Any], comparison: dict[str, Any]) -> str:
    if not comparison.get("available"):
        return ""

    rows = comparison.get("rows", []) or []
    fingerprint_rows = comparison.get("fingerprint_rows", []) or []
    changed_metrics = [row for row in rows if row.get("delta") not in (0, 0.0, "0", "0.0", "—")]
    changed_fingerprints = [row for row in fingerprint_rows if row.get("estado") == COMPARISON_STATUS_CHANGED]
    unchanged_fingerprints = [row for row in fingerprint_rows if row.get("estado") == "igual"]

    lines = [
        "# Resumen de comparación",
        "",
        f"- Proyecto: {snapshot.get('project_name', 'Proyecto')}",
        f"- Base: {comparison.get('baseline_label', 'Salida base')}",
        f"- Métricas comparadas: {len(rows)}",
        f"- Métricas cambiadas: {len(changed_metrics)}",
        f"- Huellas cambiadas: {len(changed_fingerprints)}",
        f"- Huellas sin cambios: {len(unchanged_fingerprints)}",
    ]

    lines.extend(_comparison_module_snapshot_lines(snapshot))
    lines.extend(_comparison_module_dependency_lines(snapshot))
    lines.extend(_comparison_audit_lines(snapshot, comparison))

    if changed_metrics:
        lines.extend(["", "## Métricas cambiadas", ""])
        for row in changed_metrics:
            lines.append(
                f"- {row.get(COMPARISON_METRIC_KEY, 'Desconocido')}: {row.get('base', '—')} -> {row.get('actual', '—')} (delta {row.get('delta', '—')})"
            )

    if changed_fingerprints:
        lines.extend(["", "## Huellas cambiadas", ""])
        for row in changed_fingerprints:
            lines.append(f"- {row.get('huella', 'Desconocida')}: cambió")

    return "\n".join(lines).strip() + "\n"


def _persist_comparison_report(output_dir: Path, snapshot: dict[str, Any], comparison: dict[str, Any]) -> Path:
    analysis_dir = _output_paths(output_dir)["analysis_dir"]
    analysis_dir.mkdir(parents=True, exist_ok=True)
    report_path = analysis_dir / COMPARISON_REPORT_FILENAME
    summary_path = analysis_dir / COMPARISON_SUMMARY_FILENAME
    summary_path.write_text(_comparison_summary_markdown(snapshot, comparison), encoding="utf-8")
    report_path.write_text(
        json.dumps(_comparison_report_payload(snapshot, comparison), indent=2, ensure_ascii=False),
        encoding="utf-8",
    )
    return report_path


def _download_artifacts(bundle: DashboardBundle, snapshot: dict[str, Any], comparison: dict[str, Any] | None = None) -> list[dict[str, Any]]:
    paths = _output_paths(bundle.output_dir)
    artifacts: list[dict[str, Any]] = []

    if paths["html"].is_file():
        artifacts.append(
            {
                "label": "Descargar HTML",
                "description": "Informe visual autocontenido para lectura rápida.",
                "data": paths["html"].read_text(encoding="utf-8"),
                "file_name": paths["html"].name,
                "mime": "text/html",
            }
        )
    if paths["pdf"].is_file():
        artifacts.append(
            {
                "label": "Descargar PDF",
                "description": "Informe ejecutivo listo para compartir o imprimir.",
                "data": paths["pdf"].read_bytes(),
                "file_name": paths["pdf"].name,
                "mime": "application/pdf",
            }
        )
    if paths["summary"].is_file():
        artifacts.append(
            {
                "label": "Descargar SUMMARY.json",
                "description": "Resumen canónico con score, insights, riesgos y mapa de lectura.",
                "data": paths["summary"].read_text(encoding="utf-8"),
                "file_name": paths["summary"].name,
                "mime": APPLICATION_JSON_MIME,
            }
        )
    if paths["report"].is_file():
        artifacts.append(
            {
                "label": "Descargar analysis_report.json",
                "description": "Métricas, huellas y tiempos del análisis ejecutado.",
                "data": paths["report"].read_text(encoding="utf-8"),
                "file_name": paths["report"].name,
                "mime": APPLICATION_JSON_MIME,
            }
        )
    if comparison and comparison.get("available") and paths["comparison_summary"].is_file():
        artifacts.append(
            {
                "label": "Descargar comparison_summary.md",
                "description": "Resumen en Markdown con módulos, huellas y audit trail de la comparación.",
                "data": paths["comparison_summary"].read_text(encoding="utf-8"),
                "file_name": paths["comparison_summary"].name,
                "mime": "text/markdown",
            }
        )

    artifacts.append(
        {
            "label": "Descargar JSON",
            "description": "Modelo técnico normalizado con entidades, relaciones y endpoints.",
            "data": json.dumps(bundle.model, indent=2, ensure_ascii=False),
            "file_name": MODEL_JSON_FILENAME,
            "mime": APPLICATION_JSON_MIME,
        }
    )

    if comparison and comparison.get("available"):
        artifacts.append(
            {
                "label": "Descargar comparison_report.json",
                "description": "Deltas, huellas y audit trail respecto al baseline seleccionado.",
                "data": json.dumps(_comparison_report_payload(snapshot, comparison), indent=2, ensure_ascii=False),
                "file_name": COMPARISON_REPORT_FILENAME,
                "mime": APPLICATION_JSON_MIME,
            }
        )

    return artifacts

def _render_downloads(st: Any, bundle: DashboardBundle, snapshot: dict[str, Any], comparison: dict[str, Any] | None = None) -> None:
    artifacts = _download_artifacts(bundle, snapshot, comparison)
    if not artifacts:
        return

    st.markdown("### Artefactos listos para llevar")
    st.info(_downloads_preamble_message(comparison))
    st.caption("Elige el formato según lo que necesites compartir, automatizar o comparar.")
    columns = st.columns(min(len(artifacts), 3))
    for index, artifact in enumerate(artifacts):
        column = columns[index % len(columns)]
        column.download_button(
            artifact["label"],
            data=artifact["data"],
            file_name=artifact["file_name"],
            mime=artifact["mime"],
            use_container_width=True,
            help=artifact["description"],
        )


def _downloads_preamble_message(comparison: dict[str, Any] | None) -> str:
    read_focus = "REPORT.html y REPORT.pdf para lectura humana"
    integration_focus = "model.json para integrar con otras herramientas"
    analysis_focus = "SUMMARY.json y analysis_report.json para revisar el análisis"
    comparison_focus = "comparison_report.json y comparison_summary.md para comparar contra una base" if comparison and comparison.get("available") else "sin baseline activa, la comparación no está incluida"
    return (
        f"Empieza por lo que quieras hacer: usa {read_focus}, {integration_focus} o {analysis_focus}. "
        f"Estado de comparación: {comparison_focus}."
    )


def _render_metric_row(st: Any, snapshot: dict[str, Any]) -> None:
    cols = st.columns(5)
    cols[0].metric("Controladores", snapshot["counts"]["controllers"])
    cols[1].metric("Servicios", snapshot["counts"]["services"])
    cols[2].metric("Repositorios", snapshot["counts"]["repositories"])
    cols[3].metric("DTOs", snapshot["counts"]["dtos"])
    cols[4].metric(METRIC_METHODS_LABEL, snapshot["method_total"])


def _render_metric_table(st: Any, title: str, rows: list[dict[str, Any]]) -> None:
    if not rows:
        return
    st.markdown(f"### {title}")
    st.table(rows)


def _performance_rows(performance: dict[str, Any]) -> list[dict[str, Any]]:
    timing = performance.get("timing", {}) if isinstance(performance, dict) else {}
    rows: list[dict[str, Any]] = []
    if isinstance(timing, dict):
        for stage, seconds in timing.items():
            if isinstance(seconds, (int, float)):
                rows.append({"stage": stage, "seconds": round(float(seconds), 4)})
    return rows


def _fingerprint_rows(fingerprints: dict[str, Any]) -> list[dict[str, Any]]:
    return [{"kind": name, "hash": value} for name, value in fingerprints.items()]


def _architecture_metric_rows(performance: dict[str, Any]) -> list[dict[str, Any]]:
    architecture = performance.get("architecture", {}) if isinstance(performance, dict) else {}
    if not isinstance(architecture, dict):
        return []
    rows: list[dict[str, Any]] = []
    rows.append({"metric": "Nodos", "value": architecture.get("node_total", "—")})
    rows.append({"metric": "Relaciones", "value": architecture.get("edge_total", "—")})
    rows.append({"metric": "Densidad", "value": architecture.get("density", "—")})
    return rows


def _central_nodes_rows(performance: dict[str, Any]) -> list[dict[str, Any]]:
    architecture = performance.get("architecture", {}) if isinstance(performance, dict) else {}
    if not isinstance(architecture, dict):
        return []
    central_nodes = architecture.get("central_nodes", []) or []
    rows: list[dict[str, Any]] = []
    for node in central_nodes:
        if not isinstance(node, dict):
            continue
        rows.append(
            {
                "name": node.get("name", "Desconocido"),
                "degree": node.get("degree", 0),
                "incoming": node.get("incoming", 0),
                "outgoing": node.get("outgoing", 0),
            }
        )
    return rows


def _cycle_rows(performance: dict[str, Any]) -> list[dict[str, Any]]:
    architecture = performance.get("architecture", {}) if isinstance(performance, dict) else {}
    if not isinstance(architecture, dict):
        return []
    cycles = architecture.get("cycles", []) or []
    rows: list[dict[str, Any]] = []
    for index, cycle in enumerate(cycles, start=1):
        if not isinstance(cycle, list) or not cycle:
            continue
        rows.append(
            {
                "id": index,
                "longitud": len(cycle),
                "ruta": " -> ".join(str(item) for item in cycle),
            }
        )
    return rows


def _render_traceability_metrics(st: Any, performance: dict[str, Any], fingerprints: dict[str, Any]) -> None:
    if performance:
        st.markdown("### Métricas comparables")
        metric_cols = st.columns(4)
        counts = performance.get("counts", {}) or {}
        metric_cols[0].metric("Archivos", counts.get("files", "—"))
        metric_cols[1].metric("Entidades", counts.get("entities", "—"))
        metric_cols[2].metric(METRIC_METHODS_LABEL, counts.get("methods", "—"))
        metric_cols[3].metric("Endpoints", counts.get("endpoints", "—"))
        _render_metric_table(st, "Tiempos por etapa", _performance_rows(performance))
        _render_metric_table(st, "Acoplamiento y centralidad", _architecture_metric_rows(performance))
        _render_metric_table(st, "Nodos más centrales", _central_nodes_rows(performance))
        _render_metric_table(st, "Ciclos detectados", _cycle_rows(performance))
    if fingerprints:
        _render_metric_table(st, "Huellas reproducibles", _fingerprint_rows(fingerprints))


def _render_traceability_comparison(st: Any, comparison: dict[str, Any]) -> None:
    if not comparison.get("available"):
        return
    st.markdown("### Comparación con otra salida")
    st.caption(f"Base: {comparison.get('baseline_label', 'Salida base')}")
    st.info(_comparison_summary_message(comparison))
    _render_metric_table(st, "Deltas de análisis", comparison.get("rows", []))
    fingerprint_rows = comparison.get("fingerprint_rows", []) or []
    if fingerprint_rows:
        _render_metric_table(st, "Comparación de huellas", fingerprint_rows)


def _comparison_summary_message(comparison: dict[str, Any]) -> str:
    rows = comparison.get("rows", []) or []
    fingerprint_rows = comparison.get("fingerprint_rows", []) or []
    changed_metrics = [row for row in rows if row.get("delta") not in (0, 0.0, "0", "0.0", "—")]
    changed_fingerprints = [row for row in fingerprint_rows if row.get("estado") == COMPARISON_STATUS_CHANGED]
    return (
        f"Resumen de comparación: {len(rows)} métrica(s) y {len(fingerprint_rows)} huella(s). "
        f"Cambios detectados: {len(changed_metrics)} métrica(s) y {len(changed_fingerprints)} huella(s)."
    )


def _render_optional_table(st: Any, title: str, rows: list[dict[str, Any]]) -> None:
    if rows:
        st.markdown(f"### {title}")
        st.table(rows)


def _render_traceability_architecture_sections(st: Any, architecture: dict[str, Any]) -> None:  # NOSONAR
    st.info(_architecture_summary_message(architecture))
    layer_health = architecture.get("layer_health", {}) if isinstance(architecture, dict) else {}
    _render_optional_table(st, "Capas mal definidas", layer_health.get("issues", []) or [] if isinstance(layer_health, dict) else [])
    context_health = architecture.get("context_health", {}) if isinstance(architecture, dict) else {}
    _render_optional_table(st, "Contextos mal delimitados", context_health.get("issues", []) or [] if isinstance(context_health, dict) else [])
    _render_optional_table(st, "Contextos detectados", architecture.get("context_map", []) if isinstance(architecture, dict) else [])
    _render_optional_table(st, "Módulos detectados", architecture.get("module_map", []) if isinstance(architecture, dict) else [])
    module_dependencies = architecture.get("module_dependencies", {}) if isinstance(architecture, dict) else {}
    _render_optional_table(st, "Dependencias entre módulos", module_dependencies.get("module_edges", []) or [] if isinstance(module_dependencies, dict) else [])
    graph = architecture.get("graph", {}) if isinstance(architecture, dict) else {}
    _render_optional_table(st, "Nodos críticos", graph.get("central_nodes", []) or [] if isinstance(graph, dict) else [])
    _render_optional_table(st, SUMMARY_PULSE_CRITICALS_LABEL, graph.get("hotspots", []) or [] if isinstance(graph, dict) else [])
    _render_optional_table(st, "Ciclos del grafo", [{"ruta": " -> ".join(cycle), "longitud": len(cycle)} for cycle in graph.get("cycles", []) or []] if isinstance(graph, dict) else [])
    score = architecture.get("score", {}) if isinstance(architecture, dict) else {}
    if isinstance(score, dict) and score:
        st.markdown("### Salud arquitectónica")
        cols = st.columns(4)
        cols[0].metric("Visión global", score.get("overall", "—"))
        cols[1].metric("Severidad", score.get("severity", "—"))
        subscores = score.get("subscores", {}) or {}
        cols[2].metric("Acoplamiento", subscores.get("coupling", "—"))
        cols[3].metric("Modularidad", subscores.get("modularity", "—"))
        _render_optional_table(st, "Subpuntuaciones", [{"metric": key, "value": value} for key, value in subscores.items()])
    _render_optional_table(st, SUMMARY_PULSE_INSIGHTS_LABEL, architecture.get("insights", []) if isinstance(architecture, dict) else [])


def _architecture_summary_message(architecture: dict[str, Any]) -> str:
    if not isinstance(architecture, dict) or not architecture:
        return "Resumen de arquitectura no disponible en esta salida."

    node_total = _architecture_node_total(architecture)
    edge_total = _architecture_edge_total(architecture)
    context_count = _architecture_context_count(architecture)
    module_count = _architecture_module_count(architecture)
    issue_count = _architecture_issue_count(architecture)
    status_text = _architecture_status_text(architecture)
    return (
        f"Arquitectura con {node_total} nodo(s), {edge_total} relación(es), {context_count} contexto(s) y {module_count} módulo(s). "
        f"Incidencias acumuladas: {issue_count}. Estado: {status_text}."
    )


def _architecture_graph(architecture: dict[str, Any]) -> dict[str, Any]:
    graph = architecture.get("graph", {}) if isinstance(architecture, dict) else {}
    return graph if isinstance(graph, dict) else {}


def _architecture_context_health(architecture: dict[str, Any]) -> dict[str, Any]:
    context_health = architecture.get("context_health", {}) if isinstance(architecture, dict) else {}
    return context_health if isinstance(context_health, dict) else {}


def _architecture_module_dependencies(architecture: dict[str, Any]) -> dict[str, Any]:
    module_dependencies = architecture.get("module_dependencies", {}) if isinstance(architecture, dict) else {}
    return module_dependencies if isinstance(module_dependencies, dict) else {}


def _architecture_layer_health(architecture: dict[str, Any]) -> dict[str, Any]:
    layer_health = architecture.get("layer_health", {}) if isinstance(architecture, dict) else {}
    return layer_health if isinstance(layer_health, dict) else {}


def _architecture_node_total(architecture: dict[str, Any]) -> Any:
    graph = _architecture_graph(architecture)
    return graph.get("node_total", architecture.get("node_total", "—"))


def _architecture_edge_total(architecture: dict[str, Any]) -> Any:
    graph = _architecture_graph(architecture)
    return graph.get("edge_total", architecture.get("edge_total", "—"))


def _architecture_context_count(architecture: dict[str, Any]) -> Any:
    context_health = _architecture_context_health(architecture)
    return context_health.get("context_count", len(context_health.get("contexts", []) or []))


def _architecture_module_count(architecture: dict[str, Any]) -> Any:
    module_dependencies = _architecture_module_dependencies(architecture)
    return module_dependencies.get("module_count", len(architecture.get("module_map", []) or []))


def _architecture_issue_count(architecture: dict[str, Any]) -> int:
    return sum(
        value.get("issue_count", 0)
        for value in (_architecture_layer_health(architecture), _architecture_context_health(architecture), _architecture_module_dependencies(architecture))
    )


def _architecture_status_text(architecture: dict[str, Any]) -> str:
    status_parts = []
    layer_health = _architecture_layer_health(architecture)
    if layer_health.get("status"):
        status_parts.append(f"capas: {layer_health.get('status')}")
    context_health = _architecture_context_health(architecture)
    if context_health.get("status"):
        status_parts.append(f"contextos: {context_health.get('status')}")
    module_dependencies = _architecture_module_dependencies(architecture)
    if module_dependencies.get("status"):
        status_parts.append(f"módulos: {module_dependencies.get('status')}")
    return "; ".join(status_parts) if status_parts else "sin estados destacados"


def _render_traceability_risks(st: Any, snapshot: dict[str, Any]) -> None:
    risks = snapshot["risks"]
    st.info(_risk_summary_message(risks))
    if risks:
        st.markdown("### Riesgos y límites")
        st.caption("La primera fila te dice qué conviene revisar antes; después puedes abrir la tabla completa.")
        st.dataframe(risks, use_container_width=True, hide_index=True)
    architecture = snapshot.get("architecture", {}) or {}
    _render_traceability_architecture_sections(st, architecture)
    heavy_classes = snapshot.get("heavy_classes", []) or []
    if heavy_classes:
        st.markdown("### Clases demasiado pesadas")
        st.caption("Son las clases con más carga de trabajo; úsalas como punto de entrada para refactor o revisión.")
        st.table(heavy_classes)
    else:
        st.info("No hay clases demasiado pesadas registradas en el resumen actual.")
    if snapshot["visual_legend"]:
        st.markdown("### Leyenda visual")
        st.caption("La leyenda te ayuda a leer colores y capas sin interpretar la tabla técnica a ciegas.")
        st.table(snapshot["visual_legend"])
    st.markdown("### Próximos pasos")
    st.caption("Termina aquí para traducir la trazabilidad en acciones concretas.")
    for step in snapshot["next_steps"]:
        st.write(f"- {step}")


def _risk_summary_message(risks: list[dict[str, Any]]) -> str:
    if not risks:
        return "No hay riesgos o límites adicionales registrados en el resumen actual."
    topics = [
        _text(item.get("topic"), "Desconocido")
        for item in risks
        if isinstance(item, dict)
    ]
    dominant = topics[0] if topics else "Desconocido"
    unique_topics = sorted(set(topics))
    return f"{len(risks)} riesgo(s) detectado(s); el foco principal es {dominant}. Temas: {', '.join(unique_topics)}."


def _render_charts(st: Any, snapshot: dict[str, Any]) -> None:
    try:
        import plotly.graph_objects as go
    except ImportError:
        st.info("Instala plotly para ver los gráficos interactivos.")
        return

    entity_chart = _entity_chart_spec(snapshot)
    method_chart = _method_chart_spec(snapshot)

    left, right = st.columns(2)
    entity_fig = go.Figure(
        data=[
            go.Bar(
                x=entity_chart["labels"],
                y=entity_chart["values"],
                marker_color=[ENTITY_TONES[kind] for kind in ENTITY_KIND_ORDER],
                hovertemplate="%{x}: %{y}<extra></extra>",
            )
        ]
    )
    entity_fig.update_layout(
        title="Distribución de entidades",
        template="plotly_white",
        height=340,
        margin={"l": 10, "r": 10, "t": 50, "b": 10},
        yaxis_title="Cantidad",
        xaxis_title="Tipo",
    )

    method_fig = go.Figure(
        data=[
            go.Bar(
                x=method_chart["values"],
                y=method_chart["labels"],
                orientation="h",
                marker_color="#386fa4",
                hovertemplate="%{y}: %{x} métodos<extra></extra>",
            )
        ]
    )
    method_fig.update_layout(
        title="Clases con más métodos",
        template="plotly_white",
        height=340,
        margin={"l": 10, "r": 10, "t": 50, "b": 10},
        xaxis_title="Métodos",
        yaxis={"autorange": "reversed"},
    )

    left.plotly_chart(entity_fig, use_container_width=True)
    right.plotly_chart(method_fig, use_container_width=True)


def _render_summary_tab(st: Any, snapshot: dict[str, Any]) -> None:
    st.subheader("Resumen ejecutivo")
    _render_summary_strip(st, snapshot)
    st.info(_summary_preamble_message(snapshot))
    st.write(snapshot["overview"].get("summary", ""))
    st.markdown("### Pulso arquitectónico")
    st.caption("Cards de lectura rápida para la foto global del proyecto.")
    _render_card_grid(st, _summary_pulse_cards(snapshot))
    st.markdown("### Cómo leer esta vista")
    for item in snapshot["overview"].get("takeaways", []):
        st.write(f"- {item}")
    st.markdown("### Señales clave")
    st.table(_summary_signal_rows(snapshot))
    st.markdown("### Entidades prioritarias")
    st.table(_summary_priority_entity_rows(snapshot))
    st.caption("Empieza por las clases con más métodos: ahí suele concentrarse la lógica más importante del sistema.")
    st.markdown("### Mapa de lectura")
    document_map = snapshot.get("document_map", [])
    if document_map:
        st.info(_document_map_summary_message(document_map))
        st.table(document_map)
    st.info(_charts_summary_message(snapshot))
    _render_charts(st, snapshot)


def _summary_strip_items(snapshot: dict[str, Any]) -> list[dict[str, str]]:
    top_entities = snapshot.get("top_entities", []) or []
    top_entity = top_entities[0] if top_entities else {}
    score = snapshot.get("architecture", {}) or {}
    score_data = score.get("score", {}) or {}
    return [
        {
            "label": "Clases",
            "value": str(snapshot.get("entity_total", 0)),
            "hint": "Superficie principal del proyecto",
        },
        {
            "label": "Métodos",
            "value": str(snapshot.get("method_total", 0)),
            "hint": "Lógica distribuida en el código",
        },
        {
            "label": "Endpoints",
            "value": str(snapshot.get("endpoint_total", 0)),
            "hint": "Entradas visibles para la API",
        },
        {
            "label": "Clase más cargada",
            "value": _text(top_entity.get("name"), "Sin clase destacada"),
            "hint": f"{top_entity.get('method_count', 0)} método(s) · score {score_data.get('overall', '—')}",
        },
    ]


def _render_summary_strip(st: Any, snapshot: dict[str, Any]) -> None:
    items = _summary_strip_items(snapshot)
    st.markdown(
        "<div class='apkg-strip'>"
        + "".join(
            f"<div class='apkg-strip-card'><span class='apkg-strip-card__label'>{item['label']}</span><span class='apkg-strip-card__value'>{item['value']}</span><span class='apkg-strip-card__hint'>{item['hint']}</span></div>"
            for item in items
        )
        + HTML_DIV_CLOSE,
        unsafe_allow_html=True,
    )


def _sidebar_section_payload(current_bundle: DashboardBundle | None) -> list[dict[str, str]]:
    mode_label = MODE_GENERATED_LABEL if current_bundle is not None else MODE_ANALYZE_LABEL
    project_label = _text(current_bundle.project_path.name if current_bundle else DEFAULT_PROJECT_PATH.name, "Proyecto demo")
    output_label = _text(current_bundle.output_dir.name if current_bundle else DEFAULT_OUTPUT_DIR.name, "demo-output")
    return [
        {"title": "Modo", "body": mode_label, "hint": "Elige si quieres abrir una salida existente o recalcular el proyecto."},
        {"title": "Proyecto", "body": project_label, "hint": "Carpeta que se va a analizar o cargar."},
        {"title": "Salida", "body": output_label, "hint": "Directorio donde viven HTML, PDF y JSON."},
    ]


def _summary_preamble_message(snapshot: dict[str, Any]) -> str:
    top_entities = snapshot.get("top_entities", []) or []
    top_entity = top_entities[0] if top_entities else {}
    top_entity_name = _text(top_entity.get("name"), "sin clase destacada")
    top_entity_methods = top_entity.get("method_count", 0)
    return (
        f"Aquí ves primero la foto general del proyecto: {snapshot.get('entity_total', 0)} clases detectadas, "
        f"{snapshot.get('method_total', 0)} métodos y la clase más cargada es {top_entity_name} con {top_entity_methods} método(s). "
        f"Luego baja a las entidades prioritarias y al mapa de lectura para seguir el camino sin perder contexto."
    )


def _document_map_summary_message(document_map: list[dict[str, Any]]) -> str:
    section_total = len(document_map)
    first_section = document_map[0] if document_map else {}
    section_name = _text(first_section.get("section"), "sin sección destacada")
    purpose = _text(first_section.get("purpose"), "sin propósito definido")
    return f"Resumen del mapa de lectura: {section_total} sección(es). Primera parada: {section_name} ({purpose})."


def _charts_summary_message(snapshot: dict[str, Any]) -> str:
    counts = snapshot.get("counts", {}) or {}
    entity_parts = [
        f"controladores: {counts.get('controllers', 0)}",
        f"servicios: {counts.get('services', 0)}",
        f"repositorios: {counts.get('repositories', 0)}",
        f"dtos: {counts.get('dtos', 0)}",
    ]
    top_entities = snapshot.get("top_entities", []) or []
    top_entity = top_entities[0] if top_entities else {}
    top_entity_name = _text(top_entity.get("name"), "sin entidad destacada")
    top_entity_methods = top_entity.get("method_count", 0)
    unique_counts = {counts.get(kind, 0) for kind in ("controllers", "services", "repositories", "dtos")}
    distribution_text = "Distribución equilibrada" if len(unique_counts) == 1 else "Distribución principal"
    return (
        f"Resumen de gráficos. {distribution_text}: {', '.join(entity_parts)}. "
        f"Clase más cargada: {top_entity_name} con {top_entity_methods} método(s)."
    )


def _summary_signal_rows(snapshot: dict[str, Any]) -> list[dict[str, Any]]:
    architecture = snapshot.get("architecture", {}) or {}
    graph = architecture.get("graph", {}) or {}
    score = architecture.get("score", {}) or {}
    insights = architecture.get("insights", []) or []
    return [
        {"signal": "Entidades", "value": snapshot.get("entity_total", 0), "detail": "Superficie detectada"},
        {"signal": "Endpoints", "value": snapshot.get("endpoint_total", 0), "detail": "Entradas HTTP visibles"},
        {"signal": "Salud", "value": score.get("overall", "—"), "detail": score.get("severity", "—")},
        {"signal": "Nodos centrales", "value": len(graph.get("central_nodes", []) or []), "detail": f"{graph.get('node_total', 0)} nodo(s) en el grafo"},
        {"signal": SUMMARY_PULSE_CRITICALS_LABEL, "value": len(graph.get("hotspots", []) or []), "detail": f"{graph.get('edge_total', 0)} relación(es) analizadas"},
        {"signal": SUMMARY_PULSE_INSIGHTS_LABEL, "value": len(insights), "detail": "Hallazgos priorizados"},
        {"signal": "Riesgos", "value": len(snapshot.get("risks", []) or []), "detail": "Límites y advertencias"},
    ]


def _summary_priority_entity_rows(snapshot: dict[str, Any], limit: int = 3) -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    for item in (snapshot.get("top_entities", []) or [])[:limit]:
        rows.append(
            {
                "entidad": _text(item.get("name"), "Desconocida"),
                "tipo": _text(item.get("kind"), "—"),
                "métodos": item.get("method_count", 0),
                "endpoint(s)": item.get("endpoint_count", 0),
                "confianza": _text(item.get("confidence"), "—"),
            }
        )
    return rows


def _entity_visibility_message(graph_data: dict[str, Any], filters: DashboardFilters) -> str:
    entity_total = graph_data.get("entity_total", 0)
    search_term = _text(filters.search_term, "").strip()
    if entity_total == 0:
        if search_term:
            return ENTITY_EMPTY_SEARCH_MESSAGE.format(search_term=search_term)
        return ENTITY_EMPTY_STATE_MESSAGE

    chips = _active_filter_chips(filters)
    if chips:
        return f"Resumen de entidades visibles: {entity_total} entidad(es) con {' · '.join(chips)}."
    return f"Resumen de entidades visibles: {entity_total} entidad(es) con todos los filtros abiertos."


def _dependency_visibility_message(graph_data: dict[str, Any], focus_name: str | None = None) -> str:
    entity_total = graph_data.get("entity_total", 0)
    edge_total = graph_data.get("edge_total", 0)
    edges = graph_data.get("edges", []) or []
    call_total = sum(1 for edge in edges if edge.get("kind") == "calls")
    dependency_total = sum(1 for edge in edges if edge.get("kind") == "dependencies")
    parts = [f"Resumen de dependencias visibles: {entity_total} entidad(es) y {edge_total} relación(es)"]
    if focus_name:
        parts.append(f"Foco: {focus_name}")
    if call_total or dependency_total:
        breakdown: list[str] = []
        if call_total:
            breakdown.append(f"{call_total} llamada(s)")
        if dependency_total:
            breakdown.append(f"{dependency_total} dependencia(s)")
        parts.append(" · ".join(breakdown))
    return " · ".join(parts) + "."


def _render_entities_tab(st: Any, bundle: DashboardBundle, graph_data: dict[str, Any], filters: DashboardFilters) -> str | None:
    st.subheader("Inventario de entidades")
    st.caption("La tabla sigue los mismos filtros que el mapa de dependencias.")
    st.info(_entities_preamble_message(graph_data, filters))
    st.info(_entity_visibility_message(graph_data, filters))
    st.info(_entities_summary_message(graph_data, filters))
    st.markdown("### Vista agrupada por tipo")
    st.caption("Las cards agrupan el inventario como haría un dashboard de análisis de código moderno.")
    _render_card_grid(st, _inventory_group_cards(graph_data))
    st.markdown("### Inventario detallado")
    st.dataframe(graph_data["entities"], use_container_width=True, hide_index=True)
    selected_name: str | None = None
    if graph_data["entities"]:
        focus_state = _dashboard_focus_state(st)
        entity_lookup = _entity_lookup(bundle.model)
        entity_options = [row["name"] for row in graph_data["entities"]]
        selected_name = st.selectbox(
            "Inspeccionar entidad",
            options=entity_options,
            index=_focus_options_index(entity_options, _text(focus_state.get("entity"), "")),
            key="entity-inspector",
        )
        focus_state["entity"] = selected_name
        focus_state["source"] = "entity"
        selected_entity = entity_lookup.get(selected_name) or graph_data["entities"][0]
        st.info(_selected_entity_summary(selected_entity))
        _render_entity_inspector(st, bundle.model, selected_entity)
        _render_entity_focus_summary(st, bundle.model, selected_entity)
    else:
        st.warning(ENTITY_EMPTY_STATE_MESSAGE)
    st.markdown("### Desglose por tipo")
    entity_groups = bundle.model.get("entities", {}) or {}
    for label, kind in (("Controladores", "controllers"), ("Servicios", "services"), ("Repositorios", "repositories"), ("DTOs", "dtos")):
        items = entity_groups.get(kind, []) or []
        visible = [item for item in graph_data["entities"] if item["kind"] == kind]
        with st.expander(f"{label} ({len(visible)} visibles / {len(items)})", expanded=kind == "controllers"):
            st.dataframe(visible or items, use_container_width=True, hide_index=True)
    return selected_name


def _entities_summary_message(graph_data: dict[str, Any], filters: DashboardFilters) -> str:
    entity_total = graph_data.get("entity_total", 0)
    kind_counts = graph_data.get("kind_counts", {}) or {}
    dominant_kinds = [
        f"{label}: {kind_counts.get(kind, 0)}"
        for kind, label in (("controllers", "controladores"), ("services", "servicios"), ("repositories", "repositorios"), ("dtos", "dtos"))
        if kind_counts.get(kind, 0)
    ]
    kind_text = ", ".join(dominant_kinds) if dominant_kinds else ENTITY_EMPTY_VISIBLE_MESSAGE
    search_term = _text(filters.search_term, "").strip()
    parts = [f"Resumen de entidades: {entity_total} entidad(es)", kind_text]
    if search_term:
        parts.append(f"búsqueda activa: {search_term}")
    elif len(_active_filter_chips(filters)) == 0:
        parts.append("filtros abiertos")
    return " · ".join(parts) + "."


def _entities_preamble_message(graph_data: dict[str, Any], filters: DashboardFilters) -> str:
    kind_counts = graph_data.get("kind_counts", {}) or {}
    chips = _active_filter_chips(filters)
    focus_text = ", ".join(chips) if chips else "todos los tipos y sin búsqueda activa"
    dominant_parts = [
        f"{label}: {kind_counts.get(kind, 0)}"
        for kind, label in (("controllers", "controladores"), ("services", "servicios"), ("repositories", "repositorios"), ("dtos", "dtos"))
        if kind_counts.get(kind, 0)
    ]
    dominant_text = ", ".join(dominant_parts) if dominant_parts else ENTITY_EMPTY_VISIBLE_MESSAGE
    return (
        f"Empieza por aquí si quieres revisar el inventario: {graph_data.get('entity_total', 0)} clases visibles, {graph_data.get('edge_total', 0)} relaciones y foco actual en {focus_text}. "
        f"El reparto principal es {dominant_text}."
    )


def _selected_entity_summary(entity_row: dict[str, Any]) -> str:
    name = _text(entity_row.get("name"), "Entidad seleccionada")
    kind = _text(entity_row.get("kind_label"), _text(entity_row.get("kind"), "entidad"))
    methods = entity_row.get("method_count", 0)
    endpoints = entity_row.get("endpoint_count", 0)
    return f"{name} es una {kind.lower()} con {methods} método(s) y {endpoints} endpoint(s) asociados."


def _render_dependency_tab(st: Any, bundle: DashboardBundle, filters: DashboardFilters, focus_name: str | None = None) -> None:
    st.subheader("Mapa de dependencias")
    graph_data = build_dependency_snapshot(bundle.model, filters)
    st.info(_dependency_visibility_message(graph_data, focus_name))
    st.info(_dependency_summary_message(graph_data))
    if focus_name:
        st.info(f"Foco actual: {focus_name}. El grafo resalta esa entidad y sus vecinos directos.")
    st.info(_graph_summary_message(graph_data, focus_name))
    st.markdown("### Pulso del grafo")
    st.caption("Cards de estado para entender el grafo antes de entrar a la vista visual.")
    _render_card_grid(st, _graph_pulse_cards(graph_data, focus_name))

    focused_entities, focused_edges = _graph_focus_rows(graph_data, focus_name)
    focus_graph_data = dict(graph_data)
    focus_graph_data["entities"] = focused_entities
    focus_graph_data["edges"] = focused_edges

    left, right = st.columns((1.7, 1))
    with left:
        st.markdown("### Panel de exploración")
        fig = _dependency_graph_figure(focus_graph_data, focus_name)
        if fig is None:
            st.info("Resumen del grafo no disponible con los filtros actuales.")
        else:
            st.plotly_chart(fig, use_container_width=True)

    with right:
        st.markdown("### Contexto del grafo")
        st.caption("Aquí vive el detalle operativo: foco, vecindario y relaciones cercanas.")
        _render_card_grid(st, _graph_context_cards(focus_graph_data, focus_name))
        if focus_graph_data["entities"]:
            st.markdown("#### Entidades visibles")
            st.dataframe(focus_graph_data["entities"], use_container_width=True, hide_index=True, height=260)
        else:
            st.warning(ENTITY_EMPTY_STATE_MESSAGE)

        if focus_graph_data["edges"]:
            st.markdown("#### Relaciones visibles")
            st.dataframe(focus_graph_data["edges"], use_container_width=True, hide_index=True, height=260)
        else:
            st.info("No hay relaciones visibles con el filtro actual.")


def _graph_summary_message(graph_data: dict[str, Any], focus_name: str | None = None) -> str:
    entity_total = graph_data.get("entity_total", 0)
    edge_total = graph_data.get("edge_total", 0)
    kind_counts = graph_data.get("kind_counts", {}) or {}
    edges = graph_data.get("edges", []) or []
    call_total = sum(1 for edge in edges if edge.get("kind") == "calls")
    dependency_total = sum(1 for edge in edges if edge.get("kind") == "dependencies")
    parts = [
        f"Grafo visible: {entity_total} entidad(es), {edge_total} relación(es)",
        f"controladores: {kind_counts.get('controllers', 0)}",
        f"servicios: {kind_counts.get('services', 0)}",
        f"nodos centrales: {len(graph_data.get('entities', []) or [])}",
    ]
    if call_total or dependency_total:
        parts.append(f"{call_total} llamada(s) y {dependency_total} dependencia(s)")
    if focus_name:
        parts.append(f"foco: {focus_name}")
    return " · ".join(parts) + "."


def _dependency_summary_message(graph_data: dict[str, Any]) -> str:
    entity_total = graph_data.get("entity_total", 0)
    edge_total = graph_data.get("edge_total", 0)
    kind_counts = graph_data.get("kind_counts", {}) or {}
    edges = graph_data.get("edges", []) or []
    call_total = sum(1 for edge in edges if edge.get("kind") == "calls")
    dependency_total = sum(1 for edge in edges if edge.get("kind") == "dependencies")
    dominant_kinds = [
        f"{label}: {kind_counts.get(kind, 0)}"
        for kind, label in (("controllers", "controladores"), ("services", "servicios"), ("repositories", "repositorios"), ("dtos", "dtos"))
        if kind_counts.get(kind, 0)
    ]
    kind_text = ", ".join(dominant_kinds) if dominant_kinds else ENTITY_EMPTY_VISIBLE_MESSAGE
    relation_text = f"{call_total} llamada(s) y {dependency_total} dependencia(s)" if edge_total else "sin relaciones visibles"
    return f"Resumen del grafo: {entity_total} entidad(es), {edge_total} relación(es), {kind_text}. {relation_text}."


def _render_relations_tab(st: Any, snapshot: dict[str, Any]) -> None:
    st.subheader("Relaciones y comunicación")
    communications = snapshot["communications"] or {}
    if communications.get("summary"):
        st.info(communications["summary"])
    calls = snapshot["relation_calls"]
    dependencies = snapshot["relation_dependencies"]
    st.info(_relations_preamble_message(calls, dependencies, communications))
    st.info(_relations_summary_message(calls, dependencies, communications))
    if calls:
        st.markdown("### Llamadas entre clases")
        st.caption("Aquí verás qué clases se invocan entre sí; suele ser la ruta más directa para entender el flujo.")
        st.table(calls)
    else:
        st.warning("Resumen de relaciones: no se detectaron llamadas explícitas entre clases en el modelo actual.")
    if dependencies:
        st.markdown("### Dependencias entre clases")
        st.caption("Después de las llamadas, esta tabla muestra qué piezas quedan acopladas por dependencia.")
        st.table(dependencies)
    else:
        st.info("Resumen de relaciones: no se detectaron dependencias explícitas entre clases en el modelo actual.")
    if communications.get("request_lifecycle"):
        st.markdown("### Ciclo de vida de una petición")
        st.caption("Empieza por el ciclo de vida para seguir el recorrido completo antes de bajar a cada relación.")
        for step in communications["request_lifecycle"]:
            st.write(f"- {step}")


def _relations_preamble_message(calls: list[dict[str, Any]], dependencies: list[dict[str, Any]], communications: dict[str, Any]) -> str:
    lifecycle = communications.get("request_lifecycle", []) or []
    if not calls and not dependencies and not lifecycle:
        return "Empieza por el ciclo de vida: no hay relaciones explícitas visibles todavía."
    relation_focus = "llamadas" if len(calls) >= len(dependencies) else "dependencias"
    return (
        f"Empieza por el ciclo de vida de la petición y luego mira las {relation_focus} más relevantes. "
        f"Tienes {len(calls)} llamada(s), {len(dependencies)} dependencia(s) y {len(lifecycle)} paso(s) en el recorrido."
    )


def _relations_summary_message(calls: list[dict[str, Any]], dependencies: list[dict[str, Any]], communications: dict[str, Any]) -> str:
    lifecycle = communications.get("request_lifecycle", []) or []
    parts = [
        f"Resumen de relaciones: {len(calls)} llamada(s)",
        f"{len(dependencies)} dependencia(s)",
        f"{len(lifecycle)} paso(s) de petición",
    ]
    if calls and dependencies:
        parts.append("la comunicación cubre llamadas directas y dependencias explícitas")
    elif calls:
        parts.append("solo hay llamadas explícitas en el modelo actual")
    elif dependencies:
        parts.append("solo hay dependencias explícitas en el modelo actual")
    else:
        parts.append(RELATIONS_EMPTY_MESSAGE)
    return " · ".join(parts) + "."


def _render_endpoints_tab(st: Any, bundle: DashboardBundle, filters: DashboardFilters) -> str | None:
    st.subheader("Endpoints de la API")
    endpoint_rows = _filter_endpoint_rows(_endpoint_lookup_rows(bundle.model), filters.search_term)
    if not endpoint_rows:
        if _text(filters.search_term, "").strip():
            st.info(f"Resumen de endpoints no disponible para la búsqueda '{filters.search_term}'.")
        else:
            st.info("Resumen de endpoints no disponible en el modelo actual.")
        return None

    if _text(filters.search_term, "").strip():
        st.caption(f"{len(endpoint_rows)} endpoint(s) coinciden con la búsqueda global.")
    st.info(_endpoint_preamble_message(endpoint_rows, filters))
    st.info(_endpoint_visibility_message(endpoint_rows, filters))
    st.info(_endpoint_summary_message(endpoint_rows, filters))

    focus_state = _dashboard_focus_state(st)
    endpoint_options = [f"{row['method']} {row['route']}" for row in endpoint_rows]
    selected_label = st.selectbox(
        "Inspeccionar endpoint",
        options=endpoint_options,
        index=_focus_options_index(endpoint_options, _text(focus_state.get("endpoint"), "")),
        key="endpoint-inspector",
    )
    selected_endpoint = next((row for row in endpoint_rows if f"{row['method']} {row['route']}" == selected_label), endpoint_rows[0])
    focus_state["endpoint"] = selected_label
    focus_state["source"] = "endpoint"

    st.info(_selected_endpoint_summary(selected_endpoint, filters))
    st.dataframe(endpoint_rows, use_container_width=True, hide_index=True)
    _render_endpoint_inspector(st, bundle.model, selected_endpoint)
    return _text(selected_endpoint.get("controller"), "").strip() or None


def _endpoint_preamble_message(endpoint_rows: list[dict[str, Any]], filters: DashboardFilters) -> str:
    search_term = _text(filters.search_term, "").strip()
    endpoint_total = len(endpoint_rows)
    if endpoint_total == 0:
        return "Empieza por el inventario de endpoints: no hay rutas visibles con el filtro actual."
    controllers = sorted({ _text(row.get("controller"), "").strip() for row in endpoint_rows if _text(row.get("controller"), "").strip() })
    controller_text = controllers[0] if len(controllers) == 1 else f"{len(controllers)} controladores"
    search_text = f" Búsqueda activa: {search_term}." if search_term else ""
    return (
        f"Empieza por la ruta y el método: aquí tienes {endpoint_total} endpoint(s) visibles repartidos en {controller_text}."
        f"{search_text} Selecciona uno para seguir su controlador y su contexto."
    )


def _selected_endpoint_summary(endpoint_row: dict[str, Any], filters: DashboardFilters) -> str:
    method = _text(endpoint_row.get("method"), "DESCONOCIDO")
    route = _text(endpoint_row.get("route"), "/")
    controller = _text(endpoint_row.get("controller"), "Controlador desconocido")
    search_term = _text(filters.search_term, "").strip()
    search_text = f" Con la búsqueda '{search_term}' activa." if search_term else ""
    return f"Endpoint seleccionado: {method} {route} está atendido por {controller}.{search_text}"


def _endpoint_summary_message(endpoint_rows: list[dict[str, Any]], filters: DashboardFilters) -> str:
    endpoint_total = len(endpoint_rows)
    controllers = sorted({ _text(row.get("controller"), "").strip() for row in endpoint_rows if _text(row.get("controller"), "").strip() })
    methods = sorted({ _text(row.get("method"), "").strip() for row in endpoint_rows if _text(row.get("method"), "").strip() })
    search_term = _text(filters.search_term, "").strip()
    parts = [
        f"Resumen de endpoints: {endpoint_total} endpoint(s)",
        f"{len(controllers)} controlador(es)",
        f"{len(methods)} método(s) HTTP distinto(s)",
    ]
    if search_term:
        parts.append(f"búsqueda activa: {search_term}")
    return " · ".join(parts) + "."


def _render_traceability_tab(st: Any, snapshot: dict[str, Any], comparison: dict[str, Any] | None = None) -> None:
    st.subheader("Trazabilidad y riesgos")
    traceability = snapshot["traceability"] or {}
    if traceability:
        cols = st.columns(3)
        cols[0].metric("APKG", traceability.get("apkg_version", "—"))
        cols[1].metric("Generado", traceability.get("generated_at", "—"))
        cols[2].metric("Fuente", traceability.get("source_model", "—"))
        notes = traceability.get("notes", []) or []
        if notes:
            st.markdown("### Notas de trazabilidad")
            for note in notes:
                st.write(f"- {note}")
    st.info(_traceability_preamble_message(snapshot, comparison))
    st.info(_traceability_summary_message(snapshot, comparison))
    performance = snapshot.get("performance", {}) or {}
    fingerprints = snapshot.get("fingerprints", {}) or {}
    _render_traceability_metrics(st, performance, fingerprints)
    if comparison:
        _render_traceability_comparison(st, comparison)
    _render_traceability_risks(st, snapshot)


def _traceability_summary_message(snapshot: dict[str, Any], comparison: dict[str, Any] | None = None) -> str:
    performance = snapshot.get("performance", {}) or {}
    fingerprints = snapshot.get("fingerprints", {}) or {}
    counts = performance.get("counts", {}) or {}
    parts = [
        f"Trazabilidad con {counts.get('files', '—')} archivo(s), {counts.get('entities', '—')} entidad(es), {counts.get('methods', '—')} método(s) y {counts.get('endpoints', '—')} endpoint(s)",
        f"{len(fingerprints)} huella(s) reproducible(s)",
    ]
    architecture = performance.get("architecture", {}) or {}
    if isinstance(architecture, dict) and architecture:
        parts.append(
            f"Grafo: {architecture.get('node_total', '—')} nodo(s), {architecture.get('edge_total', '—')} relación(es), densidad {architecture.get('density', '—')}"
        )
    if comparison and comparison.get("available"):
        parts.append(
            f"Comparación activa contra {comparison.get('baseline_label', 'Salida base')}: {len(comparison.get('rows', []) or [])} métrica(s) y {len(comparison.get('fingerprint_rows', []) or [])} huella(s)"
        )
    return " · ".join(parts) + "."


def _traceability_preamble_message(snapshot: dict[str, Any], comparison: dict[str, Any] | None = None) -> str:
    performance = snapshot.get("performance", {}) or {}
    counts = performance.get("counts", {}) or {}
    fingerprints = snapshot.get("fingerprints", {}) or {}
    architecture = performance.get("architecture", {}) or {}
    risk_total = len(snapshot.get("risks", []) or [])
    comparison_text = "sin comparación activa" if not comparison or not comparison.get("available") else f"comparación contra {comparison.get('baseline_label', 'Salida base')}"
    architecture_text = "sin grafo calculado" if not architecture else f"{architecture.get('node_total', '—')} nodo(s) y {architecture.get('edge_total', '—')} relación(es)"
    risk_text = "sin riesgos visibles" if risk_total == 0 else f"{risk_total} riesgo(s) detectado(s)"
    return (
        f"Empieza por las métricas comparables y luego baja a trazabilidad, huellas y grafo. "
        f"Aquí tienes {counts.get('files', '—')} archivo(s), {counts.get('entities', '—')} entidad(es), {counts.get('methods', '—')} método(s), {len(fingerprints)} huella(s) y {risk_text}. "
        f"Estado actual: {comparison_text}; grafo: {architecture_text}."
    )


def _render_raw_tab(st: Any, bundle: DashboardBundle) -> None:
    st.subheader("Inventario técnico")
    st.info(_raw_model_preamble_message(bundle))
    st.info(_raw_model_summary_message(bundle))
    st.markdown("### Resumen del inventario")
    st.table(_raw_model_rows(bundle))
    st.caption("Esta tabla es el inventario mínimo del análisis: proyecto, ruta, fecha, versión y cobertura visible.")
    st.markdown("### JSON del análisis")
    st.code(json.dumps(bundle.model, indent=2, ensure_ascii=False), language="json")


def _raw_model_preamble_message(bundle: DashboardBundle) -> str:
    rows = _raw_model_rows(bundle)
    entity_total = next((row["valor"] for row in rows if row["campo"] == "Entidades"), 0)
    endpoint_total = next((row["valor"] for row in rows if row["campo"] == "Endpoints"), 0)
    summary_sections = next((row["valor"] for row in rows if row["campo"] == "Secciones del resumen"), 0)
    return (
        f"Empieza por este inventario si quieres entender qué se generó realmente: {entity_total} entidad(es), {endpoint_total} endpoint(s) y {summary_sections} sección(es) del resumen. "
        f"Después abre el JSON del análisis solo si necesitas el detalle exacto de cada campo."
    )


def _raw_model_rows(bundle: DashboardBundle) -> list[dict[str, Any]]:
    metadata = bundle.model.get("metadata", {}) or {}
    summary = bundle.summary or {}
    entities = bundle.model.get("entities", {}) or {}
    entity_total = sum(len(items or []) for items in entities.values() if isinstance(items, list))
    return [
        {"campo": "Proyecto", "valor": _text(metadata.get("project_name"), bundle.project_path.name)},
        {"campo": "Ruta", "valor": _text(metadata.get("project_path"), str(bundle.project_path))},
        {"campo": "Generado el", "valor": _text(metadata.get("generated_at"), "—")},
        {"campo": "Versión APKG", "valor": _text(metadata.get("apkg_version"), "—")},
        {"campo": "Entidades", "valor": entity_total},
        {"campo": "Endpoints", "valor": len(bundle.model.get("endpoints", []) or [])},
        {"campo": RAW_SUMMARY_SECTIONS_LABEL, "valor": len(summary.get("document_map", []) or [])},
    ]


def _raw_model_summary_message(bundle: DashboardBundle) -> str:
    rows = _raw_model_rows(bundle)
    project_name = next((row["valor"] for row in rows if row["campo"] == "Proyecto"), bundle.project_path.name)
    entity_total = next((row["valor"] for row in rows if row["campo"] == "Entidades"), 0)
    endpoint_total = next((row["valor"] for row in rows if row["campo"] == "Endpoints"), 0)
    summary_sections = next((row["valor"] for row in rows if row["campo"] == RAW_SUMMARY_SECTIONS_LABEL), 0)
    generated_at = next((row["valor"] for row in rows if row["campo"] == "Generado el"), "—")
    return (
        f"Modelo de {project_name} con {entity_total} entidad(es), {endpoint_total} endpoint(s) y {summary_sections} sección(es) del resumen. "
        f"Generado el {generated_at}."
    )


def _render_tabs(
    st: Any,
    bundle: DashboardBundle,
    snapshot: dict[str, Any],
    filters: DashboardFilters,
    graph_data: dict[str, Any],
    comparison: dict[str, Any] | None = None,
) -> None:
    nav_items = [item["label"] for item in _navigation_items(snapshot, graph_data, comparison)]
    tabs = st.tabs(nav_items)
    selected_entity_name: str | None = None
    selected_endpoint_focus: str | None = None

    with tabs[0]:
        _render_summary_tab(st, snapshot)

    with tabs[1]:
        selected_entity_name = _render_entities_tab(st, bundle, graph_data, filters)

    with tabs[2]:
        _render_relations_tab(st, snapshot)

    with tabs[3]:
        selected_endpoint_focus = _render_endpoints_tab(st, bundle, filters)

    with tabs[4]:
        _render_dependency_tab(st, bundle, filters, selected_entity_name or selected_endpoint_focus)

    with tabs[5]:
        _render_traceability_tab(st, snapshot, comparison)

    with tabs[6]:
        _render_raw_tab(st, bundle)


def _render_sidebar(st: Any, current_bundle: DashboardBundle | None) -> tuple[Path, Path, Path | None, bool, DashboardFilters]:
    st.sidebar.title("APKG Studio")
    st.sidebar.caption("Explora una salida ya generada o vuelve a analizar el proyecto con una vista más guiada.")
    for section in _sidebar_section_payload(current_bundle):
        st.sidebar.markdown(
            f"""
            <div class='apkg-strip-card'>
                <span class='apkg-strip-card__label'>{section['title']}</span>
                <span class='apkg-strip-card__value'>{section['body']}</span>
                <span class='apkg-strip-card__hint'>{section['hint']}</span>
            </div>
            """,
            unsafe_allow_html=True,
        )

    st.sidebar.markdown("### Modo de trabajo")
    mode = st.sidebar.radio(
        "Modo de trabajo",
        options=(MODE_GENERATED_LABEL, MODE_ANALYZE_LABEL),
        index=0 if current_bundle is not None else 1,
    )
    st.sidebar.caption("Primero decide si vas a revisar un resultado existente o si quieres recalcular desde el código fuente.")

    st.sidebar.markdown("### Filtros de exploración")
    default_project = str(current_bundle.project_path if current_bundle else DEFAULT_PROJECT_PATH)
    default_output = str(current_bundle.output_dir if current_bundle else DEFAULT_OUTPUT_DIR)
    default_baseline = str(current_bundle.output_dir if current_bundle else "")
    entity_labels = [ENTITY_KIND_LABELS[kind] for kind in ENTITY_KIND_ORDER]
    selected_labels = st.sidebar.multiselect("Tipos de entidad", options=entity_labels, default=entity_labels)
    selected_kinds = tuple(kind for kind in ENTITY_KIND_ORDER if ENTITY_KIND_LABELS[kind] in selected_labels)
    st.sidebar.caption("Ajusta qué partes del modelo quieres ver sin perder la vista global.")
    search_term = st.sidebar.text_input("Búsqueda global", value="")
    min_methods = st.sidebar.slider("Mínimo de métodos", min_value=0, max_value=25, value=0, step=1)

    st.sidebar.markdown("### Rutas y comparación")
    project_path = Path(st.sidebar.text_input("Ruta del proyecto", value=default_project))
    output_dir = Path(st.sidebar.text_input("Carpeta de salida", value=default_output))
    baseline_text = st.sidebar.text_input("Baseline de comparación (opcional)", value=default_baseline)
    baseline_output_dir = Path(baseline_text) if baseline_text.strip() else None
    if baseline_output_dir is None:
        st.sidebar.caption("Sin baseline: verás solo la salida actual.")
    else:
        baseline_bundle = load_existing_bundle(baseline_output_dir)
        if baseline_bundle is None:
            st.sidebar.warning("La ruta indicada no parece una salida válida todavía.")
        else:
            st.sidebar.success(f"Comparación lista contra {baseline_bundle.output_dir}")
    analyze_clicked = False
    if mode == MODE_GENERATED_LABEL:
        analyze_clicked = st.sidebar.button("Cargar salida", use_container_width=True)
        st.sidebar.caption(f"Carga REPORT.html, REPORT.pdf, {MODEL_JSON_FILENAME} y SUMMARY.json desde la carpeta elegida.")
    else:
        analyze_clicked = st.sidebar.button("Analizar proyecto", use_container_width=True)
        st.sidebar.caption("Al cambiar los controles, la vista se vuelve a dibujar con los nuevos datos.")
    return project_path, output_dir, baseline_output_dir, analyze_clicked, DashboardFilters(selected_kinds, search_term, min_methods)


def _load_comparison_snapshot(current_snapshot: dict[str, Any], baseline_output_dir: Path | None) -> dict[str, Any] | None:
    if baseline_output_dir is None:
        return None
    baseline_bundle = load_existing_bundle(baseline_output_dir)
    if baseline_bundle is None:
        return None
    baseline_snapshot = build_dashboard_snapshot(
        baseline_bundle.model,
        baseline_bundle.summary,
        baseline_bundle.analysis_report,
    )
    return _comparison_snapshot(current_snapshot, baseline_snapshot)


def main() -> None:
    try:
        import streamlit as st
    except ImportError as exc:  # pragma: no cover - guardrail de ejecución manual
        raise SystemExit(
            "Streamlit no está instalado. Ejecuta `pip install streamlit plotly` para abrir el dashboard."
        ) from exc

    st.set_page_config(page_title=APP_TITLE, page_icon="🧭", layout="wide")
    _apply_styles(st)

    if "bundle" not in st.session_state:
        st.session_state.bundle = load_existing_bundle(DEFAULT_OUTPUT_DIR)

    current_bundle = st.session_state.bundle
    project_path, output_dir, baseline_output_dir, analyze_clicked, filters = _render_sidebar(st, current_bundle)

    if analyze_clicked:
        st.info(_dashboard_loading_message(project_path, output_dir))
        with st.spinner("Procesando la fuente seleccionada..."):
            loaded_bundle = load_existing_bundle(output_dir)
            if loaded_bundle is not None and current_bundle is not None and output_dir == current_bundle.output_dir:
                st.session_state.bundle = loaded_bundle
            elif loaded_bundle is not None and current_bundle is None:
                st.session_state.bundle = loaded_bundle
            else:
                st.session_state.bundle = _run_analysis(project_path, output_dir)
        current_bundle = st.session_state.bundle

    _reset_focus_for_output(st, current_bundle.output_dir)

    if current_bundle is None:
        welcome = _dashboard_welcome_payload(current_bundle)
        st.markdown(
            f"""
            <div class="apkg-hero">
                <h1>{welcome['title']}</h1>
                <p>{welcome['subtitle']}</p>
                {' '.join(f'<span class="apkg-chip">{chip}</span>' for chip in welcome['chips'])}
            </div>
            """,
            unsafe_allow_html=True,
        )
        st.info(welcome["call_to_action"])
        return

    snapshot = build_dashboard_snapshot(current_bundle.model, current_bundle.summary, current_bundle.analysis_report)
    graph_data = build_dependency_snapshot(current_bundle.model, filters)
    comparison = _load_comparison_snapshot(snapshot, baseline_output_dir)
    if comparison and comparison.get("available"):
        _persist_comparison_report(current_bundle.output_dir, snapshot, comparison)

    _render_hero(st, snapshot, comparison)
    _render_workspace_strip(st, snapshot, comparison, filters)
    _render_navigation_strip(st, snapshot, graph_data, comparison)
    _render_kpi_strip(st, snapshot)
    _render_comparison_banner(st, snapshot, comparison)
    _render_focus_banner(st)
    _render_filters_banner(st, filters)
    st.divider()
    _render_tabs(st, current_bundle, snapshot, filters, graph_data, comparison)
    st.divider()
    _render_downloads(st, current_bundle, snapshot, comparison)


if __name__ == "__main__":
    main()
