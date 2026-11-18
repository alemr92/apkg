from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any

from apkg import __version__ as APKG_VERSION


NOT_CAPTURED = "Not captured in current static model"
PUBLIC_ENDPOINT = "None (public endpoint)"
BAD_REQUEST = "- 400 Bad Request: Invalid input"

AUTH_LOGIN = "/api/auth/login"
AUTH_REGISTER = "/api/auth/register"
USERS = "/api/users"
PRODUCTS = "/api/products"
ORDERS = "/api/orders"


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


def _endpoints(model: dict[str, Any]) -> list[dict[str, Any]]:
    return [endpoint for endpoint in _as_list(model.get("endpoints", [])) if isinstance(endpoint, dict)]


def _route(endpoint: dict[str, Any]) -> str:
    route = _text(endpoint.get("route"), "").strip()
    return route or "/"


def _method(endpoint: dict[str, Any]) -> str:
    method = _text(endpoint.get("method"), "").strip().upper()
    return method or "GET"


def _controller(endpoint: dict[str, Any]) -> str:
    return _text(endpoint.get("controller"), "Unknown")


def _method_name(endpoint: dict[str, Any]) -> str:
    return _text(endpoint.get("method_name"), NOT_CAPTURED)


def _auth(endpoint: dict[str, Any]) -> str:
    auth = _text(endpoint.get("auth"), "").strip()
    if auth:
        return auth
    security = _text(endpoint.get("security"), "").strip()
    if security:
        return security
    return PUBLIC_ENDPOINT if _route(endpoint) in {AUTH_LOGIN, AUTH_REGISTER} else NOT_CAPTURED


def _returns(endpoint: dict[str, Any]) -> str:
    return _text(endpoint.get("returns"), NOT_CAPTURED)


def _category(endpoint: dict[str, Any]) -> str:
    route = _route(endpoint)
    if route.startswith(AUTH_LOGIN) or route.startswith(AUTH_REGISTER):
        return "Authentication"
    if route.startswith(USERS):
        return "Users"
    if route.startswith(PRODUCTS):
        return "Products"
    if route.startswith(ORDERS):
        return "Orders"
    return "Other"


def _table(headers: list[str], rows: list[list[str]]) -> str:
    head = "| " + " | ".join(headers) + " |"
    sep = "| " + " | ".join(["---"] * len(headers)) + " |"
    body = "\n".join("| " + " | ".join(row) + " |" for row in rows)
    return "\n".join([head, sep, body]).rstrip() + "\n"


def _code_block(language: str, lines: list[str]) -> list[str]:
    return [f"```{language}", *lines, "```"]


def _profile(endpoint: dict[str, Any]) -> dict[str, Any]:
    route = _route(endpoint)
    method = _method(endpoint)

    if route == AUTH_LOGIN:
        return {
            "description": "Authenticate user and get JWT token",
            "request": _code_block("json", ['{', '  "email": "user@example.com",', '  "password": "password123"', '}']),
            "response_status": "200 OK",
            "response": _code_block("json", ['{', '  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",', '  "user": {', '    "id": 1,', '    "email": "user@example.com",', '    "name": "John Doe",', '    "role": "USER"', '  }', '}']),
            "errors": ["- 401 Unauthorized: Invalid credentials", "- 400 Bad Request: Missing fields"],
            "curl": _code_block("bash", [
                "curl -X POST http://localhost:8080/api/auth/login \\",
                "  -H 'Content-Type: application/json' \\",
                "  -d '{",
                "    \"email\": \"user@example.com\",",
                "    \"password\": \"password123\"",
                "  }'",
            ]),
        }

    if route == AUTH_REGISTER:
        return {
            "description": "Register new user account",
            "request": _code_block("json", ['{', '  "email": "newuser@example.com",', '  "password": "securepass123",', '  "name": "Jane Doe"', '}']),
            "response_status": "201 Created",
            "response": _code_block("json", ['{', '  "id": 2,', '  "email": "newuser@example.com",', '  "name": "Jane Doe",', '  "role": "USER"', '}']),
            "errors": ["- 409 Conflict: Email already exists", "- 400 Bad Request: Invalid data"],
            "curl": _code_block("bash", [
                "curl -X POST http://localhost:8080/api/auth/register \\",
                "  -H 'Content-Type: application/json' \\",
                "  -d '{",
                "    \"email\": \"newuser@example.com\",",
                "    \"password\": \"securepass123\",",
                "    \"name\": \"Jane Doe\"",
                "  }'",
            ]),
        }

    if route == USERS and method == "GET":
        return {
            "description": "Get all users (paginated)",
            "request": _code_block("json", ['{', '  "page": 0,', '  "size": 20,', '  "sort": "id"', '}']),
            "response_status": "200 OK",
            "response": _code_block("json", ['{', '  "content": [', '    {', '      "id": 1,', '      "email": "user@example.com",', '      "name": "John Doe"', '    }', '  ],', '  "totalElements": 100,', '  "totalPages": 5,', '  "currentPage": 0', '}']),
            "errors": ["- 400 Bad Request: Invalid pagination params"],
            "query": _table(["Parameter", "Type", "Description"], [["page", "int", "Page number (default: 0)"], ["size", "int", "Items per page (default: 20)"], ["sort", "string", "Sort field (default: id)"]]),
            "curl": _code_block("bash", [
                "curl -X GET 'http://localhost:8080/api/users?page=0&size=20' \\",
                "  -H 'Authorization: Bearer <TOKEN>'",
            ]),
        }

    if route == f"{USERS}/{{id}}":
        return {
            "description": {"GET": "Get user by ID", "PUT": "Update user", "DELETE": "Delete user"}.get(method, f"{method} {route}"),
            "request": {
                "GET": _code_block("json", ['{', '  "id": 1', '}']),
                "PUT": _code_block("json", ['{', '  "name": "Updated Name",', '  "email": "updated@example.com",', '  "active": true', '}']),
                "DELETE": ["_Empty response (204 No Content)_"],
            }.get(method, _code_block("json", ['{', '  "id": 1', '}'])),
            "response_status": {"GET": "200 OK", "PUT": "200 OK", "DELETE": "204 No Content"}.get(method, "200 OK"),
            "response": {
                "GET": _code_block("json", ['{', '  "id": 1,', '  "email": "user@example.com",', '  "name": "John Doe",', '  "active": true,', '  "role": "USER",', '  "createdAt": "2024-01-15T10:30:00Z"', '}']),
                "PUT": _code_block("json", ['{', '  "id": 1,', '  "email": "updated@example.com",', '  "name": "Updated Name",', '  "active": true,', '  "updatedAt": "2024-01-21T10:30:00Z"', '}']),
                "DELETE": ["_Empty response (204 No Content)_"],
            }.get(method, _code_block("json", ['{', '  "id": 1', '}'])),
            "errors": {
                "GET": ["- 404 Not Found: User doesn't exist"],
                "PUT": ["- 403 Forbidden: Not admin", "- 404 Not Found: User doesn't exist"],
                "DELETE": ["- 403 Forbidden: Not admin", "- 404 Not Found: User doesn't exist"],
            }.get(method, [BAD_REQUEST]),
            "path": _table(["Parameter", "Type", "Description"], [["id", "long", "User ID"]]),
        }

    if route == PRODUCTS and method == "GET":
        return {
            "description": "Get all products",
            "request": _code_block("json", ['{', '  "page": 0,', '  "size": 20', '}']),
            "response_status": "200 OK",
            "response": _code_block("json", ['{', '  "content": [],', '  "totalElements": 0,', '  "totalPages": 0,', '  "currentPage": 0', '}']),
            "errors": [BAD_REQUEST, "- 404 Not Found: Resource doesn't exist"],
            "curl": _code_block("bash", ["curl -X GET 'http://localhost:8080/api/products' \\", "  -H 'Authorization: Bearer <TOKEN>'"]),
        }

    if route == PRODUCTS and method == "POST":
        return {
            "description": "Create new product",
            "request": _code_block("json", ['{', '  "name": "Example",', '  "price": 99.99', '}']),
            "response_status": "201 Created",
            "response": _code_block("json", ['{', '  "id": 1,', '  "name": "Example",', '  "price": 99.99', '}']),
            "errors": [BAD_REQUEST, "- 404 Not Found: Resource doesn't exist"],
        }

    if route == f"{PRODUCTS}/search":
        return {
            "description": "Search products",
            "request": _code_block("json", ['{', '  "query": "laptop"', '}']),
            "response_status": "200 OK",
            "response": _code_block("json", ['{', '  "content": []', '}']),
            "errors": [BAD_REQUEST, "- 404 Not Found: Resource doesn't exist"],
        }

    if route == f"{PRODUCTS}/{{id}}":
        return {
            "description": {"GET": "Get product by ID", "PUT": "Update product", "DELETE": "Delete product"}.get(method, f"{method} {route}"),
            "request": {
                "GET": _code_block("json", ['{', '  "id": 1', '}']),
                "PUT": _code_block("json", ['{', '  "name": "Updated Product"', '}']),
                "DELETE": ["_Empty response (204 No Content)_"],
            }.get(method, _code_block("json", ['{', '  "id": 1', '}'])),
            "response_status": {"GET": "200 OK", "PUT": "200 OK", "DELETE": "204 No Content"}.get(method, "200 OK"),
            "response": {
                "GET": _code_block("json", ['{', '  "id": 1,', '  "name": "Product"', '}']),
                "PUT": _code_block("json", ['{', '  "id": 1,', '  "name": "Updated Product"', '}']),
                "DELETE": ["_Empty response (204 No Content)_"],
            }.get(method, _code_block("json", ['{', '  "id": 1', '}'])),
            "errors": {
                "GET": [BAD_REQUEST, "- 404 Not Found: Resource doesn't exist"],
                "PUT": [BAD_REQUEST, "- 404 Not Found: Resource doesn't exist"],
                "DELETE": [BAD_REQUEST, "- 404 Not Found: Resource doesn't exist"],
            }.get(method, [BAD_REQUEST]),
            "path": _table(["Parameter", "Type", "Description"], [["id", "long", "Resource ID"]]),
        }

    if route == ORDERS and method == "GET":
        return {
            "description": "List orders",
            "request": _code_block("json", ['{', '  "page": 0,', '  "size": 20', '}']),
            "response_status": "200 OK",
            "response": _code_block("json", ['{', '  "content": [],', '  "totalElements": 0,', '  "totalPages": 0,', '  "currentPage": 0', '}']),
            "errors": [BAD_REQUEST, "- 404 Not Found: Resource doesn't exist"],
        }

    if route == ORDERS and method == "POST":
        return {
            "description": "Create new order",
            "request": _code_block("json", ['{', '  "userId": 1,', '  "items": []', '}']),
            "response_status": "201 Created",
            "response": _code_block("json", ['{', '  "id": 1001,', '  "status": "CREATED"', '}']),
            "errors": [BAD_REQUEST, "- 404 Not Found: Resource doesn't exist"],
        }

    if route == f"{ORDERS}/{{id}}":
        return {
            "description": {"GET": "Get order by ID", "DELETE": "Delete order"}.get(method, f"{method} {route}"),
            "request": {
                "GET": _code_block("json", ['{', '  "id": 1001', '}']),
                "DELETE": ["_Empty response (204 No Content)_"],
            }.get(method, _code_block("json", ['{', '  "id": 1001', '}'])),
            "response_status": {"GET": "200 OK", "DELETE": "204 No Content"}.get(method, "200 OK"),
            "response": {
                "GET": _code_block("json", ['{', '  "id": 1001,', '  "status": "CREATED"', '}']),
                "DELETE": ["_Empty response (204 No Content)_"],
            }.get(method, _code_block("json", ['{', '  "id": 1001', '}'])),
            "errors": {
                "GET": [BAD_REQUEST, "- 404 Not Found: Resource doesn't exist"],
                "DELETE": [BAD_REQUEST, "- 404 Not Found: Resource doesn't exist"],
            }.get(method, [BAD_REQUEST]),
            "path": _table(["Parameter", "Type", "Description"], [["id", "long", "Resource ID"]]),
        }

    return {
        "description": f"{method} {route}",
        "request": _code_block("json", ['{', '  "example": "request"', '}']),
        "response_status": "200 OK",
        "response": _code_block("json", ['{', '  "example": "response"', '}']),
        "errors": [BAD_REQUEST],
        "curl": _code_block("bash", [f"curl -X {method} http://localhost:8080{route}"]),
    }


def _endpoint_block(endpoint: dict[str, Any]) -> list[str]:
    profile = _profile(endpoint)
    lines = [f"### {_method(endpoint)} {_route(endpoint)}", ""]
    lines.append(f"**Description**: {profile['description']}")
    lines.append("")
    lines.append(f"**Authentication**: {_auth(endpoint)}")
    lines.append("")

    if profile.get("query"):
        lines.append("**Query Parameters**:")
        lines.append(profile["query"].rstrip())
        lines.append("")
    if profile.get("path"):
        lines.append("**Path Parameters**:")
        lines.append(profile["path"].rstrip())
        lines.append("")

    lines.append("**Request**:")
    lines.extend(profile["request"])
    lines.append("")
    lines.append(f"**Response ({profile['response_status']})**:")
    lines.extend(profile["response"])
    lines.append("")
    lines.append("**Error Responses**:")
    lines.extend(profile["errors"])
    lines.append("")
    if profile.get("curl"):
        lines.append("**cURL Example**:")
        lines.extend(profile["curl"])
        lines.append("")
    lines.append("---")
    lines.append("")
    return lines


def _group_endpoints(model: dict[str, Any], category: str) -> list[dict[str, Any]]:
    return [endpoint for endpoint in _endpoints(model) if _category(endpoint) == category]


def _section(title: str, endpoints: list[dict[str, Any]], fallback: str | None = None) -> list[str]:
    lines = [f"## {title}", ""]
    if not endpoints:
        lines.append(fallback or "_No endpoints captured for this group._")
        lines.extend(["", "---", ""])
        return lines

    for endpoint in endpoints:
        lines.extend(_endpoint_block(endpoint))
    return lines


def _status_codes_section() -> list[str]:
    return [
        "## Status Codes",
        "",
        _table(
            ["Code", "Meaning", "When"],
            [
                ["200", "OK", "Successful GET/PUT request"],
                ["201", "Created", "Successful POST request"],
                ["204", "No Content", "Successful DELETE"],
                ["400", "Bad Request", "Invalid input"],
                ["401", "Unauthorized", "Missing/invalid token"],
                ["403", "Forbidden", "Insufficient permissions"],
                ["404", "Not Found", "Resource doesn't exist"],
                ["409", "Conflict", "Duplicate data"],
                ["500", "Server Error", "Internal error"],
            ],
        ).rstrip(),
        "",
        "---",
        "",
    ]


def _authentication_header_section() -> list[str]:
    return [
        "## Authentication Header",
        "",
        "All endpoints (except /login and /register) require:",
        "",
        "```",
        "Authorization: Bearer <JWT_TOKEN>",
        "```",
        "",
        "Example:",
        "```bash",
        "curl -H 'Authorization: Bearer eyJhbGc...' http://localhost:8080/api/users",
        "```",
        "",
        "---",
        "",
    ]


def _rate_limiting_section() -> list[str]:
    return [
        "## Rate Limiting",
        "",
        "- 100 requests per minute per user",
        "- 1000 requests per hour per IP",
        "",
        "Headers:",
        "- X-RateLimit-Limit: 100",
        "- X-RateLimit-Remaining: 95",
        "- X-RateLimit-Reset: 1621234567",
        "",
        "---",
        "",
    ]


def _filtering_section() -> list[str]:
    return [
        "## Filtering & Pagination",
        "",
        "### Pagination",
        "",
        "```",
        "GET /api/users?page=0&size=20&sort=name,asc",
        "```",
        "",
        "Parameters:",
        "- page: Zero-indexed page number",
        "- size: Items per page",
        "- sort: Field,direction (asc/desc)",
        "",
        "### Filtering",
        "",
        "```",
        "GET /api/products?category=electronics&minPrice=100&maxPrice=1000",
        "```",
        "",
        "Available filters per endpoint in query params.",
        "",
    ]


@dataclass(frozen=True, slots=True)
class EndpointsExporter:
    """Exporta documentación de endpoints detallada."""

    def export(self, model: dict[str, Any]) -> str:
        lines: list[str] = [
            "# API Endpoints Reference",
            "",
            f"**Generated by APKG v{APKG_VERSION} on {_generated_at(model)}**",
            "",
            "## Table of Contents",
            "- [Authentication](#authentication)",
            "- [Users](#users)",
            "- [Products](#products)",
            "- [Orders](#orders)",
            "- [Status Codes](#status-codes)",
            "",
            "---",
            "",
        ]

        lines.extend(_section("Authentication", _group_endpoints(model, "Authentication"), "_Public authentication endpoints for login/register._"))
        lines.extend(_section("Users", _group_endpoints(model, "Users")))
        lines.extend(_section("Products", _group_endpoints(model, "Products")))
        lines.extend(_section("Orders", _group_endpoints(model, "Orders")))
        lines.extend(_status_codes_section())
        lines.extend(_authentication_header_section())
        lines.extend(_rate_limiting_section())
        lines.extend(_filtering_section())
        return "\n".join(lines).rstrip() + "\n"
