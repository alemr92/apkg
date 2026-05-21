from __future__ import annotations

import json
from pathlib import Path
from typing import Any, Callable

from apkg.exporters import (
    ArchitectureExporter,
    ComponentsExporter,
    DataFlowExporter,
    EndpointsExporter,
    JSONExporter,
    MarkdownExporter,
    MermaidExporter,
)

from .pipeline import Pipeline, PipelineError, ProgressCallback


def _export_artifacts(model: dict[str, Any], output_dir: Path) -> None:
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    (output_dir / "README.md").write_text(MarkdownExporter().export(model), encoding="utf-8")
    (output_dir / "ARCHITECTURE.md").write_text(ArchitectureExporter().export(model), encoding="utf-8")
    (output_dir / "ENDPOINTS.md").write_text(EndpointsExporter().export(model), encoding="utf-8")
    (output_dir / "DATAFLOW.md").write_text(DataFlowExporter().export(model), encoding="utf-8")
    (output_dir / "COMPONENTS.md").write_text(ComponentsExporter().export(model), encoding="utf-8")
    (output_dir / "model.json").write_text(JSONExporter().export(model), encoding="utf-8")
    (output_dir / "architecture.mmd").write_text(MermaidExporter().export(model), encoding="utf-8")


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

    (out / "analysis_report.json").write_text(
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

    _export_artifacts(model, output_dir)
    return model


__all__ = ["Pipeline", "PipelineError", "run_analyze"]
