from __future__ import annotations

import json
import hashlib
import os
import time
from dataclasses import dataclass, field
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from typing import Any, Callable

from apkg.analyzer import Analyzer
from apkg.detector import Detector
from apkg.cache.cache_manager import CacheManager
from apkg.cache.memory_optimizer import optimize_memory
from apkg.errors import ErrorCode, ErrorCollector, write_error_report
from apkg.git_integration.git_detector import GitDetector
from apkg.git_integration.git_info import GitInfo
from apkg.model import ModelBuilder
from apkg.model.model_builder import ModelValidationError
from apkg.parsers import LanguageRegistry
from apkg.scanner import Scanner
from apkg.semgrep.scanner import SemgrepScanner
from apkg.enrichment.enricher import enrich_model
from apkg.analysis.quality_signals import attach_quality_signals
from apkg.pipeline.stage_checkpoints import StageCheckpointStore, repo_signature


class PipelineError(Exception):
    """Raised when the pipeline cannot produce a model."""


class AnalysisCancelled(PipelineError):
    """Raised when a cooperative cancellation token is set mid-analysis."""


ProgressCallback = Callable[[str], None] | None


def _noop_progress(_: str) -> None:
    return None


def _parser_identity_signature(registry: Any, languages: list[str]) -> str:
    """Identity of the registered parser factories for ``languages``.

    The PIPE-03 parser checkpoint must miss when a *different* parser
    class produced the cached output (registry override, subclass swap),
    not only when sources change. Identity = module + qualname of each
    factory's product; instances are cheap here because the registry
    factories only construct the parser (no I/O on ``__init__`` paths we
    rely on — failures degrade to the factory repr).
    """
    parts: list[str] = []
    for language in sorted(languages):
        try:
            parser = registry.get_parser(language)
            cls = type(parser)
            parts.append(f"{language}={cls.__module__}.{cls.__qualname__}")
        except Exception:  # noqa: BLE001 - identity must never break a run
            parts.append(f"{language}=<unavailable>")
    return hashlib.sha256("|".join(parts).encode("utf-8")).hexdigest()[:16]


def _exclude_from_env() -> tuple[str, ...]:
    raw = os.environ.get("APKG_EXCLUDE", "")
    return tuple(part.strip() for part in raw.split(",") if part.strip())


def _time_budget_from_env() -> float | None:
    """Parse APKG_TIME_BUDGET_SECONDS; invalid/unset means unlimited."""
    raw = os.environ.get("APKG_TIME_BUDGET_SECONDS", "").strip()
    if not raw:
        return None
    try:
        value = float(raw)
    except ValueError:
        return None
    return value if value > 0 else None


class BudgetExceeded(PipelineError):
    """Raised when a time budget is exhausted (PIPE-04)."""

    def __init__(self, stage: str, elapsed: float, budget: float) -> None:
        super().__init__(
            f"Time budget exceeded at stage '{stage}': "
            f"{elapsed:.1f}s elapsed > {budget:.1f}s budget. "
            "Increase APKG_TIME_BUDGET_SECONDS or narrow the project scope."
        )
        self.stage = stage
        self.elapsed = elapsed
        self.budget = budget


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
) -> tuple[
    str,
    str,
    list[dict[str, Any]],
    list[dict[str, Any]],
    list[dict[str, Any]],
    dict[str, Any],
    list[dict[str, Any]],
    dict[str, Any],
]:
    child_collector = ErrorCollector()
    try:
        rel_file = str(source_file.relative_to(project_path))
    except ValueError:
        rel_file = str(source_file)

    cache_key = f"{language_name}:{rel_file}"
    signature = _file_signature(source_file)
    cached_entry = cache_entries.get(cache_key)
    parser_name = parser.__class__.__name__
    cache_hit = (
        isinstance(cached_entry, dict)
        and cached_entry.get("signature") == signature
        and cached_entry.get("parser") == parser_name
    )
    if cache_hit:
        parsed = cached_entry.get("payload", {})
        cache_entry = cached_entry
    else:
        parsed = parser.parse_file_safe(source_file, collector=child_collector)
        cache_entry = {"parser": parser_name, "signature": signature, "payload": parsed}

    # AN-17: reuse the per-file enriched extraction when the signature is
    # unchanged instead of re-deriving classes/methods on every run. The
    # enriched block is persisted alongside the raw payload; a cache entry
    # without it (older files) is enriched once and then stored.
    enriched_cached = cached_entry.get("enriched") if cache_hit else None
    if isinstance(enriched_cached, dict) and "classes" in enriched_cached:
        file_classes = list(enriched_cached.get("classes") or [])
        file_methods = list(enriched_cached.get("methods") or [])
        universal_payload = dict(enriched_cached.get("universal") or {})
        call_graph_data = list(enriched_cached.get("call_graph_data") or [])
    else:
        file_classes = []
        for cls in parsed.get("classes", []) if isinstance(parsed, dict) else []:
            enriched = dict(cls)
            enriched["file"] = rel_file
            enriched.setdefault("line", 1)
            file_classes.append(enriched)

        file_methods = []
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

        cache_entry = {
            **cache_entry,
            "enriched": {
                "classes": file_classes,
                "methods": file_methods,
                "universal": universal_payload,
                "call_graph_data": call_graph_data,
            },
        }

    return (
        cache_key,
        rel_file,
        file_classes,
        file_methods,
        [r.to_dict() for r in child_collector.reports],
        universal_payload,
        call_graph_data,
        cache_entry,
    )


def adaptive_parse_workers(
    requested: int | None,
    file_count: int,
    *,
    cpu_count: int | None = None,
    min_files_for_parallel: int = 8,
    max_workers_cap: int = 8,
) -> int:
    """Choose parse parallelism from request × CPUs × repo size (PERF-03).

    * ``requested >= 1`` (explicit): honored as-is.
    * ``requested is None`` or ``0`` (auto, the new default): scale with
      CPUs but stay sequential for tiny repos where a pool costs more
      than it saves, capped at ``max_workers_cap``.
    * Negative values are treated as auto.
    """
    if requested is not None and requested >= 1:
        return int(requested)
    if file_count < max(1, min_files_for_parallel):
        return 1
    import os as _os

    cpus = cpu_count if cpu_count is not None else (_os.cpu_count() or 2)
    if cpus <= 1:
        return 1
    # tree-sitter releases the GIL during parsing, so threads scale;
    # cap by both CPUs and half the file count to avoid pool overhead.
    return max(1, min(int(cpus), max_workers_cap, max(1, file_count // 2)))


def _parse_source_batch(
    project_path: Path,
    source_files: list[Path],
    parser: Any,
    *,
    language_name: str,
    parallelism: int,
    cache_entries: dict[str, dict[str, Any]],
    cancel_event: Any = None,
) -> list[
    tuple[
        str,
        str,
        list[dict[str, Any]],
        list[dict[str, Any]],
        list[dict[str, Any]],
        dict[str, Any],
        list[dict[str, Any]],
        dict[str, Any],
    ]
]:
    def parse_one(source_file: Path):
        if cancel_event is not None and cancel_event.is_set():
            raise AnalysisCancelled("Analysis cancelled by the user")
        return _parse_source_file(
            source_file,
            project_path=project_path,
            parser=parser,
            language_name=language_name,
            cache_entries=cache_entries,
        )

    if parallelism > 1 and len(source_files) > 1:
        with ThreadPoolExecutor(max_workers=parallelism) as executor:
            return list(executor.map(parse_one, source_files))

    return [parse_one(source_file) for source_file in source_files]


def _parse_source_files(  # NOSONAR
    project_path: Path,
    source_files: list[Path],
    collector: ErrorCollector,
    parser: Any,
    *,
    language_name: str,
    parallelism: int = 1,
    parse_cache_entries: dict[str, dict[str, Any]] | None = None,
    cancel_event: Any = None,
) -> tuple[dict[str, Any], dict[str, dict[str, Any]]]:
    cache_entries: dict[str, dict[str, Any]] = dict(parse_cache_entries or {})

    results = _parse_source_batch(
        project_path,
        source_files,
        parser,
        language_name=language_name,
        parallelism=parallelism,
        cache_entries=cache_entries,
        cancel_event=cancel_event,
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

    # AN-17 telemetry: how many files reused the persisted per-file payload
    # vs were (re)parsed this run. A hit is an input entry whose enriched
    # block was reused (detected via the returned entry carrying `enriched`
    # and matching the input signature).
    reused_files = 0
    reparsed_files = 0
    input_existed = {k: v for k, v in (parse_cache_entries or {}).items()}

    for (
        cache_key,
        rel_file,
        file_classes,
        file_methods,
        error_dicts,
        file_universal,
        file_call_graph,
        cache_entry,
    ) in results:
        prior = input_existed.get(cache_key)
        if (
            isinstance(prior, dict)
            and isinstance(cache_entry, dict)
            and prior.get("signature") == cache_entry.get("signature")
            and prior.get("parser") == cache_entry.get("parser")
            and isinstance(prior.get("enriched"), dict)
        ):
            reused_files += 1
        else:
            reparsed_files += 1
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
                file=error_dict.get("file") or rel_file,
                line=error_dict.get("line"),
                suggestion=error_dict.get("suggestion"),
                step=error_dict.get("step") or "parse",
            )
        if isinstance(file_universal, dict):
            _extend_unique(
                universal["classes"], [item for item in file_universal.get("classes", []) if isinstance(item, dict)]
            )
            _extend_unique(
                universal["methods"], [item for item in file_universal.get("methods", []) if isinstance(item, dict)]
            )
            _extend_unique(
                universal["fields"], [item for item in file_universal.get("fields", []) if isinstance(item, dict)]
            )
            _extend_unique(
                universal["packages"], [item for item in file_universal.get("packages", []) if isinstance(item, dict)]
            )
            _extend_unique(
                universal["modules"], [item for item in file_universal.get("modules", []) if isinstance(item, dict)]
            )
            _extend_unique(
                universal["endpoints"], [item for item in file_universal.get("endpoints", []) if isinstance(item, dict)]
            )
            _extend_unique(
                universal["dependencies"],
                [item for item in file_universal.get("dependencies", []) if isinstance(item, dict)],
            )
            for annotation in file_universal.get("annotations", []) or []:
                if isinstance(annotation, str) and annotation not in annotations:
                    annotations.append(annotation)

    return {
        "classes": classes,
        "methods": methods,
        "annotations": annotations,
        "universal": universal,
        "call_graph_data": call_graph_data,
        "_cache_stats": {"reused_files": reused_files, "reparsed_files": reparsed_files},
    }, cache_entries


def _legacy_errors(collector: ErrorCollector) -> list[dict[str, Any]]:
    return [r.to_dict() for r in collector.reports]


@dataclass
class Pipeline:
    progress: ProgressCallback = field(default=None, repr=False)
    parser_registry: LanguageRegistry = field(default_factory=LanguageRegistry, repr=False)
    # None/0 = adaptive (PERF-03); >=1 = explicit worker count.
    parse_workers: int | None = None
    enable_cache: bool = True
    # Kept for compatibility with the benchmark/CLI surface. Per-file parse
    # cache entries already avoid reparsing unchanged files; the model still
    # needs the complete file set to stay correct.
    incremental: bool = False
    enable_semgrep: bool = True
    enable_git: bool = True
    # Cooperative cancellation: callers may pass a threading.Event and set it
    # from another thread. The pipeline stops between stages and while parsing.
    cancel_event: Any = field(default=None, repr=False)
    # Glob patterns excluded from the scan in addition to the built-in
    # dependency/generated directories.
    exclude: tuple[str, ...] = field(default_factory=_exclude_from_env)
    # Optional structured progress hook receiving
    # {"stage", "index", "total_stages", "done", "total", "percent"} dicts.
    progress_event: Any = field(default=None, repr=False)
    # Explicit dead-code entry points (AN-13); None loads apkg.toml/env.
    entry_points: tuple[str, ...] | None = field(default=None, repr=False)
    # Wall-clock budget in seconds (PIPE-04). 0/None = unlimited (default,
    # so long analyses never break). When exceeded, run() fails fast with
    # LIMIT_001 naming the stage instead of hanging a worker forever.
    time_budget_seconds: float | None = field(default=None, repr=False)
    # Per-stage budgets in seconds keyed by stage index name as reported in
    # ``timing`` (e.g. {"git": 30}); stages not listed are unbounded.
    stage_budgets: dict[str, float] | None = field(default=None, repr=False)
    # Failure policy (PIPE-11): "best_effort" (default) records stage errors
    # and still returns a model; "fail_fast" aborts on the first stage error
    # with model=None so CI gates fail instead of shipping partial evidence.
    failure_policy: str = field(default="best_effort", repr=False)
    # PIPE-03: persist per-stage checkpoints under output_dir so a retry
    # resumes from the first incomplete stage instead of restarting. Only
    # stages whose output is pure data (detector, parser) are checkpointed;
    # enrichment/quality-signals always recompute.
    enable_stage_checkpoints: bool = field(default=True, repr=False)

    def run(
        self,
        repo_path: str | Path,
        output_dir: str | Path | None = None,
        *,
        roots: list[Any] | None = None,
    ) -> dict[str, Any]:
        """
        Run Scanner → Detector → Parser → Analyzer → ModelBuilder sequentially.

        ``roots`` (PIPE-09) optionally overrides the single ``repo_path``
        with several ``SourceRoot`` entries (each with its own exclusions);
        the first root remains the anchor for detection/git/metadata.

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
        # PIPE-09: resolve effective roots (explicit list wins).
        from apkg.scanner import SourceRoot

        source_roots: list[SourceRoot] = []
        if roots:
            for item in roots:
                if isinstance(item, SourceRoot):
                    source_roots.append(item)
                elif isinstance(item, dict):
                    source_roots.append(
                        SourceRoot(
                            Path(item.get("path") or repo_path),
                            exclude=tuple(item.get("exclude") or ()),
                        )
                    )
                else:
                    source_roots.append(SourceRoot(Path(item)))
        if not source_roots:
            source_roots = [SourceRoot(repo_path)]
        if len(source_roots) > 1:
            repo_path = source_roots[0].path
        collector = ErrorCollector()
        timing: dict[str, float] = {}
        t_total = time.perf_counter()
        budget = self.time_budget_seconds
        if budget is None:
            budget = _time_budget_from_env()
        stage_budgets = self.stage_budgets or {}
        current_stage: dict[str, Any] = {"name": "init", "key": None, "started": t_total}
        last_stage: dict[str, Any] = {"key": None, "name": "init", "started": t_total}

        # Structured stage progress (AN-19): the callback still receives the
        # human-readable text, while the API/WS layer derives stage/done/total
        # from ``progress_event``. Stages are reported in execution order so
        # the UI can show a real bar instead of an indeterminate spinner.
        total_stages = 11

        _STAGE_KEYS = {
            1: "scanner",
            2: "cache_detection",
            3: "detector",
            4: "parser",
            5: "analyzer",
            6: "model",
            7: "semgrep",
            8: "enrichment",
            9: "quality_signals",
            10: "git",
            11: "cache_update",
        }

        def stage(name: str, index: int, done: int | None = None, total: int | None = None) -> None:
            # Entering a new stage closes the previous one: enforce its
            # per-stage budget now that its elapsed time is fully known.
            if stage_budgets and last_stage.get("key"):
                prev_key = str(last_stage["key"])
                prev_budget = stage_budgets.get(prev_key)
                if prev_budget:
                    prev_elapsed = time.perf_counter() - float(last_stage["started"])
                    if prev_elapsed > prev_budget:
                        raise BudgetExceeded(prev_key, prev_elapsed, float(prev_budget))
            current_stage["name"] = name
            current_stage["key"] = _STAGE_KEYS.get(index)
            current_stage["started"] = time.perf_counter()
            last_stage["key"] = current_stage["key"]
            last_stage["name"] = name
            last_stage["started"] = current_stage["started"]
            prog(name)
            event_callback = getattr(self, "progress_event", None)
            if event_callback is not None:
                event_callback(
                    {
                        "stage": name,
                        "index": index,
                        "total_stages": total_stages,
                        "done": done,
                        "total": total,
                        "percent": round(index / total_stages * 100) if total_stages else 0,
                    }
                )

        def checkpoint() -> None:
            if self.cancel_event is not None and self.cancel_event.is_set():
                raise AnalysisCancelled("Analysis cancelled by the user")
            # PIPE-04: global wall-clock budget, checked between stages.
            if budget:
                elapsed = time.perf_counter() - t_total
                if elapsed > budget:
                    raise BudgetExceeded(current_stage["name"], elapsed, float(budget))
            # Per-stage budget: accept the timing key ("git"), the visible
            # stage name, or the stage index as a string.
            stage_budget = None
            for candidate in (
                str(current_stage.get("key") or ""),
                str(current_stage.get("name") or ""),
            ):
                if candidate in stage_budgets:
                    stage_budget = stage_budgets[candidate]
                    break
            if stage_budget:
                stage_elapsed = time.perf_counter() - float(current_stage["started"])
                if stage_elapsed > stage_budget:
                    raise BudgetExceeded(
                        str(current_stage.get("key") or current_stage["name"]),
                        stage_elapsed,
                        float(stage_budget),
                    )

        checkpoint()

        def fail_budget(error: BudgetExceeded) -> dict[str, Any]:
            collector.add_error(ErrorCode.LIMIT_001, str(error), step="budget")
            timing["total"] = time.perf_counter() - t_total
            timing["budget_exceeded_at"] = error.stage  # type: ignore[assignment]
            result = {"model": None, "errors": _legacy_errors(collector), "timing": timing}
            self._maybe_write_errors(collector, output_dir)
            return result

        def fail_fast_active() -> bool:
            return str(self.failure_policy or "best_effort").strip().lower() == "fail_fast"

        def fail_stage(step: str) -> dict[str, Any]:
            """Abort now (PIPE-11 fail-fast): discard any partial model."""
            timing["total"] = time.perf_counter() - t_total
            timing["failed_fast_at"] = step  # type: ignore[assignment]
            result = {"model": None, "errors": _legacy_errors(collector), "timing": timing}
            self._maybe_write_errors(collector, output_dir)
            return result

        model: dict[str, Any] | None = None
        java_files: list[Path] = []
        detection: dict[str, Any] = {}
        parser_output: dict[str, Any] = {"classes": []}
        entities: list[Any] = []
        parse_cache = _load_parse_cache(output_dir) if self.enable_cache else {}

        cache_manager: CacheManager | None = None
        if self.enable_cache and output_dir is not None:
            try:
                cache_manager = CacheManager(Path(output_dir) / "cache", base_path=repo_path)
            except Exception:
                # Caching is an optimization: a broken cache must not stop analysis.
                cache_manager = None

        # Scanner(path) → list[Path]  (PIPE-09: one scanner per source root)
        t0 = time.perf_counter()
        stage("Scanning project...", 1)
        from apkg.scanner import scan_source_roots

        java_files, excluded_files = scan_source_roots(
            source_roots,
            extensions=self.parser_registry.all_extensions(),
            global_exclude=self.exclude,
            collector=collector,
        )
        timing["scanner"] = time.perf_counter() - t0
        if excluded_files:
            stage(f"Scanning project... ({excluded_files} excluded)", 1)
        try:
            checkpoint()
        except BudgetExceeded as _budget_error:
            return fail_budget(_budget_error)

        if not java_files and any(r.code == ErrorCode.SCAN_001 for r in collector.reports):
            timing["total"] = time.perf_counter() - t_total
            result = {"model": None, "errors": _legacy_errors(collector), "timing": timing}
            self._maybe_write_errors(collector, output_dir)
            return result

        cache_changes: dict[str, Any] | None = None
        if cache_manager is not None:
            t0 = time.perf_counter()
            stage("Detecting file changes...", 2)
            try:
                changes = cache_manager.detect_changes(java_files)
                cache_changes = {
                    "changed_files": changes.changed_files,
                    "added_files": changes.added_files,
                    "deleted_files": changes.deleted_files,
                    "invalidated_files": changes.invalidated_files,
                    "reasons": changes.reasons,
                }
                if changes.total_changed:
                    stage(
                        f"Cache: {len(changes.changed_files)} modified, "
                        f"{len(changes.added_files)} added, "
                        f"{len(changes.deleted_files)} deleted",
                        2,
                    )
            except Exception:
                cache_changes = None
            timing["cache_detection"] = time.perf_counter() - t0

        # PIPE-03: stage checkpoints. The repo signature covers every
        # scanned file, so any source change invalidates all checkpoints.
        checkpoint_store: StageCheckpointStore | None = None
        repo_sig = ""
        resumed_stages: list[str] = []
        if self.enable_stage_checkpoints and self.enable_cache and output_dir is not None:
            try:
                checkpoint_store = StageCheckpointStore(Path(output_dir))
                repo_sig = repo_signature(java_files)
            except Exception:
                checkpoint_store = None

        # Detector(path) → detection dict
        t0 = time.perf_counter()
        try:
            stage("Detecting stack...", 3)
        except BudgetExceeded as _budget_error:
            return fail_budget(_budget_error)
        try:
            checkpoint()
        except BudgetExceeded as _budget_error:
            return fail_budget(_budget_error)
        cached_detection = (
            checkpoint_store.load("detector", repo_sig) if checkpoint_store else None
        )
        if isinstance(cached_detection, dict):
            detection = cached_detection
            resumed_stages.append("detector")
        else:
            detection = Detector(repo_path).detect_safe(collector=collector)
            if checkpoint_store is not None:
                checkpoint_store.save("detector", detection, repo_sig)
        timing["detector"] = time.perf_counter() - t0

        language_name = str((detection.get("language") or {}).get("name") or "java").strip().lower() or "java"
        # LANG27: the detector reports display names ("C++", "Go", ...)
        # while the LanguageRegistry keys are canonical ids ("cpp",
        # "go", ...). Normalize display aliases so a C++-only project
        # routes to the C++ parser instead of failing with PARSE_002.
        _LANG_ALIASES = {"c++": "cpp", "c#": "csharp", "f#": "fsharp"}
        language_name = _LANG_ALIASES.get(language_name, language_name)

        # AN-01 multi-language: group scanned files by their registered
        # language and parse each group with its own parser, then merge.
        # The detected dominant language stays the primary ``language_name``
        # for downstream endpoint handling; ``languages_present`` records
        # every language actually parsed. Monolingual runs are unchanged.
        def _group_files_by_language(
            files: list[Path],
        ) -> tuple[dict[str, list[Path]], list[str]]:
            extension_to_language: dict[str, str] = {}
            for language in self.parser_registry.languages():
                for extension in self.parser_registry.extensions_for(language):
                    extension_to_language.setdefault(extension.lower(), language)
            groups: dict[str, list[Path]] = {}
            unassigned: list[Path] = []
            for path in files:
                language = extension_to_language.get(path.suffix.lower())
                if language:
                    groups.setdefault(language, []).append(path)
                else:
                    unassigned.append(path)
            return groups, unassigned

        _language_groups, _unassigned_files = _group_files_by_language(java_files)
        # Files with unknown extensions fall to the dominant language's
        # parser (previous behavior) instead of being silently dropped.
        if _unassigned_files and language_name in _language_groups:
            _language_groups[language_name].extend(_unassigned_files)
        elif _unassigned_files:
            _language_groups[language_name] = list(_unassigned_files)
        languages_present = sorted(_language_groups)

        # Parser(scanner output) → parser_output
        t0 = time.perf_counter()
        try:
            stage("Parsing source files...", 4, 0, len(java_files))
        except BudgetExceeded as _budget_error:
            return fail_budget(_budget_error)
        try:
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
            # PIPE-03: reuse the whole parser output when its checkpoint
            # still matches the repo signature (retry after downstream
            # failure). Per-file parse cache (AN-17) remains the fallback.
            # The signature also carries parser identity: swapping the
            # registered parser class must invalidate, not silently reuse
            # output produced by the previous parser.
            parser_identity = _parser_identity_signature(self.parser_registry, languages_present)
            parser_checkpoint_sig = f"{repo_sig}:{parser_identity}"
            cached_parser = (
                checkpoint_store.load("parser", parser_checkpoint_sig) if checkpoint_store else None
            )
            if isinstance(cached_parser, dict) and "classes" in cached_parser:
                parser_output = cached_parser
                resumed_stages.append("parser")
                # AN-17 counters are unavailable on the resume path; the
                # per-file cache still applies from the next recompute.
                timing["parser_cache_reused_files"] = 0
                timing["parser_cache_reparsed_files"] = 0
                if self.enable_cache:
                    _save_parse_cache(output_dir, parse_cache)
                if cache_manager is not None:
                    optimize_memory()
                # fall through to Analyzer with the resumed output
                parser_output = parser_output
                languages_present = languages_present
                # skip the group loop by jumping to its end marker below
                _resumed_parser = True
            else:
                _resumed_parser = False
            # AN-01: parse each language group with its own parser and merge
            # into one parser_output (classes/methods/universal/call-graph).
            if not _resumed_parser:
                parser_output = None
            cache_reused_files = 0
            cache_reparsed_files = 0
            for group_language in ([] if _resumed_parser else languages_present):
                group_files = _language_groups[group_language]
                if not group_files:
                    continue
                group_parser = self.parser_registry.get_parser(group_language)
                group_output, parse_cache = _parse_source_files(
                    repo_path,
                    group_files,
                    collector,
                    group_parser,
                    language_name=group_language,
                    parallelism=adaptive_parse_workers(self.parse_workers, len(group_files)),
                    parse_cache_entries=parse_cache,
                    cancel_event=self.cancel_event,
                )
                group_stats = group_output.pop("_cache_stats", {}) or {}
                cache_reused_files += int(group_stats.get("reused_files") or 0)
                cache_reparsed_files += int(group_stats.get("reparsed_files") or 0)
                if parser_output is None:
                    parser_output = group_output
                else:
                    for key in ("classes", "methods", "annotations", "call_graph_data"):
                        parser_output.setdefault(key, []).extend(group_output.get(key) or [])
                    merged_universal = parser_output.setdefault("universal", {})
                    group_universal = group_output.get("universal") or {}
                    for uni_key in ("classes", "methods", "fields", "packages", "modules", "endpoints", "dependencies"):
                        merged_universal.setdefault(uni_key, []).extend(group_universal.get(uni_key) or [])
            if parser_output is None:
                parser_output = {"classes": [], "methods": [], "universal": {}, "call_graph_data": []}
            # AN-17: surface the per-file reuse so callers can prove an
            # incremental run did not reparse the whole tree. On the PIPE-03
            # resume path these stay 0 (the whole output was reused).
            parser_output.pop("_cache_stats", None)
            if not _resumed_parser:
                timing["parser_cache_reused_files"] = cache_reused_files
                timing["parser_cache_reparsed_files"] = cache_reparsed_files
                if checkpoint_store is not None:
                    checkpoint_store.save("parser", parser_output, parser_checkpoint_sig)
            timing["resumed_stages"] = list(resumed_stages)
            if self.enable_cache:
                _save_parse_cache(output_dir, parse_cache)
            if cache_manager is not None:
                optimize_memory()
        except AnalysisCancelled:
            raise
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
        try:
            stage("Analyzing entities...", 5, len(java_files), len(java_files))
        except BudgetExceeded as _budget_error:
            return fail_budget(_budget_error)
        try:
            checkpoint()
        except BudgetExceeded as _budget_error:
            return fail_budget(_budget_error)
        entities = Analyzer(parser_output).analyze_safe(collector=collector)
        timing["analyzer"] = time.perf_counter() - t0

        if any(r.code == ErrorCode.ANALYZE_001 for r in collector.reports) and not entities:
            timing["total"] = time.perf_counter() - t_total
            result = {"model": None, "errors": _legacy_errors(collector), "timing": timing}
            self._maybe_write_errors(collector, output_dir)
            return result

        # ModelBuilder(analyzer output) → model
        t0 = time.perf_counter()
        try:
            stage("Building knowledge model...", 6)
        except BudgetExceeded as _budget_error:
            return fail_budget(_budget_error)
        try:
            checkpoint()
        except BudgetExceeded as _budget_error:
            return fail_budget(_budget_error)
        try:
            metadata: dict[str, Any] = {
                "detection": detection,
                "project_path": str(repo_path),
                # AN-01: every language parsed in this run (sorted, stable).
                "languages_present": languages_present,
                "primary_language": language_name,
                # PIPE-09: effective scan roots (multi-root runs record all).
                "roots": [r.to_dict() for r in source_roots],
            }
            model = ModelBuilder(metadata=metadata).build(
                {"entities": entities, "parser_output": parser_output, "universal": parser_output.get("universal", {})}
            )
            # Universal parsers (Python/TypeScript) carry complete endpoint data,
            # including module-level routes. Fall back to entity-derived endpoints
            # for parsers that only annotate controller methods.
            universal_endpoints = parser_output.get("universal", {}).get("endpoints", [])
            if language_name == "java":
                # Java universal endpoints only contain method-level paths. The
                # entity analyzer has already applied the controller base path.
                model["endpoints"] = _endpoints_from_entities(entities)
            else:
                model["endpoints"] = universal_endpoints or _endpoints_from_entities(entities)
        except ModelValidationError as e:
            # MODEL-02: report the exact JSON path instead of a raw message.
            collector.add_error(
                ErrorCode.MODEL_002,
                f"{e.path}: {e.schema_message}",
                step="model",
            )
            model = None
        except Exception as e:
            collector.add_error(ErrorCode.MODEL_001, str(e), step="model")
            model = None
        timing["model"] = time.perf_counter() - t0

        # Architecture Enrichment → add graph analysis, smells, scores, insights
        if model is not None:
            if self.enable_semgrep:
                try:
                    checkpoint()
                except BudgetExceeded as _budget_error:
                    return fail_budget(_budget_error)
                t0 = time.perf_counter()
                stage("Running Semgrep rules check...", 7)
                try:
                    scanner = SemgrepScanner(repo_path)
                    model["semgrep_findings"] = scanner.scan()
                    model["semgrep_status"] = {
                        "available": scanner.is_available(),
                        "error": scanner.last_error,
                    }
                    if scanner.last_error and scanner.is_available():
                        collector.add_error(
                            ErrorCode.MODEL_001,
                            scanner.last_error,
                            step="semgrep",
                        )
                except Exception as e:
                    model["semgrep_findings"] = []
                    model["semgrep_status"] = {"available": False, "error": str(e)}
                    collector.add_error(ErrorCode.MODEL_001, f"Semgrep scan failed: {str(e)}", step="semgrep")
                timing["semgrep"] = time.perf_counter() - t0
                if fail_fast_active() and any(r.step == "semgrep" for r in collector.reports):
                    return fail_stage("semgrep")

            t0 = time.perf_counter()
            stage("Enriching with architecture analysis...", 8)
            try:
                checkpoint()
            except BudgetExceeded as _budget_error:
                return fail_budget(_budget_error)
            try:
                model = enrich_model(model)
            except Exception as e:
                collector.add_error(ErrorCode.MODEL_001, f"Enrichment failed: {str(e)}", step="enrichment")
            timing["enrichment"] = time.perf_counter() - t0
            if fail_fast_active() and any(r.step == "enrichment" for r in collector.reports):
                return fail_stage("enrichment")

            # Duplication (AN-08) and dead-code (AN-09) findings are derived
            # from the real source tree and the enriched model. They must be
            # computed here so the API, UI and exports all share one source.
            t0 = time.perf_counter()
            stage("Detecting duplication and dead code...", 9)
            try:
                checkpoint()
            except BudgetExceeded as _budget_error:
                return fail_budget(_budget_error)
            try:
                attach_quality_signals(
                    model,
                    repo_path,
                    entry_points=self.entry_points,
                    enable_git_cochange=self.enable_git,
                )
            except Exception as e:
                collector.add_error(
                    ErrorCode.MODEL_001,
                    f"Quality signal detection failed: {str(e)}",
                    step="quality_signals",
                )
            timing["quality_signals"] = time.perf_counter() - t0
            if fail_fast_active() and any(r.step == "quality_signals" for r in collector.reports):
                return fail_stage("quality_signals")

            if self.enable_git:
                try:
                    checkpoint()
                except BudgetExceeded as _budget_error:
                    return fail_budget(_budget_error)
                t0 = time.perf_counter()
                try:
                    if GitDetector.is_git_repo(str(repo_path)):
                        stage("Detecting Git repository info...", 10)
                        repo = GitDetector.get_repo(str(repo_path))
                        try:
                            model["git"] = GitInfo(repo).get_full_info() if repo is not None else None
                        finally:
                            # GitPython may keep handles open on Windows; close
                            # before the caller removes a temporary workspace.
                            if repo is not None:
                                repo.close()
                    else:
                        model["git"] = None
                except Exception:
                    model["git"] = None
                timing["git"] = time.perf_counter() - t0

        if cache_manager is not None and model is not None:
            try:
                checkpoint()
            except BudgetExceeded as _budget_error:
                return fail_budget(_budget_error)
            t0 = time.perf_counter()
            stage("Updating cache...", 11)
            try:
                cache_manager.update_signatures(java_files)
                cache_manager.flush()
                prog(f"Cache stats: {cache_manager.get_stats().overall_hit_rate * 100:.1f}% hit rate")
            except Exception as e:
                collector.add_error(ErrorCode.MODEL_001, f"Cache update failed: {str(e)}", step="cache")
            timing["cache_update"] = time.perf_counter() - t0

        timing["total"] = time.perf_counter() - t_total
        try:
            stage("Done.", total_stages)
        except BudgetExceeded as _budget_error:
            return fail_budget(_budget_error)

        legacy_errors = _legacy_errors(collector)
        if model is not None:
            meta = model.setdefault("metadata", {})
            if isinstance(meta, dict):
                lang_name = (
                    ((meta.get("detection") or {}).get("language") or {}).get("name")
                    if isinstance(meta.get("detection"), dict)
                    else None
                )
                meta["parser_errors"] = [
                    {
                        "file": err.get("file"),
                        "language": err.get("language") or lang_name or "unknown",
                        "cause": err.get("message"),
                        "line": err.get("line"),
                    }
                    for err in legacy_errors
                    if err.get("step") == "parse" or str(err.get("code", "")).startswith("PARSE")
                ]
                meta["excluded_entries"] = excluded_files
                meta["exclude_patterns"] = list(self.exclude)

        result = {
            "model": model,
            "errors": legacy_errors,
            "timing": timing,
            "excluded_entries": excluded_files,
        }
        if cache_manager is not None:
            result["cache_stats"] = cache_manager.get_stats().to_dict()
            result["cache_changes"] = cache_changes
        self._maybe_write_errors(collector, output_dir)
        return result

    def _maybe_write_errors(self, collector: ErrorCollector, output_dir: str | Path | None) -> None:
        if output_dir is None or not collector.reports:
            return
        write_error_report(collector, Path(output_dir) / "error_report.json")
