from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Callable

from apkg.exporters import (
    ArchitectureExporter,
    ComponentsExporter,
    DataFlowExporter,
    EndpointsExporter,
    HTMLReportExporter,
    JSONExporter,
    MarkdownExporter,
    PDFReportExporter,
    MermaidExporter,
    SummaryJSONExporter,
)
from apkg.fingerprint import FingerprintCalculator

from .pipeline import Pipeline, PipelineError, ProgressCallback


ANALYSIS_DIRNAME = "analysis"
DOCUMENTATION_DIRNAME = "documentation"


def _analysis_dir(output_dir: Path) -> Path:
    return Path(output_dir) / ANALYSIS_DIRNAME


def _documentation_dir(output_dir: Path) -> Path:
    return Path(output_dir) / DOCUMENTATION_DIRNAME


def _export_artifacts(model: dict[str, Any], output_dir: Path) -> None:
    output_dir = Path(output_dir)
    analysis_dir = _analysis_dir(output_dir)
    documentation_dir = _documentation_dir(output_dir)
    analysis_dir.mkdir(parents=True, exist_ok=True)
    documentation_dir.mkdir(parents=True, exist_ok=True)

    (analysis_dir / "README.md").write_text(MarkdownExporter().export(model), encoding="utf-8")
    (analysis_dir / "ARCHITECTURE.md").write_text(ArchitectureExporter().export(model), encoding="utf-8")
    (analysis_dir / "ENDPOINTS.md").write_text(EndpointsExporter().export(model), encoding="utf-8")
    (analysis_dir / "DATAFLOW.md").write_text(DataFlowExporter().export(model), encoding="utf-8")
    (analysis_dir / "COMPONENTS.md").write_text(ComponentsExporter().export(model), encoding="utf-8")
    (analysis_dir / "model.json").write_text(JSONExporter().export(model), encoding="utf-8")
    (analysis_dir / "architecture.mmd").write_text(MermaidExporter().export(model), encoding="utf-8")
    (analysis_dir / "SUMMARY.json").write_text(SummaryJSONExporter().export(model), encoding="utf-8")

    (documentation_dir / "REPORT.html").write_text(HTMLReportExporter().export(model), encoding="utf-8")
    (documentation_dir / "REPORT.pdf").write_bytes(PDFReportExporter().export(model))


def _flatten_entity_rows(model: dict[str, Any]) -> list[dict[str, Any]]:
    entities = model.get("entities", {}) or {}
    rows: list[dict[str, Any]] = []
    for kind, items in entities.items():
        for item in items or []:
            if isinstance(item, dict):
                row = dict(item)
                row["kind"] = kind
                rows.append(row)
    rows.sort(key=lambda row: (str(row.get("kind", "")), str(row.get("name", ""))))
    return rows


def _compute_metrics(model: dict[str, Any], timing: dict[str, float], repo_files: list[Path]) -> dict[str, Any]:
    entities = _flatten_entity_rows(model)
    endpoints = [str(endpoint.get("route", "")) for endpoint in model.get("endpoints", []) or [] if isinstance(endpoint, dict)]
    relations = model.get("relations", {}) or {}
    relation_edges = [
        relation
        for kind in ("calls", "dependencies")
        for relation in relations.get(kind, []) or []
        if isinstance(relation, dict)
    ]
    fingerprints = FingerprintCalculator().calculate(
        repo_files=[str(path) for path in repo_files],
        entities=entities,
        endpoints=endpoints,
    )
    total_files = len(repo_files)
    total_methods = sum(len(item.get("methods", []) or []) for item in entities)
    duration = timing.get("total")
    throughput = (total_files / duration) if isinstance(duration, (int, float)) and duration > 0 and total_files else None
    architecture = _architecture_metrics(entities, relation_edges)
    return {
        "fingerprints": fingerprints,
        "architecture": architecture,
        "counts": {
            "files": total_files,
            "entities": len(entities),
            "methods": total_methods,
            "endpoints": len(endpoints),
        },
        "timing": dict(timing),
        "throughput_files_per_second": round(throughput, 2) if throughput is not None else None,
    }


def _architecture_metrics(entities: list[dict[str, Any]], relations: list[dict[str, Any]]) -> dict[str, Any]:
    names = {str(item.get("name", "")) for item in entities if str(item.get("name", "")).strip()}
    degree: dict[str, int] = dict.fromkeys(names, 0)
    outgoing: dict[str, int] = dict.fromkeys(names, 0)
    incoming: dict[str, int] = dict.fromkeys(names, 0)
    adjacency: dict[str, set[str]] = {name: set() for name in names}

    for relation in relations:
        source = str(relation.get("from", "")).strip()
        target = str(relation.get("to", "")).strip()
        if source in names:
            outgoing[source] = outgoing.get(source, 0) + 1
            degree[source] = degree.get(source, 0) + 1
            adjacency[source].add(target)
        if target in names:
            incoming[target] = incoming.get(target, 0) + 1
            degree[target] = degree.get(target, 0) + 1

    total_nodes = len(names)
    total_edges = len(relations)
    density = (total_edges / (total_nodes * max(total_nodes - 1, 1))) if total_nodes else 0.0
    cycles = _detect_cycles(adjacency)
    central_nodes = sorted(
        (
            {
                "name": name,
                "degree": degree.get(name, 0),
                "incoming": incoming.get(name, 0),
                "outgoing": outgoing.get(name, 0),
            }
            for name in names
        ),
        key=lambda item: (item["degree"], item["outgoing"], item["name"]),
        reverse=True,
    )[:5]
    return {
        "node_total": total_nodes,
        "edge_total": total_edges,
        "density": round(density, 4),
        "has_cycles": bool(cycles),
        "cycle_count": len(cycles),
        "cycles": cycles,
        "central_nodes": central_nodes,
    }


def _detect_cycles(adjacency: dict[str, set[str]]) -> list[list[str]]:
    visited: set[str] = set()
    stack: list[str] = []
    stack_index: dict[str, int] = {}
    cycles: list[list[str]] = []
    seen_cycles: set[tuple[str, ...]] = set()

    def _record_cycle(start_index: int, node: str) -> None:
        cycle = stack[start_index:] + [node]
        canonical = tuple(sorted(cycle))
        if canonical not in seen_cycles:
            seen_cycles.add(canonical)
            cycles.append(cycle)

    def _visit(node: str) -> None:
        visited.add(node)
        stack_index[node] = len(stack)
        stack.append(node)
        for neighbor in sorted(adjacency.get(node, set())):
            if neighbor not in adjacency:
                continue
            if neighbor not in visited:
                _visit(neighbor)
            elif neighbor in stack_index:
                _record_cycle(stack_index[neighbor], neighbor)
        stack.pop()
        stack_index.pop(node, None)

    for node in sorted(adjacency):
        if node not in visited:
            _visit(node)

    cycles.sort(key=lambda cycle: (len(cycle), cycle[0] if cycle else "", cycle))
    return cycles[:10]


def _project_java_files(project_path: Path) -> list[Path]:
    if not Path(project_path).is_dir():
        return []
    try:
        return sorted(Path(project_path).rglob("*.java"))
    except OSError:
        return []


def run_analyze(
    project_path: Path,
    output_dir: Path,
    *,
    progress: ProgressCallback = None,
) -> dict[str, Any]:
    """Run pipeline and export CLI artifacts (backward compatible)."""
    out = Path(output_dir)
    out.mkdir(parents=True, exist_ok=True)
    result = Pipeline(progress=progress).run(project_path, output_dir=out)
    analysis_dir = _analysis_dir(out)
    analysis_dir.mkdir(parents=True, exist_ok=True)

    (analysis_dir / "analysis_report.json").write_text(
        json.dumps(result, indent=2, sort_keys=True, ensure_ascii=False, default=str),
        encoding="utf-8",
    )

    model = result.get("model")
    if model is None:
        msg = "; ".join(e["message"] for e in result.get("errors", [])) or "Pipeline failed"
        raise PipelineError(msg)

    metadata = model.setdefault("metadata", {})
    project_name = Path(project_path).name or Path(project_path).stem
    if project_name:
        metadata.setdefault("project_name", project_name)

    timing = result.get("timing", {}) or {}
    duration = timing.get("total")
    if isinstance(duration, (int, float)):
        metadata.setdefault("analysis_duration_seconds", float(duration))
        metadata.setdefault("generation_time_seconds", float(duration))
        metadata.setdefault("generation_time", f"{float(duration):.2f}s")

    metrics = _compute_metrics(model, timing, _project_java_files(project_path))
    metadata.setdefault("fingerprints", metrics["fingerprints"])
    metadata.setdefault("performance", metrics)
    result["metrics"] = metrics

    _export_artifacts(model, output_dir)
    return model


__all__ = ["Pipeline", "PipelineError", "run_analyze"]
