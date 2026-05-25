from __future__ import annotations

import json
import math
from pathlib import Path

from apkg.dashboard.app import DashboardBundle, DashboardFilters, _active_filter_chips, _architecture_summary_message, _charts_summary_message, _comparison_report_payload, _comparison_snapshot, _comparison_status, _comparison_summary_message, _dashboard_loading_message, _dashboard_focus_state, _dashboard_welcome_payload, _dependency_graph_figure, _dependency_summary_message, _dependency_visibility_message, _document_map_summary_message, _downloads_preamble_message, _download_artifacts, _endpoint_context_rows, _endpoint_lookup_rows, _endpoint_matches_search, _endpoint_preamble_message, _endpoint_summary_message, _endpoint_visibility_message, _entities_preamble_message, _entities_summary_message, _entity_visibility_message, _filter_endpoint_rows, _focus_options_index, _graph_context_cards, _graph_focus_rows, _graph_pulse_cards, _graph_summary_message, _inventory_group_cards, _navigation_items, _persist_comparison_report, _raw_model_preamble_message, _raw_model_rows, _raw_model_summary_message, _relations_preamble_message, _relations_summary_message, _reset_focus_for_output, _risk_summary_message, _selected_endpoint_summary, _selected_entity_summary, _sidebar_section_payload, _summary_preamble_message, _summary_priority_entity_rows, _summary_pulse_cards, _summary_signal_rows, _summary_strip_items, _traceability_preamble_message, _traceability_summary_message, _workspace_strip_items, build_dashboard_snapshot, build_dependency_snapshot, load_existing_bundle
from apkg.pipeline.__init__ import _architecture_metrics


def _sample_model(tmp_path: Path) -> dict:
    return {
        "metadata": {
            "generated_at": "2026-05-21T00:00:00+00:00",
            "apkg_version": "1.0.0",
            "project_name": "demo-app",
            "project_path": str(tmp_path),
        },
        "entities": {
            "controllers": [
                {
                    "name": "DemoController",
                    "file": "DemoController.java",
                    "line": 10,
                    "methods": ["listItems", "getItem"],
                    "endpoints": [{"method": "GET", "route": "/items"}],
                }
            ],
            "services": [
                {
                    "name": "DemoService",
                    "file": "DemoService.java",
                    "line": 20,
                    "methods": ["listItems", "getItem", "saveItem"],
                }
            ],
            "repositories": [
                {
                    "name": "DemoRepository",
                    "file": "DemoRepository.java",
                    "line": 30,
                    "methods": ["findAll"],
                }
            ],
            "dtos": [
                {
                    "name": "DemoDto",
                    "file": "DemoDto.java",
                    "line": 40,
                    "methods": ["getValue", "setValue"],
                }
            ],
        },
        "relations": {
            "calls": [{"from": "DemoController", "to": "DemoService"}],
            "dependencies": [{"from": "DemoService", "to": "DemoRepository"}],
        },
        "endpoints": [{"method": "GET", "route": "/items", "controller": "DemoController", "file": "DemoController.java"}],
    }


def _sample_summary() -> dict:
    return {
        "overview": {
            "project_name": "demo-app",
            "summary": "demo-app es una aplicación con flujo claro por capas.",
            "takeaways": ["Primero lee el controlador.", "Luego sigue el servicio."],
        },
        "document_map": [{"section": "Resumen ejecutivo", "purpose": "Introducción"}],
        "communications": {
            "summary": "La petición entra por el controlador y baja hasta la persistencia.",
            "request_lifecycle": ["Cliente -> Controlador", "Controlador -> Servicio"],
        },
        "architecture": {
            "summary": "Flujo por capas",
            "graph": {
                "node_total": 4,
                "edge_total": 2,
                "density": 0.1667,
                "central_nodes": [{"name": "DemoService", "degree": 2, "incoming": 1, "outgoing": 1}],
                "cycles": [],
                "hotspots": [{"name": "DemoService", "degree": 2, "incoming": 1, "outgoing": 1}],
            },
            "score": {"overall": 82, "severity": "baja", "subscores": {"coupling": 80, "modularity": 85, "complexity": 78, "layering": 88}},
            "insights": [{"kind": "riesgo", "subject": "DemoService", "message": "Revisar acoplamiento entre capas."}],
            "context_map": [{"context": "com.acme.user", "key": "com.acme.user", "entity_count": 2, "kinds": ["controllers", "services"], "dominant_kind": "controllers", "summary": "com.acme.user agrupa 2 entidad(es) y combina controllers, services."}],
            "context_health": {"status": "sana", "context_count": 1, "contexts": [{"context": "com.acme.user", "key": "com.acme.user", "entity_count": 2, "kinds": ["controllers", "services"], "dominant_kind": "controllers", "summary": "com.acme.user agrupa 2 entidad(es) y combina controllers, services."}], "cross_context_relations": [], "internal_relations": ["DemoController -> DemoService"], "issue_count": 0, "issues": []},
            "module_map": [{"module": "User", "key": "user", "entity_count": 3, "kinds": ["controllers", "services", "repositories"], "entities": [{"name": "DemoController", "kind": "controllers", "file": "DemoController.java"}], "summary": "User agrupa 3 entidad(es) y combina controllers, services, repositories."}],
            "module_dependencies": {"status": "alerta", "module_count": 1, "module_edges": [{"from": "User", "to": "Order", "sources": ["DemoService"], "targets": ["OrderRepository"]}], "cross_module_relations": ["DemoService -> OrderRepository"], "issue_count": 1, "issues": [{"topic": "Módulos mal delimitados", "detail": "demo"}]},
        },
        "risks": [{"topic": "Límites", "detail": "Parte heurística"}],
        "heavy_classes": [{"kind": "services", "name": "DemoService", "method_count": 8, "role": "Capa de orquestación del negocio", "summary": "demo", "why_it_matters": "demo"}],
        "next_steps": ["Abrir REPORT.html"],
        "traceability": {"apkg_version": "1.0.0", "generated_at": "2026-05-21T00:00:00+00:00", "source_model": "model.json", "notes": ["Usar para onboarding"]},
        "visual_legend": [{"color": "azul", "meaning": "Controladores"}],
    }


def _sample_analysis_report(total_seconds: float, repo_hash: str, entities_hash: str, endpoints_hash: str) -> dict:
    return {
        "metrics": {
            "fingerprints": {
                "repo_hash": repo_hash,
                "entities_hash": entities_hash,
                "endpoints_hash": endpoints_hash,
            },
            "architecture": {
                "node_total": 4,
                "edge_total": 2,
                "density": 0.1667,
                "central_nodes": [{"name": "DemoService", "degree": 2, "incoming": 1, "outgoing": 1}],
            },
            "counts": {"files": 3, "entities": 4, "methods": 8, "endpoints": 1},
            "timing": {"total": total_seconds},
            "throughput_files_per_second": round(3 / total_seconds, 2),
        }
    }


def test_build_dashboard_snapshot_counts_and_content(tmp_path: Path) -> None:
    summary = _sample_summary()
    summary["architecture"]["layer_health"] = {
        "status": "alerta",
        "issue_count": 1,
        "issues": [{"topic": "Capas mal definidas", "detail": "demo"}],
    }
    snapshot = build_dashboard_snapshot(_sample_model(tmp_path), summary, _sample_analysis_report(1.5, "repo-a", "entities-a", "endpoints-a"))

    assert snapshot["project_name"] == "demo-app"
    assert snapshot["counts"]["controllers"] == 1
    assert snapshot["counts"]["services"] == 1
    assert snapshot["entity_total"] == 4
    assert snapshot["method_total"] == 8
    assert snapshot["endpoint_total"] == 1
    assert snapshot["relation_calls_total"] == 1
    assert snapshot["top_entities"][0]["name"] == "DemoService"
    assert snapshot["heavy_classes"][0]["name"] == "DemoService"
    assert snapshot["architecture"]["layer_health"]["issue_count"] == 1
    assert snapshot["architecture"]["context_health"]["context_count"] == 1
    assert snapshot["architecture"]["module_map"][0]["module"] == "User"


def test_architecture_summary_message_reports_state_and_counts() -> None:
    summary = _sample_summary()["architecture"]

    message = _architecture_summary_message(summary)

    assert "4 nodo(s)" in message
    assert "2 relación(es)" in message
    assert "1 contexto(s)" in message
    assert "1 módulo(s)" in message
    assert "Incidencias acumuladas: 1" in message
    assert "contextos: sana" in message
    assert "módulos: alerta" in message


def test_summary_signal_rows_expose_executive_overview(tmp_path: Path) -> None:
    snapshot = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.5, "repo-a", "entities-a", "endpoints-a"))

    rows = _summary_signal_rows(snapshot)

    assert any(row["signal"] == "Entidades" and row["value"] == 4 for row in rows)
    assert any(row["signal"] == "Endpoints" and row["value"] == 1 for row in rows)
    assert any(row["signal"] == "Salud" and row["value"] == 82 for row in rows)
    assert any(row["signal"] == "Riesgos" and row["value"] == 1 for row in rows)


def test_summary_priority_entity_rows_limit_and_order(tmp_path: Path) -> None:
    snapshot = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.5, "repo-a", "entities-a", "endpoints-a"))

    rows = _summary_priority_entity_rows(snapshot)

    assert len(rows) == 3
    assert rows[0]["entidad"] == "DemoService"
    assert rows[0]["métodos"] == 3
    assert rows[1]["entidad"] == "DemoController"
    assert rows[2]["entidad"] == "DemoDto"


def test_document_map_summary_message_reports_first_section() -> None:
    document_map = _sample_summary()["document_map"]

    message = _document_map_summary_message(document_map)

    assert "1 sección(es)" in message
    assert "Resumen ejecutivo" in message
    assert "Introducción" in message


def test_document_map_summary_message_handles_empty_map() -> None:
    message = _document_map_summary_message([])

    assert "0 sección(es)" in message
    assert "sin sección destacada" in message


def test_charts_summary_message_reports_distribution_and_top_entity(tmp_path: Path) -> None:
    snapshot = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.5, "repo-a", "entities-a", "endpoints-a"))

    message = _charts_summary_message(snapshot)

    assert "Distribución equilibrada" in message
    assert "controladores: 1" in message
    assert "servicios: 1" in message
    assert "repositorios: 1" in message
    assert "dtos: 1" in message
    assert "DemoService" in message
    assert "3 método(s)" in message


def test_raw_model_rows_summarize_metadata_and_counts(tmp_path: Path) -> None:
    bundle = DashboardBundle(
        project_path=tmp_path,
        output_dir=tmp_path / "output",
        model=_sample_model(tmp_path),
        summary=_sample_summary(),
    )

    rows = _raw_model_rows(bundle)

    assert any(row["campo"] == "Proyecto" and row["valor"] == "demo-app" for row in rows)
    assert any(row["campo"] == "Entidades" and row["valor"] == 4 for row in rows)
    assert any(row["campo"] == "Endpoints" and row["valor"] == 1 for row in rows)
    assert any(row["campo"] == "Secciones del resumen" and row["valor"] == 1 for row in rows)


def test_raw_model_summary_message_reports_counts_and_generation(tmp_path: Path) -> None:
    bundle = DashboardBundle(
        project_path=tmp_path,
        output_dir=tmp_path / "output",
        model=_sample_model(tmp_path),
        summary=_sample_summary(),
    )

    message = _raw_model_summary_message(bundle)

    assert "demo-app" in message
    assert "4 entidad(es)" in message
    assert "1 endpoint(s)" in message
    assert "1 sección(es) del resumen" in message
    assert "Generado el 2026-05-21T00:00:00+00:00" in message


def test_raw_model_preamble_message_guides_inventory_reading(tmp_path: Path) -> None:
    bundle = DashboardBundle(
        project_path=tmp_path,
        output_dir=tmp_path / "output",
        model=_sample_model(tmp_path),
        summary=_sample_summary(),
    )

    message = _raw_model_preamble_message(bundle)

    assert "Empieza por este inventario" in message
    assert "4 entidad(es)" in message
    assert "1 endpoint(s)" in message
    assert "1 sección(es) del resumen" in message
    assert "JSON del análisis" in message


def test_comparison_snapshot_reports_deltas_and_fingerprints(tmp_path: Path) -> None:
    current = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(2.0, "repo-a", "entities-a", "endpoints-a"))
    baseline = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.0, "repo-b", "entities-b", "endpoints-b"))

    comparison = _comparison_snapshot(current, baseline)

    assert comparison["available"] is True
    metrics = {row["métrica"]: row for row in comparison["rows"]}
    assert math.isclose(metrics["Tiempo total (s)"]["delta"], 1.0)
    assert metrics["Métodos"]["delta"] == 0
    fingerprints = {row["huella"]: row for row in comparison["fingerprint_rows"]}
    assert fingerprints["repo_hash"]["estado"] == "cambió"
    assert fingerprints["repo_hash"]["actual"] == "repo-a"


def test_comparison_status_summarizes_banner_state(tmp_path: Path) -> None:
    current = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(2.0, "repo-a", "entities-a", "endpoints-a"))
    baseline = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.0, "repo-b", "entities-b", "endpoints-b"))
    comparison = _comparison_snapshot(current, baseline)

    status = _comparison_status(current, comparison)

    assert status["available"] is True
    assert status["baseline_label"] == "demo-app"
    assert status["changed_metrics"] >= 0
    assert status["changed_fingerprints"] >= 0


def test_workspace_strip_items_summarize_mode_coverage_and_comparison(tmp_path: Path) -> None:
    current = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(2.0, "repo-a", "entities-a", "endpoints-a"))
    baseline = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.0, "repo-b", "entities-b", "endpoints-b"))
    comparison = _comparison_snapshot(current, baseline)
    filters = DashboardFilters(entity_kinds=("controllers", "services"), search_term="Demo", min_methods=2)

    items = _workspace_strip_items(current, comparison, filters)

    assert len(items) == 4
    assert items[0]["label"] == "Vista"
    assert "demo-app" in items[0]["hint"]
    assert "4 entidad(es)" in items[1]["value"]
    assert "Score" in items[2]["value"]
    assert items[3]["value"] == "demo-app"
    assert "Tipos:" in items[3]["hint"]


def test_comparison_report_payload_contains_export_data(tmp_path: Path) -> None:
    current = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(2.0, "repo-a", "entities-a", "endpoints-a"))
    baseline = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.0, "repo-b", "entities-b", "endpoints-b"))
    comparison = _comparison_snapshot(current, baseline)
    comparison["audit"] = {"current_output": str(tmp_path / "current"), "baseline_output": str(tmp_path / "baseline")}

    payload = _comparison_report_payload(current, comparison)

    assert payload["artifact_type"] == "comparison_report"
    assert payload["baseline_label"] == "demo-app"
    assert payload["architecture"]["module_map"]
    assert payload["architecture"]["module_dependencies"]
    assert payload["audit"]["current_output"].endswith("current")
    assert payload["audit"]["report_output"].endswith("current")
    assert payload["audit"]["current_modules"] == payload["audit"]["baseline_modules"]
    assert payload["audit"]["added_modules"] == []
    assert payload["metrics"]
    assert payload["fingerprints"]


def test_relations_snapshot_exposes_calls_dependencies_and_lifecycle(tmp_path: Path) -> None:
    snapshot = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.5, "repo-a", "entities-a", "endpoints-a"))

    assert len(snapshot["relation_calls"]) == 1
    assert len(snapshot["relation_dependencies"]) == 1
    assert len(snapshot["communications"]["request_lifecycle"]) == 2


def test_traceability_summary_message_reports_counts_and_comparison(tmp_path: Path) -> None:
    snapshot = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.5, "repo-a", "entities-a", "endpoints-a"))
    baseline = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.0, "repo-b", "entities-b", "endpoints-b"))
    comparison = _comparison_snapshot(snapshot, baseline)

    message = _traceability_summary_message(snapshot, comparison)

    assert "4 entidad(es)" in message
    assert "8 método(s)" in message
    assert "3 huella(s) reproducible(s)" in message
    assert "Comparación activa contra demo-app" in message


def test_traceability_preamble_message_guides_reading_order(tmp_path: Path) -> None:
    snapshot = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.5, "repo-a", "entities-a", "endpoints-a"))
    baseline = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.0, "repo-b", "entities-b", "endpoints-b"))
    comparison = _comparison_snapshot(snapshot, baseline)

    message = _traceability_preamble_message(snapshot, comparison)

    assert "Empieza por las métricas comparables" in message
    assert "4 entidad(es)" in message
    assert "8 método(s)" in message
    assert "3 huella(s)" in message
    assert "comparación contra demo-app" in message


def test_comparison_summary_message_reports_changes() -> None:
    comparison = {
        "rows": [
            {"métrica": "Tiempo total (s)", "delta": 1.0},
            {"métrica": "Métodos", "delta": 0},
        ],
        "fingerprint_rows": [
            {"huella": "repo_hash", "estado": "cambió"},
            {"huella": "entities_hash", "estado": "igual"},
        ],
    }

    message = _comparison_summary_message(comparison)

    assert "2 métrica(s)" in message
    assert "2 huella(s)" in message
    assert "1 métrica(s)" in message
    assert "1 huella(s)" in message


def test_risk_summary_message_handles_empty_and_populated_lists() -> None:
    assert _risk_summary_message([]) == "No hay riesgos o límites adicionales registrados en el resumen actual."

    message = _risk_summary_message([
        {"topic": "Límites", "detail": "Parte heurística"},
        {"topic": "Acoplamiento", "detail": "Revisar capas"},
    ])

    assert "2 riesgo(s) detectado(s)" in message
    assert "el foco principal es Límites" in message
    assert "Acoplamiento" in message


def test_endpoint_visibility_message_summarizes_surface(tmp_path: Path) -> None:
    model = _sample_model(tmp_path)
    filters = DashboardFilters(entity_kinds=("controllers", "services", "repositories", "dtos"), search_term="items", min_methods=0)
    endpoint_rows = _filter_endpoint_rows(_endpoint_lookup_rows(model), filters.search_term)

    message = _endpoint_visibility_message(endpoint_rows, filters)

    assert "Resumen de endpoints visibles: 1 endpoint(s)" in message
    assert "1 controlador(es)" in message
    assert "GET 1" in message
    assert "Búsqueda: items" in message


def test_endpoint_summary_message_reports_visible_surface(tmp_path: Path) -> None:
    model = _sample_model(tmp_path)
    filters = DashboardFilters(entity_kinds=("controllers", "services", "repositories", "dtos"), search_term="items", min_methods=0)
    endpoint_rows = _filter_endpoint_rows(_endpoint_lookup_rows(model), filters.search_term)

    message = _endpoint_summary_message(endpoint_rows, filters)

    assert "1 endpoint(s)" in message
    assert "1 controlador(es)" in message
    assert "1 método(s) HTTP distinto(s)" in message
    assert "búsqueda activa: items" in message


def test_comparison_summary_markdown_includes_module_snapshot(tmp_path: Path) -> None:
    current = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(2.0, "repo-a", "entities-a", "endpoints-a"))
    baseline = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.0, "repo-b", "entities-b", "endpoints-b"))
    comparison = _comparison_snapshot(current, baseline)
    comparison["audit"] = {"current_output": str(tmp_path / "current"), "baseline_output": str(tmp_path / "baseline")}

    from apkg.dashboard.app import _comparison_summary_markdown

    summary = _comparison_summary_markdown(current, comparison)

    assert "# Resumen de comparación" in summary
    assert "## Mapa de módulos" in summary
    assert "## Dependencias entre módulos" in summary
    assert "## Trazabilidad de auditoría" in summary
    assert "Salida del informe:" in summary
    assert "User" in summary


def test_persist_comparison_report_writes_analysis_file(tmp_path: Path) -> None:
    current = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(2.0, "repo-a", "entities-a", "endpoints-a"))
    baseline = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.0, "repo-b", "entities-b", "endpoints-b"))
    comparison = _comparison_snapshot(current, baseline)

    report_path = _persist_comparison_report(tmp_path, current, comparison)

    assert report_path.is_file()
    payload = json.loads(report_path.read_text(encoding="utf-8"))
    assert payload["artifact_type"] == "comparison_report"
    assert payload["metrics"]


def test_architecture_metrics_detect_cycles() -> None:
    entities = [{"name": "A"}, {"name": "B"}, {"name": "C"}]
    relations = [{"from": "A", "to": "B"}, {"from": "B", "to": "A"}, {"from": "B", "to": "C"}]

    metrics = _architecture_metrics(entities, relations)

    assert metrics["has_cycles"] is True
    assert metrics["cycle_count"] >= 1
    assert metrics["cycles"]


def test_load_existing_bundle_reads_generated_files(tmp_path: Path) -> None:
    out_dir = tmp_path / "output"
    analysis_dir = out_dir / "analysis"
    analysis_dir.mkdir(parents=True)
    (analysis_dir / "model.json").write_text(json.dumps(_sample_model(tmp_path)), encoding="utf-8")
    (analysis_dir / "SUMMARY.json").write_text(json.dumps(_sample_summary()), encoding="utf-8")
    (analysis_dir / "analysis_report.json").write_text(json.dumps({"ok": True}), encoding="utf-8")

    bundle = load_existing_bundle(out_dir)

    assert bundle is not None
    assert bundle.project_path == tmp_path
    assert bundle.output_dir == out_dir
    assert bundle.model["metadata"]["project_name"] == "demo-app"


def test_build_dependency_snapshot_filters_entities_and_relations(tmp_path: Path) -> None:
    model = _sample_model(tmp_path)
    filters = DashboardFilters(entity_kinds=("controllers", "services"), search_term="Demo", min_methods=2)

    graph_data = build_dependency_snapshot(model, filters)

    assert graph_data["entity_total"] == 2
    assert graph_data["edge_total"] == 1
    assert {row["kind"] for row in graph_data["entities"]} == {"controllers", "services"}
    assert graph_data["edges"][0]["from"] == "DemoController"


def test_dependency_summary_message_reports_visible_mix(tmp_path: Path) -> None:
    model = _sample_model(tmp_path)
    filters = DashboardFilters(entity_kinds=("controllers", "services"), search_term="Demo", min_methods=2)
    graph_data = build_dependency_snapshot(model, filters)

    message = _dependency_summary_message(graph_data)

    assert "2 entidad(es)" in message
    assert "1 relación(es)" in message
    assert "controladores: 1" in message
    assert "servicios: 1" in message
    assert "1 llamada(s)" in message


def test_graph_summary_message_reports_focus_and_relation_mix(tmp_path: Path) -> None:
    model = _sample_model(tmp_path)
    filters = DashboardFilters(entity_kinds=("controllers", "services", "repositories", "dtos"), search_term="", min_methods=0)
    graph_data = build_dependency_snapshot(model, filters)

    message = _graph_summary_message(graph_data, "DemoController")

    assert "Grafo visible: 4 entidad(es), 2 relación(es)" in message
    assert "controladores: 1" in message
    assert "servicios: 1" in message
    assert "1 llamada(s) y 1 dependencia(s)" in message
    assert "foco: DemoController" in message


def test_dependency_graph_figure_colors_layers(tmp_path: Path) -> None:
    model = _sample_model(tmp_path)
    filters = DashboardFilters(entity_kinds=("controllers", "services", "repositories", "dtos"), search_term="", min_methods=0)
    graph_data = build_dependency_snapshot(model, filters)

    fig = _dependency_graph_figure(graph_data)

    assert fig is not None
    assert len(fig.layout.shapes) == 4
    line_colors = {
        trace.line.color
        for trace in fig.data
        if getattr(trace, "mode", "") == "lines"
    }
    assert "#2563eb" in line_colors
    assert "#d97706" in line_colors


def test_endpoint_helpers_expose_controller_context(tmp_path: Path) -> None:
    model = _sample_model(tmp_path)
    endpoint_rows = _endpoint_lookup_rows(model)

    assert endpoint_rows[0]["route"] == "/items"
    assert endpoint_rows[0]["controller"] == "DemoController"

    context_rows = _endpoint_context_rows(model, endpoint_rows[0])

    assert any(row["from"] == "DemoController" and row["to"] == "DemoService" for row in context_rows)

    filters = DashboardFilters(entity_kinds=("controllers", "services", "repositories", "dtos"), search_term="", min_methods=0)
    graph_data = build_dependency_snapshot(model, filters)
    focused_entities, focused_edges = _graph_focus_rows(graph_data, endpoint_rows[0]["controller"])

    assert any(row["name"] == "DemoController" for row in focused_entities)
    assert any(edge["from"] == "DemoController" and edge["to"] == "DemoService" for edge in focused_edges)


def test_endpoint_search_filters_rows_by_route_method_and_controller(tmp_path: Path) -> None:
    model = _sample_model(tmp_path)
    endpoint_rows = _endpoint_lookup_rows(model)

    assert _endpoint_matches_search(endpoint_rows[0], "items") is True
    assert _endpoint_matches_search(endpoint_rows[0], "DemoController") is True
    assert _endpoint_matches_search(endpoint_rows[0], "missing") is False

    filtered = _filter_endpoint_rows(endpoint_rows, "items")

    assert filtered == endpoint_rows
    assert _filter_endpoint_rows(endpoint_rows, "missing") == []


def test_dashboard_focus_state_and_index_selection() -> None:
    class _FakeStreamlit:
        def __init__(self) -> None:
            self.session_state: dict[str, object] = {}

    st = _FakeStreamlit()

    focus_state = _dashboard_focus_state(st)
    assert focus_state == {"entity": "", "endpoint": "", "source": "", "output_dir": ""}

    focus_state["entity"] = "DemoService"
    assert _focus_options_index(["DemoController", "DemoService"], focus_state["entity"]) == 1
    assert _focus_options_index(["DemoController", "DemoService"], "Missing") == 0

    focus_state["output_dir"] = "c:/dev/apkg/demo-output"
    focus_state["endpoint"] = "GET /items"
    focus_state["source"] = "entity"
    reset_state = _reset_focus_for_output(st, "c:/dev/apkg/other-output")

    assert reset_state == {"entity": "", "endpoint": "", "source": "", "output_dir": "c:/dev/apkg/other-output"}


def test_summary_preamble_message_mentions_classes_and_methods(tmp_path: Path) -> None:
    snapshot = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.5, "repo-a", "entities-a", "endpoints-a"))

    message = _summary_preamble_message(snapshot)

    assert "4 clases" in message
    assert "8 métodos" in message
    assert "DemoService" in message
    assert "método(s)" in message


def test_summary_strip_items_summarize_home_overview(tmp_path: Path) -> None:
    snapshot = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.5, "repo-a", "entities-a", "endpoints-a"))

    items = _summary_strip_items(snapshot)

    assert [item["label"] for item in items] == ["Clases", "Métodos", "Endpoints", "Clase más cargada"]
    assert items[0]["value"] == "4"
    assert items[1]["value"] == "8"
    assert items[2]["value"] == "1"
    assert "DemoService" in items[3]["value"]


def test_summary_pulse_cards_expose_architecture_overview(tmp_path: Path) -> None:
    snapshot = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.5, "repo-a", "entities-a", "endpoints-a"))

    cards = _summary_pulse_cards(snapshot)

    assert [card["label"] for card in cards] == ["Salud arquitectónica", "Puntos críticos", "Ideas clave", "Cobertura"]
    assert cards[0]["value"] == "82"
    assert "Severidad baja" in cards[0]["hint"]
    assert cards[3]["value"] == "4"
    assert "endpoint(s) visibles" in cards[3]["meta"]


def test_welcome_and_loading_payloads(tmp_path: Path) -> None:
    welcome = _dashboard_welcome_payload(None)

    assert welcome["title"] == "APKG Studio"
    assert "HTML y PDF ya salen listos para revisar" in " ".join(welcome["chips"])
    assert "abrir una salida" in " ".join(welcome["chips"])
    assert "analiza de nuevo el proyecto" in welcome["call_to_action"]

    message = _dashboard_loading_message(tmp_path / "project", tmp_path / "output")

    assert "Procesando" in message
    assert "output" in message


def test_active_filter_chips_summarize_context() -> None:
    default_filters = DashboardFilters(entity_kinds=("controllers", "services", "repositories", "dtos"), search_term="", min_methods=0)
    narrowed_filters = DashboardFilters(entity_kinds=("controllers", "services"), search_term="items", min_methods=2)

    assert _active_filter_chips(default_filters) == []
    assert _active_filter_chips(narrowed_filters) == ["Tipos: Controladores, Servicios", "Búsqueda: items", "Mínimo de métodos: 2"]


def test_navigation_items_summarize_tabs_with_human_context(tmp_path: Path) -> None:
    snapshot = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.5, "repo-a", "entities-a", "endpoints-a"))
    filters = DashboardFilters(entity_kinds=("controllers", "services", "repositories", "dtos"), search_term="", min_methods=0)
    graph_data = build_dependency_snapshot(_sample_model(tmp_path), filters)

    items = _navigation_items(snapshot, graph_data, None)

    assert [item["label"] for item in items] == ["Resumen", "Entidades", "Relaciones", "API", "Grafo", "Trazabilidad", "Datos"]
    assert "score" in items[0]["hint"]
    assert "visibles" in items[1]["hint"]
    assert "endpoint" in items[3]["hint"]


def test_sidebar_section_payload_groups_controls_by_workflow(tmp_path: Path) -> None:
    bundle = DashboardBundle(
        project_path=tmp_path,
        output_dir=tmp_path / "output",
        model=_sample_model(tmp_path),
        summary=_sample_summary(),
    )

    sections = _sidebar_section_payload(bundle)

    assert [section["title"] for section in sections] == ["Modo", "Proyecto", "Salida"]
    assert "abrir una salida existente" in sections[0]["hint"]
    assert bundle.project_path.name in sections[1]["body"]
    assert bundle.output_dir.name in sections[2]["body"]


def test_download_artifacts_include_summary_and_analysis_report(tmp_path: Path) -> None:
    out_dir = tmp_path / "output"
    analysis_dir = out_dir / "analysis"
    documentation_dir = out_dir / "documentation"
    analysis_dir.mkdir(parents=True)
    documentation_dir.mkdir(parents=True)
    (documentation_dir / "REPORT.html").write_text("<html>demo</html>", encoding="utf-8")
    (documentation_dir / "REPORT.pdf").write_bytes(b"%PDF-1.4 demo")
    (analysis_dir / "SUMMARY.json").write_text("{}", encoding="utf-8")
    (analysis_dir / "analysis_report.json").write_text("{}", encoding="utf-8")
    (analysis_dir / "comparison_summary.md").write_text("# Comparison Summary", encoding="utf-8")

    bundle = load_existing_bundle(out_dir)
    assert bundle is None

    bundle = type("_Bundle", (), {"output_dir": out_dir, "model": _sample_model(tmp_path)})()
    artifacts = _download_artifacts(bundle, {"project_name": "demo-app"})

    labels = [artifact["label"] for artifact in artifacts]
    assert "Descargar HTML" in labels
    assert "Descargar PDF" in labels
    assert "Descargar SUMMARY.json" in labels
    assert "Descargar analysis_report.json" in labels
    assert "Descargar comparison_report.json" not in labels
    assert "Descargar JSON" in labels

    comparison_artifacts = _download_artifacts(bundle, {"project_name": "demo-app"}, {"available": True})
    comparison_labels = [artifact["label"] for artifact in comparison_artifacts]

    assert "Descargar comparison_report.json" in comparison_labels


def test_downloads_preamble_message_guides_artifact_choice(tmp_path: Path) -> None:
    out_dir = tmp_path / "output"
    analysis_dir = out_dir / "analysis"
    documentation_dir = out_dir / "documentation"
    analysis_dir.mkdir(parents=True)
    documentation_dir.mkdir(parents=True)
    (documentation_dir / "REPORT.html").write_text("<html>demo</html>", encoding="utf-8")
    (documentation_dir / "REPORT.pdf").write_bytes(b"%PDF-1.4 demo")
    (analysis_dir / "SUMMARY.json").write_text("{}", encoding="utf-8")
    (analysis_dir / "analysis_report.json").write_text("{}", encoding="utf-8")

    message = _downloads_preamble_message(None)

    assert "REPORT.html y REPORT.pdf" in message
    assert "model.json" in message
    assert "SUMMARY.json" in message
    assert "sin baseline activa" in message


def test_entity_visibility_message_reflects_filters(tmp_path: Path) -> None:
    model = _sample_model(tmp_path)
    wide_filters = DashboardFilters(entity_kinds=("controllers", "services", "repositories", "dtos"), search_term="", min_methods=0)
    narrow_filters = DashboardFilters(entity_kinds=("controllers", "services"), search_term="Demo", min_methods=2)
    empty_filters = DashboardFilters(entity_kinds=("controllers",), search_term="missing", min_methods=0)

    graph_data = build_dependency_snapshot(model, wide_filters)
    narrow_graph_data = build_dependency_snapshot(model, narrow_filters)
    empty_graph_data = build_dependency_snapshot(model, empty_filters)

    assert _entity_visibility_message(graph_data, wide_filters) == "Resumen de entidades visibles: 4 entidad(es) con todos los filtros abiertos."
    assert "Resumen de entidades visibles: 2 entidad(es)" in _entity_visibility_message(narrow_graph_data, narrow_filters)
    assert _entity_visibility_message(empty_graph_data, empty_filters) == "No hay entidades que coincidan con la búsqueda 'missing'."


def test_entities_summary_message_reports_surface_and_filters(tmp_path: Path) -> None:
    model = _sample_model(tmp_path)
    wide_filters = DashboardFilters(entity_kinds=("controllers", "services", "repositories", "dtos"), search_term="", min_methods=0)
    narrow_filters = DashboardFilters(entity_kinds=("controllers", "services"), search_term="Demo", min_methods=2)

    graph_data = build_dependency_snapshot(model, wide_filters)
    narrow_graph_data = build_dependency_snapshot(model, narrow_filters)

    message = _entities_summary_message(graph_data, wide_filters)
    narrow_message = _entities_summary_message(narrow_graph_data, narrow_filters)

    assert "4 entidad(es)" in message
    assert "controladores: 1" in message
    assert "servicios: 1" in message
    assert "repositorios: 1" in message
    assert "dtos: 1" in message
    assert "filtros abiertos" in message

    assert "2 entidad(es)" in narrow_message
    assert "búsqueda activa: Demo" in narrow_message


def test_entities_preamble_and_selection_copy_are_human(tmp_path: Path) -> None:
    model = _sample_model(tmp_path)
    filters = DashboardFilters(entity_kinds=("controllers", "services"), search_term="Demo", min_methods=2)
    graph_data = build_dependency_snapshot(model, filters)

    preamble = _entities_preamble_message(graph_data, filters)
    selected = _selected_entity_summary(graph_data["entities"][0])

    assert "Empieza por aquí" in preamble
    assert "clases visibles" in preamble
    assert "foco actual" in preamble
    assert "DemoService" in selected or "DemoController" in selected
    assert "método(s)" in selected


def test_inventory_group_cards_summarize_each_entity_type(tmp_path: Path) -> None:
    model = _sample_model(tmp_path)
    filters = DashboardFilters(entity_kinds=("controllers", "services", "repositories", "dtos"), search_term="", min_methods=0)
    graph_data = build_dependency_snapshot(model, filters)

    cards = _inventory_group_cards(graph_data)

    assert [card["label"] for card in cards] == ["Controladores", "Servicios", "Repositorios", "DTOs", "Comunicaciones"]
    assert cards[0]["value"] == "1"
    assert "DemoController" in cards[0]["hint"]
    assert cards[1]["value"] == "1"
    assert "3 método(s)" in cards[1]["meta"]
    assert cards[4]["value"] == "2"
    assert "1 llamada(s)" in cards[4]["meta"]


def test_dependency_visibility_message_summarizes_relation_mix(tmp_path: Path) -> None:
    model = _sample_model(tmp_path)
    filters = DashboardFilters(entity_kinds=("controllers", "services", "repositories", "dtos"), search_term="", min_methods=0)
    graph_data = build_dependency_snapshot(model, filters)

    message = _dependency_visibility_message(graph_data, "DemoController")

    assert "Resumen de dependencias visibles: 4 entidad(es) y 2 relación(es)" in message
    assert "Foco: DemoController" in message
    assert "1 llamada(s)" in message
    assert "1 dependencia(s)" in message


def test_graph_pulse_cards_include_focus_and_relation_mix(tmp_path: Path) -> None:
    model = _sample_model(tmp_path)
    filters = DashboardFilters(entity_kinds=("controllers", "services", "repositories", "dtos"), search_term="", min_methods=0)
    graph_data = build_dependency_snapshot(model, filters)

    cards = _graph_pulse_cards(graph_data, "DemoController")

    assert [card["label"] for card in cards] == ["Nodos visibles", "Relaciones visibles", "Llamadas", "Dependencias", "Foco activo"]
    assert cards[0]["value"] == "4"
    assert cards[1]["value"] == "2"
    assert cards[2]["value"] == "1"
    assert cards[3]["value"] == "1"
    assert cards[4]["value"] == "DemoController"
    assert "relación(es) cercanas" in cards[4]["meta"]


def test_graph_context_cards_summarize_focus_neighborhood(tmp_path: Path) -> None:
    model = _sample_model(tmp_path)
    filters = DashboardFilters(entity_kinds=("controllers", "services", "repositories", "dtos"), search_term="", min_methods=0)
    graph_data = build_dependency_snapshot(model, filters)

    cards = _graph_context_cards(graph_data, "DemoController")

    assert [card["label"] for card in cards] == ["Entidad foco", "Vecindario", "Entrantes", "Salientes"]
    assert cards[0]["value"] == "DemoController"
    assert cards[1]["value"] == "2"
    assert cards[2]["value"] == "0"
    assert cards[3]["value"] == "1"


def test_endpoint_preamble_and_selection_copy_are_guided(tmp_path: Path) -> None:
    model = _sample_model(tmp_path)
    filters = DashboardFilters(entity_kinds=("controllers", "services", "repositories", "dtos"), search_term="items", min_methods=0)
    endpoint_rows = _filter_endpoint_rows(_endpoint_lookup_rows(model), filters.search_term)

    preamble = _endpoint_preamble_message(endpoint_rows, filters)
    selected = _selected_endpoint_summary(endpoint_rows[0], filters)

    assert "Empieza por la ruta y el método" in preamble
    assert "1 endpoint(s)" in preamble
    assert "Controlador" in preamble or "controlador" in preamble
    assert "Endpoint seleccionado" in selected
    assert "DemoController" in selected
    assert "búsqueda 'items'" in selected


def test_relations_preamble_message_guides_reading_order() -> None:
    communications = {"request_lifecycle": ["Cliente -> Controlador", "Controlador -> Servicio"]}
    message = _relations_preamble_message(
        [{"from": "A", "to": "B"}],
        [{"from": "B", "to": "C"}],
        communications,
    )

    assert "Empieza por el ciclo de vida" in message
    assert "1 llamada(s)" in message
    assert "1 dependencia(s)" in message
    assert "2 paso(s)" in message


def test_relations_summary_message_handles_populated_and_empty_cases() -> None:
    communications = {"request_lifecycle": ["Cliente -> Controlador", "Controlador -> Servicio"]}
    message = _relations_summary_message(
        [{"from": "A", "to": "B"}],
        [{"from": "B", "to": "C"}],
        communications,
    )

    assert "1 llamada(s)" in message
    assert "1 dependencia(s)" in message
    assert "2 paso(s) de petición" in message
    assert "llamadas directas y dependencias explícitas" in message

    empty_message = _relations_summary_message([], [], {})

    assert "0 llamada(s)" in empty_message
    assert "0 dependencia(s)" in empty_message
    assert "0 paso(s) de petición" in empty_message
    assert "no hay relaciones explícitas detectadas" in empty_message
