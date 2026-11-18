"""TypeScript/NestJS/Express parser.

Parses TypeScript source files using regex-based extraction for NestJS decorators,
class structures, imports, and Express route definitions.
"""
from __future__ import annotations

import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from apkg.errors import ErrorCode, ErrorCollector


# Regex patterns for TypeScript parsing
_DECORATOR_PATTERN = re.compile(r"@(\w+)\(([^)]*)\)?")
_CLASS_PATTERN = re.compile(
    r"(?:export\s+)?class\s+(\w+)(?:\s+extends\s+([\w.]+))?(?:\s+implements\s+([\w,\s.]+))?\s*\{"
)
_METHOD_PATTERN = re.compile(
    r"(?:(?:async\s+)?(\w+)\s*\(([^)]*)\)(?:\s*:\s*([^{]+))?\s*\{)"
)
_IMPORT_PATTERN = re.compile(
    r"import\s+(?:\{([^}]+)\}|(\w+))\s+from\s+['\"]([^'\"]+)['\"]"
)
_FIELD_PATTERN = re.compile(
    r"(?:(?:private|public|protected|readonly)\s+)*(\w+)\s*(?:\??\s*:\s*([^;=]+))?\s*[;=]"
)

# NestJS decorator patterns
_HTTP_DECORATORS = {
    "Get": "GetMapping",
    "Post": "PostMapping",
    "Put": "PutMapping",
    "Delete": "DeleteMapping",
    "Patch": "PatchMapping",
}

_STEREOTYPE_DECORATORS = {
    "Controller": "controller",
    "Injectable": "service",  # default, refined by naming
}


def _extract_string_arg(args: str) -> str:
    """Extract first string argument from decorator args."""
    match = re.search(r"['\"]([^'\"]*)['\"]", args)
    return match.group(1) if match else ""


def _visibility_from_keyword(line: str) -> str:
    if "private " in line:
        return "private"
    if "protected " in line:
        return "protected"
    return "public"


def _class_stereotype_ts(name: str, decorators: list[str]) -> str | None:
    """Determine stereotype from class name and decorators."""
    lowered = name.lower()
    
    # Check decorators first
    for dec in decorators:
        if dec == "Controller":
            return "controller"
    
    # Name-based detection
    if "controller" in lowered:
        return "controller"
    if "service" in lowered:
        return "service"
    if "repository" in lowered:
        return "repository"
    if lowered.endswith("dto"):
        return "dto"
    if lowered.endswith("entity"):
        return "entity"
    if lowered.endswith("module"):
        return "module"
    
    # Injectable without specific name → service (NestJS convention)
    if "Injectable" in decorators:
        return "service"
    
    return None


def _annotation_for_stereotype(stereotype: str | None) -> str | None:
    """Map stereotype to universal annotation."""
    if stereotype == "controller":
        return "RestController"
    if stereotype == "service":
        return "Service"
    if stereotype == "repository":
        return "Repository"
    if stereotype == "dto":
        return "Dto"
    return None


@dataclass(frozen=True, slots=True)
class TypeScriptParser:
    """TypeScript/NestJS parser using regex-based extraction."""

    def parse_file(self, path: str | Path) -> dict[str, Any]:
        return self.parse_file_safe(path)

    def parse_file_safe(self, path: str | Path, collector: ErrorCollector | None = None) -> dict[str, Any]:
        errors = collector if collector is not None else ErrorCollector()
        p = Path(path)
        if not p.is_file():
            errors.add_error(ErrorCode.PARSE_001, f"TypeScript file not found: {p}", file=str(p))
            return {"classes": [], "methods": [], "annotations": []}
        try:
            source = p.read_text(encoding="utf-8", errors="ignore")
            return self.parse_source(source, file_path=str(p))
        except Exception as e:
            errors.add_error(ErrorCode.PARSE_001, str(e), file=str(p), entity=p.stem)
            return {"classes": [], "methods": [], "annotations": []}

    def parse_source(self, source: str, file_path: str = "") -> dict[str, Any]:
        return self.parse_source_safe(source, file_path=file_path)

    def parse_source_safe(
        self,
        source: str,
        collector: ErrorCollector | None = None,
        file_path: str = "",
    ) -> dict[str, Any]:
        errors = collector if collector is not None else ErrorCollector()
        try:
            return self._parse_impl(source, file_path)
        except Exception as e:
            errors.add_error(ErrorCode.PARSE_002, str(e))
            return {"classes": [], "methods": [], "annotations": []}

    def _parse_impl(self, source: str, file_path: str) -> dict[str, Any]:
        lines = source.split("\n")
        
        # Extract imports
        all_imports: list[str] = []
        all_dependencies: list[dict[str, Any]] = []
        for match in _IMPORT_PATTERN.finditer(source):
            named = match.group(1) or match.group(2) or ""
            module = match.group(3) or ""
            all_imports.append(f"{module}:{named.strip()}")
            all_dependencies.append({"from": self._module_name(file_path), "to": f"{module}:{named.strip()}", "kind": "import"})
        
        # Parse classes with their decorators and methods
        classes: list[dict[str, Any]] = []
        all_methods: list[dict[str, Any]] = []
        all_annotations: list[str] = []
        all_endpoints: list[dict[str, Any]] = []
        all_fields: list[dict[str, Any]] = []
        
        # Find all classes
        class_regions = self._find_class_regions(lines)
        
        for class_info in class_regions:
            class_dict = self._parse_class(class_info, lines, file_path, all_annotations)
            classes.append(class_dict)
            
            # Extract methods
            for method in class_dict.get("methods", []):
                all_methods.append(method)
            
            # Extract fields
            for field in class_dict.get("fields", []):
                all_fields.append(field)
            
            # Extract endpoints
            endpoints = self._extract_endpoints(class_dict, file_path)
            all_endpoints.extend(endpoints)
        
        universal = {
            "language": "typescript",
            "package": self._package_name(file_path),
            "module": self._module_name(file_path),
            "imports": all_imports,
            "classes": classes,
            "methods": all_methods,
            "fields": all_fields,
            "packages": ([{"name": self._package_name(file_path), "file": file_path}] if self._package_name(file_path) else []),
            "modules": ([{"name": self._module_name(file_path), "file": file_path, "package": self._package_name(file_path)}] if self._module_name(file_path) else []),
            "endpoints": all_endpoints,
            "dependencies": all_dependencies,
        }
        
        return {"classes": classes, "methods": all_methods, "annotations": all_annotations, "universal": universal}

    def _find_class_regions(self, lines: list[str]) -> list[dict[str, Any]]:
        """Find class declarations with their decorator lines and body."""
        regions: list[dict[str, Any]] = []
        i = 0
        while i < len(lines):
            line = lines[i]
            # Look for class declarations
            class_match = _CLASS_PATTERN.search(line)
            if class_match:
                class_name = class_match.group(1)
                extends = class_match.group(2) or ""
                implements = class_match.group(3) or ""
                
                # Look backwards for decorators
                decorators: list[tuple[str, str]] = []  # (name, args)
                j = i - 1
                while j >= 0 and (lines[j].strip().startswith("@") or lines[j].strip() == ""):
                    dec_match = _DECORATOR_PATTERN.search(lines[j])
                    if dec_match:
                        decorators.insert(0, (dec_match.group(1), dec_match.group(2) or ""))
                    j -= 1
                
                # Find class body end (track braces)
                brace_count = 0
                start_line = i
                end_line = i
                for k in range(i, len(lines)):
                    brace_count += lines[k].count("{") - lines[k].count("}")
                    if brace_count <= 0 and k > i:
                        end_line = k
                        break
                else:
                    end_line = len(lines) - 1
                
                regions.append({
                    "name": class_name,
                    "extends": extends,
                    "implements": [s.strip() for s in implements.split(",") if s.strip()] if implements else [],
                    "decorators": decorators,
                    "start_line": start_line + 1,  # 1-indexed
                    "end_line": end_line + 1,
                    "body_lines": lines[i:end_line + 1],
                })
                i = end_line + 1
            else:
                i += 1
        return regions

    def _parse_class(self, class_info: dict[str, Any], lines: list[str], file_path: str, all_annotations: list[str]) -> dict[str, Any]:
        """Parse a class into a structured dict."""
        name = class_info["name"]
        decorator_names = [d[0] for d in class_info["decorators"]]
        
        stereotype = _class_stereotype_ts(name, decorator_names)
        annotation = _annotation_for_stereotype(stereotype)
        class_annotations: list[str] = [annotation] if annotation else []
        
        if class_annotations and class_annotations[0] not in all_annotations:
            all_annotations.append(class_annotations[0])
        
        # Build raw decorator strings
        annotations_raw: list[str] = []
        for dec_name, dec_args in class_info["decorators"]:
            if dec_args:
                annotations_raw.append(f"@{dec_name}({dec_args})")
            else:
                annotations_raw.append(f"@{dec_name}")
        
        # Extract controller base path
        controller_path = ""
        for dec_name, dec_args in class_info["decorators"]:
            if dec_name == "Controller":
                controller_path = _extract_string_arg(dec_args)
                break
        
        # Parse methods in the class body
        methods = self._parse_methods(class_info["body_lines"], name, file_path, class_info["start_line"], all_annotations)
        
        # Parse fields (constructor injection in NestJS)
        fields = self._parse_fields(class_info["body_lines"], name, file_path, class_info["start_line"])
        
        bases = []
        if class_info.get("extends"):
            bases.append(class_info["extends"])
        bases.extend(class_info.get("implements", []))
        
        return {
            "name": name,
            "file": file_path,
            "line": class_info["start_line"],
            "annotations": class_annotations,
            "annotations_raw": annotations_raw,
            "stereotype": stereotype,
            "methods": methods,
            "kind": "class",
            "visibility": "public",
            "bases": bases,
            "keywords": [],
            "fields": fields,
            "imports": [dep for dep in []],
            "dependencies": [d[0] for d in class_info["decorators"]],
            "source_span": {
                "start_line": class_info["start_line"],
                "start_column": 1,
                "end_line": class_info["end_line"],
                "end_column": 1,
            },
            "package": self._package_name(file_path),
            "module": self._module_name(file_path),
            "_controller_path": controller_path,
        }

    def _parse_methods(self, body_lines: list[str], class_name: str, file_path: str, start_line: int, all_annotations: list[str]) -> list[dict[str, Any]]:
        """Parse methods from class body lines."""
        methods: list[dict[str, Any]] = []
        i = 0
        while i < len(body_lines):
            line = body_lines[i]
            stripped = line.strip()
            
            # Skip constructor declaration lines
            if "constructor(" in stripped:
                # Find end of constructor
                brace_count = 0
                for k in range(i, len(body_lines)):
                    brace_count += body_lines[k].count("{") - body_lines[k].count("}")
                    if brace_count <= 0 and k > i:
                        i = k + 1
                        break
                else:
                    i += 1
                continue
            
            # Look for method-level decorators (can be multiple)
            method_decorators: list[tuple[str, str]] = []
            while i < len(body_lines) and body_lines[i].strip().startswith("@"):
                dec_match = _DECORATOR_PATTERN.search(body_lines[i])
                if dec_match:
                    method_decorators.append((dec_match.group(1), dec_match.group(2) or ""))
                i += 1
            
            if i >= len(body_lines):
                break
            line = body_lines[i]
            stripped = line.strip()
            
            # Check for method declaration using balanced parentheses matching
            method_name, params_str, return_type = self._match_method_decl(stripped)
            if method_name and method_name not in ("if", "for", "while", "switch", "return", "class"):
                # Determine HTTP mapping from decorators
                method_annotations: list[str] = []
                method_annotations_raw: list[str] = []
                for dec_name, dec_args in method_decorators:
                    if dec_args:
                        method_annotations_raw.append(f"@{dec_name}({dec_args})")
                    else:
                        method_annotations_raw.append(f"@{dec_name}")
                    http_mapping = _HTTP_DECORATORS.get(dec_name)
                    if http_mapping:
                        method_annotations.append(http_mapping)
                        if http_mapping not in all_annotations:
                            all_annotations.append(http_mapping)
                
                # Parse parameters (strip decorators and types)
                params = self._parse_params(params_str)
                
                actual_line = start_line + i
                methods.append({
                    "name": method_name,
                    "file": file_path,
                    "line": actual_line,
                    "annotations": method_annotations,
                    "annotations_raw": method_annotations_raw,
                    "visibility": _visibility_from_keyword(line),
                    "return_type": return_type,
                    "parameters": params,
                    "source_span": {
                        "start_line": actual_line,
                        "start_column": 1,
                        "end_line": actual_line,
                        "end_column": len(line),
                    },
                    "parent_class": class_name,
                    "_decorator_args": {d[0]: d[1] for d in method_decorators},
                })
                
                # Skip method body
                brace_count = line.count("{") - line.count("}")
                if brace_count > 0:
                    i += 1
                    while i < len(body_lines) and brace_count > 0:
                        brace_count += body_lines[i].count("{") - body_lines[i].count("}")
                        i += 1
                    continue
            i += 1
        return methods

    def _match_method_decl(self, line: str) -> tuple[str, str, str]:
        """Match a method declaration handling nested parentheses in params.
        
        Returns (method_name, params_str, return_type) or ('', '', '') if not a method.
        """
        # Match: optional_async name(
        m = re.match(r"\s*(?:async\s+)?(\w+)\s*\(", line)
        if not m:
            return ("", "", "")
        
        method_name = m.group(1)
        start = m.end() - 1  # Position of opening (
        
        # Find matching closing paren with balanced counting
        depth = 0
        end_paren = -1
        for idx in range(start, len(line)):
            if line[idx] == "(":
                depth += 1
            elif line[idx] == ")":
                depth -= 1
                if depth == 0:
                    end_paren = idx
                    break
        
        if end_paren == -1:
            return ("", "", "")
        
        params_str = line[start + 1:end_paren]
        
        # Check if there's a { after (possibly with return type)
        rest = line[end_paren + 1:].strip()
        return_type = ""
        if rest.startswith(":"):
            # return type annotation before {
            brace_pos = rest.find("{")
            if brace_pos >= 0:
                return_type = rest[1:brace_pos].strip()
            else:
                return ("", "", "")
        elif rest.startswith("{") or rest == "":
            pass
        else:
            # Could be `: Promise<User[]> {`
            if "{" not in rest:
                return ("", "", "")
            brace_pos = rest.find("{")
            if rest[0] == ":":
                return_type = rest[1:brace_pos].strip()
        
        # Must have { to be a method body
        if "{" not in line[end_paren:]:
            return ("", "", "")
        
        return (method_name, params_str, return_type)

    def _parse_fields(self, body_lines: list[str], class_name: str, file_path: str, start_line: int) -> list[dict[str, Any]]:
        """Parse fields from constructor injection."""
        fields: list[dict[str, Any]] = []
        # Find constructor and extract injected dependencies
        in_constructor = False
        for i, line in enumerate(body_lines):
            if "constructor(" in line:
                in_constructor = True
            if in_constructor:
                # Look for injected parameters: private readonly usersService: UsersService
                field_matches = re.findall(
                    r"(?:private|protected|public)\s+(?:readonly\s+)?(\w+)\s*:\s*(\w+)",
                    line,
                )
                for field_name, field_type in field_matches:
                    fields.append({
                        "name": field_name,
                        "type": field_type,
                        "visibility": "private",
                        "file": file_path,
                        "line": start_line + i,
                        "class_name": class_name,
                    })
                if ")" in line and in_constructor:
                    in_constructor = False
        return fields

    def _parse_params(self, params_str: str) -> list[str]:
        """Parse parameter string, stripping decorators and type annotations."""
        if not params_str.strip():
            return []
        params: list[str] = []
        # Split on commas, but respect nested parens/brackets
        depth = 0
        current = ""
        for char in params_str:
            if char in "([{":
                depth += 1
                current += char
            elif char in ")]}":
                depth -= 1
                current += char
            elif char == "," and depth == 0:
                param = self._extract_param_name(current.strip())
                if param:
                    params.append(param)
                current = ""
            else:
                current += char
        if current.strip():
            param = self._extract_param_name(current.strip())
            if param:
                params.append(param)
        return params

    def _extract_param_name(self, param: str) -> str:
        """Extract parameter name from a decorated/typed param string."""
        # Remove decorators: @Body() dto: CreateUserDto → dto
        param = re.sub(r"@\w+\([^)]*\)\s*", "", param)
        # Remove visibility modifiers
        param = re.sub(r"(private|public|protected|readonly)\s+", "", param)
        # Get the name part (before : or =)
        match = re.match(r"(\w+)", param)
        return match.group(1) if match else ""

    def _extract_endpoints(self, class_dict: dict[str, Any], file_path: str) -> list[dict[str, Any]]:
        """Extract endpoints from a controller class."""
        endpoints: list[dict[str, Any]] = []
        if class_dict.get("stereotype") != "controller":
            return endpoints
        
        base_path = class_dict.get("_controller_path", "")
        class_name = class_dict.get("name", "")
        
        for method in class_dict.get("methods", []):
            annotations = method.get("annotations", [])
            decorator_args = method.get("_decorator_args", {})
            
            for ann in annotations:
                if ann not in _HTTP_DECORATORS.values():
                    continue
                
                # Determine HTTP method
                http_method = ann.replace("Mapping", "").upper()
                if http_method == "REQUEST":
                    http_method = "GET"
                
                # Get route from decorator args
                route_suffix = ""
                for dec_name, mapping in _HTTP_DECORATORS.items():
                    if mapping == ann and dec_name in decorator_args:
                        route_suffix = _extract_string_arg(decorator_args[dec_name])
                        break
                
                # Build full route
                if base_path and route_suffix:
                    route = f"/{base_path}/{route_suffix}".replace("//", "/")
                elif base_path:
                    route = f"/{base_path}"
                elif route_suffix:
                    route = f"/{route_suffix}"
                else:
                    route = "/"
                
                endpoints.append({
                    "method": http_method,
                    "route": route,
                    "controller": class_name,
                    "handler": method.get("name", ""),
                    "file": file_path,
                    "line": method.get("line", 0),
                })
        
        return endpoints

    def _module_name(self, file_path: str) -> str:
        try:
            return Path(file_path).stem if file_path else ""
        except Exception:
            return ""

    def _package_name(self, file_path: str) -> str:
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
