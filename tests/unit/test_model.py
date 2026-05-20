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
    assert set(model.keys()) == {"schema_version", "metadata", "entities", "relations"}
    assert set(model["entities"].keys()) == {"controllers", "services", "repositories", "dtos"}
    assert set(model["relations"].keys()) == {"calls", "dependencies"}
    assert set(model["metadata"].keys()) >= {"generated_at", "apkg_version"}

