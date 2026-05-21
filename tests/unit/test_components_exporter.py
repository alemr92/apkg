from __future__ import annotations

from apkg.exporters import ComponentsExporter


def _sample_model() -> dict:
    return {
        "schema_version": "1.0",
        "metadata": {"generated_at": "2026-05-21T00:00:00Z", "apkg_version": "1.0.0"},
        "entities": {
            "controllers": [
                {"name": "UserController", "file": "UserController.java", "line": 1, "methods": ["getUsers", "getUserById", "createUser"], "annotations": ["RestController"]},
                {"name": "ProductController", "file": "ProductController.java", "line": 1, "methods": ["getProducts"], "annotations": ["RestController"]},
            ],
            "services": [
                {"name": "UserService", "file": "UserService.java", "line": 1, "methods": ["getAll", "getById", "save"], "annotations": ["Service"]},
                {"name": "ProductService", "file": "ProductService.java", "line": 1, "methods": ["search", "save"], "annotations": ["Service"]},
            ],
            "repositories": [
                {"name": "UserRepository", "file": "UserRepository.java", "line": 1, "methods": ["findByEmail", "findByRoleAndActive"], "annotations": ["Repository"]},
            ],
            "dtos": [
                {"name": "UserDTO", "file": "UserDTO.java", "line": 1, "fields": ["Long id", "String email", "String name"], "methods": []},
            ],
            "configurations": [
                {"name": "SecurityConfig", "file": "SecurityConfig.java", "line": 1},
            ],
            "utilities": [
                {"name": "JwtUtil", "file": "JwtUtil.java", "line": 1, "methods": ["generateToken", "validateToken"]},
            ],
            "exceptions": [
                {"name": "UserNotFoundException", "file": "UserNotFoundException.java", "line": 1},
            ],
        },
        "relations": {
            "calls": [
                {"from": "UserController", "to": "UserService"},
                {"from": "ProductController", "to": "ProductService"},
                {"from": "UserService", "to": "UserRepository"},
                {"from": "ProductService", "to": "UserRepository"},
            ],
            "dependencies": [],
        },
        "endpoints": [
            {"method": "GET", "route": "/api/users", "controller": "UserController", "method_name": "getUsers", "returns": "List<UserDTO>", "auth": "hasRole(USER)"},
            {"method": "GET", "route": "/api/users/{id}", "controller": "UserController", "method_name": "getUserById", "returns": "UserDTO", "auth": "hasRole(USER)"},
            {"method": "POST", "route": "/api/users", "controller": "UserController", "method_name": "createUser", "returns": "UserDTO", "auth": "hasRole(ADMIN)"},
        ],
    }


def test_components_exporter_structure() -> None:
    md = ComponentsExporter().export(_sample_model())

    assert md.startswith("# Components Reference")
    assert "## Overview" in md
    assert "Total Components" in md
    assert "## Controllers Layer" in md
    assert "## Services Layer" in md
    assert "## Repository Layer" in md
    assert "## DTO Layer" in md
    assert "## Configuration Classes" in md
    assert "## Utility Classes" in md
    assert "## Exception Classes" in md


def test_components_exporter_includes_details() -> None:
    md = ComponentsExporter().export(_sample_model())

    assert "### UserController" in md
    assert "**Path**: /api/users" in md
    assert "@GetMapping(\"/api/users\")" in md
    assert "UserService: Business logic" in md
    assert "### UserService" in md
    assert "@Transactional methods: save" in md
    assert "### UserRepository" in md
    assert "email (UNIQUE)" in md
    assert "### UserDTO" in md
    assert "String email" in md
    assert "### SecurityConfig" in md
    assert "### JwtUtil" in md
    assert "### UserNotFoundException" in md
