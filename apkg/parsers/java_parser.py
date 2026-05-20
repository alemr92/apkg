from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any

from apkg.errors import ErrorCode, ErrorCollector


def _get_java_language():
    from tree_sitter import Language

    try:
        from tree_sitter_languages import get_language  # type: ignore

        lang = get_language("java")
        if isinstance(lang, Language):
            return lang
    except Exception:
        pass

    import tree_sitter_java

    lang = tree_sitter_java.language()
    return lang if isinstance(lang, Language) else Language(lang)


def _node_text(source: bytes, node) -> str:
    return source[node.start_byte : node.end_byte].decode("utf-8", errors="ignore")


def _annotation_simple_name(raw: str) -> str | None:
    # raw like "@RestController" or "@GetMapping(\"/x\")" or "@a.b.C"
    s = raw.strip()
    if not s.startswith("@"):
        return None
    s = s[1:]
    # remove arguments
    if "(" in s:
        s = s.split("(", 1)[0].strip()
    # last segment of scoped name
    if "." in s:
        s = s.split(".")[-1].strip()
    return s or None


def _collect_annotations(source: bytes, node, *, before_byte: int | None = None) -> list[str]:
    ann: list[str] = []

    def is_annotation_node(n) -> bool:
        # tree-sitter-java uses: marker_annotation, normal_annotation, single_element_annotation
        return n.type == "annotation" or n.type.endswith("_annotation")

    # Robust approach across grammar versions:
    # Collect any annotation nodes that appear before the declaration's `name`.
    # (Prevents pulling method annotations when scanning a class node.)
    for ch in _walk(node):
        if not is_annotation_node(ch):
            continue
        if before_byte is not None and ch.end_byte > before_byte:
            continue
        name = _annotation_simple_name(_node_text(source, ch))
        if name:
            ann.append(name)

    return ann


def _collect_annotations_raw(source: bytes, node, *, before_byte: int | None = None) -> list[str]:
    raw: list[str] = []

    def is_annotation_node(n) -> bool:
        return n.type == "annotation" or n.type.endswith("_annotation")

    for ch in _walk(node):
        if not is_annotation_node(ch):
            continue
        if before_byte is not None and ch.end_byte > before_byte:
            continue
        text = _node_text(source, ch).strip()
        if text.startswith("@"):
            raw.append(text)

    return raw


def _stereotype_from_annotations(annotations: list[str]) -> str | None:
    for s in ("RestController", "Service", "Repository", "Component"):
        if s in annotations:
            return s
    return None


def _walk(node):
    yield node
    for ch in getattr(node, "children", []) or []:
        yield from _walk(ch)


@dataclass(frozen=True, slots=True)
class JavaParser:
    def parse_file(self, path: str | Path) -> dict[str, Any]:
        return self.parse_file_safe(path)

    def parse_file_safe(
        self, path: str | Path, collector: ErrorCollector | None = None
    ) -> dict[str, Any]:
        errors = collector if collector is not None else ErrorCollector()
        p = Path(path)
        if not p.is_file():
            errors.add_error(
                ErrorCode.PARSE_001,
                f"Java file not found: {p}",
                file=str(p),
            )
            return {"classes": [], "methods": [], "annotations": []}
        try:
            return self.parse_source(p.read_text(encoding="utf-8", errors="ignore"))
        except Exception as e:
            errors.add_error(
                ErrorCode.PARSE_001,
                str(e),
                file=str(p),
                entity=p.stem,
            )
            return {"classes": [], "methods": [], "annotations": []}

    def parse_source(self, source: str) -> dict[str, Any]:
        return self.parse_source_safe(source)

    def parse_source_safe(
        self, source: str, collector: ErrorCollector | None = None
    ) -> dict[str, Any]:
        errors = collector if collector is not None else ErrorCollector()
        try:
            from tree_sitter import Parser

            java_lang = _get_java_language()
            parser = Parser()
            parser.language = java_lang

            src_bytes = source.encode("utf-8")
            tree = parser.parse(src_bytes)
        except Exception as e:
            errors.add_error(ErrorCode.PARSE_002, str(e))
            return {"classes": [], "methods": [], "annotations": []}

        classes: list[dict[str, Any]] = []
        all_methods: list[dict[str, Any]] = []
        all_annotations: list[str] = []

        for node in _walk(tree.root_node):
            if node.type not in ("class_declaration", "interface_declaration"):
                continue

            name_node = node.child_by_field_name("name")
            type_name = _node_text(src_bytes, name_node) if name_node is not None else None
            if not type_name:
                continue

            before = name_node.start_byte if name_node is not None else None
            type_annotations = _collect_annotations(src_bytes, node, before_byte=before)
            type_annotations_raw = _collect_annotations_raw(src_bytes, node, before_byte=before)
            for a in type_annotations:
                if a in ("RestController", "Service", "Repository", "Component") and a not in all_annotations:
                    all_annotations.append(a)
            type_dict: dict[str, Any] = {
                "name": type_name,
                "annotations": type_annotations,
                "annotations_raw": type_annotations_raw,
                "stereotype": _stereotype_from_annotations(type_annotations),
                "methods": [],
                "kind": "interface" if node.type == "interface_declaration" else "class",
            }

            body = node.child_by_field_name("body")
            if body is not None:
                for child in _walk(body):
                    if child.type != "method_declaration":
                        continue
                    mname = child.child_by_field_name("name")
                    method_name = _node_text(src_bytes, mname) if mname is not None else None
                    if not method_name:
                        continue
                    m_before = mname.start_byte if mname is not None else None
                    method_annotations = _collect_annotations(src_bytes, child, before_byte=m_before)
                    method_annotations_raw = _collect_annotations_raw(
                        src_bytes, child, before_byte=m_before
                    )
                    for a in method_annotations:
                        if a in ("RestController", "Service", "Repository", "Component") and a not in all_annotations:
                            all_annotations.append(a)
                    method_dict = {
                        "name": method_name,
                        "annotations": method_annotations,
                        "annotations_raw": method_annotations_raw,
                    }
                    type_dict["methods"].append(method_dict)
                    all_methods.append(method_dict)

            classes.append(type_dict)

        return {"classes": classes, "methods": all_methods, "annotations": all_annotations}

