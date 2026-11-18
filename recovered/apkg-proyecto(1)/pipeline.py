from __future__ import annotations

import json
import hashlib
import time
from dataclasses import dataclass, field
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any, Callable

from apkg.analyzer import Analyzer
from apkg.detector import Detector
from apkg.errors import ErrorCode, ErrorCollector, write_error_report
from apkg.model import ModelBuilder
from apkg.parsers import LanguageRegistry
from apkg.scanner import Scanner
from apkg.enrichment.enricher import enrich_model
from apkg.semgrep.scanner import SemgrepScanner
from apkg.git_integration import GitDetector, GitInfo
from apkg.cache import CacheManager, parse_files_parallel, optimize_memory


class PipelineError(Exception):
    """Raised when the pipeline cannot produce a model."""


ProgressCallback = Callable[[str], None] | None


def _noop_progress(_: str) -> None:
    return None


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


def _parse_cache_path(output_dir: Path) -> Path:
    return Path(output_dir) / "analysis" / "parse_cache.json"


def _load_parse_cache(output_dir: str | Path | None) -> dict[str, dict[str, Any]]:
    if output_dir is None:
        return {}
    path = _parse_cache_path(Path(output_dir))
    if not path.is_file():
        return {}
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return {}
    if data.get("schema_version") != "1.0":
        return {}
    entries = data.get("entries", {}) if isinstance(data, dict) else {}
    return entries if isinstance(entries, dict) else {}


def _save_parse_cache(output_dir: str | Path | None, entries: dict[str, dict[str, Any]]) -> None:
    if output_dir is None:
        return
    path = _parse_cache_path(Path(output_dir))
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps({"schema_version": "1.0", "entries": entries}, indent=2, sort_keys=True, ensure_ascii=False),
        encoding="utf-8",
    )


def _file_signature(path: Path) -> dict[str, int]:
    stat = path.stat()
    try:
        content_hash = hashlib.sha256(path.read_bytes()).hexdigest()
    except OSError:
        content_hash = ""
    return {"mtime_ns": int(stat.st_mtime_ns), "size": int(stat.st_size), "sha256": content_hash}


def _parse_source_file(
    source_file: Path,
    *,
    project_path: Path,
    parser: Any,
    language_name: str,
    cache_entries: dict[str, dict[str, Any]],
) -> tuple[str, str, list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]], dict[str, Any], list[dict[str, Any]], dict[str, Any]]:
    child_collector = ErrorCollector()
    try:
        rel_file = str(source_file.relative_to(project_path))
    except ValueError:
        rel_file = str(source_file)

    cache_key = f"{language_name}:{rel_file}"
    signature = _file_signature(source_file)
    cached_entry = cache_entries.get(cache_key)
    parser_name = parser.__class__.__name__
    if isinstance(cached_entry, dict) and cached_entry.get("signature") == signature and cached_entry.get("parser") == parser_name:
        parsed = cached_entry.get("payload", {})
        cache_entry = cached_entry
    else:
        parsed = parser.parse_file_safe(source_file, collector=child_collector)
        cache_entry = {"parser": parser_name, "signature": signature, "payload": parsed}

    file_classes: list[dict[str, Any]] = []
    for cls in parsed.get("classes", []) if isinstance(parsed, dict) else []:
        enriched = dict(cls)
        enriched["file"] = rel_file
        enriched.setdefault("line", 1)
        file_classes.append(enriched)

    file_methods: list[dict[str, Any]] = []
    for method in parsed.get("methods", []) if isinstance(parsed, dict) else []:
        if not isinstance(method, dict):
            continue
        enriched_method = dict(method)
        enriched_method.setdefault("file", rel_file)
        file_methods.append(enriched_method)

    universal = parsed.get("universal", {}) if isinstance(parsed, dict) else {}
    universal_payload = dict(universal) if isinstance(universal, dict) else {}
    
    # Extract call graph data for flow analysis
    call_graph_data = parsed.get("call_graph_data", []) if isinstance(parsed, dict) else []

    return cache_key, rel_file, file_classes, file_methods, [r.to_dict() for r in child_collector.reports], universal_payload, call_graph_data, cache_entry


def _parse_source_batch(
    project_path: Path,
    source_files: list[Path],
    parser: Any,
    *,
    language_name: str,
    parallelism: int,
    cache_entries: dict[str, dict[str, Any]],
) -> list[tuple[str, str, list[dict[str, Any]], list[dict[str, Any]], list[dict[str, Any]], dict[str, Any], list[dict[str, Any]], dict[str, Any]]]:
    if parallelism > 1 and len(source_files) > 1:
        with ThreadPoolExecutor(max_workers=parallelism) as executor:
            return list(
                executor.map(
                    lambda source_file: _parse_source_file(
                        source_file,
                        project_path=project_path,
                        parser=parser,
                        language_name=language_name,
                        cache_entries=cache_entries,
                    ),
                    source_files,
                )
            )

    return [
        _parse_source_file(
            source_file,
            project_path=project_path,
            parser=parser,
            language_name=language_name,
            cache_entries=cache_entries,
        )
        for source_file in source_files
    ]


def _parse_source_files(  # NOSONAR
    project_path: Path,
    source_files: list[Path],
    collector: ErrorCollector,
    parser: Any,
    *,
    language_name: str,
    parallelism: int = 1,
    parse_cache_entries: dict[str, dict[str, Any]] | None = None,
) -> tuple[dict[str, Any], dict[str, dict[str, Any]]]:
    cache_entries: dict[str, dict[str, Any]] = dict(parse_cache_entries or {})

    results = _parse_source_batch(
        project_path,
        source_files,
        parser,
        language_name=language_name,
        parallelism=parallelism,
        cache_entries=cache_entries,
    )

    classes: list[dict[str, Any]] = []
    methods: list[dict[str, Any]] = []
    annotations: list[str] = []
    call_graph_data: list[dict[str, Any]] = []
    universal: dict[str, Any] = {
        "classes": [],
        "methods": [],
        "fields": [],
        "packages": [],
        "modules": [],
        "endpoints": [],
        "dependencies": [],
    }

    def _extend_unique(target: list[Any], values: list[Any]) -> None:
        for value in values:
            if value not in target:
                target.append(value)

    for cache_key, rel_file, file_classes, file_methods, error_dicts, file_universal, file_call_graph, cache_entry in results:
        classes.extend(file_classes)
        methods.extend(file_methods)
        cache_entries[cache_key] = cache_entry
        
        # Aggregate call graph data
        if isinstance(file_call_graph, list):
            call_graph_data.extend(file_call_graph)
        
        for error_dict in error_dicts:
            collector.add_error(
                ErrorCode(error_dict["code"]),
                error_dict["message"],
                entity=error_dict.get("entity"),
                file=error_dict.get("file"),
                line=error_dict.get("line"),
                suggestion=error_dict.get("suggestion"),
                step=error_dict.get("step"),
            )
        if isinstance(file_universal, dict):
            _extend_unique(universal["classes"], [item for item in file_universal.get("classes", []) if isinstance(item, dict)])
            _extend_unique(universal["methods"], [item for item in file_universal.get("methods", []) if isinstance(item, dict)])
            _extend_unique(universal["fields"], [item for item in file_universal.get("fields", []) if isinstance(item, dict)])
            _extend_unique(universal["packages"], [item for item in file_universal.get("packages", []) if isinstance(item, dict)])
            _extend_unique(universal["modules"], [item for item in file_universal.get("modules", []) if isinstance(item, dict)])
            _extend_unique(universal["endpoints"], [item for item in file_universal.get("endpoints", []) if isinstance(item, dict)])
            _extend_unique(universal["dependencies"], [item for item in file_universal.get("dependencies", []) if isinstance(item, dict)])
            for annotation in file_universal.get("annotations", []) or []:
                if isinstance(annotation, str) and annotation not in annotations:
                    annotations.append(annotation)

    return {"classes": classes, "methods": methods, "annotations": annotations, "universal": universal, "call_graph_data": call_graph_data}, cache_entries


def _legacy_errors(collector: ErrorCollector) -> list[dict[str, Any]]:
    return [r.to_dict() for r in collector.reports]


@dataclass
class Pipeline:
    progress: ProgressCallback = field(default=None, repr=False)
    parser_registry: LanguageRegistry = field(default_factory=LanguageRegistry, repr=False)
    parse_workers: int = 1
    enable_cache: bool = True  # Enable multilevel cache system
    incremental: bool = False  # Incremental analysis mode (only analyze changed files)

    def run(self, repo_path: str | Path, output_dir: str | Path | None = None) -> dict[str, Any]:
        """
        Run Scanner → Detector → Parser → Analyzer → ModelBuilder sequentially.
        
        Args:
            repo_path: Path to the project to analyze
            output_dir: Output directory for results and cache
        
        Cache system:
            - When enable_cache=True: Uses multilevel cache (parse, graph, insights)
            - When incremental=True: Only analyzes files that changed since last run
            - Cache stored in: output_dir/cache/
            - Automatic invalidation based on file changes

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
        parse_cache = _load_parse_cache(output_dir)
        
        # Initialize cache manager if enabled
        cache_manager: CacheManager | None = None
        cache_dir = Path(output_dir) / "cache" if output_dir else None
        if self.enable_cache and cache_dir:
            cache_manager = CacheManager(cache_dir, base_path=repo_path)
        
        # Scanner(path) → list[Path]
        t0 = time.perf_counter()
        prog("Scanning project...")
        java_files = Scanner(repo_path, extensions=self.parser_registry.all_extensions()).scan_safe(collector=collector)
        timing["scanner"] = time.perf_counter() - t0

        if not java_files and any(r.code == ErrorCode.SCAN_001 for r in collector.reports):
            timing["total"] = time.perf_counter() - t_total
            result = {"model": None, "errors": _legacy_errors(collector), "timing": timing}
            self._maybe_write_errors(collector, output_dir)
            return result
        
        # Detect file changes and determine incremental set
        files_to_parse = java_files
        if cache_manager:
            t0 = time.perf_counter()
            prog("Detecting file changes...")
            changed_files = cache_manager.detect_changes(java_files)
            timing["cache_detection"] = time.perf_counter() - t0
            
            if self.incremental and changed_files:
                # Incremental mode: only parse changed files + dependents
                t0 = time.perf_counter()
                n_changed = len(changed_files.changed_files)
                n_added = len(changed_files.added_files)
                prog(f"Computing incremental set ({n_changed} modified, {n_added} added)...")
                files_to_analyze, _ = cache_manager.get_incremental_set(java_files)
                files_to_parse = files_to_analyze
                timing["cache_incremental"] = time.perf_counter() - t0
                prog(f"Incremental analysis: {len(files_to_parse)}/{len(java_files)} files")
            elif changed_files and (changed_files.added_files or changed_files.changed_files or changed_files.deleted_files):
                prog(f"Cache: {len(changed_files.changed_files)} modified, {len(changed_files.added_files)} added, {len(changed_files.deleted_files)} deleted")

        # Detector(path) → detection dict
        t0 = time.perf_counter()
        prog("Detecting stack...")
        detection = Detector(repo_path).detect_safe(collector=collector)
        timing["detector"] = time.perf_counter() - t0

        # Parser(scanner output) → parser_output
        t0 = time.perf_counter()
        prog(f"Parsing {len(files_to_parse)} source files...")
        try:
            language_name = str((detection.get("language") or {}).get("name") or "java").strip().lower() or "java"
            if not self.parser_registry.supports(language_name):
                collector.add_error(
                    ErrorCode.PARSE_002,
                    f"Unsupported language: {language_name}",
                    step="parser",
                )
                timing["parser"] = time.perf_counter() - t0
                timing["total"] = time.perf_counter() - t_total
                result = {"model": None, "errors": _legacy_errors(collector), "timing": timing}
                self._maybe_write_errors(collector, output_dir)
                return result
            parser = self.parser_registry.get_parser(language_name)
            parser_output, parse_cache = _parse_source_files(
                repo_path,
                files_to_parse,  # Use filtered file list (incremental if enabled)
                collector,
                parser,
                language_name=language_name,
                parallelism=max(1, int(self.parse_workers)),
                parse_cache_entries=parse_cache,
            )
            _save_parse_cache(output_dir, parse_cache)
            
            # Memory optimization after parsing
            if cache_manager:
                optimize_memory()
                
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
            model = ModelBuilder(metadata=metadata).build({"entities": entities, "parser_output": parser_output, "universal": parser_output.get("universal", {})})
            # Get endpoints: prefer universal (Python/TS) which has full info, fallback to analyzer entities (Java)
            universal_endpoints = parser_output.get("universal", {}).get("endpoints", [])
            if universal_endpoints:
                model_endpoints = universal_endpoints
            else:
                model_endpoints = _endpoints_from_entities(entities)
            model["endpoints"] = model_endpoints
        except Exception as e:
            collector.add_error(ErrorCode.MODEL_001, str(e), step="model")
            model = None
        timing["model"] = time.perf_counter() - t0
        
        # Architecture Enrichment → add graph analysis, smells, scores, insights
        if model is not None:
            # Semgrep Architectural Checks
            t0 = time.perf_counter()
            try:
                prog("Running Semgrep rules check...")
                semgrep_scanner = SemgrepScanner(repo_path)
                model["semgrep_findings"] = semgrep_scanner.scan()
            except Exception as e:
                collector.add_error(ErrorCode.MODEL_001, f"Semgrep scan failed: {str(e)}", step="semgrep")
                model["semgrep_findings"] = []
            timing["semgrep"] = time.perf_counter() - t0

            t0 = time.perf_counter()
            prog("Enriching with architecture analysis...")
            try:
                model = enrich_model(model)
            except Exception as e:
                collector.add_error(ErrorCode.MODEL_001, f"Enrichment failed: {str(e)}", step="enrichment")
            timing["enrichment"] = time.perf_counter() - t0
            
            # Git Integration → detect and add Git info to model
            t0 = time.perf_counter()
            try:
                if GitDetector.is_git_repo(str(repo_path)):
                    prog("Detecting Git repository info...")
                    repo = GitDetector.get_repo(str(repo_path))
                    if repo:
                        git_info_extractor = GitInfo(repo)
                        model["git"] = git_info_extractor.get_full_info()
                    else:
                        model["git"] = None
                else:
                    model["git"] = None
            except Exception:
                # If Git detection fails, just continue without Git info
                model["git"] = None
            timing["git"] = time.perf_counter() - t0
        
        # Update cache after successful analysis
        if cache_manager and model:
            t0 = time.perf_counter()
            prog("Updating cache...")
            try:
                # Save file signatures so next run can detect changes
                cache_manager.update_signatures(java_files)
                cache_manager.flush()
                prog(f"Cache stats: {cache_manager.get_stats().overall_hit_rate * 100:.1f}% hit rate")
            except Exception as e:
                # Cache update failure shouldn't fail the whole pipeline
                collector.add_error(ErrorCode.MODEL_001, f"Cache update failed: {str(e)}", step="cache")
            timing["cache_update"] = time.perf_counter() - t0

        timing["total"] = time.perf_counter() - t_total
        prog("Done.")

        result = {"model": model, "errors": _legacy_errors(collector), "timing": timing}
        
        # Add cache statistics to result
        if cache_manager:
            cache_stats = cache_manager.get_stats()
            result["cache_stats"] = cache_stats.to_dict()
        
        self._maybe_write_errors(collector, output_dir)
        return result

    def _maybe_write_errors(
        self, collector: ErrorCollector, output_dir: str | Path | None
    ) -> None:
        if output_dir is None or not collector.reports:
            return
        write_error_report(collector, Path(output_dir) / "error_report.json")
