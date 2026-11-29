from __future__ import annotations

from pathlib import Path

from apkg.detector import Detector
from apkg.parsers import LanguageRegistry
from apkg.pipeline import Pipeline
from apkg.scanner import Scanner


def _write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


class _RecordingParser:
    def __init__(self) -> None:
        self.calls: list[str] = []

    def parse_file_safe(self, path: str | Path, collector=None) -> dict[str, object]:
        self.calls.append(Path(path).name)
        return {"classes": [], "methods": [], "annotations": []}


class _PythonParser:
    def __init__(self) -> None:
        self.calls: list[str] = []

    def parse_file_safe(self, path: str | Path, collector=None) -> dict[str, object]:
        file_path = Path(path)
        self.calls.append(file_path.name)
        return {
            "classes": [
                {
                    "name": "PythonService",
                    "annotations": ["Service"],
                    "annotations_raw": [],
                    "methods": [{"name": "run", "annotations": [], "annotations_raw": []}],
                }
            ],
            "methods": [{"name": "run", "annotations": [], "annotations_raw": []}],
            "annotations": ["Service"],
        }


def test_scanner_can_filter_by_extension(tmp_path: Path) -> None:
    root = tmp_path / "repo"
    _write(root / "src" / "main" / "java" / "A.java", "public class A {}\n")
    _write(root / "service.py", "class Service:\n    pass\n")

    java_files = Scanner(root).scan()
    py_files = Scanner(root, extensions=(".py",)).scan()

    assert [path.name for path in java_files] == ["A.java"]
    assert [path.name for path in py_files] == ["service.py"]


def test_detector_reports_multiple_languages(tmp_path: Path) -> None:
    root = tmp_path / "repo"
    _write(root / "src" / "main" / "java" / "A.java", "public class A {}\n")
    _write(root / "service.py", "class Service:\n    pass\n")

    detection = Detector(root).detect()

    assert detection["language"]["name"] == "Java"
    detected_names = [item["name"] for item in detection.get("languages", [])]
    assert "Java" in detected_names
    assert "Python" in detected_names


def test_pipeline_uses_registered_python_parser(tmp_path: Path) -> None:
    root = tmp_path / "repo"
    _write(root / "service.py", "class Service:\n    pass\n")

    parser = _PythonParser()
    registry = LanguageRegistry()
    registry.register("python", lambda: parser, extensions=(".py",))

    result = Pipeline(parser_registry=registry).run(root)

    assert result["model"] is not None
    assert parser.calls == ["service.py"]
    assert result["model"]["entities"]["services"]


def test_pipeline_analyzes_python_by_default(tmp_path: Path) -> None:
    root = tmp_path / "repo"
    _write(root / "service.py", "class Service:\n    pass\n")

    result = Pipeline().run(root)

    assert result["model"] is not None
    assert result["model"]["entities"]["services"]


def test_language_registry_exposes_supported_extensions() -> None:
    registry = LanguageRegistry()
    registry.register("python", lambda: _PythonParser(), extensions=(".py",))

    assert registry.supports("python") is True
    assert registry.extensions_for("python") == (".py",)
    assert ".java" in registry.all_extensions()
    assert ".py" in registry.all_extensions()


def test_language_registry_supports_typescript_and_javascript() -> None:
    registry = LanguageRegistry()

    assert registry.supports("typescript") is True
    assert registry.supports("javascript") is True
    assert ".ts" in registry.extensions_for("typescript")
    assert ".tsx" in registry.extensions_for("typescript")
    assert ".js" in registry.extensions_for("javascript")


def test_pipeline_analyzes_typescript_by_default(tmp_path: Path) -> None:
    root = tmp_path / "repo"
    _write(
        root / "src" / "cats.controller.ts",
        """
import { Controller, Get } from '@nestjs/common';

@Controller('cats')
export class CatsController {
  @Get()
  findAll(): string {
    return 'ok';
  }
}
""",
    )

    result = Pipeline().run(root)

    assert result["model"] is not None
    controllers = result["model"]["entities"]["controllers"]
    assert [controller["name"] for controller in controllers] == ["CatsController"]
    assert any(endpoint["route"] == "/cats" for endpoint in result["model"]["endpoints"])


def test_pipeline_ignores_files_outside_the_dominant_language(tmp_path: Path) -> None:
    root = tmp_path / "repo"
    _write(root / "src" / "main" / "java" / "A.java", "public class A {}\n")
    _write(root / "src" / "main" / "java" / "B.java", "public class B {}\n")
    _write(root / "web" / "app.ts", "export class App {}\n")

    parser = _RecordingParser()
    registry = LanguageRegistry()
    registry.register("java", lambda: parser, extensions=(".java",))

    result = Pipeline(parser_registry=registry).run(root)

    assert result["model"] is not None
    assert parser.calls == ["A.java", "B.java"]