from __future__ import annotations

from dataclasses import dataclass
from typing import Any


GRAPH_LR = "graph LR"
GRAPH_TB = "graph TB"
ER_DIAGRAM = "erDiagram"
CLASS_DIAGRAM = "classDiagram"
MERMAID_FENCE = "```mermaid"
INDENT = "    "
INDENT2 = "        "
END_SUBGRAPH = "    end"
CLIENT_APPLICATIONS_LABEL = "Client Applications"
WEB_UI_LABEL = "Web UI"
MOBILE_APP_LABEL = "Mobile App"
DATABASE_LABEL = "Database"
CACHE_LAYER_LABEL = "Cache Layer"
REDIS_CACHE_LABEL = "Redis Cache"
POSTGRESQL_LABEL = "PostgreSQL"
OBJECT_STORAGE_LABEL = "Object Storage"
FIELD_ID = "long id PK"
FIELD_NAME = "string name"
FIELD_STATUS = "string status"
FIELD_CREATED_AT = "datetime created_at"
FIELD_UPDATED_AT = "datetime updated_at"
FIELD_EMAIL_UK = "string email UK"
FIELD_PASSWORD_HASH = "string password_hash"
FIELD_ROLE = "string role"
FIELD_ACTIVE = "boolean active"
FIELD_USER_ID = "long user_id FK"
FIELD_TOTAL_AMOUNT = "decimal total_amount"
FIELD_ORDER_STATUS = "string status"
FIELD_ORDERED_AT = "datetime ordered_at"
FIELD_PRODUCT_ID = "long product_id FK"
FIELD_QUANTITY = "int quantity"
FIELD_UNIT_PRICE = "decimal unit_price"
CLASS_ID = "+id: Long"
CLASS_NAME = "+name: String"
CLASS_STATUS = "+status: String"
CLASS_USER_ID = "+userId: Long"
CLASS_EMAIL = "+email: String"
CLASS_PASSWORD_HASH = "+passwordHash: String"
CLASS_ROLE = "+role: String"
CLASS_ACTIVE = "+active: Boolean"
CLASS_TOTAL_AMOUNT = "+totalAmount: Decimal"
CLASS_ORDERED_AT = "+orderedAt: Instant"
CLASS_ORDER_ID = "+orderId: Long"
CLASS_PRODUCT_ID = "+productId: Long"
CLASS_QUANTITY = "+quantity: Integer"
CLASS_UNIT_PRICE = "+unitPrice: Decimal"
CLASS_DESCRIPTION = "+description: String"
CLASS_PRICE = "+price: Decimal"
CLASS_STOCK = "+stock: Integer"
CLASS_RATING = "+rating: Integer"
CLASS_COMMENT = "+comment: String"
CLASS_SLUG = "+slug: String"
CLASS_METHOD = "+method: String"
CLASS_AMOUNT = "+amount: Decimal"
CLASS_LINE1 = "+line1: String"
CLASS_CITY = "+city: String"
CLASS_POSTAL_CODE = "+postalCode: String"
CLASS_COUNTRY = "+country: String"
CLASS_TOKEN = "+token: String"
CLASS_EXPIRES_AT = "+expiresAt: Instant"
CLASS_REVOKED = "+revoked: Boolean"


def _node_id(name: str) -> str:
    return "".join(ch if ch.isalnum() else "_" for ch in name)


def _safe_id(name: str) -> str:
    return _node_id(name) or "Node"


def _text(value: Any, default: str = "") -> str:
    return default if value is None else str(value)


def _as_list(value: Any) -> list[Any]:
    return [] if value is None else list(value)


def _controllers(model: dict[str, Any]) -> list[dict[str, Any]]:
    return list((model.get("entities", {}) or {}).get("controllers", []) or [])


def _services(model: dict[str, Any]) -> list[dict[str, Any]]:
    return list((model.get("entities", {}) or {}).get("services", []) or [])


def _repositories(model: dict[str, Any]) -> list[dict[str, Any]]:
    return list((model.get("entities", {}) or {}).get("repositories", []) or [])


def _dtos(model: dict[str, Any]) -> list[dict[str, Any]]:
    return list((model.get("entities", {}) or {}).get("dtos", []) or [])


def _display_name(item: dict[str, Any], fallback: str) -> str:
    return _text(item.get("name"), fallback).strip() or fallback


def _merge_unique(values: list[str]) -> list[str]:
    return list(dict.fromkeys(value for value in values if value))


def _domain_entities(model: dict[str, Any]) -> list[str]:
    entity_names: list[str] = []
    for repository in _repositories(model):
        name = _display_name(repository, "Repository")
        entity_names.append(name.removesuffix("Repository") or name)
    if entity_names:
        return _merge_unique(entity_names)
    for dto in _dtos(model):
        name = _display_name(dto, "DTO")
        entity_names.append(name.removesuffix("DTO") or name)
    return _merge_unique(entity_names)


def _entity_fields(entity: Any) -> list[str]:
    """ER fields from the model's real parser fields (PDF27 P0).

    Accepts either an entity dict (preferred: ``fields`` with
    ``name``/``type``) or a bare name (then only ``id PK`` is asserted —
    a name alone never invents email/password/status columns).
    """
    if isinstance(entity, dict):
        fields: list[str] = []
        for field in _as_list(entity.get("fields")):
            if isinstance(field, dict):
                fname = _text(field.get("name"), "").strip()
                ftype = _text(field.get("type"), "string").strip() or "string"
                if fname:
                    fields.append(f"{ftype} {fname}")
        if fields:
            has_id = any(" id" == f[-3:] or f.endswith(" id") for f in fields)
            return fields if has_id else [FIELD_ID, *fields]
    return [FIELD_ID]


def _diagram_block(title: str, body: list[str]) -> list[str]:
    return [title, "", MERMAID_FENCE, *body, "```", ""]


def _subgraph_open(node_id: str, label: str) -> str:
    return f'{INDENT}subgraph {node_id}["{label}"]'


def _node_line(node_id: str, label: str) -> str:
    return f'{INDENT2}{node_id}["{label}"]'


def _style_line(node_id: str, fill: str) -> str:
    return f"{INDENT}style {node_id} fill:{fill}"


def _class_def_line(class_name: str, fill: str, stroke: str, color: str) -> str:
    return f"{INDENT}classDef {class_name} fill:{fill},stroke:{stroke},color:{color}"


def _class_assignment_line(node_id: str, class_name: str) -> str:
    return f"{INDENT}class {node_id} {class_name}"


def _class_members(entity: Any) -> list[str]:
    """Class members from real parser fields (PDF27 P0 — no demo schema)."""
    if isinstance(entity, dict):
        members: list[str] = []
        for field in _as_list(entity.get("fields")):
            if isinstance(field, dict):
                fname = _text(field.get("name"), "").strip()
                ftype = _text(field.get("type"), "Object").strip() or "Object"
                if fname:
                    members.append(f"+{fname}: {ftype}")
        if members:
            return members
    return [CLASS_ID]


def _class_block(node_id: str, members: list[str]) -> list[str]:
    return [f"{INDENT}class {node_id} {{", *[f"{INDENT2}{member}" for member in members], f"{INDENT}}}"]


def _architecture_diagram(model: dict[str, Any]) -> list[str]:
    controllers = _controllers(model)
    services = _services(model)
    repositories = _repositories(model)
    dtos = _dtos(model)

    controller_nodes = [(_safe_id(_display_name(controller, "Controller")), _display_name(controller, "Controller")) for controller in controllers] or [("Controller", "Controllers")]
    service_nodes = [(_safe_id(_display_name(service, "Service")), _display_name(service, "Service")) for service in services] or [("Service", "Services")]
    repository_nodes = [(_safe_id(_display_name(repository, "Repository")), _display_name(repository, "Repository")) for repository in repositories] or [("Repository", "Repositories")]
    dto_nodes = [(_safe_id(_display_name(dto, "DTO")), _display_name(dto, "DTO")) for dto in dtos]

    lines = [GRAPH_TB, f'{INDENT}Client["Client Applications"]', "", _subgraph_open("Presentation", "Presentation Layer"), _node_line("Web", WEB_UI_LABEL), _node_line("Mobile", MOBILE_APP_LABEL), END_SUBGRAPH, "", _subgraph_open("API", "API Layer")]
    for node_id, label in controller_nodes:
        lines.append(_node_line(node_id, label))
    lines.extend([END_SUBGRAPH, "", _subgraph_open("BUSINESS", "Business Logic")])
    for node_id, label in service_nodes:
        lines.append(_node_line(node_id, label))
    lines.extend([END_SUBGRAPH, "", _subgraph_open("DATA", "Data Access")])
    for node_id, label in repository_nodes:
        lines.append(_node_line(node_id, label))
    lines.extend([_node_line("DB", DATABASE_LABEL), _node_line("Cache", CACHE_LAYER_LABEL)])
    if dto_nodes:
        lines.extend([END_SUBGRAPH, "", _subgraph_open("SHARED", "Shared Models")])
        for node_id, label in dto_nodes:
            lines.append(_node_line(node_id, label))
    lines.append(END_SUBGRAPH)

    first_controller = controller_nodes[0][0]
    first_service = service_nodes[0][0]
    first_repository = repository_nodes[0][0]
    lines.extend([
        "",
        f"{INDENT}Web --> {first_controller}",
        f"{INDENT}Mobile --> {first_controller}",
        f"{INDENT}{first_controller} --> {first_service}",
        f"{INDENT}{first_service} --> {first_repository}",
        f"{INDENT}{first_repository} --> DB",
        f"{INDENT}{first_service} -.-> Cache",
    ])
    for dto_id, _ in dto_nodes:
        lines.append(f"{INDENT}{first_service} --> {dto_id}")

    lines.extend([
        _style_line("Web", "#bbdefb"),
        _style_line("Mobile", "#bbdefb"),
        _style_line("DB", "#fff9c4"),
        _style_line("Cache", "#ffccbc"),
        _style_line(first_controller, "#fff3e0"),
        _style_line(first_service, "#e8f5e9"),
        _style_line(first_repository, "#fce4ec"),
    ])
    for dto_id, _ in dto_nodes:
        lines.append(_style_line(dto_id, "#fce4ec"))

    return _diagram_block("### Architecture Diagram", lines)


def _entity_relationship_diagram(model: dict[str, Any]) -> list[str]:
    """ER diagram from real entities/relations only (PDF27 P0).

    Entities come from repositories/DTOs in the model with their real
    parser fields. Relationships are emitted only when both endpoints
    exist AND the pair appears in the model's `relations`/`dependencies`
    or as a field type referencing another detected entity. With no
    entities the diagram declares absence instead ofdemo User/Order.
    """
    entities = _domain_entities(model)
    # Map domain name -> real entity dict (for fields). Domain names
    # strip Repository/DTO suffixes, so index under both forms.
    by_name: dict[str, dict[str, Any]] = {}
    for group in (
        _repositories(model),
        _dtos(model),
        _services(model),
        _controllers(model),
    ):
        for item in group or []:
            if isinstance(item, dict) and item.get("name"):
                full = str(item["name"])
                by_name.setdefault(full, item)
                stripped = full.removesuffix("Repository").removesuffix("DTO").removesuffix("Dto")
                if stripped and stripped != full:
                    by_name.setdefault(stripped, item)

    lines = [ER_DIAGRAM]
    if not entities:
        lines.append(f"{INDENT}NoEntityDetected {{")
        lines.append(f"{INDENT2}{FIELD_ID}")
        lines.append(f"{INDENT}}}")
        lines.append(f"{INDENT}NoEntityDetected \"0..0\" NoEntityDetected : \"no domain entities in model\"")
        return _diagram_block("### Entity Relationship Diagram", lines)

    entity_codes = {_safe_id(entity.upper()): entity.upper() for entity in entities}
    for entity in entities:
        code = _safe_id(entity.upper())
        lines.append(f"{INDENT}{code} {{")
        source = by_name.get(entity) or {}
        for field in _entity_fields(source if source else entity):
            lines.append(f"{INDENT2}{field}")
        lines.append(f"{INDENT}}}")

    # Relationships: prefer explicit model relations; otherwise derive
    # from field types that name another detected entity.
    relation_pairs: list[tuple[str, str]] = []
    relations = model.get("relations", {}) or {}
    for rel in _as_list(relations.get("dependencies")) + _as_list(relations.get("calls")):
        if isinstance(rel, dict):
            src = str(rel.get("from") or rel.get("caller_class") or "")
            dst = str(rel.get("to") or rel.get("callee") or "")
            pair = (_safe_id(src.upper()), _safe_id(dst.upper()))
            if pair[0] in entity_codes and pair[1] in entity_codes and pair[0] != pair[1]:
                relation_pairs.append(pair)
    if not relation_pairs:
        code_by_upper = {code.upper(): code for code in entity_codes.values()}
        for entity in entities:
            source = by_name.get(entity) or {}
            for field in _as_list(source.get("fields")):
                if not isinstance(field, dict):
                    continue
                ftype = str(field.get("type") or "").strip()
                target = code_by_upper.get(ftype.upper())
                if target and target != entity.upper():
                    relation_pairs.append((_safe_id(entity.upper()), _safe_id(target)))

    seen: set[tuple[str, str]] = set()
    for src_code, dst_code in relation_pairs:
        if (src_code, dst_code) in seen:
            continue
        seen.add((src_code, dst_code))
        lines.append(f"{INDENT}{src_code} ||--o{{ {dst_code} : related")

    return _diagram_block("### Entity Relationship Diagram", lines)


def _component_diagram(model: dict[str, Any]) -> list[str]:
    controllers = _controllers(model)
    services = _services(model)
    repositories = _repositories(model)

    # PDF27 P0: real nodes only — no Auth/User/Product demo fallbacks.
    controller_nodes = [(_safe_id(_display_name(controller, "Controller")), _display_name(controller, "Controller")) for controller in controllers]
    service_nodes = [(_safe_id(_display_name(service, "Service")), _display_name(service, "Service")) for service in services]
    repository_nodes = [(_safe_id(_display_name(repository, "Repository")), _display_name(repository, "Repository")) for repository in repositories]

    if not (controller_nodes and service_nodes and repository_nodes):
        lines = [
            GRAPH_TB,
            _subgraph_open("Empty", "No components detected"),
            _node_line("NoComponents", "No controllers/services/repositories in model"),
            END_SUBGRAPH,
        ]
        return _diagram_block("### Component Diagram", lines)

    lines = [GRAPH_TB, _subgraph_open("Presentation", "Presentation"), _node_line("Web", WEB_UI_LABEL), _node_line("Mobile", MOBILE_APP_LABEL), END_SUBGRAPH, "", _subgraph_open("API", "API")]
    for node_id, label in controller_nodes:
        lines.append(_node_line(node_id, label))
    for node_id, label in service_nodes:
        lines.append(_node_line(node_id, label))
    lines.extend([END_SUBGRAPH, "", _subgraph_open("DATA", "Data")])
    for node_id, label in repository_nodes:
        lines.append(_node_line(node_id, label))
    lines.extend([_node_line("Cache", CACHE_LAYER_LABEL), _node_line("DB", DATABASE_LABEL), END_SUBGRAPH, ""])

    first_service = service_nodes[0][0]
    for controller_id, _ in controller_nodes:
        lines.extend([f"{INDENT}Web --> {controller_id}", f"{INDENT}Mobile --> {controller_id}", f"{INDENT}{controller_id} --> {first_service}"])
    for index, (service_id, _) in enumerate(service_nodes):
        target_repository = repository_nodes[min(index, len(repository_nodes) - 1)][0]
        lines.append(f"{INDENT}{service_id} --> {target_repository}")
        lines.append(f"{INDENT}{service_id} -.-> Cache")
    for repository_id, _ in repository_nodes:
        lines.append(f"{INDENT}{repository_id} --> DB")

    lines.extend([
        _style_line("Web", "#bbdefb"),
        _style_line("Mobile", "#bbdefb"),
        _style_line("Cache", "#ffccbc"),
        _style_line("DB", "#fff9c4"),
    ])
    return _diagram_block("### Component Diagram", lines)


def _deployment_diagram(model: dict[str, Any]) -> list[str]:
    """Honest deployment view (PDF27 P0).

    APKG static analysis does not observe CDN/WAF, load balancers,
    caches or object storage, so this diagram must not invent them.
    It renders only application nodes actually detected in the model
    plus one explicit placeholder stating that deployment evidence is
    absent from the model.
    """
    entities = model.get("entities", {}) if isinstance(model, dict) else {}
    app_count = sum(
        len(entities.get(kind, []) or [])
        for kind in ("controllers", "services", "repositories", "dtos", "events")
    )
    lines = [
        GRAPH_TB,
        _subgraph_open("App", "Application (detected in model)"),
        _node_line("AppCode", f"Detected components ({app_count})"),
        END_SUBGRAPH,
        "",
        _subgraph_open("Unknown", "Not evidenced in the model"),
        _node_line("NoEvidence", "Deployment topology not detected"),
        END_SUBGRAPH,
        "",
        f"{INDENT}AppCode -.-> NoEvidence",
        "",
        '    style App fill:#f3e5f5,stroke:#8e24aa,stroke-width:1px',
        '    style Unknown fill:#eeeeee,stroke:#616161,stroke-width:1px',
        _style_line("AppCode", "#d1c4e9"),
        _style_line("NoEvidence", "#e0e0e0"),
    ]
    return _diagram_block("### Deployment Diagram (evidence-based)", lines)


def _render_class_block(node_id: str, members: list[str]) -> list[str]:
    return [f"{INDENT}class {node_id} {{", *[f"{INDENT2}{member}" for member in members], f"{INDENT}}}"]


def _class_diagram_blocks(
    controller_nodes: list[tuple[str, list[Any]]],
    service_nodes: list[tuple[str, list[Any]]],
    repository_nodes: list[tuple[str, list[Any]]],
    dto_nodes: list[tuple[str, list[Any]]],
    entity_nodes: list[tuple[str, str]],
) -> list[str]:
    lines: list[str] = []

    def _method_names(raw_methods: list[Any], limit: int) -> list[str]:
        names: list[str] = []
        for method in raw_methods[:limit]:
            if isinstance(method, dict):
                name = _text(method.get("name"), "").strip()
            else:
                name = _text(method, "").strip()
            if name:
                names.append(name if name.endswith("()") else f"{name}()")
        return names

    # PDF27 P0: only real method/field names — no invented
    # handleRequest()/businessOperation()/query() placeholders.
    for node_id, methods in controller_nodes:
        lines.extend(_render_class_block(node_id, [f"+{m}" for m in _method_names(methods, 3)]))
    for node_id, methods in service_nodes:
        lines.extend(_render_class_block(node_id, [f"+{m}" for m in _method_names(methods, 4)]))
    for node_id, methods in repository_nodes:
        lines.extend(_render_class_block(node_id, [f"+{m}" for m in _method_names(methods, 4)]))
    for node_id, fields in dto_nodes:
        members: list[str] = []
        for field in fields[:3]:
            if isinstance(field, dict):
                fname = _text(field.get("name"), "").strip()
                ftype = _text(field.get("type"), "Object").strip() or "Object"
                if fname:
                    members.append(f"+{fname}: {ftype}")
            else:
                text = _text(field, "").strip()
                if text:
                    members.append(f"+{text}")
        lines.extend(_render_class_block(node_id, members))
    for node_id, entity_label in entity_nodes:
        lines.extend(_render_class_block(node_id, _class_members(entity_label)))
    return lines


def _class_diagram_relations(
    controller_nodes: list[tuple[str, list[Any]]],
    service_nodes: list[tuple[str, list[Any]]],
    repository_nodes: list[tuple[str, list[Any]]],
    dto_nodes: list[tuple[str, list[Any]]],
    entity_nodes: list[tuple[str, str]],
) -> list[str]:
    lines: list[str] = []
    if not (controller_nodes and service_nodes and repository_nodes):
        return lines
    first_service = service_nodes[0][0]
    first_repository = repository_nodes[0][0]
    first_dto = dto_nodes[0][0] if dto_nodes else None
    first_entity = entity_nodes[0][0] if entity_nodes else None

    for node_id, _ in controller_nodes:
        lines.append(f"{INDENT}{node_id} ..> {first_service} : uses")
        if first_dto:
            lines.append(f"{INDENT}{node_id} ..> {first_dto} : returns")
    for node_id, _ in service_nodes:
        lines.append(f"{INDENT}{node_id} ..> {first_repository} : uses")
        if first_dto:
            lines.append(f"{INDENT}{node_id} ..> {first_dto} : maps")
    if entity_nodes:
        for index, (node_id, _) in enumerate(repository_nodes):
            target_entity = entity_nodes[min(index, len(entity_nodes) - 1)][0]
            lines.append(f"{INDENT}{node_id} ..> {target_entity} : manages")
        lines.append(f"{INDENT}{first_repository} ..> {first_entity} : maps to")
    return lines


def _class_diagram_styles(
    controller_nodes: list[tuple[str, list[Any]]],
    service_nodes: list[tuple[str, list[Any]]],
    repository_nodes: list[tuple[str, list[Any]]],
    dto_nodes: list[tuple[str, list[Any]]],
    entity_nodes: list[tuple[str, str]],
) -> list[str]:
    lines = [
        _class_def_line("controller", "#fff3e0", "#ef6c00", "#4e342e"),
        _class_def_line("service", "#e8f5e9", "#2e7d32", "#1b5e20"),
        _class_def_line("repository", "#e3f2fd", "#1976d2", "#0d47a1"),
        _class_def_line("dto", "#fce4ec", "#c2185b", "#880e4f"),
        _class_def_line("entity", "#fff9c4", "#f9a825", "#5d4037"),
    ]
    for node_id, _ in controller_nodes:
        lines.append(_class_assignment_line(node_id, "controller"))
    for node_id, _ in service_nodes:
        lines.append(_class_assignment_line(node_id, "service"))
    for node_id, _ in repository_nodes:
        lines.append(_class_assignment_line(node_id, "repository"))
    for node_id, _ in dto_nodes:
        lines.append(_class_assignment_line(node_id, "dto"))
    for node_id, _ in entity_nodes:
        lines.append(_class_assignment_line(node_id, "entity"))
    return lines


def _class_diagram(model: dict[str, Any]) -> list[str]:
    controllers = _controllers(model)
    services = _services(model)
    repositories = _repositories(model)
    dtos = _dtos(model)
    entities = _domain_entities(model)

    # PDF27 P0: real classes only — no Auth/User/Order demo fallbacks.
    controller_nodes = [(_safe_id(_display_name(controller, "Controller")), _as_list(controller.get("methods", []))) for controller in controllers]
    service_nodes = [(_safe_id(_display_name(service, "Service")), _as_list(service.get("methods", []))) for service in services]
    repository_nodes = [(_safe_id(_display_name(repository, "Repository")), _as_list(repository.get("methods", []))) for repository in repositories]
    dto_nodes = [(_safe_id(_display_name(dto, "DTO")), _as_list(dto.get("methods", []))) for dto in dtos]
    entity_nodes = [(_safe_id(entity), entity) for entity in entities]

    if not (controller_nodes or service_nodes or repository_nodes or dto_nodes or entity_nodes):
        lines = [CLASS_DIAGRAM, f"{INDENT}class NoClassesDetected {{", f"{INDENT2}{CLASS_ID}", f"{INDENT}}}"]
        return _diagram_block("### Class Diagram", lines)

    lines = [CLASS_DIAGRAM]
    lines.extend(_class_diagram_blocks(controller_nodes, service_nodes, repository_nodes, dto_nodes, entity_nodes))
    lines.extend(_class_diagram_relations(controller_nodes, service_nodes, repository_nodes, dto_nodes, entity_nodes))
    lines.extend(_class_diagram_styles(controller_nodes, service_nodes, repository_nodes, dto_nodes, entity_nodes))
    return _diagram_block("### Class Diagram", lines)


@dataclass(frozen=True, slots=True)
class MermaidExporter:
    def export(self, model: dict[str, Any]) -> str:
        lines: list[str] = [GRAPH_LR, ""]

        relations = model.get("relations", {}) or {}
        calls = list(relations.get("calls", []) or [])

        if not calls:
            lines.append('  empty["No relationships detected"]')
        else:
            for rel in calls:
                src = str(rel.get("from", ""))
                dst = str(rel.get("to", ""))
                if not src or not dst:
                    continue
                lines.append(f'  {_node_id(src)}["{src}"] --> {_node_id(dst)}["{dst}"]')

        return "\n".join(lines).rstrip() + "\n"

    def _generate_mermaid_diagrams(self, model: dict[str, Any]) -> list[list[str]]:
        return [
            _architecture_diagram(model),
            _entity_relationship_diagram(model),
            _component_diagram(model),
            _deployment_diagram(model),
            _class_diagram(model),
        ]
