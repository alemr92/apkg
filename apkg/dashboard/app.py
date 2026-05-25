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
ENTITY_KIND_ORDER = ("controllers", "services", "repositories", "dtos")
ENTITY_KIND_LABELS = LAYER_LABELS
RELATION_KIND_COLORS = RELATION_TONES
RELATION_KIND_LABELS = {
    "calls": "Llamadas",
    "dependencies": "Dependencias",
}
METRIC_METHODS_LABEL = "Métodos"
COMPARISON_METRIC_KEY = "métrica"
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


def _output_paths(output_dir: Path) -> dict[str, Path]:
    analysis_dir = output_dir / "analysis"
    documentation_dir = output_dir / "documentation"
    return {
        "analysis_dir": analysis_dir,
        "documentation_dir": documentation_dir,
        "model": analysis_dir / MODEL_JSON_FILENAME,
        "summary": analysis_dir / "SUMMARY.json",
        "report": analysis_dir / "analysis_report.json",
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
                "estado": "igual" if current_hash == baseline_hash else "cambió",
            }
        )
    return rows


def _comparison_module_snapshot_lines(snapshot: dict[str, Any]) -> list[str]:
    architecture = snapshot.get("architecture", {}) or {}
    module_map = architecture.get("module_map", []) if isinstance(architecture, dict) else []
    if not module_map:
        return []

    lines = ["", "## Module snapshot", "", f"- Modules detected: {len(module_map)}"]
    for module in module_map:
        if not isinstance(module, dict):
            continue
        lines.append(
            f"- {module.get('module', 'Desconocido')}: {module.get('entity_count', '—')} entity(ies), kinds {', '.join(module.get('kinds', []) or []) or '—'}"
        )
    return lines


def _comparison_module_dependency_lines(snapshot: dict[str, Any]) -> list[str]:
    architecture = snapshot.get("architecture", {}) or {}
    module_dependencies = architecture.get("module_dependencies", {}) if isinstance(architecture, dict) else {}
    module_edges = module_dependencies.get("module_edges", []) if isinstance(module_dependencies, dict) else []
    if not module_edges:
        return []

    lines = ["", "## Module dependencies", "", f"- Cross-module relations: {len(module_dependencies.get('cross_module_relations', []) or [])}"]
    for edge in module_edges:
        if not isinstance(edge, dict):
            continue
        lines.append(f"- {edge.get('from', 'Unknown')} -> {edge.get('to', 'Unknown')}")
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
        "## Audit trail",
        "",
        f"- Current output: {audit_payload.get('current_output', '—') or '—'}",
        f"- Baseline output: {audit_payload.get('baseline_output', '—') or '—'}",
        f"- Report output: {audit_payload.get('report_output', '—') or '—'}",
    ]
    added_modules = audit_payload.get("added_modules", []) or []
    removed_modules = audit_payload.get("removed_modules", []) or []
    added_edges = audit_payload.get("added_module_dependencies", []) or []
    removed_edges = audit_payload.get("removed_module_dependencies", []) or []
    lines.append(f"- Modules added: {', '.join(added_modules) if added_modules else 'none'}")
    lines.append(f"- Modules removed: {', '.join(removed_modules) if removed_modules else 'none'}")
    lines.append(f"- Module dependencies added: {', '.join(added_edges) if added_edges else 'none'}")
    lines.append(f"- Module dependencies removed: {', '.join(removed_edges) if removed_edges else 'none'}")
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


def _dependency_graph_figure(graph_data: dict[str, Any]):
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
        xs = [positions[row["name"]]["x"] for row in rows]
        ys = [positions[row["name"]]["y"] for row in rows]
        hover = [
            f"{row['name']}<br>{row['kind_label']}<br>Métodos: {row['method_count']}<br>Archivo: {row['file']}"
            for row in rows
        ]
        sizes = [18 + min(row["method_count"], 10) for row in rows]
        fig.add_trace(
            go.Scatter(
                x=xs,
                y=ys,
                mode="markers+text",
                text=[row["name"] for row in rows],
                textposition="top center",
                hovertext=hover,
                hoverinfo="text",
                marker={
                    "size": sizes,
                    "color": ENTITY_TONES.get(kind, THEME.text_muted),
                    "line": {"color": "white", "width": 1.5},
                },
                name=ENTITY_KIND_LABELS.get(kind, kind),
            )
        )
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
            .apkg-chip {{
                display: inline-block;
                margin: 0.5rem 0.5rem 0 0;
                padding: 0.35rem 0.7rem;
                border-radius: 999px;
                background: {THEME.surface_alt};
                color: {THEME.text};
                font-size: 0.82rem;
            }}
            .apkg-shell {{
                margin-bottom: 1rem;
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
            @media (max-width: 1200px) {{
                .apkg-kpis {{
                    grid-template-columns: repeat(3, minmax(0, 1fr));
                }}
            }}
            @media (max-width: 700px) {{
                .apkg-kpis {{
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                }}
                .apkg-hero h1 {{
                    font-size: 1.8rem;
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
        f"Métodos: {snapshot.get('method_total', 0)}",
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
            {' '.join(f'<span class="apkg-chip">{chip}</span>' for chip in chips)}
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
        ("Score", score["overall"], f"Severidad: {score['severity']} | Hotspots: {len(hotspots)}"),
    ]
    st.markdown(
        "<div class='apkg-kpis'>"
        + "".join(
            f"<div class='apkg-kpi'><span class='apkg-kpi__label'>{label}</span><span class='apkg-kpi__value'>{value}</span><span class='apkg-kpi__hint'>{hint}</span></div>"
            for label, value, hint in kpis
        )
        + "</div>",
        unsafe_allow_html=True,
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
    changed_fingerprints = [row for row in fingerprint_rows if row.get("estado") == "cambió"]
    unchanged_fingerprints = [row for row in fingerprint_rows if row.get("estado") == "igual"]

    lines = [
        "# Comparison Summary",
        "",
        f"- Project: {snapshot.get('project_name', 'Proyecto')}",
        f"- Baseline: {comparison.get('baseline_label', 'Salida base')}",
        f"- Metrics compared: {len(rows)}",
        f"- Metrics changed: {len(changed_metrics)}",
        f"- Fingerprints changed: {len(changed_fingerprints)}",
        f"- Fingerprints unchanged: {len(unchanged_fingerprints)}",
    ]

    lines.extend(_comparison_module_snapshot_lines(snapshot))
    lines.extend(_comparison_module_dependency_lines(snapshot))
    lines.extend(_comparison_audit_lines(snapshot, comparison))

    if changed_metrics:
        lines.extend(["", "## Changed metrics", ""])
        for row in changed_metrics:
            lines.append(
                f"- {row.get(COMPARISON_METRIC_KEY, 'Desconocido')}: {row.get('base', '—')} -> {row.get('actual', '—')} (delta {row.get('delta', '—')})"
            )

    if changed_fingerprints:
        lines.extend(["", "## Changed fingerprints", ""])
        for row in changed_fingerprints:
            lines.append(f"- {row.get('huella', 'Desconocida')}: changed")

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

def _render_downloads(st: Any, bundle: DashboardBundle, snapshot: dict[str, Any], comparison: dict[str, Any] | None = None) -> None:
    paths = _output_paths(bundle.output_dir)
    html_path = paths["html"]
    pdf_path = paths["pdf"]
    column_count = 4 if comparison and comparison.get("available") else 3
    columns = st.columns(column_count)
    if html_path.is_file():
        columns[0].download_button(
            "Descargar HTML",
            data=html_path.read_text(encoding="utf-8"),
            file_name=html_path.name,
            mime="text/html",
            use_container_width=True,
        )
    if pdf_path.is_file():
        columns[1].download_button(
            "Descargar PDF",
            data=pdf_path.read_bytes(),
            file_name=pdf_path.name,
            mime="application/pdf",
            use_container_width=True,
        )
    columns[2].download_button(
        "Descargar JSON",
        data=json.dumps(bundle.model, indent=2, ensure_ascii=False),
        file_name=MODEL_JSON_FILENAME,
        mime=APPLICATION_JSON_MIME,
        use_container_width=True,
    )
    if comparison and comparison.get("available"):
        columns[3].download_button(
            "Descargar comparación",
            data=json.dumps(_comparison_report_payload(snapshot, comparison), indent=2, ensure_ascii=False),
            file_name=COMPARISON_REPORT_FILENAME,
            mime=APPLICATION_JSON_MIME,
            use_container_width=True,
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
    _render_metric_table(st, "Deltas de análisis", comparison.get("rows", []))
    fingerprint_rows = comparison.get("fingerprint_rows", []) or []
    if fingerprint_rows:
        _render_metric_table(st, "Comparación de huellas", fingerprint_rows)


def _render_optional_table(st: Any, title: str, rows: list[dict[str, Any]]) -> None:
    if rows:
        st.markdown(f"### {title}")
        st.table(rows)


def _render_traceability_architecture_sections(st: Any, architecture: dict[str, Any]) -> None:  # NOSONAR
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
    _render_optional_table(st, "Hotspots", graph.get("hotspots", []) or [] if isinstance(graph, dict) else [])
    _render_optional_table(st, "Ciclos del grafo", [{"ruta": " -> ".join(cycle), "longitud": len(cycle)} for cycle in graph.get("cycles", []) or []] if isinstance(graph, dict) else [])
    score = architecture.get("score", {}) if isinstance(architecture, dict) else {}
    if isinstance(score, dict) and score:
        st.markdown("### Score arquitectónico")
        cols = st.columns(4)
        cols[0].metric("Overall", score.get("overall", "—"))
        cols[1].metric("Severity", score.get("severity", "—"))
        subscores = score.get("subscores", {}) or {}
        cols[2].metric("Coupling", subscores.get("coupling", "—"))
        cols[3].metric("Modularity", subscores.get("modularity", "—"))
        _render_optional_table(st, "Subscores", [{"metric": key, "value": value} for key, value in subscores.items()])
    _render_optional_table(st, "Insights", architecture.get("insights", []) if isinstance(architecture, dict) else [])


def _render_traceability_risks(st: Any, snapshot: dict[str, Any]) -> None:
    risks = snapshot["risks"]
    if risks:
        st.markdown("### Riesgos y límites")
        st.dataframe(risks, use_container_width=True, hide_index=True)
    architecture = snapshot.get("architecture", {}) or {}
    _render_traceability_architecture_sections(st, architecture)
    _render_optional_table(st, "Clases demasiado pesadas", snapshot.get("heavy_classes", []) or [])
    if snapshot["visual_legend"]:
        st.markdown("### Leyenda visual")
        st.table(snapshot["visual_legend"])
    st.markdown("### Próximos pasos")
    for step in snapshot["next_steps"]:
        st.write(f"- {step}")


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
    st.write(snapshot["overview"].get("summary", ""))
    st.markdown("### Qué mirar primero")
    for item in snapshot["overview"].get("takeaways", []):
        st.write(f"- {item}")
    st.markdown("### Mapa de lectura")
    document_map = snapshot.get("document_map", [])
    if document_map:
        st.table(document_map)
    _render_charts(st, snapshot)


def _render_entities_tab(st: Any, bundle: DashboardBundle, graph_data: dict[str, Any]) -> None:
    st.subheader("Inventario de entidades")
    st.caption("La tabla sigue los mismos filtros que el mapa de dependencias.")
    st.dataframe(graph_data["entities"], use_container_width=True, hide_index=True)
    st.markdown("### Controladores, servicios, repositorios y DTOs")
    entity_groups = bundle.model.get("entities", {}) or {}
    for label, kind in (("Controladores", "controllers"), ("Servicios", "services"), ("Repositorios", "repositories"), ("DTOs", "dtos")):
        items = entity_groups.get(kind, []) or []
        visible = [item for item in graph_data["entities"] if item["kind"] == kind]
        with st.expander(f"{label} ({len(visible)} visibles / {len(items)})", expanded=kind == "controllers"):
            st.dataframe(visible or items, use_container_width=True, hide_index=True)


def _render_dependency_tab(st: Any, bundle: DashboardBundle, filters: DashboardFilters) -> None:
    st.subheader("Mapa de dependencias")
    graph_data = build_dependency_snapshot(bundle.model, filters)
    st.caption(
        f"Mostrando {graph_data['entity_total']} entidad(es) y {graph_data['edge_total']} relación(es) con los filtros actuales."
    )

    fig = _dependency_graph_figure(graph_data)
    if fig is None:
        st.info("No hay suficientes entidades o la dependencia visual no pudo generarse con los filtros actuales.")
    else:
        st.plotly_chart(fig, use_container_width=True)

    if graph_data["entities"]:
        st.markdown("### Entidades visibles")
        st.dataframe(graph_data["entities"], use_container_width=True, hide_index=True)
    else:
        st.warning("No hay entidades que coincidan con los filtros seleccionados.")

    if graph_data["edges"]:
        st.markdown("### Relaciones visibles")
        st.table(graph_data["edges"])
    else:
        st.info("No hay relaciones visibles con el filtro actual.")


def _render_relations_tab(st: Any, snapshot: dict[str, Any]) -> None:
    st.subheader("Relaciones y comunicación")
    communications = snapshot["communications"] or {}
    if communications.get("summary"):
        st.info(communications["summary"])
    calls = snapshot["relation_calls"]
    if calls:
        st.table(calls)
    else:
        st.warning("No se detectaron llamadas explícitas entre clases en el modelo actual.")
    if communications.get("request_lifecycle"):
        st.markdown("### Ciclo de vida de una petición")
        for step in communications["request_lifecycle"]:
            st.write(f"- {step}")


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
    performance = snapshot.get("performance", {}) or {}
    fingerprints = snapshot.get("fingerprints", {}) or {}
    _render_traceability_metrics(st, performance, fingerprints)
    if comparison:
        _render_traceability_comparison(st, comparison)
    _render_traceability_risks(st, snapshot)


def _render_raw_tab(st: Any, bundle: DashboardBundle) -> None:
    st.subheader("Modelo técnico")
    st.code(json.dumps(bundle.model, indent=2, ensure_ascii=False), language="json")


def _render_tabs(
    st: Any,
    bundle: DashboardBundle,
    snapshot: dict[str, Any],
    filters: DashboardFilters,
    graph_data: dict[str, Any],
    comparison: dict[str, Any] | None = None,
) -> None:
    tabs = st.tabs(["Resumen", "Entidades", "Relaciones", "Grafo", "Trazabilidad", "Datos brutos"])

    with tabs[0]:
        _render_summary_tab(st, snapshot)

    with tabs[1]:
        _render_entities_tab(st, bundle, graph_data)

    with tabs[2]:
        _render_relations_tab(st, snapshot)

    with tabs[3]:
        _render_dependency_tab(st, bundle, filters)

    with tabs[4]:
        _render_traceability_tab(st, snapshot, comparison)

    with tabs[5]:
        _render_raw_tab(st, bundle)


def _render_sidebar(st: Any, current_bundle: DashboardBundle | None) -> tuple[Path, Path, Path | None, bool, DashboardFilters]:
    st.sidebar.title("APKG Studio")
    st.sidebar.write("Carga un proyecto Java/Spring o abre una salida ya generada.")

    mode = st.sidebar.radio(
        "Modo de trabajo",
        options=("Salida generada", "Analizar proyecto nuevo"),
        index=0 if current_bundle is not None else 1,
    )
    default_project = str(current_bundle.project_path if current_bundle else DEFAULT_PROJECT_PATH)
    default_output = str(current_bundle.output_dir if current_bundle else DEFAULT_OUTPUT_DIR)
    default_baseline = str(current_bundle.output_dir if current_bundle else "")
    entity_labels = [ENTITY_KIND_LABELS[kind] for kind in ENTITY_KIND_ORDER]
    selected_labels = st.sidebar.multiselect("Tipos de entidad", options=entity_labels, default=entity_labels)
    selected_kinds = tuple(kind for kind in ENTITY_KIND_ORDER if ENTITY_KIND_LABELS[kind] in selected_labels)
    search_term = st.sidebar.text_input("Buscar entidad", value="")
    min_methods = st.sidebar.slider("Mínimo de métodos", min_value=0, max_value=25, value=0, step=1)
    project_path = Path(st.sidebar.text_input("Ruta del proyecto", value=default_project))
    output_dir = Path(st.sidebar.text_input("Carpeta de salida", value=default_output))
    baseline_text = st.sidebar.text_input("Comparar con otra salida", value=default_baseline)
    baseline_output_dir = Path(baseline_text) if baseline_text.strip() else None
    analyze_clicked = False
    if mode == "Salida generada":
        analyze_clicked = st.sidebar.button("Cargar salida", use_container_width=True)
        st.sidebar.caption(f"Carga REPORT.html, REPORT.pdf, {MODEL_JSON_FILENAME} y SUMMARY.json desde la carpeta indicada.")
    else:
        analyze_clicked = st.sidebar.button("Analizar proyecto", use_container_width=True)
        st.sidebar.caption("Streamlit vuelve a renderizar la pantalla cuando cambian los controles.")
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
        with st.spinner("Procesando la fuente seleccionada..."):
            loaded_bundle = load_existing_bundle(output_dir)
            if loaded_bundle is not None and current_bundle is not None and output_dir == current_bundle.output_dir:
                st.session_state.bundle = loaded_bundle
            elif loaded_bundle is not None and current_bundle is None:
                st.session_state.bundle = loaded_bundle
            else:
                st.session_state.bundle = _run_analysis(project_path, output_dir)
        current_bundle = st.session_state.bundle

    if current_bundle is None:
        st.markdown(
            f"""
            <div class="apkg-hero">
                <h1>{APP_TITLE}</h1>
                <p>{APP_SUBTITLE}</p>
                <span class="apkg-chip">HTML y PDF ya se generan automáticamente</span>
                <span class="apkg-chip">Modo: {"salida generada" if current_bundle and load_existing_bundle(current_bundle.output_dir) is not None else "análisis de proyecto"}</span>
                <span class="apkg-chip">Activa el análisis para poblar el dashboard</span>
            </div>
            """,
            unsafe_allow_html=True,
        )
        st.info("No hay una salida cargada todavía. Usa la barra lateral para analizar un proyecto o apunta al directorio generado.")
        return

    snapshot = build_dashboard_snapshot(current_bundle.model, current_bundle.summary, current_bundle.analysis_report)
    graph_data = build_dependency_snapshot(current_bundle.model, filters)
    comparison = _load_comparison_snapshot(snapshot, baseline_output_dir)
    if comparison and comparison.get("available"):
        _persist_comparison_report(current_bundle.output_dir, snapshot, comparison)

    _render_hero(st, snapshot, comparison)
    _render_kpi_strip(st, snapshot)
    st.divider()
    _render_tabs(st, current_bundle, snapshot, filters, graph_data, comparison)
    st.divider()
    _render_downloads(st, current_bundle, snapshot, comparison)


if __name__ == "__main__":
    main()
