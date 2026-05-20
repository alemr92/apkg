from __future__ import annotations

from pathlib import Path
from typing import Any, Callable

from apkg.analyzer import Analyzer
from apkg.detector import Detector
from apkg.exporters import JSONExporter, MarkdownExporter, MermaidExporter
from apkg.model import ModelBuilder
from apkg.parsers import JavaParser
from apkg.scanner import Scanner


ProgressCallback = Callable[[str], None] | None


def _noop_progress(_: str) -> None:
    pass


def _collect_parser_output(project_path: Path, java_files: list[Path]) -> dict[str, Any]:
    parser = JavaParser()
    classes: list[dict[str, Any]] = []

    for java_file in java_files:
        parsed = parser.parse_file(java_file)
        try:
            rel_file = str(java_file.relative_to(project_path))
        except ValueError:
            rel_file = str(java_file)

        for cls in parsed.get("classes", []):
            enriched = dict(cls)
            enriched["file"] = rel_file
            enriched.setdefault("line", 1)
            classes.append(enriched)

    return {"classes": classes}


def _endpoints_from_entities(entities: list[Any]) -> list[dict[str, str]]:
    endpoints: list[dict[str, str]] = []
    for e in entities:
        if getattr(e, "type", None) != "endpoint":
            continue
        name = str(getattr(e, "name", ""))
        if " " in name:
            method, route = name.split(" ", 1)
        else:
            method, route = "", name
        file = str(getattr(e, "file", "") or "")
        controller = Path(file).stem if file else ""
        endpoints.append({"method": method, "route": route, "controller": controller})
    return endpoints


def run_analyze(
    project_path: Path,
    output_dir: Path,
    *,
    progress: ProgressCallback = None,
) -> dict[str, Any]:
    prog = progress or _noop_progress

    project_path = Path(project_path)
    output_dir = Path(output_dir)

    if not project_path.exists():
        raise FileNotFoundError(f"Project path does not exist: {project_path}")

    prog("Scanning project...")
    java_files = Scanner(project_path).scan()

    prog("Detecting stack...")
    detection = Detector(project_path).detect()

    prog("Parsing Java files...")
    parser_output = _collect_parser_output(project_path, java_files)

    prog("Analyzing entities...")
    entities = Analyzer(parser_output).analyze()

    prog("Building knowledge model...")
    metadata: dict[str, Any] = {"detection": detection, "project_path": str(project_path)}
    model = ModelBuilder(metadata=metadata).build(entities)
    model["endpoints"] = _endpoints_from_entities(entities)

    output_dir.mkdir(parents=True, exist_ok=True)

    prog("Exporting artifacts...")
    _export_artifacts(model, output_dir)

    prog("Done.")
    return model


def _export_artifacts(model: dict[str, Any], output_dir: Path) -> None:
    output_dir = Path(output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    (output_dir / "README.md").write_text(MarkdownExporter().export(model), encoding="utf-8")
    (output_dir / "model.json").write_text(JSONExporter().export(model), encoding="utf-8")
    (output_dir / "architecture.mmd").write_text(MermaidExporter().export(model), encoding="utf-8")


def run_analyze_from_json_model(model: dict[str, Any], output_dir: Path) -> None:
    """Export an existing model without running the full pipeline (for tests/helpers)."""
    _export_artifacts(model, output_dir)
