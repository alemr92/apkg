from __future__ import annotations

from apkg.analyzer import Entity
from apkg.model import ModelBuilder


def test_build_model_from_entities() -> None:
    entities = [
        Entity(
            name="HelloController",
            type="controller",
            file="HelloController.java",
            line=1,
            methods=["hello"],
            annotations=["RestController"],
        ),
        Entity(
            name="UserService",
            type="service",
            file="UserService.java",
            line=1,
            methods=["getUser"],
            annotations=["Service"],
        ),
        Entity(
            name="UserRepository",
            type="repository",
            file="UserRepository.java",
            line=1,
            methods=["findById"],
            annotations=["Repository"],
        ),
        Entity(
            name="UserDTO",
            type="dto",
            file="UserDTO.java",
            line=1,
            methods=[],
            annotations=[],
        ),
    ]

    model = ModelBuilder().build(entities)

    assert model["schema_version"] == "1.0"
    assert "generated_at" in model["metadata"]
    assert "apkg_version" in model["metadata"]
    assert "universal" in model
    assert model["universal"]["classes"]
    controller = model["entities"]["controllers"][0]
    service = model["entities"]["services"][0]
    repository = model["entities"]["repositories"][0]
    dto = model["entities"]["dtos"][0]
    assert controller["role"] == "Punto de entrada HTTP"
    assert controller["primary_intent"] == "Lógica de negocio"
    assert controller["method_profiles"][0]["name"] == "hello"
    assert controller["method_profiles"][0]["intent"] == "Lógica de negocio"
    assert service["method_profiles"][0]["intent"] == "Lectura / consulta"
    assert repository["method_profiles"][0]["intent"] == "Lectura / consulta"
    assert dto["confidence_level"] == "baja"
    assert [e["name"] for e in model["entities"]["controllers"]] == ["HelloController"]
    assert [e["name"] for e in model["entities"]["services"]] == ["UserService"]
    assert [e["name"] for e in model["entities"]["repositories"]] == ["UserRepository"]
    assert [e["name"] for e in model["entities"]["dtos"]] == ["UserDTO"]


def test_include_metadata() -> None:
    entities: list[Entity] = []
    metadata = {"project": "demo", "language": "Java"}

    model = ModelBuilder(metadata=metadata).build(entities)

    assert model["metadata"]["project"] == "demo"
    assert model["metadata"]["language"] == "Java"
    assert "generated_at" in model["metadata"]
    assert "apkg_version" in model["metadata"]


def test_detect_entity_relationships() -> None:
    entities = [
        Entity(
            name="UserController -> UserService",
            type="relationship",
            file="UserController.java",
            line=1,
            methods=[{"from": "UserController", "to": "UserService"}],
            annotations=[],
        ),
        Entity(
            name="UserService -> UserRepository",
            type="relationship",
            file="UserService.java",
            line=1,
            methods=[{"from": "UserService", "to": "UserRepository"}],
            annotations=[],
        ),
    ]

    model = ModelBuilder().build(entities)

    assert {"from": "UserController", "to": "UserService"} in model["relations"]["calls"]
    assert {"from": "UserService", "to": "UserRepository"} in model["relations"]["calls"]


def test_validate_schema() -> None:
    model = ModelBuilder().build([])

    # Minimal schema validation: required top-level keys and groups
    required = {"schema_version", "metadata", "entities", "relations", "universal"}
    assert required.issubset(set(model.keys()))
    assert set(model["entities"].keys()) == {"controllers", "services", "repositories", "dtos", "events"}
    assert set(model["relations"].keys()) == {"calls", "dependencies"}
    assert set(model["metadata"].keys()) >= {"generated_at", "apkg_version"}
    assert set(model["universal"].keys()) >= {"classes", "methods", "fields", "packages", "modules", "endpoints", "dependencies"}


def test_build_universal_contracts_from_parser_output() -> None:
    model = ModelBuilder().build(
        {
            "entities": [],
            "parser_output": {
                "universal": {
                    "language": "java",
                    "package": "com.acme.demo",
                    "module": "Demo",
                    "imports": ["java.util.List"],
                    "classes": [
                        {
                            "name": "DemoService",
                            "kind": "class",
                            "file": "DemoService.java",
                            "line": 3,
                            "visibility": "public",
                            "package": "com.acme.demo",
                            "module": "Demo",
                            "extends": ["BaseService"],
                            "implements": ["Runnable"],
                            "imports": ["java.util.List"],
                            "dependencies": ["java.util.List", "BaseService"],
                            "fields": [
                                {"name": "count", "type": "int", "visibility": "private", "line": 4, "start_line": 4, "start_column": 3, "end_line": 4, "end_column": 17}
                            ],
                            "methods": [
                                {
                                    "name": "run",
                                    "file": "DemoService.java",
                                    "line": 6,
                                    "parent_class": "DemoService",
                                    "visibility": "public",
                                    "return_type": "void",
                                    "parameters": ["String input"],
                                    "annotations": [],
                                    "annotations_raw": [],
                                    "source_span": {"start_line": 6, "start_column": 3, "end_line": 8, "end_column": 4},
                                }
                            ],
                            "source_span": {"start_line": 3, "start_column": 1, "end_line": 9, "end_column": 2},
                        }
                    ],
                    "methods": [
                        {
                            "name": "run",
                            "file": "DemoService.java",
                            "line": 6,
                            "parent_class": "DemoService",
                            "visibility": "public",
                            "return_type": "void",
                            "parameters": ["String input"],
                            "annotations": [],
                            "annotations_raw": [],
                            "source_span": {"start_line": 6, "start_column": 3, "end_line": 8, "end_column": 4},
                        }
                    ],
                    "fields": [
                        {"name": "count", "type": "int", "visibility": "private", "line": 4, "start_line": 4, "start_column": 3, "end_line": 4, "end_column": 17}
                    ],
                    "packages": [{"name": "com.acme.demo", "file": "DemoService.java"}],
                    "modules": [{"name": "Demo", "file": "DemoService.java", "package": "com.acme.demo"}],
                    "endpoints": [],
                    "dependencies": [{"from": "DemoService", "to": "BaseService", "kind": "inheritance"}],
                }
            },
        }
    )

    contracts = model["universal"]["contracts"]

    assert contracts["classes"][0]["field_count"] == 1
    assert contracts["classes"][0]["method_count"] == 1
    assert contracts["classes"][0]["complexity_estimate"] >= 1.0
    assert contracts["classes"][0]["methods"][0]["return_type"] == "void"
    assert contracts["classes"][0]["methods"][0]["parameter_count"] == 1
    assert contracts["classes"][0]["methods"][0]["source_span"]["start_line"] == 6
    assert contracts["fields"][0]["name"] == "count"
