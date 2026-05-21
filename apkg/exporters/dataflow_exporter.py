from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any

from apkg import __version__ as APKG_VERSION


MERMAID_FENCE = "```mermaid"
NOT_CAPTURED = "Not captured in current static model"


def _text(value: Any, default: str = "") -> str:
    return default if value is None else str(value)


def _as_list(value: Any) -> list[Any]:
    return [] if value is None else list(value)


def _metadata(model: dict[str, Any]) -> dict[str, Any]:
    metadata = model.get("metadata", {}) or {}
    return metadata if isinstance(metadata, dict) else {}


def _generated_at(model: dict[str, Any]) -> str:
    generated_at = _text(_metadata(model).get("generated_at"), "").strip()
    return generated_at or datetime.now(timezone.utc).isoformat()


def _controllers(model: dict[str, Any]) -> list[dict[str, Any]]:
    return list((model.get("entities", {}) or {}).get("controllers", []) or [])


def _services(model: dict[str, Any]) -> list[dict[str, Any]]:
    return list((model.get("entities", {}) or {}).get("services", []) or [])


def _repositories(model: dict[str, Any]) -> list[dict[str, Any]]:
    return list((model.get("entities", {}) or {}).get("repositories", []) or [])


def _endpoints(model: dict[str, Any]) -> list[dict[str, Any]]:
    return [endpoint for endpoint in _as_list(model.get("endpoints", [])) if isinstance(endpoint, dict)]


def _name(items: list[dict[str, Any]], default: str) -> str:
    for item in items:
        name = _text(item.get("name"), "").strip()
        if name:
            return name
    return default


def _safe_id(name: str) -> str:
    return "".join(ch if ch.isalnum() else "_" for ch in name) or "Node"


def _main_flow_diagram(model: dict[str, Any]) -> list[str]:
    controllers = _controllers(model)
    services = _services(model)
    repositories = _repositories(model)

    client_node = "Client"
    auth_node = _safe_id(_name(controllers, "Auth Service"))
    api_node = "API"
    cache_node = "Cache"
    service_node = _safe_id(_name(services, "Business Service"))
    repo_node = _safe_id(_name(repositories, "Repository"))
    db_node = "DB"

    lines = [
        "### Overall System Data Flow",
        "",
        MERMAID_FENCE,
        "graph LR",
        '    Client["Client Application"]',
        '    Auth["Auth Service"]',
        '    API["REST API"]',
        '    Cache["Cache Layer"]',
        '    Service["Business Service"]',
        '    Repo["Repository"]',
        '    DB["Database"]',
        '',
        '    Client -->|Login| Auth',
        '    Auth -->|JWT Token| Client',
        '',
        '    Client -->|Request + Token| API',
        '    API -->|Validate Token| Auth',
        '    API -->|Check Cache| Cache',
        '    Cache -->|Hit/Miss| Service',
        '    Service -->|Query| Repo',
        '    Repo -->|SQL| DB',
        '    DB -->|Result| Repo',
        '    Repo -->|Entity| Service',
        '    Service -->|Cache Result| Cache',
        '    Service -->|DTO| API',
        '    API -->|Response| Client',
        '',
        '    style Client fill:#e3f2fd',
        '    style Auth fill:#fff3e0',
        '    style API fill:#f3e5f5',
        '    style Cache fill:#ffccbc',
        '    style Service fill:#e8f5e9',
        '    style Repo fill:#fce4ec',
        '    style DB fill:#fff9c4',
        '```',
        '',
        f"Model hint: {client_node} -> {auth_node} -> {api_node} -> {cache_node} -> {service_node} -> {repo_node} -> {db_node}",
        "",
    ]
    return lines


def _table(headers: list[str], rows: list[list[str]]) -> str:
    head = "| " + " | ".join(headers) + " |"
    sep = "| " + " | ".join(["---"] * len(headers)) + " |"
    body = "\n".join("| " + " | ".join(row) + " |" for row in rows)
    return "\n".join([head, sep, body]).rstrip() + "\n"


def _registration_flow() -> list[str]:
    return [
        "## User Registration Flow",
        "",
        "### Diagram",
        "",
        MERMAID_FENCE,
        "sequenceDiagram",
        "    actor User",
        "    participant Browser as Web Browser",
        "    participant API as REST API",
        "    participant AuthSvc as AuthService",
        "    participant UserSvc as UserService",
        "    participant Repo as UserRepository",
        "    participant Cache as Redis Cache",
        "    participant DB as PostgreSQL",
        "",
        "    User->>Browser: 1. Enter email + password",
        "    Browser->>API: 2. POST /api/auth/register",
        "    API->>AuthSvc: 3. registerUser(request)",
        "",
        "    AuthSvc->>AuthSvc: 4. Validate input",
        "    AuthSvc->>Cache: 5. Check if email exists",
        "    Cache-->>AuthSvc: 6. Cache MISS",
        "",
        "    AuthSvc->>Repo: 7. findByEmail(email)",
        "    Repo->>DB: 8. SELECT * FROM users WHERE email=?",
        "    DB-->>Repo: 9. Not found (null)",
        "",
        "    AuthSvc->>AuthSvc: 10. Hash password with BCrypt",
        "    AuthSvc->>UserSvc: 11. createUser(user)",
        "    UserSvc->>Repo: 12. save(user)",
        "    Repo->>DB: 13. INSERT INTO users (email, password_hash, name)",
        "    DB-->>Repo: 14. user_id = 123",
        "",
        "    UserSvc->>Cache: 15. Cache new user (TTL: 1h)",
        "    UserSvc-->>AuthSvc: 16. Return UserDTO",
        "",
        "    AuthSvc->>AuthSvc: 17. Generate JWT token",
        "    AuthSvc-->>API: 18. Return token + user",
        "    API-->>Browser: 19. 201 Created + Response",
        "    Browser->>User: 20. Show success message",
        "",
        "    Note over User,DB: Total time: ~200ms",
        "```",
        "",
        "### Step-by-Step Explanation",
        "",
        "1. **User Input**: User fills registration form",
        "2. **Request Sent**: Form submitted to /api/auth/register",
        "3. **Validation**: API validates email format, password strength",
        "4. **Email Check**: Check if email already exists (cache first)",
        "5. **Database Query**: If not in cache, query database",
        "6. **Password Hashing**: Hash password using BCrypt (salt: 10 rounds)",
        "7. **User Creation**: Create user record in database",
        "8. **Caching**: Cache user object (TTL: 1 hour)",
        "9. **Token Generation**: Generate JWT with user info + expiry",
        "10. **Response**: Return token and user data",
        "",
        "### Error Scenarios",
        "",
        "**Scenario A: Email already exists**",
        "- Cache returns true → 409 Conflict",
        "- Time: ~5ms",
        "",
        "**Scenario B: Invalid email format**",
        "- Validation fails → 400 Bad Request",
        "- Time: ~1ms",
        "",
        "**Scenario C: Database error**",
        "- Connection fails → 500 Server Error",
        "- Fallback: Retry with exponential backoff",
        "",
        "---",
        "",
    ]


def _order_flow() -> list[str]:
    return [
        "## Order Creation Flow",
        "",
        "### Diagram",
        "",
        MERMAID_FENCE,
        "sequenceDiagram",
        "    actor Customer",
        "    participant UI as Frontend",
        "    participant OrderAPI as OrderController",
        "    participant OrderSvc as OrderService",
        "    participant UserSvc as UserService",
        "    participant ProductSvc as ProductService",
        "    participant OrderRepo as OrderRepository",
        "    participant DB as Database",
        "",
        "    Customer->>UI: 1. Click 'Place Order'",
        "    UI->>OrderAPI: 2. POST /api/orders { items: [...] }",
        "",
        "    OrderAPI->>OrderSvc: 3. createOrder(request)",
        "    OrderSvc->>UserSvc: 4. validateUser(userId)",
        "    UserSvc->>DB: 5. SELECT user WHERE id=?",
        "    DB-->>UserSvc: 6. User found",
        "",
        "    OrderSvc->>ProductSvc: 7. validateProducts(itemIds)",
        "    ProductSvc->>DB: 8. SELECT products WHERE id IN (...)",
        "    DB-->>ProductSvc: 9. Products found",
        "",
        "    OrderSvc->>OrderSvc: 10. Calculate total price",
        "    OrderSvc->>OrderSvc: 11. Create order object",
        "    OrderSvc->>OrderRepo: 12. save(order)",
        "    OrderRepo->>DB: 13. BEGIN TRANSACTION",
        "",
        "    DB->>DB: 14. INSERT INTO orders",
        "    DB->>DB: 15. INSERT INTO order_items (for each item)",
        "    DB->>DB: 16. UPDATE products (decrease stock)",
        "    DB->>DB: 17. COMMIT TRANSACTION",
        "    DB-->>OrderRepo: 18. Success",
        "",
        "    OrderSvc-->>OrderAPI: 19. Return OrderDTO",
        "    OrderAPI-->>UI: 20. 201 Created",
        "    UI->>Customer: 21. Show confirmation",
        "",
        "    Note over Customer,DB: Total time: ~300ms (DB transaction: ~100ms)",
        "```",
        "",
        "### Key Points",
        "",
        "- **Transaction**: All DB operations wrapped in transaction",
        "- **Stock Management**: Stock decremented atomically",
        "- **Validation**: User + products validated before creation",
        "- **Failure Handling**: Transaction rolled back if error",
        "",
        "---",
        "",
    ]


def _search_flow() -> list[str]:
    return [
        "## Product Search Flow",
        "",
        "### Diagram",
        "",
        MERMAID_FENCE,
        "sequenceDiagram",
        "    actor User",
        "    participant UI as Frontend",
        "    participant API as ProductController",
        "    participant Svc as ProductService",
        "    participant Cache as Redis",
        "    participant Repo as ProductRepository",
        "    participant DB as Database",
        "",
        "    User->>UI: 1. Enter search query",
        "    UI->>API: 2. GET /api/products/search?q='laptop'",
        "",
        "    API->>Svc: 3. search('laptop')",
        "    Svc->>Cache: 4. Get cache key 'search_laptop'",
        "",
        "    alt Cache HIT",
        "        Cache-->>Svc: 5. Return cached results (10ms)",
        "    else Cache MISS",
        "        Svc->>Repo: 5. findByNameContaining('laptop')",
        "        Repo->>DB: 6. SELECT * FROM products WHERE name ILIKE '%laptop%'",
        "        DB-->>Repo: 7. Return 50 products (sorted by relevance)",
        "        Repo-->>Svc: 8. Map to ProductDTO",
        "        Svc->>Cache: 9. Cache results (TTL: 15min)",
        "        Note over Cache: Cache key expires in 15 minutes",
        "    end",
        "",
        "    Svc-->>API: 10. Return List<ProductDTO>",
        "    API-->>UI: 11. 200 OK + results",
        "    UI->>User: 12. Display search results",
        "",
        "    Note over User,DB: Cache HIT: ~15ms | Cache MISS: ~150ms",
        "```",
        "",
        "### Caching Strategy",
        "",
        "- **Cache Key**: 'search_' + query_hash",
        "- **TTL**: 15 minutes",
        "- **Invalidation**: Manual (on product update)",
        "- **Hit Rate**: ~70% (estimated)",
        "",
        "---",
        "",
    ]


def _error_flow() -> list[str]:
    return [
        "## Error Handling Flow",
        "",
        "### Exception Flow",
        "",
        MERMAID_FENCE,
        "graph TD",
        '    Request["HTTP Request"]',
        '    Handler["Global Exception Handler"]',
        '',
        '    Request --> Try{Try Block}',
        '    Try -->|Success| Response["200 OK Response"]',
        '    Try -->|Exception| Catch["Catch Exception"]',
        '',
        '    Catch --> Type{Exception Type?}',
        '',
        '    Type -->|UserNotFoundException| Log1["Log at WARN"]',
        '    Log1 --> Return1["Return 404"]',
        '',
        '    Type -->|DuplicateEmailException| Log2["Log at WARN"]',
        '    Log2 --> Return2["Return 409 Conflict"]',
        '',
        '    Type -->|InvalidInputException| Log3["Log at WARN"]',
        '    Log3 --> Return3["Return 400 Bad Request"]',
        '',
        '    Type -->|DatabaseException| Log4["Log at ERROR"]',
        '    Log4 --> Return4["Return 500 Server Error"]',
        '    Log4 --> Alert["Send Alert to Team"]',
        '',
        '    Response --> Client["Client"]',
        '    Return1 --> Client',
        '    Return2 --> Client',
        '    Return3 --> Client',
        '    Return4 --> Client',
        '',
        '    style Request fill:#e3f2fd',
        '    style Handler fill:#fff3e0',
        '    style Response fill:#c8e6c9',
        '    style Return1 fill:#ffccbc',
        '    style Return2 fill:#ffccbc',
        '    style Return3 fill:#ffccbc',
        '    style Return4 fill:#ffccbc',
        '    style Alert fill:#ffcdd2',
        '```',
        '',
        "### Error Handling Best Practices",
        "",
        "1. **Log everything**: Level, message, stacktrace",
        "2. **Return proper HTTP status**: 4xx for client errors, 5xx for server",
        "3. **Include error details**: For debugging but not exposing internals",
        "4. **Retry logic**: Exponential backoff for transient errors",
        "5. **Alerts**: Critical errors trigger notifications",
        "",
    ]


def _toc() -> list[str]:
    return [
        "## Table of Contents",
        "- [Main Data Flows](#main-data-flows)",
        "- [User Registration Flow](#user-registration)",
        "- [Order Creation Flow](#order-creation)",
        "- [Product Search Flow](#product-search)",
        "- [Error Handling Flow](#error-handling)",
        "",
        "---",
        "",
    ]


@dataclass(frozen=True, slots=True)
class DataFlowExporter:
    """Exporta diagramas y explicaciones de flujos de datos."""

    def export(self, model: dict[str, Any]) -> str:
        lines: list[str] = [
            "# Data Flow & Use Cases",
            "",
            f"**Generated by APKG v{APKG_VERSION} on {_generated_at(model)}**",
            "",
        ]
        lines.extend(_toc())
        lines.extend(["## Main Data Flows", ""])
        lines.extend(_main_flow_diagram(model))
        lines.extend(_registration_flow())
        lines.extend(_order_flow())
        lines.extend(_search_flow())
        lines.extend(_error_flow())
        return "\n".join(lines).rstrip() + "\n"
