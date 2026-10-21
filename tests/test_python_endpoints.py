from __future__ import annotations

from pathlib import Path


def _write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def test_pipeline_extracts_python_endpoints(tmp_path: Path) -> None:
    from apkg.pipeline import Pipeline

    root = tmp_path / "repo"
    _write(
        root / "users.py",
        """
class UsersController:
    @get("/users")
    def list(self):
        return []
""".lstrip(),
    )

    result = Pipeline().run(root)

    assert result["model"] is not None
    assert result["model"]["endpoints"]
    assert result["model"]["endpoints"][0]["method"] == "GET"
    assert result["model"]["endpoints"][0]["route"] == "/users"


def test_pipeline_keeps_module_level_python_endpoints(tmp_path: Path) -> None:
    from apkg.pipeline import Pipeline

    root = tmp_path / "repo"
    _write(
        root / "app.py",
        """
from flask import Flask

app = Flask(__name__)

@app.get("/items")
def list_items():
    return []
""".lstrip(),
    )

    result = Pipeline().run(root)

    assert result["model"] is not None
    endpoints = result["model"]["endpoints"]
    assert len(endpoints) == 1
    assert endpoints[0]["method"] == "GET"
    assert endpoints[0]["route"] == "/items"
    assert endpoints[0]["handler"] == "list_items"


def test_python_parser_extracts_fastapi_router_routes() -> None:
    from apkg.parsers.python_parser import PythonParser

    result = PythonParser().parse_source(
        """
from fastapi import APIRouter

router = APIRouter()

@router.post("/items")
async def create_item():
    return {}
""".lstrip(),
        file_path="app/api.py",
    )

    endpoints = result["universal"]["endpoints"]
    assert len(endpoints) == 1
    endpoint = endpoints[0]
    assert endpoint["method"] == "POST"
    assert endpoint["route"] == "/items"
    assert endpoint["controller"] == "api"
    assert endpoint["handler"] == "create_item"
    assert endpoint["file"] == "app/api.py"
    assert endpoint["line"] > 0


def test_python_parser_extracts_django_viewset_crud_and_actions() -> None:
    from apkg.parsers.python_parser import PythonParser

    result = PythonParser().parse_source(
        """
from rest_framework.decorators import action
from rest_framework.viewsets import ModelViewSet

class UserViewSet(ModelViewSet):
    def list(self, request):
        return []

    @action(detail=True, methods=["post"])
    def activate(self, request, pk=None):
        return {}
""".lstrip(),
        file_path="users/views.py",
    )

    endpoints = result["universal"]["endpoints"]
    routes = {(endpoint["handler"], endpoint["method"], endpoint["route"]) for endpoint in endpoints}
    assert routes == {
        ("list", "GET", "/users/"),
        ("create", "POST", "/users/"),
        ("retrieve", "GET", "/users/{id}/"),
        ("update", "PUT", "/users/{id}/"),
        ("partial_update", "PATCH", "/users/{id}/"),
        ("destroy", "DELETE", "/users/{id}/"),
        ("activate", "POST", "/users/{id}/activate/"),
    }
    assert all(endpoint["controller"] == "UserViewSet" for endpoint in endpoints)