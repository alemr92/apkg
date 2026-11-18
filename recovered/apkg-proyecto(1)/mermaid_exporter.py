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


def _entity_fields(entity_name: str) -> list[str]:
    key = entity_name.upper()
    fields = [FIELD_ID]
    if key == "USER":
        fields.extend([FIELD_EMAIL_UK, FIELD_PASSWORD_HASH, FIELD_NAME, FIELD_ROLE, FIELD_ACTIVE])
    elif key == "ORDER":
        fields.extend([FIELD_USER_ID, FIELD_TOTAL_AMOUNT, FIELD_ORDER_STATUS, FIELD_ORDERED_AT])
    elif key == "ORDER_ITEM":
        fields.extend(["long order_id FK", FIELD_PRODUCT_ID, FIELD_QUANTITY, FIELD_UNIT_PRICE])
    elif key == "PRODUCT":
        fields.extend([FIELD_NAME, "text description", "decimal price", "long category_id FK", "int stock"])
    elif key == "REVIEW":
        fields.extend([FIELD_USER_ID, FIELD_PRODUCT_ID, "int rating", "text comment"])
    elif key == "CATEGORY":
        fields.extend([FIELD_NAME, "string slug", FIELD_ACTIVE])
    elif key == "PAYMENT":
        fields.extend(["long order_id FK", "decimal amount", "string method", FIELD_ORDER_STATUS])
    elif key == "ADDRESS":
        fields.extend([FIELD_USER_ID, "string line1", "string city", "string postal_code", "string country"])
    elif key == "SESSION":
        fields.extend([FIELD_USER_ID, "string token", "datetime expires_at", "boolean revoked"])
    elif key == "ROLE":
        fields.extend(["string code UK", "string label", FIELD_ACTIVE])
    elif key == "PERMISSION":
        fields.extend(["string code UK", "string description"])
    else:
        fields.extend([FIELD_NAME, FIELD_STATUS, FIELD_CREATED_AT, FIELD_UPDATED_AT])
    return fields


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


def _class_members(entity_name: str) -> list[str]:
    key = entity_name.upper()
    if key == "USER":
        return [CLASS_ID, CLASS_EMAIL, CLASS_PASSWORD_HASH, CLASS_NAME, CLASS_ROLE, CLASS_ACTIVE]
    if key == "ORDER":
        return [CLASS_ID, CLASS_USER_ID, CLASS_TOTAL_AMOUNT, CLASS_STATUS, CLASS_ORDERED_AT]
    if key == "ORDER_ITEM":
        return [CLASS_ID, CLASS_ORDER_ID, CLASS_PRODUCT_ID, CLASS_QUANTITY, CLASS_UNIT_PRICE]
    if key == "PRODUCT":
        return [CLASS_ID, CLASS_NAME, CLASS_DESCRIPTION, CLASS_PRICE, CLASS_STOCK]
    if key == "REVIEW":
        return [CLASS_ID, CLASS_USER_ID, CLASS_PRODUCT_ID, CLASS_RATING, CLASS_COMMENT]
    if key == "CATEGORY":
        return [CLASS_ID, CLASS_NAME, CLASS_SLUG, CLASS_ACTIVE]
    if key == "PAYMENT":
        return [CLASS_ID, CLASS_ORDER_ID, CLASS_AMOUNT, CLASS_METHOD, CLASS_STATUS]
    if key == "ADDRESS":
        return [CLASS_ID, CLASS_USER_ID, CLASS_LINE1, CLASS_CITY, CLASS_POSTAL_CODE, CLASS_COUNTRY]
    return [CLASS_ID, CLASS_NAME, CLASS_STATUS]


def _class_block(node_id: str, members: list[str]) -> list[str]:
    return [f"{INDENT}class {node_id} {{", *[f"{INDENT2}{member}" for member in members], f"{INDENT}}}"]


def _architecture_diagram(model: dict[str, Any]) -> list[str]:
    controllers = _controllers(model)[:10]
    services = _services(model)[:10]
    repositories = _repositories(model)[:10]
    dtos = _dtos(model)[:10]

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
    entities = _domain_entities(model)[:10] or ["User", "Order", "Product"]
    entity_codes = {_safe_id(entity.upper()): entity.upper() for entity in entities}

    lines = [ER_DIAGRAM]
    for entity in entities:
        code = _safe_id(entity.upper())
        lines.append(f"{INDENT}{code} {{")
        for field in _entity_fields(entity):
            lines.append(f"{INDENT2}{field}")
        lines.append(f"{INDENT}}}")

    def add_relationship(source: str, target: str, label: str, cardinality: str = "||--o{") -> None:
        source_code = _safe_id(source)
        target_code = _safe_id(target)
        if source_code in entity_codes and target_code in entity_codes:
            lines.append(f"{INDENT}{source_code} {cardinality} {target_code} : {label}")

    add_relationship("USER", "ORDER", "places")
    add_relationship("USER", "REVIEW", "writes")
    add_relationship("USER", "ADDRESS", "owns")
    add_relationship("USER", "SESSION", "creates")
    add_relationship("ROLE", "USER", "assigned_to")
    add_relationship("PRODUCT", "REVIEW", "receives")
    add_relationship("CATEGORY", "PRODUCT", "groups")
    add_relationship("ORDER", "ORDER_ITEM", "contains")
    add_relationship("PRODUCT", "ORDER_ITEM", "included_in")
    add_relationship("ORDER", "PAYMENT", "paid_by", "||--||")

    if not any("||--" in line for line in lines[1:]):
        ordered_codes = list(entity_codes.keys())
        if len(ordered_codes) > 1:
            first = ordered_codes[0]
            for other in ordered_codes[1:]:
                lines.append(f"{INDENT}{first} ||--o{{ {other} : related")

    return _diagram_block("### Entity Relationship Diagram", lines)


def _component_diagram(model: dict[str, Any]) -> list[str]:
    controllers = _controllers(model)[:10]
    services = _services(model)[:10]
    repositories = _repositories(model)[:10]

    controller_nodes = [(_safe_id(_display_name(controller, "Controller")), _display_name(controller, "Controller")) for controller in controllers] or [("AuthController", "Auth Controller")]
    service_nodes = [(_safe_id(_display_name(service, "Service")), _display_name(service, "Service")) for service in services] or [("UserService", "User Service"), ("ProductService", "Product Service"), ("OrderService", "Order Service")]
    repository_nodes = [(_safe_id(_display_name(repository, "Repository")), _display_name(repository, "Repository")) for repository in repositories] or [("UserRepository", "User Repository"), ("ProductRepository", "Product Repository")]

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


def _deployment_diagram(_model: dict[str, Any]) -> list[str]:
    lines = [
        GRAPH_TB,
        _subgraph_open("Clients", "Client Devices"),
        _node_line("Browser", "Web Browser"),
        _node_line("Mobile", MOBILE_APP_LABEL),
        END_SUBGRAPH,
        "",
        _subgraph_open("Edge", "Edge Layer"),
        _node_line("CDN", "CDN / WAF"),
        _node_line("LB", "Load Balancer / Ingress"),
        END_SUBGRAPH,
        "",
        _subgraph_open("App", "Application Layer"),
        _node_line("API", "Spring Boot API"),
        _node_line("Workers", "Async Workers"),
        END_SUBGRAPH,
        "",
        _subgraph_open("Data", "Data Layer"),
        _node_line("Cache", REDIS_CACHE_LABEL),
        _node_line("DB", POSTGRESQL_LABEL),
        _node_line("ObjectStorage", OBJECT_STORAGE_LABEL),
        END_SUBGRAPH,
        "",
        _subgraph_open("Ops", "Observability"),
        _node_line("Logs", "Logs"),
        _node_line("Metrics", "Metrics"),
        _node_line("Tracing", "Tracing"),
        END_SUBGRAPH,
        "",
        f"{INDENT}Browser --> CDN",
        f"{INDENT}Mobile --> CDN",
        f"{INDENT}CDN --> LB",
        f"{INDENT}LB --> API",
        f"{INDENT}API --> Cache",
        f"{INDENT}API --> DB",
        f"{INDENT}API --> ObjectStorage",
        f"{INDENT}API --> Workers",
        f"{INDENT}Workers --> DB",
        f"{INDENT}Workers --> Cache",
        f"{INDENT}API --> Logs",
        f"{INDENT}API --> Metrics",
        f"{INDENT}API --> Tracing",
        "",
        '    style Clients fill:#e3f2fd,stroke:#1976d2,stroke-width:1px',
        '    style Edge fill:#fff3e0,stroke:#ef6c00,stroke-width:1px',
        '    style App fill:#f3e5f5,stroke:#8e24aa,stroke-width:1px',
        '    style Data fill:#e8f5e9,stroke:#2e7d32,stroke-width:1px',
        '    style Ops fill:#fce4ec,stroke:#c2185b,stroke-width:1px',
        _style_line("Browser", "#bbdefb"),
        _style_line("Mobile", "#bbdefb"),
        _style_line("API", "#d1c4e9"),
        _style_line("Cache", "#ffccbc"),
        _style_line("DB", "#fff9c4"),
    ]
    return _diagram_block("### Deployment Diagram", lines)


def _clean_member(item: Any, is_method: bool = False) -> str:
    if isinstance(item, dict):
        name = item.get("name", "") or item.get("field", "") or "operation"
    else:
        name = str(item)
    # clean name to be alpha-numeric and underscores only
    name = "".join(ch for ch in name if ch.isalnum() or ch == "_")
    if is_method:
        return f"+{name}()"
    return f"+{name}"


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
    for node_id, methods in controller_nodes:
        members = ["+handleRequest()"] + [_clean_member(method, is_method=True) for method in methods[:3]]
        lines.extend(_render_class_block(node_id, members))
    for node_id, methods in service_nodes:
        members = [_clean_member(method, is_method=True) for method in methods[:4]] or ["+businessOperation()"]
        lines.extend(_render_class_block(node_id, members))
    for node_id, methods in repository_nodes:
        members = [_clean_member(method, is_method=True) for method in methods[:4]] or ["+query()"]
        lines.extend(_render_class_block(node_id, members))
    for node_id, fields in dto_nodes:
        members = [_clean_member(field, is_method=False) for field in fields[:3]] or [CLASS_ID, CLASS_NAME]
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
    first_service = service_nodes[0][0]
    first_repository = repository_nodes[0][0]
    first_dto = dto_nodes[0][0]
    first_entity = entity_nodes[0][0]

    lines: list[str] = []
    for node_id, _ in controller_nodes:
        lines.append(f"{INDENT}{node_id} ..> {first_service} : uses")
        lines.append(f"{INDENT}{node_id} ..> {first_dto} : returns")
    for node_id, _ in service_nodes:
        lines.append(f"{INDENT}{node_id} ..> {first_repository} : uses")
        lines.append(f"{INDENT}{node_id} ..> {first_dto} : maps")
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
    controllers = _controllers(model)[:10]
    services = _services(model)[:10]
    repositories = _repositories(model)[:10]
    dtos = _dtos(model)[:10]
    entities = _domain_entities(model)[:10] or ["Entity"]

    controller_nodes = [(_safe_id(_display_name(controller, "Controller")), _as_list(controller.get("methods", []))) for controller in controllers] or [("AuthController", ["register()", "login()"]) ]
    service_nodes = [(_safe_id(_display_name(service, "Service")), _as_list(service.get("methods", []))) for service in services] or [("UserService", ["createUser()", "findById()"]), ("OrderService", ["createOrder()", "cancelOrder()"]) ]
    repository_nodes = [(_safe_id(_display_name(repository, "Repository")), _as_list(repository.get("methods", []))) for repository in repositories] or [("UserRepository", ["findAll()", "save()"]) ]
    dto_nodes = [(_safe_id(_display_name(dto, "DTO")), _as_list(dto.get("methods", []))) for dto in dtos] or [("UserDTO", [])]
    entity_nodes = [(_safe_id(entity), entity) for entity in entities]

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
