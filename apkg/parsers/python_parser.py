from __future__ import annotations

import ast
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from apkg.errors import ErrorCode, ErrorCollector


def _decorator_name(node: ast.AST) -> str:
    if isinstance(node, ast.Name):
        return node.id
    if isinstance(node, ast.Attribute):
        base = _decorator_name(node.value)
        return f"{base}.{node.attr}" if base else node.attr
    if isinstance(node, ast.Call):
        return _decorator_name(node.func)
    return ""


def _decorator_raw(node: ast.AST) -> str:
    try:
        return f"@{ast.unparse(node)}"
    except Exception:
        return f"@{_decorator_name(node)}" if _decorator_name(node) else ""


def _annotation_text(node: ast.AST | None) -> str:
    if node is None:
        return ""
    try:
        return ast.unparse(node)
    except Exception:
        return _decorator_name(node)


def _class_stereotype(name: str, decorator_names: list[str]) -> str | None:
    lowered = name.lower()
    if "controller" in lowered or any(name.endswith("Controller") for name in decorator_names):
        return "controller"
    if "service" in lowered or any(name.endswith("Service") for name in decorator_names):
        return "service"
    if "repository" in lowered or any(name.endswith("Repository") for name in decorator_names):
        return "repository"
    return None


def _method_stereotype(decorator_names: list[str]) -> str | None:
    mapping = {
        "get": "GetMapping",
        "post": "PostMapping",
        "put": "PutMapping",
        "delete": "DeleteMapping",
        "route": "RequestMapping",
    }
    for decorator_name in decorator_names:
        simple_name = decorator_name.rsplit(".", 1)[-1].lower()
        if simple_name in mapping:
            return mapping[simple_name]
    return None


def _decorators_from(node: ast.AST) -> tuple[list[str], list[str]]:
    names: list[str] = []
    raw: list[str] = []
    for decorator in getattr(node, "decorator_list", []) or []:
        decorator_name = _decorator_name(decorator)
        decorator_raw = _decorator_raw(decorator)
        if decorator_name:
            names.append(decorator_name)
        if decorator_raw:
            raw.append(decorator_raw)
    return names, raw


def _source_span(node: ast.AST) -> dict[str, int]:
    return {
        "start_line": int(getattr(node, "lineno", 0) or 0),
        "start_column": int(getattr(node, "col_offset", 0) or 0) + 1,
        "end_line": int(getattr(node, "end_lineno", getattr(node, "lineno", 0)) or 0),
        "end_column": int(getattr(node, "end_col_offset", getattr(node, "col_offset", 0)) or 0) + 1,
    }


def _visibility_from_name(name: str) -> str:
    if name.startswith("__") and not name.endswith("__"):
        return "private"
    if name.startswith("_"):
        return "protected"
    return "public"


def _parameter_names(method: ast.FunctionDef) -> list[str]:
    params: list[str] = []
    for arg in getattr(method.args, "posonlyargs", []) or []:
        params.append(arg.arg)
    for arg in getattr(method.args, "args", []) or []:
        params.append(arg.arg)
    if method.args.vararg is not None:
        params.append(f"*{method.args.vararg.arg}")
    for arg in getattr(method.args, "kwonlyargs", []) or []:
        params.append(arg.arg)
    if method.args.kwarg is not None:
        params.append(f"**{method.args.kwarg.arg}")
    if params and params[0] == "self":
        return params[1:]
    return params


def _return_type(method: ast.FunctionDef) -> str:
    return _annotation_text(method.returns)


def _field_targets(node: ast.AST) -> list[str]:
    targets: list[str] = []
    if isinstance(node, ast.Assign):
        for target in node.targets:
            if isinstance(target, ast.Name):
                targets.append(target.id)
    elif isinstance(node, ast.AnnAssign) and isinstance(node.target, ast.Name):
        targets.append(node.target.id)
    return targets


def _build_field_dict(node: ast.AST, file_path: str, class_name: str) -> list[dict[str, Any]]:
    fields: list[dict[str, Any]] = []
    annotation = ""
    if isinstance(node, ast.AnnAssign):
        annotation = _annotation_text(node.annotation)
    value_type = type(getattr(node, "value", None)).__name__ if getattr(node, "value", None) is not None else ""
    for target_name in _field_targets(node):
        fields.append(
            {
                "name": target_name,
                "type": annotation or value_type,
                "visibility": _visibility_from_name(target_name),
                "file": file_path,
                "line": int(getattr(node, "lineno", 0) or 0),
                "class_name": class_name,
                **_source_span(node),
            }
        )
    return fields


def _module_name(file_path: str) -> str:
    try:
        return Path(file_path).stem if file_path else ""
    except Exception:
        return ""


def _package_name(file_path: str) -> str:
    try:
        path = Path(file_path)
    except Exception:
        return ""
    parent = path.parent
    if not file_path:
        return ""
    parts = [part for part in parent.parts if part not in {parent.anchor, "", "."}]
    if not parts:
        return ""
    return ".".join(parts[-3:])


def _import_name(node: ast.AST) -> str:
    if isinstance(node, ast.Import):
        return ", ".join(alias.name for alias in node.names if alias.name)
    if isinstance(node, ast.ImportFrom):
        base = node.module or ""
        names = ", ".join(alias.name for alias in node.names if alias.name)
        return f"{base}:{names}" if base else names
    return ""


def _build_method_dict(method: ast.FunctionDef, all_annotations: list[str], file_path: str) -> dict[str, Any]:
    method_decorator_names, method_decorator_raw = _decorators_from(method)
    method_stereotype = _method_stereotype(method_decorator_names)
    method_annotations = [method_stereotype] if method_stereotype else []
    if method_stereotype and method_stereotype not in all_annotations:
        all_annotations.append(method_stereotype)
    return {
        "name": method.name,
        "file": file_path,
        "line": int(getattr(method, "lineno", 0) or 0),
        "annotations": method_annotations,
        "annotations_raw": method_decorator_raw,
        "visibility": _visibility_from_name(method.name),
        "return_type": _return_type(method),
        "parameters": _parameter_names(method),
        "source_span": _source_span(method),
        "parent_class": "",
    }


def _build_class_dict(class_node: ast.ClassDef, all_annotations: list[str], file_path: str) -> dict[str, Any]:
    decorator_names, decorator_raw = _decorators_from(class_node)
    stereotype = _class_stereotype(class_node.name, decorator_names)
    class_annotations: list[str] = []
    if stereotype:
        if stereotype == "controller":
            class_annotations.append("RestController")
        else:
            class_annotations.append(stereotype.capitalize())
    if class_annotations and class_annotations[0] not in all_annotations:
        all_annotations.append(class_annotations[0])

    type_dict: dict[str, Any] = {
        "name": class_node.name,
        "file": file_path,
        "line": int(getattr(class_node, "lineno", 0) or 0),
        "annotations": class_annotations,
        "annotations_raw": decorator_raw,
        "stereotype": stereotype,
        "methods": [],
        "kind": "class",
        "visibility": "public",
        "bases": [ast.unparse(base) for base in class_node.bases] if class_node.bases else [],
        "keywords": [kw.arg for kw in class_node.keywords if kw.arg] if class_node.keywords else [],
        "fields": [],
        "imports": [],
        "dependencies": [],
        "source_span": _source_span(class_node),
        "package": _package_name(file_path),
        "module": _module_name(file_path),
    }

    for item in class_node.body:
        if isinstance(item, ast.FunctionDef):
            method_dict = _build_method_dict(item, all_annotations, file_path)
            method_dict["parent_class"] = class_node.name
            type_dict["methods"].append(method_dict)
        elif isinstance(item, (ast.Assign, ast.AnnAssign)):
            type_dict["fields"].extend(_build_field_dict(item, file_path, class_node.name))

    return type_dict


@dataclass(frozen=True, slots=True)
class PythonParser:
    def parse_file(self, path: str | Path) -> dict[str, Any]:
        return self.parse_file_safe(path)

    def parse_file_safe(self, path: str | Path, collector: ErrorCollector | None = None) -> dict[str, Any]:
        errors = collector if collector is not None else ErrorCollector()
        p = Path(path)
        if not p.is_file():
            errors.add_error(ErrorCode.PARSE_001, f"Python file not found: {p}", file=str(p))
            return {"classes": [], "methods": [], "annotations": []}
        try:
            return self.parse_source(p.read_text(encoding="utf-8", errors="ignore"), file_path=str(p))
        except Exception as e:
            errors.add_error(ErrorCode.PARSE_001, str(e), file=str(p), entity=p.stem)
            return {"classes": [], "methods": [], "annotations": []}

    def parse_source(self, source: str, file_path: str = "") -> dict[str, Any]:
        return self.parse_source_safe(source, file_path=file_path)

    def parse_source_safe(  # NOSONAR
        self,
        source: str,
        collector: ErrorCollector | None = None,
        file_path: str = "",
    ) -> dict[str, Any]:
        errors = collector if collector is not None else ErrorCollector()
        try:
            tree = ast.parse(source)
        except Exception as e:
            errors.add_error(ErrorCode.PARSE_002, str(e))
            return {"classes": [], "methods": [], "annotations": []}

        classes: list[dict[str, Any]] = []
        all_methods: list[dict[str, Any]] = []
        all_annotations: list[str] = []
        all_fields: list[dict[str, Any]] = []
        all_dependencies: list[dict[str, Any]] = []
        all_endpoints: list[dict[str, Any]] = []

        for node in tree.body:
            if isinstance(node, (ast.Import, ast.ImportFrom)):
                imported = _import_name(node)
                if imported:
                    all_dependencies.append({"from": _module_name(file_path), "to": imported, "kind": "import"})

        for node in tree.body:
            if not isinstance(node, ast.ClassDef):
                continue
            type_dict = _build_class_dict(node, all_annotations, file_path)
            type_dict["imports"] = [dep["to"] for dep in all_dependencies if dep.get("kind") == "import"]
            type_dict["dependencies"] = list(type_dict["imports"])
            for method in type_dict["methods"]:
                all_methods.append(method)
            for field in type_dict["fields"]:
                all_fields.append(field)

            class_dependencies = list(type_dict.get("bases", []))
            for dependency in class_dependencies:
                if dependency:
                    all_dependencies.append({"from": node.name, "to": dependency, "kind": "inheritance"})

            for method in type_dict["methods"]:
                annotations = method.get("annotations", []) or []
                raw = method.get("annotations_raw", []) or []
                for annotation in annotations:
                    if annotation in {"GetMapping", "PostMapping", "PutMapping", "DeleteMapping"}:
                        route = ""
                        for raw_annotation in raw:
                            if "(" not in raw_annotation or ")" not in raw_annotation:
                                continue
                            inside = raw_annotation.split("(", 1)[1].rsplit(")", 1)[0]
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
                                    "controller": node.name,
                                    "file": file_path,
                                    "line": int(method.get("line", 0) or 0),
                                }
                            )
                            break
            classes.append(type_dict)

        universal = {
            "language": "python",
            "package": _package_name(file_path),
            "module": _module_name(file_path),
            "imports": [dep["to"] for dep in all_dependencies if dep.get("kind") == "import"],
            "classes": classes,
            "methods": all_methods,
            "fields": all_fields,
            "packages": ([{"name": _package_name(file_path), "file": file_path}] if _package_name(file_path) else []),
            "modules": ([{"name": _module_name(file_path), "file": file_path, "package": _package_name(file_path)}] if _module_name(file_path) else []),
            "endpoints": all_endpoints,
            "dependencies": all_dependencies,
        }

        return {"classes": classes, "methods": all_methods, "annotations": all_annotations, "universal": universal}