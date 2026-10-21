from __future__ import annotations

from dataclasses import dataclass
import re
from pathlib import Path
from typing import Any

from apkg.errors import ErrorCode, ErrorCollector
from apkg.complexity.method_complexity_analyzer import MethodComplexityAnalyzer
from apkg.analyzer.call_graph_extractor import CallGraphExtractor
from apkg.semantic.side_effects_detector import SideEffectsDetector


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


def _source_span(node: Any) -> dict[str, int]:
    start_point = getattr(node, "start_point", (0, 0))
    end_point = getattr(node, "end_point", (0, 0))
    return {
        "start_line": int(start_point[0]) + 1,
        "start_column": int(start_point[1]) + 1,
        "end_line": int(end_point[0]) + 1,
        "end_column": int(end_point[1]) + 1,
    }


def _visibility_from_text(text: str) -> str:
    lowered = text.lower()
    for candidate in ("public", "protected", "private"):
        if re.search(rf"\b{candidate}\b", lowered):
            return candidate
    return "package-private"


def _extract_package(source: str) -> str:
    match = re.search(r"^\s*package\s+([\w.]+)\s*;", source, flags=re.MULTILINE)
    return match.group(1) if match else ""


def _extract_imports(source: str) -> list[str]:
    imports: list[str] = []
    for match in re.finditer(r"^\s*import\s+(?:static\s+)?([\w.*]+)\s*;", source, flags=re.MULTILINE):
        item = match.group(1).strip()
        if item and item not in imports:
            imports.append(item)
    return imports


def _split_comma_list(text: str) -> list[str]:
    items: list[str] = []
    for item in text.split(","):
        normalized = item.strip()
        if normalized:
            items.append(normalized)
    return items


def _extract_clause_items(header: str, keyword: str) -> list[str]:
    match = re.search(rf"\b{keyword}\b\s+([^{{]+?)(?=\s*\{{|$)", header)
    if not match:
        return []
    clause = match.group(1).strip()
    if not clause:
        return []
    return _split_comma_list(clause)


def _extract_return_type(header: str, method_name: str) -> str:
    prefix = header.split(method_name, 1)[0].strip()
    tokens = [token for token in re.split(r"\s+", prefix) if token]
    modifiers = {"public", "protected", "private", "static", "final", "abstract", "synchronized", "default", "native", "strictfp"}
    filtered = [token for token in tokens if token not in modifiers]
    return filtered[-1] if filtered else ""


def _extract_parameters(header: str, method_name: str) -> list[str]:
    after_name = header.split(method_name, 1)
    if len(after_name) < 2:
        return []
    remainder = after_name[1]
    if "(" not in remainder or ")" not in remainder:
        return []
    params_text = remainder.split("(", 1)[1].rsplit(")", 1)[0].strip()
    return _split_comma_list(params_text)


def _extract_fields(source: bytes, class_node: Any, class_name: str, file_path: str) -> list[dict[str, Any]]:  # NOSONAR
    fields: list[dict[str, Any]] = []
    body = class_node.child_by_field_name("body")
    if body is None:
        return fields
    for child in _walk(body):
        if child.type != "field_declaration":
            continue
        field_text = _node_text(source, child)
        visibility = _visibility_from_text(field_text)
        field_type_node = child.child_by_field_name("type")
        field_type = _node_text(source, field_type_node).strip() if field_type_node is not None else ""
        for declarator in getattr(child, "children", []) or []:
            if declarator.type != "variable_declarator":
                continue
            name_node = declarator.child_by_field_name("name")
            field_name = _node_text(source, name_node).strip() if name_node is not None else ""
            if not field_name:
                continue
            fields.append(
                {
                    "name": field_name,
                    "type": field_type,
                    "visibility": visibility,
                    "file": file_path,
                    "line": int(getattr(name_node, "start_point", (0, 0))[0]) + 1 if name_node is not None else int(getattr(child, "start_point", (0, 0))[0]) + 1,
                    "class_name": class_name,
                    **_source_span(child),
                }
            )
    return fields


def _extract_method_calls(method_source: str) -> list[str]:
    """
    Extract method calls from method source code.
    Simple regex-based extraction for Java method calls.
    """
    calls = []
    # Pattern for method calls: identifier followed by (
    pattern = r'\b([a-zA-Z_][a-zA-Z0-9_]*)\s*\('
    matches = re.finditer(pattern, method_source)
    
    for match in matches:
        method_name = match.group(1)
        # Filter out common keywords that aren't method calls
        if method_name not in ('if', 'for', 'while', 'switch', 'catch', 'synchronized'):
            if method_name not in calls:
                calls.append(method_name)
    
    return calls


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
            return self.parse_source(p.read_text(encoding="utf-8", errors="ignore"), file_path=str(p))
        except Exception as e:
            errors.add_error(
                ErrorCode.PARSE_001,
                str(e),
                file=str(p),
                entity=p.stem,
            )
            return {"classes": [], "methods": [], "annotations": []}

    def parse_source(self, source: str, file_path: str = "") -> dict[str, Any]:
        return self.parse_source_safe(source, file_path=file_path)

    def parse_source_safe(  # NOSONAR
        self, source: str, collector: ErrorCollector | None = None, file_path: str = ""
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

        package_name = _extract_package(source)
        imports = _extract_imports(source)
        path_obj = Path(file_path) if file_path else None
        module_name = path_obj.stem if path_obj is not None else ""
        source_file = file_path or ""

        classes: list[dict[str, Any]] = []
        all_methods: list[dict[str, Any]] = []
        all_annotations: list[str] = []
        all_fields: list[dict[str, Any]] = []
        all_dependencies: list[dict[str, Any]] = []
        all_endpoints: list[dict[str, Any]] = []
        all_call_graphs: list[dict[str, Any]] = []  # Call graph data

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
            class_text = _node_text(src_bytes, node)
            header_text = class_text.split("{", 1)[0]
            class_dependencies = list(imports)
            class_extends = _extract_clause_items(header_text, "extends")
            class_implements = _extract_clause_items(header_text, "implements")
            for dependency in class_extends + class_implements:
                if dependency and dependency not in class_dependencies:
                    class_dependencies.append(dependency)
            for a in type_annotations:
                if a in ("RestController", "Service", "Repository", "Component") and a not in all_annotations:
                    all_annotations.append(a)
            methods_for_class: list[dict[str, Any]] = []
            fields_for_class = _extract_fields(src_bytes, node, type_name, source_file)
            type_dict: dict[str, Any] = {
                "name": type_name,
                "annotations": type_annotations,
                "annotations_raw": type_annotations_raw,
                "stereotype": _stereotype_from_annotations(type_annotations),
                "methods": methods_for_class,
                "fields": fields_for_class,
                "kind": "interface" if node.type == "interface_declaration" else "class",
                "file": source_file,
                "line": int(getattr(node, "start_point", (0, 0))[0]) + 1,
                "package": package_name,
                "module": module_name,
                "visibility": _visibility_from_text(header_text),
                "extends": class_extends,
                "implements": class_implements,
                "imports": list(imports),
                "dependencies": class_dependencies,
                "source_span": _source_span(node),
            }

            all_fields.extend(fields_for_class)
            for dependency in class_dependencies:
                relation_kind = "import" if dependency in imports else "inheritance"
                all_dependencies.append({"from": type_name, "to": dependency, "kind": relation_kind})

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
                    method_text = _node_text(src_bytes, child)
                    method_header = method_text.split("{", 1)[0]
                    
                    # Extract method body for complexity analysis
                    method_body = ""
                    if "{" in method_text and "}" in method_text:
                        method_body = method_text.split("{", 1)[1].rsplit("}", 1)[0]
                    
                    # Calculate complexity using AST-based analyzer
                    complexity_analyzer = MethodComplexityAnalyzer()
                    complexity_metrics = complexity_analyzer.analyze(child, src_bytes)
                    
                    # Detect side effects
                    side_effects_detector = SideEffectsDetector()
                    purity_info = side_effects_detector.detect(child, src_bytes)
                    
                    # Extract method calls
                    method_calls = _extract_method_calls(method_body)
                    
                    return_type_node = child.child_by_field_name("type")
                    return_type = _node_text(src_bytes, return_type_node).strip() if return_type_node is not None else _extract_return_type(method_header, method_name)
                    parameters = _extract_parameters(method_header, method_name)
                    method_visibility = _visibility_from_text(method_header)
                    method_span = _source_span(child)
                    for a in method_annotations:
                        if a in ("RestController", "Service", "Repository", "Component") and a not in all_annotations:
                            all_annotations.append(a)
                    method_dict = {
                        "name": method_name,
                        "file": source_file,
                        "annotations": method_annotations,
                        "annotations_raw": method_annotations_raw,
                        "line": int(getattr(child, "start_point", (0, 0))[0]) + 1,
                        "package": package_name,
                        "module": module_name,
                        "visibility": method_visibility,
                        "return_type": return_type,
                        "parameters": parameters,
                        "source_span": method_span,
                        "parent_class": type_name,
                        "complexity": {
                            "cyclomatic_complexity": complexity_metrics.cyclomatic_complexity,
                            "cognitive_complexity": complexity_metrics.cognitive_complexity,
                            "nesting_depth": complexity_metrics.nesting_depth,
                            "decision_points": complexity_metrics.decision_points,
                            "risk_level": complexity_metrics.risk_level,
                            "is_complex": complexity_metrics.is_complex,
                            "is_critical": complexity_metrics.is_critical
                        },
                        "purity": {
                            "is_pure": purity_info.is_pure,
                            "is_read_only": purity_info.is_read_only,
                            "purity_level": purity_info.purity_level,
                            "num_side_effects": len(purity_info.side_effects)
                        },
                        "side_effects": [
                            {
                                "type": effect.type.value,
                                "description": effect.description,
                                "line": effect.line,
                                "target": effect.target
                            }
                            for effect in purity_info.side_effects
                        ],
                        "method_calls": method_calls,
                        "num_method_calls": len(method_calls)
                    }
                    if method_annotations:
                        for annotation in method_annotations:
                            if annotation in ("GetMapping", "PostMapping", "PutMapping", "DeleteMapping"):
                                route = ""
                                for raw in method_annotations_raw:
                                    if "(" not in raw or ")" not in raw:
                                        continue
                                    inside = raw.split("(", 1)[1].rsplit(")", 1)[0]
                                    if '"' in inside:
                                        route = inside.split('"', 2)[1]
                                    elif "'" in inside:
                                        route = inside.split("'", 2)[1]
                                    if route:
                                        break
                                if route:
                                    all_endpoints.append(
                                        {
                                            "method": annotation.replace("Mapping", "").upper(),
                                            "route": route,
                                            "controller": type_name,
                                            "file": source_file,
                                            "line": int(getattr(child, "start_point", (0, 0))[0]) + 1,
                                        }
                                    )
                                    break
                    methods_for_class.append(method_dict)
                    all_methods.append(method_dict)

            # Extract call graph for this class
            try:
                call_graph_extractor = CallGraphExtractor()
                calls_from_class = call_graph_extractor.extract_calls_from_class(
                    node, src_bytes, type_name, package_name
                )
                
                if calls_from_class:
                    # Add call graph info to class
                    type_dict["call_graph"] = {
                        "total_calls": len(calls_from_class),
                        "calls": [
                            {
                                "caller_method": c.caller_method,
                                "callee": c.callee,
                                "call_type": c.call_type,
                                "line": c.line,
                                "qualifier": c.qualifier
                            }
                            for c in calls_from_class
                        ]
                    }
                    
                    # Add to global call graph list
                    all_call_graphs.extend(calls_from_class)
            except Exception:
                # Si falla la extracción del call graph, continuar sin ella
                pass

            classes.append(type_dict)

        universal = {
            "language": "java",
            "package": package_name,
            "module": module_name,
            "imports": imports,
            "classes": classes,
            "methods": all_methods,
            "fields": all_fields,
            "packages": ([{"name": package_name, "file": source_file}] if package_name else []),
            "modules": ([{"name": module_name, "file": source_file, "package": package_name}] if module_name else []),
            "endpoints": all_endpoints,
            "dependencies": all_dependencies,
            "call_graph": {
                "total_calls": len(all_call_graphs),
                "calls": [
                    {
                        "caller": f"{c.caller_class}.{c.caller_method}",
                        "callee": c.callee,
                        "call_type": c.call_type,
                        "line": c.line
                    }
                    for c in all_call_graphs
                ]
            } if all_call_graphs else None
        }

        return {"classes": classes, "methods": all_methods, "annotations": all_annotations, "universal": universal, "call_graph_data": [call.to_dict() for call in all_call_graphs]}
