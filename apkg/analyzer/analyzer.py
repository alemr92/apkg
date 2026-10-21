from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any, Iterable

from apkg.errors import ErrorCode, ErrorCollector
from apkg.complexity.complexity_calculator import analyze_class_complexity


@dataclass(frozen=True, slots=True)
class Entity:
    name: str
    type: str  # controller, service, repository, dto, event, endpoint, relationship
    file: str
    line: int
    methods: list[Any]
    annotations: list[str]
    fields: list[Any] = field(default_factory=list)
    package: str = ""
    extends: list[str] = field(default_factory=list)
    implements: list[str] = field(default_factory=list)
    dependencies: list[str] = field(default_factory=list)
    visibility: str = "public"


def _as_list(x) -> list:
    if x is None:
        return []
    return list(x)


def _stereotype(class_dict: dict) -> str | None:
    anns = _as_list(class_dict.get("annotations")) + _as_list(class_dict.get("annotations_raw"))
    # Prefer explicit, simple annotations list
    if "RestController" in class_dict.get("annotations", []):
        return "controller"
    if "Service" in class_dict.get("annotations", []):
        return "service"
    if "Repository" in class_dict.get("annotations", []):
        return "repository"
    if "Dto" in class_dict.get("annotations", []):
        return "dto"
    # Fallback to raw annotation text
    joined = " ".join(str(a) for a in anns)
    if "@RestController" in joined:
        return "controller"
    if "@Service" in joined:
        return "service"
    if "@Repository" in joined:
        return "repository"
    return None


def _is_dto(name: str) -> bool:
    return name.endswith(("DTO", "Dto", "Serializer"))


def _is_event(name: str) -> bool:
    return name.endswith(("Event", "Evt"))


def _method_names(methods: Iterable[dict]) -> list[str]:
    out: list[str] = []
    for m in methods:
        n = m.get("name")
        if n:
            out.append(n)
    return out


def _method_dicts(methods: Iterable[dict]) -> list[dict]:
    """Preserve full method dictionaries from parser output."""
    out: list[dict] = []
    for m in methods:
        if isinstance(m, dict) and m.get("name"):
            out.append(m)
    return out


def _extract_dependencies(fields: list[dict]) -> list[str]:
    """Extract dependency class names from injected fields."""
    EXCLUDED_TYPES = frozenset((
        "String", "List", "Map", "Set", "Optional", "int", "long", "boolean",
        "double", "float", "Integer", "Long", "Boolean", "Double", "Float",
        "Repository", "EntityManager", "DataSource", "Connection",
    ))
    deps: list[str] = []
    for f in fields:
        ftype = f.get("type", "")
        if ftype and ftype[0].isupper() and ftype not in EXCLUDED_TYPES:
            deps.append(ftype)
    return deps


def _extract_paths(raw_annotations: list[str]) -> list[str]:
    # Very small parser for strings like '@GetMapping("/x")' or '@RequestMapping("/api")'
    paths: list[str] = []
    for raw in raw_annotations:
        s = str(raw)
        if "(" not in s:
            continue
        inside = s.split("(", 1)[1].rsplit(")", 1)[0]
        # take first quoted string
        if '"' in inside:
            p = inside.split('"', 2)[1]
            paths.append(p)
        elif "'" in inside:
            p = inside.split("'", 2)[1]
            paths.append(p)
    return paths


def _join_paths(base: str, sub: str) -> str:
    if not base:
        return sub
    if not sub:
        return base
    return f"{base.rstrip('/')}/{sub.lstrip('/')}"


@dataclass(frozen=True, slots=True)
class Analyzer:
    parser_output: dict[str, Any]

    def analyze(self) -> list[Entity]:
        return self.analyze_safe()

    def analyze_safe(self, collector: ErrorCollector | None = None) -> list[Entity]:
        errors = collector if collector is not None else ErrorCollector()
        try:
            return self._analyze_impl()
        except Exception as e:
            errors.add_error(ErrorCode.ANALYZE_001, str(e))
            return []

    def _analyze_impl(self) -> list[Entity]:  # NOSONAR
        classes = _as_list(self.parser_output.get("classes"))

        entities: list[Entity] = []
        controllers: list[dict] = []
        services: list[dict] = []
        repos: list[dict] = []
        events: list[dict] = []

        for c in classes:
            name = c.get("name") or ""
            file = c.get("file") or ""
            line = int(c.get("line") or 0)
            annotations = _as_list(c.get("annotations"))
            methods = _as_list(c.get("methods"))
            fields_list = _as_list(c.get("fields", []))
            package = c.get("package") or ""
            extends = _as_list(c.get("extends"))
            implements = _as_list(c.get("implements"))
            visibility = c.get("visibility") or "public"
            deps = _extract_dependencies(fields_list)

            st = _stereotype(c)
            if st == "controller":
                controllers.append(c)
                entities.append(
                    Entity(
                        name=name,
                        type="controller",
                        file=file,
                        line=line,
                        methods=_method_dicts(methods),
                        annotations=annotations,
                        fields=fields_list,
                        package=package,
                        extends=extends,
                        implements=implements,
                        dependencies=deps,
                        visibility=visibility,
                    )
                )
            elif st == "service":
                services.append(c)
                entities.append(
                    Entity(
                        name=name,
                        type="service",
                        file=file,
                        line=line,
                        methods=_method_dicts(methods),
                        annotations=annotations,
                        fields=fields_list,
                        package=package,
                        extends=extends,
                        implements=implements,
                        dependencies=deps,
                        visibility=visibility,
                    )
                )
            elif st == "repository":
                repos.append(c)
                entities.append(
                    Entity(
                        name=name,
                        type="repository",
                        file=file,
                        line=line,
                        methods=_method_dicts(methods),
                        annotations=annotations,
                        fields=fields_list,
                        package=package,
                        extends=extends,
                        implements=implements,
                        dependencies=deps,
                        visibility=visibility,
                    )
                )
            elif _is_dto(name):
                entities.append(
                    Entity(
                        name=name,
                        type="dto",
                        file=file,
                        line=line,
                        methods=_method_dicts(methods),
                        annotations=annotations,
                        fields=fields_list,
                        package=package,
                        extends=extends,
                        implements=implements,
                        dependencies=deps,
                        visibility=visibility,
                    )
                )
            elif _is_event(name):
                events.append(c)
                entities.append(
                    Entity(
                        name=name,
                        type="event",
                        file=file,
                        line=line,
                        methods=_method_dicts(methods),
                        annotations=annotations,
                        fields=fields_list,
                        package=package,
                        extends=extends,
                        implements=implements,
                        dependencies=deps,
                        visibility=visibility,
                    )
                )

        # Relationships (heuristic): FooController -> FooService -> FooRepository by prefix match.
        def prefix(x: str, suffix: str) -> str | None:
            return x[: -len(suffix)] if x.endswith(suffix) else None

        service_by_prefix = {}
        for s in services:
            p = prefix(s.get("name", ""), "Service")
            if p:
                service_by_prefix[p] = s

        repo_by_prefix = {}
        for r in repos:
            p = prefix(r.get("name", ""), "Repository")
            if p:
                repo_by_prefix[p] = r

        for c in controllers:
            p = prefix(c.get("name", ""), "Controller")
            if not p:
                continue
            s = service_by_prefix.get(p)
            if s:
                entities.append(
                    Entity(
                        name=f"{c.get('name')} -> {s.get('name')}",
                        type="relationship",
                        file=c.get("file") or "",
                        line=int(c.get("line") or 0),
                        methods=[{"from": c.get("name"), "to": s.get("name")}],
                        annotations=[],
                        fields=[],
                    )
                )

        for s in services:
            p = prefix(s.get("name", ""), "Service")
            if not p:
                continue
            r = repo_by_prefix.get(p)
            if r:
                entities.append(
                    Entity(
                        name=f"{s.get('name')} -> {r.get('name')}",
                        type="relationship",
                        file=s.get("file") or "",
                        line=int(s.get("line") or 0),
                        methods=[{"from": s.get("name"), "to": r.get("name")}],
                        annotations=[],
                        fields=[],
                    )
                )

        # Endpoints: scan controller class + method mapping annotations (raw preferred).
        for c in controllers:
            base_paths = _extract_paths(_as_list(c.get("annotations_raw")))
            base = base_paths[0] if base_paths else ""
            c_methods = _as_list(c.get("methods"))
            for m in c_methods:
                raw = _as_list(m.get("annotations_raw"))
                anns = _as_list(m.get("annotations"))
                http = None
                for a in anns:
                    if a == "GetMapping":
                        http = "GET"
                    elif a == "PostMapping":
                        http = "POST"
                    elif a == "PutMapping":
                        http = "PUT"
                    elif a == "DeleteMapping":
                        http = "DELETE"
                if http is None:
                    continue
                paths = _extract_paths(raw)
                sub = paths[0] if paths else ""
                # Only emit an endpoint when we have an explicit route (class base or method path).
                if not (base or sub):
                    continue
                route = _join_paths(base, sub)
                entities.append(
                    Entity(
                        name=f"{http} {route}",
                        type="endpoint",
                        file=c.get("file") or "",
                        line=int(c.get("line") or 0),
                        methods=[m.get("name")] if m.get("name") else [],
                        annotations=[],
                        fields=[],
                    )
                )

        return entities
