from __future__ import annotations

import json
import math
from pathlib import Path

from apkg.dashboard.app import DashboardFilters, _comparison_report_payload, _comparison_snapshot, _dependency_graph_figure, _persist_comparison_report, build_dashboard_snapshot, build_dependency_snapshot, load_existing_bundle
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
    assert snapshot["architecture"]["module_dependencies"]["issue_count"] == 1
    assert snapshot["architecture"]["score"]["overall"] == 82
    assert snapshot["architecture"]["insights"][0]["subject"] == "DemoService"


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


def test_comparison_summary_markdown_includes_module_snapshot(tmp_path: Path) -> None:
    current = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(2.0, "repo-a", "entities-a", "endpoints-a"))
    baseline = build_dashboard_snapshot(_sample_model(tmp_path), _sample_summary(), _sample_analysis_report(1.0, "repo-b", "entities-b", "endpoints-b"))
    comparison = _comparison_snapshot(current, baseline)
    comparison["audit"] = {"current_output": str(tmp_path / "current"), "baseline_output": str(tmp_path / "baseline")}

    from apkg.dashboard.app import _comparison_summary_markdown

    summary = _comparison_summary_markdown(current, comparison)

    assert "## Module snapshot" in summary
    assert "## Module dependencies" in summary
    assert "## Audit trail" in summary
    assert "Report output:" in summary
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
