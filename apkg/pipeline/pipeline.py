from __future__ import annotations

import time
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any, Callable

from apkg.analyzer import Analyzer
from apkg.detector import Detector
from apkg.model import ModelBuilder
from apkg.parsers import JavaParser
from apkg.scanner import Scanner


class PipelineError(Exception):
    """Raised when the pipeline cannot produce a model."""


# Error codes
SCAN_001 = "SCAN_001"  # repo path not found
SCAN_002 = "SCAN_002"  # scanner failure
DET_001 = "DET_001"  # detector failure
PARSE_001 = "PARSE_001"  # per-file parse failure
PARSE_002 = "PARSE_002"  # parser step failure
ANALYZE_001 = "ANALYZE_001"  # analyzer failure
MODEL_001 = "MODEL_001"  # model build failure


ProgressCallback = Callable[[str], None] | None


def _noop_progress(_: str) -> None:
    pass


def _err(code: str, message: str, step: str, **extra: Any) -> dict[str, Any]:
    return {"code": code, "message": message, "step": step, **extra}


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
    project_path: Path, java_files: list[Path], errors: list[dict[str, Any]]
) -> dict[str, Any]:
    parser = JavaParser()
    classes: list[dict[str, Any]] = []

    for java_file in java_files:
        try:
            parsed = parser.parse_file(java_file)
        except Exception as e:
            errors.append(
                _err(
                    PARSE_001,
                    str(e),
                    "parser",
                    file=str(java_file),
                )
            )
            continue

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


@dataclass
class Pipeline:
    progress: ProgressCallback = field(default=None, repr=False)

    def run(self, repo_path: str | Path) -> dict[str, Any]:
        """
        Run Scanner → Detector → Parser → Analyzer → ModelBuilder sequentially.

        Returns:
            {
              "model": <knowledge model dict> | None,
              "errors": [{"code": "...", "message": "...", "step": "..."}],
              "timing": {"scanner": <sec>, "detector": <sec>, ...},
            }
        """
        prog = self.progress or _noop_progress
        repo_path = Path(repo_path)
        errors: list[dict[str, Any]] = []
        timing: dict[str, float] = {}
        t_total = time.perf_counter()

        model: dict[str, Any] | None = None
        java_files: list[Path] = []
        detection: dict[str, Any] = {}
        parser_output: dict[str, Any] = {"classes": []}
        entities: list[Any] = []

        if not repo_path.exists():
            errors.append(
                _err(SCAN_001, f"Repository path does not exist: {repo_path}", "scanner")
            )
            timing["total"] = time.perf_counter() - t_total
            return {"model": None, "errors": errors, "timing": timing}

        # Scanner(path) → list[Path]
        t0 = time.perf_counter()
        try:
            prog("Scanning project...")
            java_files = Scanner(repo_path).scan()
        except Exception as e:
            errors.append(_err(SCAN_002, str(e), "scanner"))
            timing["scanner"] = time.perf_counter() - t0
            timing["total"] = time.perf_counter() - t_total
            return {"model": None, "errors": errors, "timing": timing}
        timing["scanner"] = time.perf_counter() - t0

        # Detector(path) → detection dict
        t0 = time.perf_counter()
        try:
            prog("Detecting stack...")
            detection = Detector(repo_path).detect()
        except Exception as e:
            errors.append(_err(DET_001, str(e), "detector"))
            detection = {}
        timing["detector"] = time.perf_counter() - t0

        # Parser(scanner output) → parser_output
        t0 = time.perf_counter()
        try:
            prog("Parsing Java files...")
            parser_output = _parse_java_files(repo_path, java_files, errors)
        except Exception as e:
            errors.append(_err(PARSE_002, str(e), "parser"))
            timing["parser"] = time.perf_counter() - t0
            timing["total"] = time.perf_counter() - t_total
            return {"model": None, "errors": errors, "timing": timing}
        timing["parser"] = time.perf_counter() - t0

        # Analyzer(parser output) → entities
        t0 = time.perf_counter()
        try:
            prog("Analyzing entities...")
            entities = Analyzer(parser_output).analyze()
        except Exception as e:
            errors.append(_err(ANALYZE_001, str(e), "analyzer"))
            timing["analyzer"] = time.perf_counter() - t0
            timing["total"] = time.perf_counter() - t_total
            return {"model": None, "errors": errors, "timing": timing}
        timing["analyzer"] = time.perf_counter() - t0

        # ModelBuilder(analyzer output) → model
        t0 = time.perf_counter()
        try:
            prog("Building knowledge model...")
            metadata: dict[str, Any] = {
                "detection": detection,
                "project_path": str(repo_path),
            }
            model = ModelBuilder(metadata=metadata).build(entities)
            model["endpoints"] = _endpoints_from_entities(entities)
        except Exception as e:
            errors.append(_err(MODEL_001, str(e), "model"))
            model = None
        timing["model"] = time.perf_counter() - t0

        timing["total"] = time.perf_counter() - t_total
        prog("Done.")
        return {"model": model, "errors": errors, "timing": timing}
