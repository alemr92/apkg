from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
from pathlib import Path
from typing import Any, Callable

from apkg.fingerprint import FingerprintCalculator

from .pipeline import (
    AnalysisCancelled,
    BudgetExceeded,
    Pipeline,
    PipelineError,
    ProgressCallback,
)

# Exporter classes are imported lazily inside ``_export_artifacts`` so that
# importing ``apkg.pipeline`` (done by the API server at startup) does not
# drag in ReportLab and every exporter module. Measured cold start of the
# API dropped from ~2.4s to ~1.5s (PERF-08).

ANALYSIS_DIRNAME = "analysis"
DOCUMENTATION_DIRNAME = "documentation"
APKG_DASHBOARD_ARTIFACT = "APKG_DASHBOARD.html"


def _analysis_dir(output_dir: Path) -> Path:
    return Path(output_dir) / ANALYSIS_DIRNAME


def _documentation_dir(output_dir: Path) -> Path:
    return Path(output_dir) / DOCUMENTATION_DIRNAME


def _dashboard_ui_dir() -> Path:
    return Path(__file__).resolve().parents[2] / "dashboard-ui"


def _export_artifacts(
    model: dict[str, Any],
    output_dir: Path,
    *,
    include_pdfs: bool = True,
) -> None:
    """Write analysis + documentation artifacts.

    ``include_pdfs=False`` skips the three ReportLab PDFs (seconds of work) for
    headless/CI runs that only need the model; the API/export endpoints can
    still generate any PDF on demand from the persisted model.
    """
    output_dir = Path(output_dir)
    analysis_dir = _analysis_dir(output_dir)
    documentation_dir = _documentation_dir(output_dir)
    analysis_dir.mkdir(parents=True, exist_ok=True)
    documentation_dir.mkdir(parents=True, exist_ok=True)

    # Deferred import (PERF-08 lazy exporters) — must run before first use;
    # it previously sat below the first writes, raising UnboundLocalError.
    from apkg.exporters import (
        ArchitectureExporter,
        ComponentsExporter,
        ConfluenceExporter,
        DataFlowExporter,
        EndpointsExporter,
        HTMLReportExporter,
        JSONExporter,
        MarkdownExporter,
        MermaidExporter,
        MermaidStandaloneExporter,
        OpenAPIExporter,
        PDFAuditReportExporter,
        PDFReportExporter,
        PDFTechnicalReportExporter,
        SummaryJSONExporter,
    )

    (analysis_dir / "README.md").write_text(MarkdownExporter().export(model), encoding="utf-8")
    (analysis_dir / "ARCHITECTURE.md").write_text(ArchitectureExporter().export(model), encoding="utf-8")
    (analysis_dir / "ENDPOINTS.md").write_text(EndpointsExporter().export(model), encoding="utf-8")
    (analysis_dir / "DATAFLOW.md").write_text(DataFlowExporter().export(model), encoding="utf-8")
    (analysis_dir / "COMPONENTS.md").write_text(ComponentsExporter().export(model), encoding="utf-8")
    (analysis_dir / "model.json").write_text(JSONExporter().export(model), encoding="utf-8")
    (analysis_dir / "architecture.mmd").write_text(MermaidExporter().export(model), encoding="utf-8")
    (analysis_dir / "SUMMARY.json").write_text(SummaryJSONExporter().export(model), encoding="utf-8")

    # PIPE-08: versioned intermediate artifacts + manifest under artifacts/.
    # Best-effort: derive stage payloads from the finished model so no
    # stage has to re-run (detector metadata lives on the model; parser /
    # analyzer payloads are the model blocks they produced).
    try:
        from apkg import __version__ as _apkg_version
        from apkg.pipeline.artifacts import write_stage_artifacts

        _meta = model.get("metadata") or {}
        write_stage_artifacts(
            output_dir,
            apkg_version=_apkg_version,
            stages={
                "detector": _meta.get("detection") or {},
                "parser": {
                    "classes": (model.get("universal") or {}).get("classes") or [],
                    "methods": (model.get("universal") or {}).get("methods") or [],
                    "languages_present": _meta.get("languages_present") or [],
                },
                "analyzer": {"entities": model.get("entities") or {}},
                "model": {
                    "schema_version": model.get("schema_version"),
                    "endpoints": model.get("endpoints") or [],
                    "relations": model.get("relations") or {},
                },
            },
        )
    except Exception:  # pragma: no cover - artifacts must not break exports
        pass

    (documentation_dir / "REPORT.html").write_text(HTMLReportExporter().export(model), encoding="utf-8")

    if include_pdfs:
        # Generate 3 PDF reports:
        # 1. Complete report (legacy compatibility)
        (documentation_dir / "REPORT.pdf").write_bytes(PDFReportExporter().export(model))
        # 2. Audit report (executive, architecture health)
        (documentation_dir / "AUDIT_REPORT.pdf").write_bytes(PDFAuditReportExporter().export(model))
        # 3. Technical report (developer onboarding)
        (documentation_dir / "TECHNICAL_REPORT.pdf").write_bytes(PDFTechnicalReportExporter().export(model))

    # FASE 3: Additional exporters for external integrations
    # 4. Confluence format (for Atlassian Confluence integration)
    (documentation_dir / "CONFLUENCE.html").write_text(ConfluenceExporter().export(model), encoding="utf-8")
    # 5. Mermaid standalone viewer (interactive diagrams)
    (documentation_dir / "DIAGRAMS.html").write_text(MermaidStandaloneExporter().export(model), encoding="utf-8")
    # 6. OpenAPI 3.0 specification (for Swagger/Postman integration)
    (documentation_dir / "openapi.json").write_text(OpenAPIExporter().export(model), encoding="utf-8")

    # FASE 3: Additional exporters
    # 4. Confluence format (for Atlassian integration)
    (documentation_dir / "CONFLUENCE.html").write_text(ConfluenceExporter().export(model), encoding="utf-8")
    # 5. Mermaid standalone viewer (interactive diagrams)
    (documentation_dir / "DIAGRAMS.html").write_text(MermaidStandaloneExporter().export(model), encoding="utf-8")
    # 6. OpenAPI 3.0 specification (for API documentation)
    (documentation_dir / "openapi.json").write_text(OpenAPIExporter().export(model), encoding="utf-8")


def _build_dashboard_ui(output_dir: Path, progress: ProgressCallback = None) -> None:
    output_dir = Path(output_dir).resolve()
    ui_dir = _dashboard_ui_dir()
    package_json = ui_dir / "package.json"
    if not package_json.is_file():
        return

    npm = shutil.which("npm")
    if npm is None:
        if progress is not None:
            progress("Dashboard UI build skipped: npm is not available in PATH.")
        return

    analysis_dir = _analysis_dir(output_dir)
    documentation_dir = _documentation_dir(output_dir)
    documentation_dir.mkdir(parents=True, exist_ok=True)

    env = os.environ.copy()
    env["APKG_MODEL_PATH"] = str((analysis_dir / "model.json").resolve())
    env["APKG_DASHBOARD_OUT_DIR"] = str(documentation_dir.resolve())

    if progress is not None:
        progress("Building static dashboard UI...")

    try:
        subprocess.run([npm, "run", "build"], cwd=ui_dir, env=env, check=True)
    except (subprocess.CalledProcessError, OSError) as error:
        if progress is not None:
            progress(f"Dashboard UI build skipped: {error}")
        return

    index_html = documentation_dir / "index.html"
    dashboard_html = documentation_dir / APKG_DASHBOARD_ARTIFACT
    if index_html.is_file():
        self_contained_html = _inline_dashboard_assets(index_html)
        index_html.write_text(self_contained_html, encoding="utf-8")
        dashboard_html.write_text(self_contained_html, encoding="utf-8")
        # Sobreescribe REPORT.html con el dashboard nuevo (reemplaza el HTML antiguo)
        report_html = documentation_dir / "REPORT.html"
        report_html.write_text(self_contained_html, encoding="utf-8")
        _copy_dashboard_chunk_assets(documentation_dir)
        if progress is not None:
            progress(f"Static dashboard written to {dashboard_html} (single-file, open directly in browser)")


def _inline_dashboard_assets(index_html: Path) -> str:
    html = index_html.read_text(encoding="utf-8")
    asset_root = index_html.parent

    def _read_asset(reference: str) -> str | None:
        if reference.startswith(("http://", "https://", "data:")):
            return None
        asset_path = (asset_root / reference).resolve()
        if not asset_path.is_file():
            return None
        return asset_path.read_text(encoding="utf-8")

    def _escape_inline_content(content: str) -> str:
        return content.replace("</script", "<\\/script").replace("</style", "<\\/style")

    def _replace_stylesheet(match: re.Match[str]) -> str:
        reference = match.group("href")
        asset = _read_asset(reference)
        if asset is None:
            return match.group(0)
        return f"<style>\n{_escape_inline_content(asset)}\n</style>"

    def _replace_module_script(match: re.Match[str]) -> str:
        reference = match.group("src")
        asset = _read_asset(reference)
        if asset is None:
            return match.group(0)
        return f'<script type="module">\n{_escape_inline_content(asset)}\n</script>'

    html = re.sub(
        r'<link\b[^>]*\brel=["\']stylesheet["\'][^>]*\bhref=["\'](?P<href>[^"\']+)["\'][^>]*>',
        _replace_stylesheet,
        html,
        flags=re.IGNORECASE,
    )
    html = re.sub(
        r'<script\b[^>]*\btype=["\']module["\'][^>]*\bsrc=["\'](?P<src>[^"\']+)["\'][^>]*>\s*</script>',
        _replace_module_script,
        html,
        flags=re.IGNORECASE | re.DOTALL,
    )
    return html


def _copy_dashboard_chunk_assets(documentation_dir: Path) -> None:
    assets_dir = documentation_dir / "assets"
    if not assets_dir.is_dir():
        return

    for asset_path in assets_dir.glob("*.js"):
        target_path = documentation_dir / asset_path.name
        try:
            shutil.copy2(asset_path, target_path)
        except OSError:
            continue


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
    endpoints = [
        str(endpoint.get("route", "")) for endpoint in model.get("endpoints", []) or [] if isinstance(endpoint, dict)
    ]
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
    throughput = (
        (total_files / duration) if isinstance(duration, (int, float)) and duration > 0 and total_files else None
    )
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
    build_dashboard: bool = True,
    include_pdfs: bool = True,
    failure_policy: str = "best_effort",
) -> dict[str, Any]:
    """Run pipeline and export CLI artifacts (backward compatible).

    ``build_dashboard=False`` skips the embedded ``npm run build`` step (tens
    of seconds) and ``include_pdfs=False`` skips the three ReportLab PDFs,
    keeping only the model and document artifacts — what headless/CI
    consumers need. PDFs remain available on demand via the API.
    """
    out = Path(output_dir)
    out.mkdir(parents=True, exist_ok=True)
    result = Pipeline(progress=progress, failure_policy=failure_policy).run(project_path, output_dir=out)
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

    _export_artifacts(model, output_dir, include_pdfs=include_pdfs)
    if not include_pdfs and progress is not None:
        progress("PDF reports skipped (--no-pdfs).")
    if build_dashboard:
        _build_dashboard_ui(out, progress=progress)
    elif progress is not None:
        progress("Static dashboard build skipped (--no-dashboard).")
    return model


__all__ = ["AnalysisCancelled", "Pipeline", "PipelineError", "run_analyze"]
