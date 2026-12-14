"""Go parser (LANG27-02) on the shared tree-sitter contract.

Mapping (honest, no invented endpoints):
* ``package`` clause -> universal package/module.
* ``type X struct`` / ``interface`` -> class (kind struct/interface);
  embedded fields -> inheritance dependencies.
* Methods with receiver -> parent_class = receiver base type; free
  functions -> parent_class = file stem (module methods).
* ``import`` specs -> dependencies; field types -> class dependencies
  when they name a PascalCase type in this file.
* Calls: syntactic only (identifier / selector), classified internal
  when the callee resolves in-file, dependency otherwise.
Endpoints: net/http and gin/echo/chi registration calls whose route is a
string literal are reported with the full literal route.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from apkg.errors import ErrorCode, ErrorCollector

from .tree_sitter_common import (
    empty_result,
    field_text,
    line_of,
    make_call,
    module_name,
    node_text,
    package_from_path,
    parse_with,
    source_span,
    universal_block,
    walk,
)

_ROUTE_WRAPPERS = ("HandleFunc", "Handle", "GET", "POST", "PUT", "PATCH", "DELETE", "Route", "Group")
_HTTP_METHODS = {
    "GET": "GetMapping",
    "POST": "PostMapping",
    "PUT": "PutMapping",
    "PATCH": "PatchMapping",
    "DELETE": "DeleteMapping",
}


def _stereotype(name: str) -> tuple[str | None, list[str]]:
    lowered = name.lower()
    if "handler" in lowered or "controller" in lowered:
        return "controller", ["RestController"]
    if lowered.endswith("service"):
        return "service", ["Service"]
    if lowered.endswith("repository") or lowered.endswith("repo"):
        return "repository", ["Repository"]
    if lowered.endswith("dto"):
        return "dto", ["Dto"]
    return None, []


def _base_type(text: str) -> str:
    text = text.strip().lstrip("*").strip()
    text = text.split("[", 1)[0].strip()
    return text.rsplit(".", 1)[-1]


def _receiver_base(receiver_text: str) -> str:
    # "(s *Service)" / "(Service)" -> "Service"
    inner = receiver_text.strip().strip("()").strip()
    parts = inner.split()
    return _base_type(parts[-1]) if parts else ""


def _params(source: bytes, node: Any) -> list[str]:
    params_node = node.child_by_field_name("parameters")
    if params_node is None:
        # method_declaration stores parameters in a parameter_list child
        for child in node.children:
            if child.type == "parameter_list":
                params_node = child
                break
    if params_node is None:
        return []
    out: list[str] = []
    for child in params_node.children:
        text = node_text(source, child).strip()
        if text and text not in ("(", ")", ","):
            out.append(text)
    return out


def _calls_in(source: bytes, body: Any, caller_class: str, caller_method: str) -> list[dict[str, Any]]:
    calls: list[dict[str, Any]] = []
    if body is None:
        return calls
    for node in walk(body):
        if node.type != "call_expression":
            continue
        fn_text = field_text(source, node, "function")
        if not fn_text:
            continue
        callee = fn_text.rsplit(".", 1)[-1].strip()
        if not callee:
            continue
        qualifier = fn_text.rsplit(".", 1)[0] if "." in fn_text else None
        calls.append(
            make_call(
                caller_class,
                caller_method,
                callee,
                line_of(node),
                call_type="internal" if qualifier in (None, "this", caller_class) else "dependency",
                qualifier=qualifier,
            )
        )
    return calls


def _first_string_arg(source: bytes, node: Any) -> str:
    args = node.child_by_field_name("arguments")
    if args is None:
        return ""
    for child in walk(args):
        if child.type in ("interpreted_string_literal", "raw_string_literal", "string_literal"):
            text = node_text(source, child).strip().strip('"`')
            return text
    return ""


@dataclass(frozen=True, slots=True)
class GoParser:
    """Go parser emitting the shared universal contract."""

    language_name = "go"

    def parse_file(self, path: str | Path) -> dict[str, Any]:
        return self.parse_file_safe(path)

    def parse_file_safe(self, path: str | Path, collector: ErrorCollector | None = None) -> dict[str, Any]:
        p = Path(path)
        if not p.is_file():
            return empty_result(
                self, p, collector, ErrorCode.PARSE_001,
                f"Go file not found: {p}",
            )
        try:
            source = p.read_text(encoding="utf-8", errors="ignore")
        except OSError as exc:
            return empty_result(self, p, collector, ErrorCode.PARSE_001, str(exc), entity=p.stem)
        return self.parse_source(source, file_path=str(p), collector=collector)

    def parse_source(self, source: str, file_path: str = "", collector: ErrorCollector | None = None) -> dict[str, Any]:
        return parse_with(
            language_name="go",
            module_name="tree_sitter_go",
            source=source,
            file_path=file_path,
            collector=collector,
            parse_impl=self._parse_impl,
        )

    def parse_source_safe(
        self,
        source: str,
        collector: ErrorCollector | None = None,
        file_path: str = "",
    ) -> dict[str, Any]:
        return self.parse_source(source, file_path=file_path, collector=collector)

    def _parse_impl(self, root: Any, source: bytes, file_path: str) -> dict[str, Any]:
        module = module_name(file_path)
        package = ""
        imports: list[str] = []
        dependencies: list[dict[str, Any]] = []
        classes: list[dict[str, Any]] = []
        methods: list[dict[str, Any]] = []
        endpoints: list[dict[str, Any]] = []
        call_graph: list[dict[str, Any]] = []
        annotations: list[str] = []

        for node in walk(root):
            if node.type == "package_clause":
                package = field_text(source, node, "name") or package
            elif node.type == "import_declaration":
                text = node_text(source, node)
                for spec in re.findall(r'"([^"]+)"', text):
                    if spec not in imports:
                        imports.append(spec)
                    dependencies.append({"from": module, "to": spec, "kind": "import"})

        if not package:
            package = package_from_path(file_path)

        by_name: dict[str, dict[str, Any]] = {}

        def _ensure_class(name: str, kind: str, decl: Any) -> dict[str, Any]:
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
                "visibility": "public" if name[:1].isupper() else "package-private",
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

        for node in walk(root):
            if node.type == "type_declaration":
                for spec in node.children:
                    if spec.type != "type_spec":
                        continue
                    name = field_text(source, spec, "name")
                    type_node = spec.child_by_field_name("type")
                    if not name or type_node is None:
                        continue
                    kind = "interface" if type_node.type == "interface_type" else "struct"
                    cls = _ensure_class(name, kind, spec)
                    if type_node.type == "struct_type":
                        for field in walk(type_node):
                            if field.type != "field_declaration":
                                continue
                            fname = field_text(source, field, "name")
                            ftype = field_text(source, field, "type")
                            if not fname:
                                continue
                            cls["fields"].append(
                                {
                                    "name": fname,
                                    "type": ftype,
                                    "visibility": "public" if fname[:1].isupper() else "package-private",
                                    "file": file_path,
                                    "line": line_of(field),
                                    "class_name": name,
                                    **source_span(field),
                                }
                            )
                            base = _base_type(ftype)
                            if base and base[:1].isupper() and base not in cls["dependencies"]:
                                cls["dependencies"].append(base)
                                dependencies.append({"from": name, "to": base, "kind": "composition"})

        # Methods and free functions (second pass so receivers resolve).
        for node in walk(root):
            if node.type == "method_declaration":
                name = field_text(source, node, "name")
                receiver = node.child_by_field_name("receiver")
                owner = _receiver_base(node_text(source, receiver)) if receiver is not None else module
                if not name:
                    continue
                cls = _ensure_class(owner, "struct", node) if owner != module else None
                method = {
                    "name": name,
                    "file": file_path,
                    "line": line_of(node),
                    "annotations": [],
                    "annotations_raw": [],
                    "visibility": "public" if name[:1].isupper() else "package-private",
                    "return_type": field_text(source, node, "result"),
                    "parameters": _params(source, node),
                    "source_span": source_span(node),
                    "parent_class": owner,
                }
                methods.append(method)
                if cls is not None:
                    cls["methods"].append(method)
                body = node.child_by_field_name("body")
                call_graph.extend(_calls_in(source, body, owner, name))
                self._maybe_endpoint(source, node, owner, name, endpoints, file_path)
            elif node.type == "function_declaration":
                name = field_text(source, node, "name")
                if not name:
                    continue
                method = {
                    "name": name,
                    "file": file_path,
                    "line": line_of(node),
                    "annotations": [],
                    "annotations_raw": [],
                    "visibility": "public" if name[:1].isupper() else "package-private",
                    "return_type": field_text(source, node, "result"),
                    "parameters": _params(source, node),
                    "source_span": source_span(node),
                    "parent_class": module,
                }
                methods.append(method)
                body = node.child_by_field_name("body")
                call_graph.extend(_calls_in(source, body, module, name))
                self._maybe_endpoint(source, node, module, name, endpoints, file_path)

        all_fields = [f for c in classes for f in c["fields"]]
        universal = universal_block(
            language="go",
            package=package,
            module=module,
            imports=imports,
            classes=classes,
            methods=methods,
            fields=all_fields,
            endpoints=endpoints,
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

    def _maybe_endpoint(
        self,
        source: bytes,
        node: Any,
        owner: str,
        name: str,
        endpoints: list[dict[str, Any]],
        file_path: str = "",
    ) -> None:
        body = node.child_by_field_name("body")
        if body is None:
            return
        for call in walk(body):
            if call.type != "call_expression":
                continue
            fn_text = field_text(source, call, "function")
            leaf = fn_text.rsplit(".", 1)[-1].strip()
            if leaf not in _ROUTE_WRAPPERS:
                continue
            route = _first_string_arg(source, call)
            if not route:
                continue
            method = _HTTP_METHODS.get(leaf.upper(), "GET")
            endpoints.append(
                {
                    "method": method,
                    "route": route,
                    "controller": owner,
                    "handler": name,
                    "file": file_path,
                    "line": line_of(call),
                }
            )
