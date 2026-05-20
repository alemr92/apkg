from __future__ import annotations

import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Callable

from apkg.analyzer import Analyzer
from apkg.detector import Detector
from apkg.errors import ErrorCode, ErrorCollector, write_error_report
from apkg.model import ModelBuilder
from apkg.parsers import JavaParser
from apkg.scanner import Scanner


class PipelineError(Exception):
    """Raised when the pipeline cannot produce a model."""


ProgressCallback = Callable[[str], None] | None


def _noop_progress(_: str) -> None:
    pass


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


def _parse_java_files(
    project_path: Path, java_files: list[Path], collector: ErrorCollector
) -> dict[str, Any]:
    parser = JavaParser()
    classes: list[dict[str, Any]] = []

    for java_file in java_files:
        parsed = parser.parse_file_safe(java_file, collector=collector)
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


def _legacy_errors(collector: ErrorCollector) -> list[dict[str, Any]]:
    return [r.to_dict() for r in collector.reports]


@dataclass
class Pipeline:
    progress: ProgressCallback = field(default=None, repr=False)

    def run(self, repo_path: str | Path, output_dir: str | Path | None = None) -> dict[str, Any]:
        """
        Run Scanner → Detector → Parser → Analyzer → ModelBuilder sequentially.

        Returns:
            {
              "model": <knowledge model dict> | None,
              "errors": [{"code": "...", "message": "...", "step": "..."}],
              "timing": {"scanner": <sec>, "detector": <sec>, ...},
            }

        Writes error_report.json to output_dir when errors occur.
        """
        prog = self.progress or _noop_progress
        repo_path = Path(repo_path)
        collector = ErrorCollector()
        timing: dict[str, float] = {}
        t_total = time.perf_counter()

        model: dict[str, Any] | None = None
        java_files: list[Path] = []
        detection: dict[str, Any] = {}
        parser_output: dict[str, Any] = {"classes": []}
        entities: list[Any] = []

        # Scanner(path) → list[Path]
        t0 = time.perf_counter()
        prog("Scanning project...")
        java_files = Scanner(repo_path).scan_safe(collector=collector)
        timing["scanner"] = time.perf_counter() - t0

        if not java_files and any(r.code == ErrorCode.SCAN_001 for r in collector.reports):
            timing["total"] = time.perf_counter() - t_total
            result = {"model": None, "errors": _legacy_errors(collector), "timing": timing}
            self._maybe_write_errors(collector, output_dir)
            return result

        # Detector(path) → detection dict
        t0 = time.perf_counter()
        prog("Detecting stack...")
        detection = Detector(repo_path).detect_safe(collector=collector)
        timing["detector"] = time.perf_counter() - t0

        # Parser(scanner output) → parser_output
        t0 = time.perf_counter()
        prog("Parsing Java files...")
        try:
            parser_output = _parse_java_files(repo_path, java_files, collector)
        except Exception as e:
            collector.add_error(ErrorCode.PARSE_002, str(e), step="parser")
            timing["parser"] = time.perf_counter() - t0
            timing["total"] = time.perf_counter() - t_total
            result = {"model": None, "errors": _legacy_errors(collector), "timing": timing}
            self._maybe_write_errors(collector, output_dir)
            return result
        timing["parser"] = time.perf_counter() - t0

        # Analyzer(parser output) → entities
        t0 = time.perf_counter()
        prog("Analyzing entities...")
        entities = Analyzer(parser_output).analyze_safe(collector=collector)
        timing["analyzer"] = time.perf_counter() - t0

        if any(r.code == ErrorCode.ANALYZE_001 for r in collector.reports) and not entities:
            timing["total"] = time.perf_counter() - t_total
            result = {"model": None, "errors": _legacy_errors(collector), "timing": timing}
            self._maybe_write_errors(collector, output_dir)
            return result

        # ModelBuilder(analyzer output) → model
        t0 = time.perf_counter()
        prog("Building knowledge model...")
        try:
            metadata: dict[str, Any] = {
                "detection": detection,
                "project_path": str(repo_path),
            }
            model = ModelBuilder(metadata=metadata).build(entities)
            model["endpoints"] = _endpoints_from_entities(entities)
        except Exception as e:
            collector.add_error(ErrorCode.MODEL_001, str(e), step="model")
            model = None
        timing["model"] = time.perf_counter() - t0

        timing["total"] = time.perf_counter() - t_total
        prog("Done.")

        result = {"model": model, "errors": _legacy_errors(collector), "timing": timing}
        self._maybe_write_errors(collector, output_dir)
        return result

    def _maybe_write_errors(
        self, collector: ErrorCollector, output_dir: str | Path | None
    ) -> None:
        if output_dir is None or not collector.reports:
            return
        write_error_report(collector, Path(output_dir) / "error_report.json")
