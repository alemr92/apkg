"""C parser (LANG27-04) on the shared tree-sitter contract.

Mapping (honest v1):
* ``struct`` / ``enum`` / ``union`` specifiers -> classes (fields from
  the declaration list; enum constants become fields of type int).
* ``function_definition`` -> methods of the file module (C has no
  classes; grouping by module keeps the universal shape truthful).
* ``#include`` -> imports/dependencies.
* Calls are syntactic (identifier callees), classified internal when the
  callee is defined in the same file, external otherwise.
No endpoints are invented for C.
"""

from __future__ import annotations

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


def _stereotype(name: str) -> tuple[str | None, list[str]]:
    lowered = name.lower()
    if lowered.endswith("service"):
        return "service", ["Service"]
    if lowered.endswith("handler") or lowered.endswith("controller"):
        return "controller", ["RestController"]
    if lowered.endswith("_repo") or lowered.endswith("repository"):
        return "repository", ["Repository"]
    return None, []


def _function_name(source: bytes, declarator: Any) -> str:
    """Unwrap function_declarator/pointer_declarator to the identifier."""
    if declarator is None:
        return ""
    name = field_text(source, declarator, "declarator")
    if name:
        return name
    for child in declarator.children:
        if child.type == "identifier":
            return node_text(source, child).strip()
    return ""


def _params(source: bytes, declarator: Any) -> list[str]:
    params_node = declarator.child_by_field_name("parameters") if declarator else None
    if params_node is None:
        return []
    out: list[str] = []
    for child in params_node.children:
        text = node_text(source, child).strip()
        if text and text not in ("(", ")", ",", "void"):
            out.append(text)
    return out


@dataclass(frozen=True, slots=True)
class CParser:
    """C parser emitting the shared universal contract."""

    language_name = "c"

    def parse_file(self, path: str | Path) -> dict[str, Any]:
        return self.parse_file_safe(path)

    def parse_file_safe(self, path: str | Path, collector: ErrorCollector | None = None) -> dict[str, Any]:
        p = Path(path)
        if not p.is_file():
            return empty_result(self, p, collector, ErrorCode.PARSE_001, f"C file not found: {p}")
        try:
            source = p.read_text(encoding="utf-8", errors="ignore")
        except OSError as exc:
            return empty_result(self, p, collector, ErrorCode.PARSE_001, str(exc))
        return self.parse_source(source, file_path=str(p), collector=collector)

    def parse_source(self, source: str, file_path: str = "", collector: ErrorCollector | None = None) -> dict[str, Any]:
        return parse_with(
            language_name="c",
            module_name="tree_sitter_c",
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
        package = package_from_path(file_path)
        imports: list[str] = []
        dependencies: list[dict[str, Any]] = []

        for node in walk(root):
            if node.type == "preproc_include":
                raw = field_text(source, node, "path").strip()
                name = raw.strip('<>"')
                if name and name not in imports:
                    imports.append(name)
                    dependencies.append({"from": module, "to": name, "kind": "import"})

        classes: list[dict[str, Any]] = []
        methods: list[dict[str, Any]] = []
        annotations: list[str] = []
        defined_functions: set[str] = set()

        for node in walk(root):
            if node.type == "function_definition":
                declarator = node.child_by_field_name("declarator")
                fname = _function_name(source, declarator) if declarator else ""
                if fname:
                    defined_functions.add(fname)

        def ensure_class(name: str, kind: str, decl: Any) -> dict[str, Any]:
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
            classes.append(cls)
            return cls

        for node in walk(root):
            if node.type in ("struct_specifier", "union_specifier"):
                name = field_text(source, node, "name")
                body = node.child_by_field_name("body")
                if not name or body is None:
                    continue
                cls = ensure_class(name, "struct", node)
                for field in body.children:
                    if field.type != "field_declaration":
                        continue
                    ftype = field_text(source, field, "type")
                    declarator = field.child_by_field_name("declarator")
                    fname = node_text(source, declarator).strip() if declarator else ""
                    # declarators may be lists; keep the first identifier-ish token
                    fname = fname.split(",")[0].strip().lstrip("*").strip()
                    if not fname:
                        continue
                    cls["fields"].append(
                        {
                            "name": fname,
                            "type": ftype,
                            "visibility": "public",
                            "file": file_path,
                            "line": line_of(field),
                            "class_name": name,
                            **source_span(field),
                        }
                    )
            elif node.type == "enum_specifier":
                name = field_text(source, node, "name")
                body = node.child_by_field_name("body")
                if not name or body is None:
                    continue
                cls = ensure_class(name, "enum", node)
                for enumerator in body.children:
                    if enumerator.type != "enumerator":
                        continue
                    ename = field_text(source, enumerator, "name")
                    if ename:
                        cls["fields"].append(
                            {
                                "name": ename,
                                "type": "int",
                                "visibility": "public",
                                "file": file_path,
                                "line": line_of(enumerator),
                                "class_name": name,
                                **source_span(enumerator),
                            }
                        )

        call_graph: list[dict[str, Any]] = []
        for node in walk(root):
            if node.type != "function_definition":
                continue
            declarator = node.child_by_field_name("declarator")
            fname = _function_name(source, declarator) if declarator else ""
            if not fname:
                continue
            method = {
                "name": fname,
                "file": file_path,
                "line": line_of(node),
                "annotations": [],
                "annotations_raw": [],
                "visibility": "public",
                "return_type": field_text(source, node, "type"),
                "parameters": _params(source, declarator),
                "source_span": source_span(node),
                "parent_class": module,
            }
            methods.append(method)
            body = node.child_by_field_name("body")
            if body is not None:
                for sub in walk(body):
                    if sub.type != "call_expression":
                        continue
                    fn = node_text(source, sub.child_by_field_name("function")).strip()
                    callee = fn.rsplit(".", 1)[-1].lstrip("*").strip()
                    if not callee:
                        continue
                    call_graph.append(
                        make_call(
                            module,
                            fname,
                            callee,
                            line_of(sub),
                            call_type="internal" if callee in defined_functions else "external",
                        )
                    )

        all_fields = [f for c in classes for f in c["fields"]]
        universal = universal_block(
            language="c",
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
