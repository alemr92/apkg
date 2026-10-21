from __future__ import annotations

from apkg.analyzer import Analyzer, Entity


def test_analyze_controller_entities() -> None:
    parser_output = {
        "classes": [
            {
                "name": "HelloController",
                "file": "src/main/java/HelloController.java",
                "line": 10,
                "annotations": ["RestController"],
                "methods": [{"name": "hello", "annotations": ["GetMapping"]}],
            }
        ]
    }

    entities = Analyzer(parser_output).analyze()

    controllers = [e for e in entities if e.type == "controller"]
    assert len(controllers) == 1
    c = controllers[0]
    assert c.name == "HelloController"
    assert c.file == "src/main/java/HelloController.java"
    assert c.line == 10
    assert c.annotations == ["RestController"]
    assert len(c.methods) == 1
    assert c.methods[0]["name"] == "hello"


def test_detect_service_relationships() -> None:
    parser_output = {
        "classes": [
            {
                "name": "UserController",
                "file": "UserController.java",
                "line": 1,
                "annotations": ["RestController"],
                "methods": [{"name": "getUser", "annotations": ["GetMapping"]}],
            },
            {
                "name": "UserService",
                "file": "UserService.java",
                "line": 1,
                "annotations": ["Service"],
                "methods": [{"name": "getUser", "annotations": []}],
            },
            {
                "name": "UserRepository",
                "file": "UserRepository.java",
                "line": 1,
                "annotations": ["Repository"],
                "methods": [{"name": "findById", "annotations": []}],
            },
        ]
    }

    entities = Analyzer(parser_output).analyze()

    rels = [e for e in entities if e.type == "relationship"]
    assert {"from": "UserController", "to": "UserService"} in [r.methods[0] for r in rels]
    assert {"from": "UserService", "to": "UserRepository"} in [r.methods[0] for r in rels]


def test_extract_endpoint_information() -> None:
    parser_output = {
        "classes": [
            {
                "name": "HelloController",
                "file": "HelloController.java",
                "line": 1,
                "annotations_raw": ['@RequestMapping("/api")'],
                "annotations": ["RestController", "RequestMapping"],
                "methods": [
                    {
                        "name": "hello",
                        "annotations_raw": ['@GetMapping("/hello")'],
                        "annotations": ["GetMapping"],
                    },
                    {
                        "name": "create",
                        "annotations_raw": ['@PostMapping("/users")'],
                        "annotations": ["PostMapping"],
                    },
                ],
            }
        ]
    }

    entities = Analyzer(parser_output).analyze()
    endpoints = [e for e in entities if e.type == "endpoint"]

    assert any(ep.name == "GET /api/hello" for ep in endpoints)
    assert any(ep.name == "POST /api/users" for ep in endpoints)


def test_identify_dtos() -> None:
    parser_output = {
        "classes": [
            {
                "name": "UserDTO",
                "file": "UserDTO.java",
                "line": 3,
                "annotations": [],
                "methods": [],
            },
            {
                "name": "User",
                "file": "User.java",
                "line": 1,
                "annotations": [],
                "methods": [],
            },
        ]
    }

    entities = Analyzer(parser_output).analyze()
    dtos = [e for e in entities if e.type == "dto"]

    assert [d.name for d in dtos] == ["UserDTO"]


def test_entity_preserves_package_hierarchy_and_injected_dependencies() -> None:
    parser_output = {
        "classes": [
            {
                "name": "UserService",
                "file": "UserService.java",
                "line": 7,
                "package": "com.example.users",
                "visibility": "private",
                "extends": ["BaseService"],
                "implements": ["UserPort"],
                "annotations": ["Service"],
                "methods": [{"name": "findAll", "annotations": []}],
                "fields": [
                    {"name": "repository", "type": "UserRepository"},
                    {"name": "label", "type": "String"},
                ],
            }
        ]
    }

    service = next(entity for entity in Analyzer(parser_output).analyze() if entity.name == "UserService")

    assert service.package == "com.example.users"
    assert service.visibility == "private"
    assert service.extends == ["BaseService"]
    assert service.implements == ["UserPort"]
    assert service.dependencies == ["UserRepository"]
    assert service.fields[0]["name"] == "repository"
    assert service.methods == [{"name": "findAll", "annotations": []}]


def test_django_serializer_is_classified_as_dto() -> None:
    parser_output = {
        "classes": [
            {
                "name": "UserSerializer",
                "file": "serializers.py",
                "line": 1,
                "annotations": [],
                "methods": [],
            }
        ]
    }

    entities = Analyzer(parser_output).analyze()

    assert [entity.name for entity in entities if entity.type == "dto"] == ["UserSerializer"]
