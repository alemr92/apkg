"""Generic tree-sitter parser for the LANG27 queue languages.

Kotlin, C#, PHP, Ruby and Swift share this driver over the common
contract (see ``tree_sitter_common``): classes, methods, syntactic
calls and imports/dependencies, with no invented endpoints. Each
language only declares its PyPI grammar module plus the real node
types observed in that grammar; when the grammar package is missing
the parser degrades to the empty payload (PARSE_002), exactly like the
hand-written LANG27 parsers.
"""

from __future__ import annotations

import re
import importlib
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from apkg.errors import ErrorCode, ErrorCollector

from .tree_sitter_common import (
    empty_result,
    line_of,
    make_call,
    module_name,
    node_text,
    package_from_path,
    source_span,
    universal_block,
    walk,
)


def _stereotype(name: str) -> tuple[str | None, list[str]]:
    lowered = name.lower()
    if "controller" in lowered or "handler" in lowered:
        return "controller", ["RestController"]
    if lowered.endswith("service"):
        return "service", ["Service"]
    if lowered.endswith("repository") or lowered.endswith("repo"):
        return "repository", ["Repository"]
    if lowered.endswith("dto"):
        return "dto", ["Dto"]
    return None, []


@dataclass(frozen=True, slots=True)
class GrammarSpec:
    language: str
    module: str
    loader: str  # attribute returning the raw language pointer
    class_types: frozenset[str]
    method_types: frozenset[str]
    call_types: frozenset[str]
    import_types: frozenset[str]
    # Ruby nests methods in module/class bodies; the owner is tracked by
    # walk context rather than a receiver.
    nested_owner: bool = False


SPECS: dict[str, GrammarSpec] = {
    "kotlin": GrammarSpec(
        language="kotlin",
        module="tree_sitter_kotlin",
        loader="language",
        class_types=frozenset({"class_declaration"}),
        method_types=frozenset({"function_declaration"}),
        call_types=frozenset({"call_expression"}),
        import_types=frozenset({"import"}),
    ),
    "csharp": GrammarSpec(
        language="csharp",
        module="tree_sitter_c_sharp",
        loader="language",
        class_types=frozenset({"class_declaration", "interface_declaration", "struct_declaration", "record_declaration"}),
        method_types=frozenset({"method_declaration", "constructor_declaration"}),
        call_types=frozenset({"invocation_expression"}),
        import_types=frozenset({"using_directive"}),
    ),
    "php": GrammarSpec(
        language="php",
        module="tree_sitter_php",
        loader="language_php",
        class_types=frozenset({"class_declaration", "interface_declaration"}),
        method_types=frozenset({"method_declaration"}),
        call_types=frozenset({"member_call_expression", "scoped_call_expression", "function_call_expression"}),
        import_types=frozenset({"use_declaration"}),
    ),
    "ruby": GrammarSpec(
        language="ruby",
        module="tree_sitter_ruby",
        loader="language",
        class_types=frozenset({"class", "module"}),
        method_types=frozenset({"method", "singleton_method"}),
        call_types=frozenset({"call", "method_call"}),
        import_types=frozenset({"require_call"}),
        nested_owner=True,
    ),
    "swift": GrammarSpec(
        language="swift",
        module="tree_sitter_swift",
        loader="language",
        class_types=frozenset({"class_declaration", "struct_declaration", "protocol_declaration", "extension_declaration"}),
        method_types=frozenset({"function_declaration"}),
        call_types=frozenset({"call_expression"}),
        import_types=frozenset({"import_declaration"}),
    ),
}


def _name_in(source: bytes, node: Any) -> str:
    """Declared name of a class/method node across the five grammars."""
    for field in ("name", "identifier"):
        child = node.child_by_field_name(field)
        if child is not None:
            text = node_text(source, child).strip()
            if text:
                return text
    for child in node.children:
        if child.type in ("identifier", "simple_identifier", "constant", "type_identifier", "name"):
            text = node_text(source, child).strip()
            if text:
                return text
    return ""


def _callee_in(source: bytes, node: Any) -> tuple[str, str | None]:
    """(callee, qualifier) from a call node across the five grammars."""
    text = node_text(source, node).strip()
    # Strip the argument list: "repo.find(x)" -> "repo.find", "get(x)" -> "get".
    head = text.split("(", 1)[0].strip()
    head = head.split("{", 1)[0].strip()
    if not head:
        return "", None
    parts = [p for p in re.split(r"\.|->|::", head) if p]
    if not parts:
        return "", None
    callee = parts[-1].strip().lstrip("$")
    qualifier = parts[0].strip().lstrip("$") if len(parts) > 1 else None
    return callee, qualifier


@dataclass(frozen=True, slots=True)
class GenericTreeSitterParser:
    """One contract-correct parser parameterized by a ``GrammarSpec``."""

    spec: GrammarSpec

    @property
    def language_name(self) -> str:
        return self.spec.language

    def parse_file(self, path: str | Path) -> dict[str, Any]:
        return self.parse_file_safe(path)

    def parse_file_safe(self, path: str | Path, collector: ErrorCollector | None = None) -> dict[str, Any]:
        p = Path(path)
        if not p.is_file():
            return empty_result(self, p, collector, ErrorCode.PARSE_001, f"{self.spec.language} file not found: {p}")
        try:
            source = p.read_text(encoding="utf-8", errors="ignore")
        except OSError as exc:
            return empty_result(self, p, collector, ErrorCode.PARSE_001, str(exc), entity=p.stem)
        return self.parse_source(source, file_path=str(p), collector=collector)

    def parse_source(self, source: str, file_path: str = "", collector: ErrorCollector | None = None) -> dict[str, Any]:
        errors = collector if collector is not None else ErrorCollector()
        try:
            from tree_sitter import Language, Parser

            module = importlib.import_module(self.spec.module)
            raw = getattr(module, self.spec.loader)()
            language = raw if isinstance(raw, Language) else Language(raw)
            parser = Parser(language)
            src = source.encode("utf-8")
            tree = parser.parse(src)
            return self._parse_impl(tree.root_node, src, file_path)
        except Exception as exc:  # noqa: BLE001 - parsers never raise (contract)
            errors.add_error(
                ErrorCode.PARSE_002,
                f"{self.spec.language} parse failed: {exc}",
                file=file_path or None,
            )
            from .tree_sitter_common import empty_payload

            return empty_payload(language=self.spec.language, file_path=file_path)

    def parse_source_safe(
        self,
        source: str,
        collector: ErrorCollector | None = None,
        file_path: str = "",
    ) -> dict[str, Any]:
        return self.parse_source(source, file_path=file_path, collector=collector)

    def _parse_impl(self, root: Any, source: bytes, file_path: str) -> dict[str, Any]:
        spec = self.spec
        module = module_name(file_path)
        package = ""
        imports: list[str] = []
        dependencies: list[dict[str, Any]] = []
        annotations: list[str] = []

        for node in walk(root):
            if spec.language == "kotlin" and node.type == "package_header":
                cand = node_text(source, node).strip()
                cand = cand[len("package"):].strip() if cand.startswith("package") else cand
                if cand:
                    package = cand
            elif spec.language == "csharp" and node.type in ("namespace_declaration", "file_scoped_namespace_declaration"):
                cand = node_text(source, node).strip()
                for child in node.children:
                    if child.type == "identifier":
                        package = node_text(source, child).strip()
                        break
                if not package:
                    package = cand.split("{", 1)[0].strip().rsplit(" ", 1)[-1]
            elif spec.language == "php" and node.type == "namespace_definition":
                child = node.child_by_field_name("name")
                if child is not None:
                    package = node_text(source, child).strip()
            elif spec.language == "swift" and node.type == "import_declaration":
                pass  # handled below as dependency
            if node.type in spec.import_types:
                text = node_text(source, node).strip()
                spec_name = ""
                for child in node.children:
                    if child.type in ("qualified_identifier", "identifier", "name", "simple_identifier", "string"):
                        spec_name = node_text(source, child).strip().strip("\"'")
                        if spec_name:
                            break
                if not spec_name:
                    found = [f for f in re.findall(r"[A-Za-z_][\w.]*", text) if f not in ("import", "using", "use", "require")]
                    spec_name = found[-1] if found else ""
                if spec_name and spec_name not in imports:
                    imports.append(spec_name)
                    dependencies.append({"from": module, "to": spec_name, "kind": "import"})

        if not package:
            package = package_from_path(file_path)

        classes: list[dict[str, Any]] = []
        methods: list[dict[str, Any]] = []
        call_graph: list[dict[str, Any]] = []
        by_name: dict[str, dict[str, Any]] = {}

        def ensure_class(name: str, kind: str, decl: Any) -> dict[str, Any]:
            if name in by_name:
                return by_name[name]
            stereotype, anns = _stereotype(name)
            for ann in anns:
                if ann not in annotations:
                    annotations.append(ann)
            cls = {
                "name": name,
                "file": file_path,
                "line": line_of(decl),
                "annotations": anns,
                "annotations_raw": [],
                "stereotype": stereotype,
                "methods": [],
                "fields": [],
                "kind": kind,
                "visibility": "public",
                "extends": [],
                "implements": [],
                "bases": [],
                "imports": list(imports),
                "dependencies": [],
                "source_span": source_span(decl),
                "package": package,
                "module": module,
            }
            by_name[name] = cls
            classes.append(cls)
            return cls

        def collect_calls(body: Any, owner: str, method_name: str) -> None:
            if body is None:
                return
            for node in walk(body):
                if node.type not in spec.call_types:
                    continue
                callee, qualifier = _callee_in(source, node)
                if not callee:
                    continue
                call_graph.append(
                    make_call(
                        owner,
                        method_name,
                        callee,
                        line_of(node),
                        call_type="internal" if qualifier in (None, "this", "self", owner) else "dependency",
                        qualifier=qualifier,
                    )
                )

        def method_body(node: Any) -> Any:
            for field in ("body", "function_body"):
                child = node.child_by_field_name(field)
                if child is not None:
                    return child
            for child in node.children:
                if child.type in ("block", "body_statement", "function_body", "statements"):
                    return child
            return None

        # Pass 1: classes.
        for node in walk(root):
            if node.type in spec.class_types:
                name = _name_in(source, node)
                if name:
                    kind = "interface" if "interface" in node.type or "protocol" in node.type else "class"
                    ensure_class(name, kind, node)

        # Pass 2: methods with owner resolution (structural nesting:
        # walk each class body directly so same-line methods resolve).
        if spec.nested_owner:
            self._methods_nested(root, source, module, file_path, ensure_class, by_name, methods, collect_calls, method_body)
        else:
            seen_methods: set[int] = set()

            def add_method(node: Any, owner: str) -> None:
                if id(node) in seen_methods:
                    return
                seen_methods.add(id(node))
                name = _name_in(source, node)
                if not name:
                    return
                method = {
                    "name": name,
                    "file": file_path,
                    "line": line_of(node),
                    "annotations": [],
                    "annotations_raw": [],
                    "visibility": "public",
                    "return_type": "",
                    "parameters": [],
                    "source_span": source_span(node),
                    "parent_class": owner,
                }
                methods.append(method)
                cls = by_name.get(owner)
                if cls is not None:
                    cls["methods"].append(method)
                collect_calls(method_body(node), owner, name)

            for node in walk(root):
                if node.type in spec.class_types:
                    owner = _name_in(source, node) or module
                    for child in walk(node):
                        if child.type in spec.method_types:
                            add_method(child, owner)
            for node in walk(root):
                if node.type in spec.method_types:
                    add_method(node, module)

        all_fields = [f for c in classes for f in c["fields"]]
        universal = universal_block(
            language=spec.language,
            package=package,
            module=module,
            imports=imports,
            classes=classes,
            methods=methods,
            fields=all_fields,
            endpoints=[],
            dependencies=dependencies,
            file_path=file_path,
        )
        return {
            "classes": classes,
            "methods": methods,
            "annotations": annotations,
            "universal": universal,
            "call_graph_data": call_graph,
        }

    def _methods_nested(self, root, source, module, file_path, ensure_class, by_name, methods, collect_calls, method_body) -> None:
        spec = self.spec

        def visit(node: Any, owner_stack: list[str]) -> None:
            if node.type in spec.class_types:
                name = _name_in(source, node)
                if name:
                    ensure_class(name, node.type, node)
                    owner_stack = [*owner_stack, name]
            elif node.type in spec.method_types:
                name = _name_in(source, node)
                if name:
                    owner = owner_stack[-1] if owner_stack else module
                    method = {
                        "name": name,
                        "file": file_path,
                        "line": line_of(node),
                        "annotations": [],
                        "annotations_raw": [],
                        "visibility": "public",
                        "return_type": "",
                        "parameters": [],
                        "source_span": source_span(node),
                        "parent_class": owner,
                    }
                    methods.append(method)
                    cls = by_name.get(owner)
                    if cls is not None:
                        cls["methods"].append(method)
                    collect_calls(method_body(node), owner, name)
            for child in getattr(node, "children", []) or []:
                visit(child, owner_stack)

        visit(root, [])


def make_parser(language: str) -> GenericTreeSitterParser:
    return GenericTreeSitterParser(SPECS[language])


# Convenience concrete parsers (registry factories).

def kotlin_parser() -> GenericTreeSitterParser:
    return make_parser("kotlin")


def csharp_parser() -> GenericTreeSitterParser:
    return make_parser("csharp")


def php_parser() -> GenericTreeSitterParser:
    return make_parser("php")


def ruby_parser() -> GenericTreeSitterParser:
    return make_parser("ruby")


def swift_parser() -> GenericTreeSitterParser:
    return make_parser("swift")
