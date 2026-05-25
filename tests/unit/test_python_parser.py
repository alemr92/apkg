from __future__ import annotations

from pathlib import Path


def _write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def test_python_parser_extracts_classes_and_methods(tmp_path: Path) -> None:
    from apkg.parsers import PythonParser

    src = tmp_path / "sample.py"
    _write(
        src,
        """
@service
class SampleService:
    value: int = 1

    def run(self):
        return True

    @get("/health")
    def health(self) -> str:
        return "ok"
""".lstrip(),
    )

    result = PythonParser().parse_file(src)
    cls = result["classes"][0]

    assert cls["name"] == "SampleService"
    assert cls["file"] == str(src)
    assert cls["line"] == 2
    assert cls["stereotype"] == "service"
    assert "Service" in cls["annotations"]
    assert cls["methods"][0]["name"] == "run"
    assert cls["methods"][0]["file"] == str(src)
    assert cls["methods"][0]["line"] == 5
    assert cls["methods"][1]["return_type"] == "str"
    assert cls["methods"][1]["annotations"] == ["GetMapping"]
    assert cls["methods"][1]["annotations_raw"]
    assert cls["fields"][0]["name"] == "value"
    assert cls["fields"][0]["type"] == "int"
    assert cls["methods"][1]["source_span"]["start_line"] == 9
    assert result["universal"]["language"] == "python"
    assert result["universal"]["classes"][0]["name"] == "SampleService"


def test_python_parser_marks_controller_classes_as_rest_controller(tmp_path: Path) -> None:
    from apkg.parsers import PythonParser

    src = tmp_path / "api.py"
    _write(
        src,
        """
class UsersController:
    @get("/users")
    def list(self):
        return []
""".lstrip(),
    )

    result = PythonParser().parse_file(src)
    cls = result["classes"][0]

    assert cls["stereotype"] == "controller"
    assert cls["annotations"] == ["RestController"]


def test_python_parser_is_deterministic(tmp_path: Path) -> None:
    from apkg.parsers import PythonParser

    src = tmp_path / "stable.py"
    _write(
        src,
        """
class StableService:
    def first(self):
        return 1

    def second(self):
        return 2
""".lstrip(),
    )

    parser = PythonParser()
    first = parser.parse_file(src)
    second = parser.parse_file(src)

    assert first == second
    assert [method["name"] for method in first["classes"][0]["methods"]] == ["first", "second"]
    assert first["universal"]["methods"][0]["parent_class"] == "StableService"
