from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from apkg import __version__ as APKG_VERSION

from .mermaid_exporter import MermaidExporter


MERMAID_FENCE = "```mermaid"
NOT_CAPTURED = "Not captured in current static model"


def _text(value: Any, default: str = "") -> str:
    if value is None:
        return default
    return str(value)


def _as_list(value: Any) -> list[Any]:
    if value is None:
        return []
    return list(value)


def _metadata(model: dict[str, Any]) -> dict[str, Any]:
    metadata = model.get("metadata", {}) or {}
    return metadata if isinstance(metadata, dict) else {}


def _detection(model: dict[str, Any]) -> dict[str, Any]:
    detection = _metadata(model).get("detection", {}) or {}
    return detection if isinstance(detection, dict) else {}


def _name_list(items: list[dict[str, Any]], fallback: str) -> str:
    names = [_text(item.get("name"), "").strip() for item in items]
    names = [name for name in names if name]
    return ", ".join(names) if names else fallback


def _safe_id(name: str) -> str:
    return "".join(ch if ch.isalnum() else "_" for ch in name) or "Node"


def _generated_at(model: dict[str, Any]) -> str:
    generated_at = _text(_metadata(model).get("generated_at"), "").strip()
    return generated_at or datetime.now(timezone.utc).isoformat()


def _count_entities(model: dict[str, Any], kind: str) -> int:
    entities = model.get("entities", {}) or {}
    return len(_as_list(entities.get(kind, [])))


def _controllers(model: dict[str, Any]) -> list[dict[str, Any]]:
    return list((model.get("entities", {}) or {}).get("controllers", []) or [])


def _services(model: dict[str, Any]) -> list[dict[str, Any]]:
    return list((model.get("entities", {}) or {}).get("services", []) or [])


def _repositories(model: dict[str, Any]) -> list[dict[str, Any]]:
    return list((model.get("entities", {}) or {}).get("repositories", []) or [])


def _dtos(model: dict[str, Any]) -> list[dict[str, Any]]:
    return list((model.get("entities", {}) or {}).get("dtos", []) or [])


def _calls(model: dict[str, Any]) -> list[dict[str, Any]]:
    relations = model.get("relations", {}) or {}
    return [rel for rel in _as_list(relations.get("calls", [])) if isinstance(rel, dict)]


def _controller_endpoints(model: dict[str, Any], controller: dict[str, Any]) -> list[dict[str, Any]]:
    endpoints = list(model.get("endpoints", []) or [])
    controller_name = _text(controller.get("name"), "")
    controller_file = _text(controller.get("file"), "")
    controller_stem = Path(controller_file).stem if controller_file else ""
    matches: list[dict[str, Any]] = []
    for endpoint in endpoints:
        if not isinstance(endpoint, dict):
            continue
        endpoint_controller = _text(endpoint.get("controller"), "")
        if endpoint_controller and endpoint_controller in {controller_name, controller_stem}:
            matches.append(endpoint)
    return matches


def _controller_method_names(controller: dict[str, Any]) -> list[str]:
    return [name for name in (_text(m, "").strip() for m in _as_list(controller.get("methods", []))) if name]


def _targets_from_source(model: dict[str, Any], source: str) -> list[str]:
    targets: list[str] = []
    for rel in _calls(model):
        if _text(rel.get("from"), "") == source:
            target = _text(rel.get("to"), "").strip()
            if target and target not in targets:
                targets.append(target)
    return targets


def _sources_for_target(model: dict[str, Any], target: str) -> list[str]:
    sources: list[str] = []
    for rel in _calls(model):
        if _text(rel.get("to"), "") == target:
            source = _text(rel.get("from"), "").strip()
            if source and source not in sources:
                sources.append(source)
    return sources


MODULE_ROOT_SEGMENTS = {"src", "main", "java", "kotlin", "test", "tests", "resources"}
MODULE_GENERIC_SEGMENTS = {"com", "org", "net", "io", "app", "apps", "common", "shared", "core"}
MODULE_LAYER_SEGMENTS = {
    "controller",
    "controllers",
    "service",
    "services",
    "repository",
    "repositories",
    "dto",
    "dtos",
    "entity",
    "entities",
    "model",
    "models",
    "domain",
    "config",
    "configs",
    "exception",
    "exceptions",
    "mapper",
    "mappers",
    "util",
    "utils",
    "utility",
    "client",
    "clients",
    "adapter",
    "adapters",
    "api",
    "infrastructure",
    "infra",
}


def _module_key_from_file(file_name: str) -> str:
    file_path = Path(_text(file_name, "").replace("\\", "/"))
    parts = [part for part in file_path.parts if part and part not in MODULE_ROOT_SEGMENTS]
    if not parts:
        return "default"
    package_parts = [part for part in parts[:-1] if part.lower() not in MODULE_GENERIC_SEGMENTS]
    while package_parts and package_parts[-1].lower() in MODULE_LAYER_SEGMENTS:
        package_parts.pop()
    if package_parts:
        return package_parts[-1].lower()
    stem = Path(parts[-1]).stem
    for suffix in ("Controller", "Service", "Repository", "DTO", "Dto", "Entity", "Model", "Config", "Exception", "Mapper", "Util", "Utility", "Client", "Adapter"):
        if stem.endswith(suffix):
            stem = stem[: -len(suffix)]
            break
    return stem.lower() or "default"


def _module_label(module_key: str) -> str:
    if module_key == "default":
        return "Default"
    return " ".join(part.capitalize() for part in module_key.replace("_", " ").replace("-", " ").split()) or "Default"


def _module_entities(model: dict[str, Any]) -> dict[str, list[str]]:
    modules: dict[str, list[str]] = {}
    entities = model.get("entities", {}) or {}
    for kind in ("controllers", "services", "repositories", "dtos"):
        for item in _as_list(entities.get(kind, [])):
            if not isinstance(item, dict):
                continue
            module_key = _module_key_from_file(_text(item.get("file"), ""))
            modules.setdefault(module_key, [])
            name = _text(item.get("name"), "").strip()
            if name and name not in modules[module_key]:
                modules[module_key].append(name)
    return modules


def _module_relations(model: dict[str, Any], module_by_entity: dict[str, str]) -> list[tuple[str, str]]:
    edges: list[tuple[str, str]] = []
    seen: set[tuple[str, str]] = set()
    relations = model.get("relations", {}) or {}
    for relation_kind in ("calls", "dependencies"):
        for relation in _as_list(relations.get(relation_kind, [])):
            if not isinstance(relation, dict):
                continue
            source = _text(relation.get("from"), "").strip()
            target = _text(relation.get("to"), "").strip()
            source_module = module_by_entity.get(source, "default")
            target_module = module_by_entity.get(target, "default")
            if not source_module or not target_module or source_module == target_module:
                continue
            edge = (source_module, target_module)
            if edge not in seen:
                seen.add(edge)
                edges.append(edge)
    edges.sort()
    return edges


def _join_lines(lines: list[str]) -> list[str]:
    return lines + [""]


def _section(title: str, body: list[str]) -> list[str]:
    return [title, ""] + body + [""]


def _table(headers: list[str], rows: list[list[str]]) -> str:
    head = "| " + " | ".join(headers) + " |"
    sep = "| " + " | ".join(["---"] * len(headers)) + " |"
    body = "\n".join("| " + " | ".join(row) + " |" for row in rows)
    return "\n".join([head, sep, body]).rstrip() + "\n"


def _system_overview(model: dict[str, Any]) -> list[str]:
    controllers = _controllers(model)
    services = _services(model)
    repositories = _repositories(model)

    lines = ["## 1. System Overview", "", "### High-Level Diagram", "", MERMAID_FENCE]
    lines.extend(
        [
            "graph TB",
            '    Client["Client Applications"]',
            '',
            '    subgraph API["API Layer"]',
        ]
    )
    if controllers:
        for controller in controllers:
            lines.append(f'        {_safe_id(_text(controller.get("name"), "Controller"))}["{_text(controller.get("name"), "Controller")}"]')
    else:
        lines.append('        RC["REST Controllers"]')
    lines.extend(['    end', '', '    subgraph BUSINESS["Business Logic"]'])
    if services:
        for service in services:
            lines.append(f'        {_safe_id(_text(service.get("name"), "Service"))}["{_text(service.get("name"), "Service")}"]')
    else:
        lines.append('        Services["Services"]')
    lines.extend(['    end', '', '    subgraph DATA["Data Access"]'])
    if repositories:
        for repository in repositories:
            lines.append(f'        {_safe_id(_text(repository.get("name"), "Repository"))}["{_text(repository.get("name"), "Repository")}"]')
    else:
        lines.append('        Repositories["Repositories"]')
    lines.extend(['        ORM["JPA/Hibernate"]', '    end', '', '    subgraph STORAGE["Storage"]', '        DB["PostgreSQL"]', '        Cache["Redis"]', '    end', '', '    Client --> RC' if not controllers else '    Client --> ' + _safe_id(_text(controllers[0].get("name"), "Controller"))])
    for controller in controllers[1:]:
        lines.append(f'    Client --> {_safe_id(_text(controller.get("name"), "Controller"))}')
    for controller in controllers:
        lines.append(f'    {_safe_id(_text(controller.get("name"), "Controller"))} --> {_safe_id(_text(services[0].get("name"), "Services"))}' if services else '    RC --> Services')
    for service in services:
        target = _safe_id(_text(repositories[0].get("name"), "Repositories")) if repositories else 'Repositories'
        lines.append(f'    {_safe_id(_text(service.get("name"), "Services"))} --> {target}')
    for repository in repositories:
        lines.append(f'    {_safe_id(_text(repository.get("name"), "Repositories"))} --> ORM')
    lines.extend(['    ORM --> DB', '    ORM --> Cache'])
    lines.extend(['    style Client fill:#e3f2fd', '    style RC fill:#fff3e0', '    style Services fill:#f3e5f5', '    style Repositories fill:#e8f5e9', '    style ORM fill:#fce4ec', '    style DB fill:#fff9c4', '    style Cache fill:#ffccbc', '```', ''])
    return lines


def _layered_architecture(model: dict[str, Any]) -> list[str]:
    controllers = _controllers(model)
    services = _services(model)
    repositories = _repositories(model)
    dtos = _dtos(model)

    body = [
        "### REST Controller Layer",
        "- Purpose: Handle HTTP requests/responses",
        "- Responsibility: Input validation, error handling",
        f"- Controllers: {_name_list(controllers, 'None detected')}",
        "",
        "### Service Layer",
        "- Purpose: Business logic implementation",
        "- Responsibility: Data processing, validation",
        f"- Services: {_name_list(services, 'None detected')}",
        "",
        "### Data Access Layer",
        "- Purpose: Database communication",
        "- Responsibility: CRUD operations, queries",
        f"- Repositories: {_name_list(repositories, 'None detected')}",
        "",
        "### DTOs Layer",
        "- Purpose: Data transfer between layers",
        f"- Classes: {_name_list(dtos, 'None detected')}",
    ]
    return _section("## 2. Layered Architecture", body)


def _component_interactions(model: dict[str, Any]) -> list[str]:
    lines = ["## 3. Component Interactions", "", "### Component Diagram", "", MERMAID_FENCE]
    lines.extend(
        [
            "graph LR",
            "    API[API Controllers]",
            "    SVC[Services]",
            "    REPO[Repositories]",
            "    ENT[Entities]",
            "    EXT[External APIs]",
            "",
            "    API -->|uses| SVC",
            "    SVC -->|uses| REPO",
            "    REPO -->|maps| ENT",
            "    SVC -.->|calls| EXT",
            "",
            "    style API fill:#fff3e0",
            "    style SVC fill:#f3e5f5",
            "    style REPO fill:#e8f5e9",
            "    style ENT fill:#fce4ec",
            "    style EXT fill:#ffccbc",
            "```",
            "",
        ]
    )
    lines.append("### Runtime Relationships")
    lines.append("")
    calls = _calls(model)
    if calls:
        for rel in calls:
            source = _text(rel.get("from"), "")
            target = _text(rel.get("to"), "")
            if source and target:
                lines.append(f"- {source} -> {target}")
    else:
        lines.append("- _No relationships detected._")
    lines.append("")
    return lines


def _data_model(model: dict[str, Any]) -> list[str]:
    repositories = _repositories(model)
    dtos = _dtos(model)

    lines = ["## 4. Data Model", "", "### Entity Relationships", "", MERMAID_FENCE, "erDiagram"]
    if repositories:
        for repository in repositories:
            entity = _text(repository.get("name"), "Repository").removesuffix("Repository") or "Entity"
            lines.append(f"    {_safe_id(entity.upper())} {{")
            lines.append("        long id PK")
            lines.append(f"        string name \"{_text(repository.get('name'), 'Repository')}\"")
            lines.append("    }")
    else:
        lines.append("    ENTITY_NOT_CAPTURED {")
        lines.append("        string note \"No entity metadata captured\"")
        lines.append("    }")
    if len(repositories) > 1:
        first = _safe_id((_text(repositories[0].get("name"), "Entity").removesuffix("Repository") or "Entity").upper())
        for repository in repositories[1:]:
            second = _safe_id((_text(repository.get("name"), "Entity").removesuffix("Repository") or "Entity").upper())
            lines.append(f"    {first} ||--o{{ {second} : related")
    lines.extend(["```", "", "### Entity Descriptions", ""])
    if repositories:
        for repository in repositories:
            name = _text(repository.get("name"), "Repository")
            entity = name.removesuffix("Repository") or name
            lines.extend([f"**{entity} Entity**", "- Fields: id, ...", "- Relations: Derived from repository and service calls", "- Indexes: Not captured", ""])
    elif dtos:
        for dto in dtos:
            name = _text(dto.get("name"), "DTO")
            lines.extend([f"**{name} DTO**", "- Fields: Not captured", "- Relations: Transfer object", "- Indexes: Not applicable", ""])
    else:
        lines.extend([f"- {NOT_CAPTURED}", ""])
    return lines


def _module_dependencies(model: dict[str, Any]) -> list[str]:
    module_entities = _module_entities(model)
    if not module_entities:
        return [
            "## 5. Module Dependencies",
            "",
            "No module boundaries were inferred from the current model.",
            "",
        ]

    module_by_entity = {entity: module_key for module_key, entities in module_entities.items() for entity in entities}
    module_edges = _module_relations(model, module_by_entity)
    lines = ["## 5. Module Dependencies", "", MERMAID_FENCE]
    lines.append("graph TB")
    for module_key, entities in sorted(module_entities.items()):
        label = _module_label(module_key)
        safe_name = _safe_id(label)
        lines.append(f'    {safe_name}["{label} Module"]')
        lines.append(f"    %% {label}: {', '.join(sorted(entities))}")
    lines.append("")
    if module_edges:
        for source_module, target_module in module_edges:
            lines.append(f"    {_safe_id(_module_label(source_module))} --> {_safe_id(_module_label(target_module))}")
    lines.extend(["", "```", ""])
    lines.append("- Modules are inferred from source paths and package segments. Review the generated grouping against your actual bounded contexts.")
    lines.append("- Detected modules: " + ", ".join(_module_label(module_key) for module_key in sorted(module_entities)))
    lines.append("")
    return lines


def _design_patterns(model: dict[str, Any]) -> list[str]:
    return _section(
        "## 6. Design Patterns",
        [
            "**MVC Pattern**: Controllers - Services - Repositories",
            "**DTO Pattern**: Transfer objects between layers",
            "**Dependency Injection**: Spring's @Autowired",
            "**Repository Pattern**: Database abstraction",
            "**Service Locator**: Centralized service access",
        ],
    )


def _technology_stack(model: dict[str, Any]) -> list[str]:
    detection = _detection(model)
    language = _text((detection.get("language") or {}).get("name"), "Java")
    build_tool = _text((detection.get("build_tool") or {}).get("name"), "Maven") if isinstance(detection.get("build_tool"), dict) else "Maven"
    frameworks = _name_list(_as_list(detection.get("frameworks", [])), "Spring Boot")

    body = [
        "### Framework Layer",
        f"- {frameworks}: Main framework",
        "- Spring MVC: REST controller support",
        "- Spring Data JPA: Database abstraction",
        "",
        "### Database Layer",
        "- PostgreSQL: Primary datastore",
        "- JPA/Hibernate: ORM",
        "- Redis: Caching",
        "",
        "### Security Layer",
        "- Spring Security: Authentication/authorization",
        "- JWT: Token-based auth",
        "- BCrypt: Password hashing",
        "",
        f"Detected stack hints: {language}, {build_tool}",
    ]
    return _section("## 7. Technology Stack Details", body)


def _cross_cutting(model: dict[str, Any]) -> list[str]:
    return _section(
        "## 8. Cross-Cutting Concerns",
        [
            "### Logging",
            "- SLF4J + Logback",
            "- Level: INFO (DEBUG in dev)",
            "",
            "### Exception Handling",
            "- Global exception handler",
            "- Custom exceptions: Not captured in current static model",
            "",
            "### Caching Strategy",
            "- User objects cached",
            "- Product search cached",
            "- Cache TTL: 1 hour",
            "",
            "### Performance Optimization",
            "- Database connection pooling",
            "- Query optimization with indexes",
            "- Caching layer",
            "- Async processing (where applicable)",
        ],
    )


def _scalability(model: dict[str, Any]) -> list[str]:
    return _section(
        "## 9. Scalability Considerations",
        [
            "### Vertical Scaling",
            "- Increase JVM heap size",
            "- Use connection pooling",
            "",
            "### Horizontal Scaling",
            "- Stateless services",
            "- Centralized caching (Redis)",
            "- Load balancer ready",
            "",
            "### Database Scaling",
            "- Indexes on frequently queried fields",
            "- Partitioning strategy for large tables",
            "- Read replicas for reports",
        ],
    )


def _security_architecture(model: dict[str, Any]) -> list[str]:
    return _section(
        "## 10. Security Architecture",
        [
            "### Authentication Flow",
            "1. User sends credentials",
            "2. Server validates (BCrypt)",
            "3. JWT token generated",
            "4. Client uses token in Authorization header",
            "",
            "### Authorization",
            "- Role-based access control (RBAC)",
            "- Method-level security",
            "- Protected endpoints: Admin operations",
            "",
            "### Data Security",
            "- HTTPS only",
            "- Sensitive fields encrypted",
            "- SQL injection prevention (parameterized queries)",
            "- CSRF protection",
        ],
    )


@dataclass(frozen=True, slots=True)
class ArchitectureExporter:
    """Exporta documentación de arquitectura detallada."""

    def export(self, model: dict[str, Any]) -> str:
        lines: list[str] = [
            "# Project Architecture",
            "",
            f"**Generated by APKG v{APKG_VERSION} on {_generated_at(model)}**",
            "",
            "---",
            "",
        ]
        lines.extend(_section("## 1. System Overview", _system_overview(model)[1:]))
        lines.extend(_layered_architecture(model))
        lines.extend(_component_interactions(model))
        lines.extend(_data_model(model))
        lines.extend(_module_dependencies(model))
        lines.extend(_design_patterns(model))
        lines.extend(_technology_stack(model))
        lines.extend(_cross_cutting(model))
        lines.extend(_scalability(model))
        lines.extend(_security_architecture(model))
        return "\n".join(lines).rstrip() + "\n"
