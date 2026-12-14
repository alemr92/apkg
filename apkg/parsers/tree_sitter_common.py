"""Shared tree-sitter helpers for the 2027 language parsers (LANG27).

One contract for every parser (Java/Python/TS precedent):

    parse_file(path) / parse_source(source, file_path="") ->
    {
      "classes": [...], "methods": [...], "annotations": [...],
      "universal": {
        "language", "package", "module", "imports",
        "classes", "methods", "fields",
        "packages": [{"name", "file"}],
        "modules": [{"name", "file", "package"}],
        "endpoints": [...], "dependencies": [{"from", "to", "kind"}],
      },
      "call_graph_data": [MethodCall.to_dict(), ...],   # optional
    }

Rules enforced here so each language parser stays small:

* Never raise from ``parse_file_safe``: missing file -> PARSE_001,
  grammar failure -> PARSE_002, empty payload either way.
* Stateless: a single parser instance is shared across threads.
* 1-based lines/columns in ``source_span``; fields carry ``line`` too.
* ``annotations`` use Java-style universal names (``RestController``,
  ``Service``, ``Repository``, ``Dto``) because the Analyzer only
  recognizes those; native text stays in ``annotations_raw``.
* Endpoints always carry the *full* route (base included), matching the
  TypeScript precedent; an empty list is valid.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any, Callable

from apkg.errors import ErrorCode, ErrorCollector
from apkg.analyzer.call_graph_extractor import MethodCall


def node_text(source: bytes, node: Any) -> str:
    if node is None:
        return ""
    return source[node.start_byte : node.end_byte].decode("utf-8", errors="ignore")


def walk(node: Any):
    """Yield ``node`` and every descendant (pre-order)."""
    if node is None:
        return
    yield node
    for child in getattr(node, "children", []) or []:
        yield from walk(child)


def source_span(node: Any) -> dict[str, int]:
    start = getattr(node, "start_point", (0, 0))
    end = getattr(node, "end_point", (0, 0))
    return {
        "start_line": int(start[0]) + 1,
        "start_column": int(start[1]) + 1,
        "end_line": int(end[0]) + 1,
        "end_column": int(end[1]) + 1,
    }


def line_of(node: Any) -> int:
    return int(getattr(node, "start_point", (0, 0))[0]) + 1


def field_text(source: bytes, node: Any, field: str) -> str:
    child = node.child_by_field_name(field) if node is not None else None
    return node_text(source, child).strip() if child is not None else ""


def module_name(file_path: str) -> str:
    return Path(file_path).stem if file_path else ""


def package_from_path(file_path: str, *, depth: int = 3) -> str:
    """Last ``depth`` path segments before the file (dot-joined)."""
    if not file_path:
        return ""
    parts = [p for p in Path(file_path).parts[:-1] if p not in (".", "")]
    if not parts:
        return ""
    return ".".join(parts[-depth:])


def empty_payload(language: str = "", file_path: str = "") -> dict[str, Any]:
    """Contract-shaped empty result: always carries a universal block."""
    universal = universal_block(
        language=language,
        package="",
        module=module_name(file_path),
        imports=[],
        classes=[],
        methods=[],
        fields=[],
        endpoints=[],
        dependencies=[],
        file_path=file_path,
    )
    return {
        "classes": [],
        "methods": [],
        "annotations": [],
        "universal": universal,
        "call_graph_data": [],
    }


def make_call(
    caller_class: str,
    caller_method: str,
    callee: str,
    line: int,
    *,
    call_type: str = "internal",
    qualifier: str | None = None,
) -> dict[str, Any]:
    """Build a call-graph entry in the shared MethodCall shape."""
    return MethodCall(
        caller_class=caller_class,
        caller_method=caller_method,
        callee=callee,
        line=line,
        call_type=call_type,
        qualifier=qualifier,
    ).to_dict()


def universal_block(
    *,
    language: str,
    package: str,
    module: str,
    imports: list[str],
    classes: list[dict[str, Any]],
    methods: list[dict[str, Any]],
    fields: list[dict[str, Any]],
    endpoints: list[dict[str, Any]],
    dependencies: list[dict[str, Any]],
    file_path: str,
) -> dict[str, Any]:
    return {
        "language": language,
        "package": package,
        "module": module,
        "imports": imports,
        "classes": classes,
        "methods": methods,
        "fields": fields,
        "packages": ([{"name": package, "file": file_path}] if package else []),
        "modules": (
            [{"name": module, "file": file_path, "package": package}] if module else []
        ),
        "endpoints": endpoints,
        "dependencies": dependencies,
    }


def empty_result(
    parser: Any,
    path: str | Path,
    collector: ErrorCollector | None,
    code: ErrorCode,
    message: str,
    *,
    entity: str | None = None,
) -> dict[str, Any]:
    errors = collector if collector is not None else ErrorCollector()
    errors.add_error(code, message, file=str(path), entity=entity or Path(path).stem)
    language = getattr(parser, "language_name", "") if parser is not None else ""
    return empty_payload(language=language, file_path=str(path))


def load_language(module_name: str) -> Any:
    """Load a tree-sitter language by PyPI module name (e.g. tree_sitter_go)."""
    import importlib

    from tree_sitter import Language

    module = importlib.import_module(module_name)
    raw = module.language()
    return raw if isinstance(raw, Language) else Language(raw)


def parse_with(
    *,
    language_name: str,
    module_name: str | None,
    source: str,
    file_path: str,
    collector: ErrorCollector | None,
    parse_impl: Callable[[Any, bytes, str], dict[str, Any]],
) -> dict[str, Any]:
    """Common safe-parse driver used by every 2027 language parser."""
    errors = collector if collector is not None else ErrorCollector()
    try:
        from tree_sitter import Parser

        language = load_language(module_name) if module_name else None
        parser = Parser()
        if language is not None:
            parser.language = language
        src = source.encode("utf-8")
        tree = parser.parse(src)
        return parse_impl(tree.root_node, src, file_path)
    except Exception as exc:  # noqa: BLE001 - parsers never raise (contract)
        errors.add_error(
            ErrorCode.PARSE_002,
            f"{language_name} parse failed: {exc}",
            file=file_path or None,
        )
        return empty_payload(language=language_name, file_path=file_path)
