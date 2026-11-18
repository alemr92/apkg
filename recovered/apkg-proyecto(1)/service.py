from __future__ import annotations

from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from apkg.parsers import LanguageRegistry
from apkg.pipeline import Pipeline, _export_artifacts


@dataclass(slots=True)
class AnalysisService:
    parser_registry: LanguageRegistry = field(default_factory=LanguageRegistry)
    parse_workers: int = 1

    def create_request(
        self,
        project_path: str | Path,
        output_dir: str | Path | None = None,
    ) -> dict[str, Any]:
        project = Path(project_path)
        output = Path(output_dir) if output_dir is not None else None
        return {
            "schema_version": "1.0",
            "artifact_type": "analysis_request",
            "project_path": str(project),
            "output_dir": str(output) if output is not None else None,
            "parse_workers": self.parse_workers,
        }

    def analyze_project(self, project_path: str | Path, output_dir: str | Path | None = None) -> dict[str, Any]:
        pipeline = Pipeline(parser_registry=self.parser_registry, parse_workers=self.parse_workers)
        result = pipeline.run(project_path, output_dir=output_dir)
        model = result.get("model")
        if output_dir is not None and model is not None:
            _export_artifacts(model, Path(output_dir))
        return result

    def analyze_request(self, request: dict[str, Any]) -> dict[str, Any]:
        project_path = request.get("project_path")
        if not project_path:
            raise ValueError("request.project_path is required")
        output_dir = request.get("output_dir")
        return self.analyze_project(project_path, output_dir=output_dir)

    def build_contract(
        self,
        *,
        project_path: str | Path,
        output_dir: str | Path | None,
        result: dict[str, Any],
    ) -> dict[str, Any]:
        request = self.create_request(project_path, output_dir)
        model = result.get("model")
        metrics = result.get("metrics", {}) if isinstance(result, dict) else {}
        return {
            "schema_version": "1.0",
            "artifact_type": "analysis_response",
            "request": request,
            "status": "ok" if model is not None else "error",
            "errors": result.get("errors", []),
            "timing": result.get("timing", {}),
            "metrics": metrics,
            "model": model,
        }

    def analyze_many(self, project_paths: list[str | Path], output_root: str | Path) -> list[dict[str, Any]]:
        return self._analyze_many(project_paths, output_root)

    def analyze_many_async(
        self,
        project_paths: list[str | Path],
        output_root: str | Path,
        *,
        max_workers: int = 2,
    ) -> list[dict[str, Any]]:
        return self._analyze_many(project_paths, output_root, max_workers=max_workers)

    def _analyze_many(
        self,
        project_paths: list[str | Path],
        output_root: str | Path,
        *,
        max_workers: int = 1,
    ) -> list[dict[str, Any]]:
        root = Path(output_root)
        paths = [Path(project_path) for project_path in project_paths]

        def analyze_item(project: Path) -> dict[str, Any]:
            output_dir = root / project.name
            result = self.analyze_project(project, output_dir)
            return {
                "request": self.create_request(project, output_dir),
                "project_path": str(project),
                "output_dir": str(output_dir),
                "result": result,
            }

        if max_workers > 1 and len(paths) > 1:
            with ThreadPoolExecutor(max_workers=max_workers) as executor:
                return list(executor.map(analyze_item, paths))

        return [analyze_item(project) for project in paths]


__all__ = ["AnalysisService"]