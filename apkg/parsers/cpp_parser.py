"""C++ parser v1 (LANG27-05) on the shared tree-sitter contract.

Bounded scope, stated honestly:
* ``namespace`` definitions contribute to the package name.
* ``class`` / ``struct`` specifiers -> classes; fields and member
  functions *defined inside* the class body are attached to it.
* Free ``function_definition``s -> module methods; out-of-line member
  definitions (``void Foo::bar()``) are reported as module methods with
  their qualified name preserved in ``parent_class`` — linking them to
  the class declared in a header is explicitly out of v1 scope.
* Templates are not instantiated: a ``template_declaration`` wrapping a
  class/function is unwrapped for its payload names only.
* ``#include`` -> dependencies. No endpoints are invented.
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
    if lowered.endswith("controller") or lowered.endswith("handler"):
        return "controller", ["RestController"]
    if lowered.endswith("service"):
        return "service", ["Service"]
    if lowered.endswith("repository"):
        return "repository", ["Repository"]
    if lowered.endswith("dto"):
        return "dto", ["Dto"]
    return None, []


def _declarator_name(source: bytes, declarator: Any) -> str:
    if declarator is None:
        return ""
    name = field_text(source, declarator, "declarator")
    if name:
        return name
    for child in declarator.children:
        if child.type in ("identifier", "field_identifier", "type_identifier", "qualified_identifier"):
            return node_text(source, child).strip()
    return ""


def _params(source: bytes, declarator: Any) -> list[str]:
    params_node = declarator.child_by_field_name("parameters") if declarator else None
    if params_node is None:
        return []
    out: list[str] = []
    for child in params_node.children:
        text = node_text(source, child).strip()
        if text and text not in ("(", ")", ","):
            out.append(text)
    return out


def _visibility_in_body(source: bytes, body: Any, target_start: int) -> str:
    current = "private"  # C++ class default
    for child in body.children:
        if child.start_byte >= target_start:
            break
        if child.type == "access_specifier":
            current = node_text(source, child).strip() or current
    return current


@dataclass(frozen=True, slots=True)
class CppParser:
    """C++ v1 parser emitting the shared universal contract."""

    language_name = "cpp"

    def parse_file(self, path: str | Path) -> dict[str, Any]:
        return self.parse_file_safe(path)

    def parse_file_safe(self, path: str | Path, collector: ErrorCollector | None = None) -> dict[str, Any]:
        p = Path(path)
        if not p.is_file():
            return empty_result(self, p, collector, ErrorCode.PARSE_001, f"C++ file not found: {p}")
        try:
            source = p.read_text(encoding="utf-8", errors="ignore")
        except OSError as exc:
            return empty_result(self, p, collector, ErrorCode.PARSE_001, str(exc))
        return self.parse_source(source, file_path=str(p), collector=collector)

    def parse_source(self, source: str, file_path: str = "", collector: ErrorCollector | None = None) -> dict[str, Any]:
        return parse_with(
            language_name="cpp",
            module_name="tree_sitter_cpp",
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
        classes: list[dict[str, Any]] = []
        methods: list[dict[str, Any]] = []
        call_graph: list[dict[str, Any]] = []
        annotations: list[str] = []
        by_name: dict[str, dict[str, Any]] = {}

        for node in walk(root):
            if node.type == "namespace_definition":
                ns = field_text(source, node, "name")
                if ns and ns not in package:
                    package = f"{package}.{ns}" if package else ns
            elif node.type == "preproc_include":
                raw = field_text(source, node, "path").strip()
                name = raw.strip('<>"')
                if name and name not in imports:
                    imports.append(name)
                    dependencies.append({"from": module, "to": name, "kind": "import"})

        def ensure_class(name: str, kind: str, decl: Any, visibility: str) -> dict[str, Any]:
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
                "visibility": visibility,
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

        def add_method(node: Any, owner: str, owner_cls: dict[str, Any] | None) -> None:
            declarator = node.child_by_field_name("declarator")
            fname = _declarator_name(source, declarator) if declarator else ""
            # Out-of-line members (Foo::bar) keep the bare method name;
            # the owner class is tracked separately in parent_class.
            if "::" in fname:
                fname = fname.rsplit("::", 1)[-1].strip()
            if not fname:
                return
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
                "parent_class": owner,
            }
            methods.append(method)
            if owner_cls is not None:
                owner_cls["methods"].append(method)
            body = node.child_by_field_name("body")
            if body is not None:
                for sub in walk(body):
                    if sub.type != "call_expression":
                        continue
                    fn = node_text(source, sub.child_by_field_name("function")).strip()
                    callee = fn.rsplit(".", 1)[-1].rsplit("::", 1)[-1].strip()
                    if callee:
                        call_graph.append(
                            make_call(owner, fname, callee, line_of(sub), call_type="internal")
                        )

        def visit(node: Any, ns_stack: tuple[str, ...] = ()) -> None:
            for child in getattr(node, "children", []) or []:
                if child.type == "template_declaration":
                    visit(child, ns_stack)
                    continue
                if child.type == "namespace_definition":
                    visit(child, ns_stack + (field_text(source, child, "name"),))
                    continue
                if child.type in ("class_specifier", "struct_specifier"):
                    name = field_text(source, child, "name")
                    body = child.child_by_field_name("body")
                    if not name:
                        continue
                    kind = "class" if child.type == "class_specifier" else "struct"
                    default_vis = "private" if kind == "class" else "public"
                    cls = ensure_class(name, kind, child, default_vis)
                    if body is not None:
                        for member in body.children:
                            if member.type == "field_declaration":
                                vis = _visibility_in_body(source, body, member.start_byte)
                                ftype = field_text(source, member, "type")
                                declarator = member.child_by_field_name("declarator")
                                fname = node_text(source, declarator).strip() if declarator else ""
                                fname = fname.split(",")[0].strip().lstrip("*&").strip()
                                if fname:
                                    cls["fields"].append(
                                        {
                                            "name": fname,
                                            "type": ftype,
                                            "visibility": vis if vis in ("public", "private", "protected") else default_vis,
                                            "file": file_path,
                                            "line": line_of(member),
                                            "class_name": name,
                                            **source_span(member),
                                        }
                                    )
                            elif member.type == "function_definition":
                                add_method(member, name, cls)
                                if cls["methods"]:
                                    cls["methods"][-1]["visibility"] = _visibility_in_body(
                                        source, body, member.start_byte
                                    )
                        # Base classes from the header text (honest regex on
                        # the specifier's own text, stopped at the body).
                        header = node_text(source, child).split("{", 1)[0]
                        if ":" in header:
                            bases = [
                                b.strip().split("<", 1)[0].strip()
                                for b in header.split(":", 1)[1].split(",")
                            ]
                            bases = [b for b in bases if b]
                            cls["bases"] = bases
                            cls["extends"] = bases
                            for base in bases:
                                dependencies.append({"from": name, "to": base, "kind": "inheritance"})
                    continue
                if child.type == "function_definition":
                    declarator = child.child_by_field_name("declarator")
                    # Out-of-line member: Foo::bar -> parent Foo (declared
                    # limit: no header linking in v1; the bare method name
                    # is kept and the owner tracked in parent_class).
                    qualified = node_text(source, declarator).strip() if declarator else ""
                    owner = module
                    if "::" in qualified:
                        owner = qualified.split("::")[0].strip().lstrip("~").split("(")[0].strip()
                    add_method(child, owner, by_name.get(owner))
                    continue
                visit(child, ns_stack)

        visit(root)
        all_fields = [f for c in classes for f in c["fields"]]
        universal = universal_block(
            language="cpp",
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
