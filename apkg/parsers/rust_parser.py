"""Rust parser (LANG27-03) on the shared tree-sitter contract.

Mapping (honest v1):
* ``mod`` declarations -> package segments (path-derived, like Go).
* ``struct`` / ``enum`` -> class (kind struct/enum); ``trait`` ->
  kind interface. Tuple structs expose no named fields.
* ``impl`` blocks (inherent and trait) merge their methods into the
  target type's class; free functions are module methods.
* ``use`` declarations -> imports/dependencies; field types that name a
  PascalCase type become composition dependencies.
* Calls are syntactic only (macros ignored: their bodies are not code we
  can honestly attribute). No endpoints are invented for Rust.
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

_PRIMITIVES = {
    "i8", "i16", "i32", "i64", "i128", "isize", "u8", "u16", "u32", "u64",
    "u128", "usize", "f32", "f64", "bool", "char", "str", "String",
}


def _stereotype(name: str) -> tuple[str | None, list[str]]:
    lowered = name.lower()
    if "handler" in lowered or lowered.endswith("controller"):
        return "controller", ["RestController"]
    if lowered.endswith("service"):
        return "service", ["Service"]
    if lowered.endswith("repository"):
        return "repository", ["Repository"]
    if lowered.endswith("dto"):
        return "dto", ["Dto"]
    return None, []


def _base_type(text: str) -> str:
    text = text.strip()
    text = re.sub(r"^(?:&\s*)?(?:mut\s+)?", "", text)
    text = text.split("<", 1)[0].strip()
    return text.rsplit("::", 1)[-1].strip()


def _params(source: bytes, node: Any) -> list[str]:
    params_node = node.child_by_field_name("parameters")
    if params_node is None:
        return []
    out: list[str] = []
    for child in params_node.children:
        text = node_text(source, child).strip()
        if text and text not in ("(", ")", ","):
            out.append(text)
    return out


@dataclass(frozen=True, slots=True)
class RustParser:
    """Rust parser emitting the shared universal contract."""

    language_name = "rust"

    def parse_file(self, path: str | Path) -> dict[str, Any]:
        return self.parse_file_safe(path)

    def parse_file_safe(self, path: str | Path, collector: ErrorCollector | None = None) -> dict[str, Any]:
        p = Path(path)
        if not p.is_file():
            return empty_result(self, p, collector, ErrorCode.PARSE_001, f"Rust file not found: {p}")
        try:
            source = p.read_text(encoding="utf-8", errors="ignore")
        except OSError as exc:
            return empty_result(self, p, collector, ErrorCode.PARSE_001, str(exc))
        return self.parse_source(source, file_path=str(p), collector=collector)

    def parse_source(self, source: str, file_path: str = "", collector: ErrorCollector | None = None) -> dict[str, Any]:
        return parse_with(
            language_name="rust",
            module_name="tree_sitter_rust",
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
            if node.type == "use_declaration":
                text = node_text(source, node).strip().removeprefix("use").strip().rstrip(";").strip()
                if text and text not in imports:
                    imports.append(text)
                    dependencies.append({"from": module, "to": text, "kind": "import"})

        def ensure_class(name: str, kind: str, decl: Any) -> dict[str, Any]:
            if name in by_name:
                return by_name[name]
            stereotype, anns = _stereotype(name)
            for ann in anns:
                if ann not in annotations:
                    annotations.append(ann)
            visibility = "public" if "pub" in node_text(source, decl).split(name, 1)[0] else "package-private"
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

        kind_by_node = {
            "struct_item": "struct",
            "enum_item": "enum",
            "trait_item": "interface",
            "union_item": "struct",
        }
        for node in walk(root):
            kind = kind_by_node.get(node.type)
            if kind is None:
                continue
            name = field_text(source, node, "name")
            if not name:
                continue
            cls = ensure_class(name, kind, node)
            body = node.child_by_field_name("body")
            if body is not None:
                for child in body.children:
                    if child.type != "field_declaration":
                        continue
                    fname = field_text(source, child, "name")
                    ftype = field_text(source, child, "type")
                    if not fname:
                        continue
                    cls["fields"].append(
                        {
                            "name": fname,
                            "type": ftype,
                            "visibility": "public" if "pub" in node_text(source, child)[:12] else "package-private",
                            "file": file_path,
                            "line": line_of(child),
                            "class_name": name,
                            **source_span(child),
                        }
                    )
                    base = _base_type(ftype)
                    if base and base[:1].isupper() and base not in _PRIMITIVES and base not in cls["dependencies"]:
                        cls["dependencies"].append(base)
                        dependencies.append({"from": name, "to": base, "kind": "composition"})

        def add_function(node: Any, owner: str) -> None:
            name = field_text(source, node, "name")
            if not name:
                return
            method = {
                "name": name,
                "file": file_path,
                "line": line_of(node),
                "annotations": [],
                "annotations_raw": [],
                "visibility": "public" if "pub" in node_text(source, node).split(name, 1)[0] else "package-private",
                "return_type": field_text(source, node, "return_type"),
                "parameters": _params(source, node),
                "source_span": source_span(node),
                "parent_class": owner,
            }
            methods.append(method)
            cls = by_name.get(owner)
            if cls is not None:
                cls["methods"].append(method)
            body = node.child_by_field_name("body")
            if body is not None:
                for sub in walk(body):
                    if sub.type != "call_expression":
                        continue
                    fn = sub.child_by_field_name("function")
                    callee = node_text(source, fn).strip().rsplit("::", 1)[-1].rsplit(".", 1)[-1]
                    if callee:
                        call_graph.append(
                            make_call(owner, name, callee, line_of(sub), call_type="internal")
                        )

        # Impl/trait members first (they carry their owner); free functions
        # are those not nested inside any impl_item/trait_item.
        def _in_container(node: Any) -> bool:
            # walk() has no parent pointers; membership is by byte range:
            container_spans = [
                (n.start_byte, n.end_byte)
                for n in walk(root)
                if n.type in ("impl_item", "trait_item")
            ]
            return any(start <= node.start_byte and node.end_byte <= end for start, end in container_spans)

        for node in walk(root):
            if node.type == "impl_item":
                owner = _base_type(field_text(source, node, "type"))
                if not owner:
                    continue
                ensure_class(owner, "struct", node)
                body = node.child_by_field_name("body")
                if body is not None:
                    for child in body.children:
                        if child.type == "function_item":
                            add_function(child, owner)
            elif node.type == "trait_item":
                owner = field_text(source, node, "name")
                if owner:
                    ensure_class(owner, "interface", node)
            elif node.type == "function_item" and not _in_container(node):
                add_function(node, module)

        all_fields = [f for c in classes for f in c["fields"]]
        universal = universal_block(
            language="rust",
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
