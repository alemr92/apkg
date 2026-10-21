from __future__ import annotations

from pathlib import Path

from apkg.parsers import LanguageRegistry
from apkg.pipeline import Pipeline


class _RecordingParser:
    def __init__(self) -> None:
        self.calls: list[str] = []

    def parse_file_safe(self, path: str | Path, collector=None) -> dict[str, object]:
        file_path = Path(path)
        self.calls.append(file_path.name)
        stem = file_path.stem
        return {
            "classes": [
                {
                    "name": f"{stem}Controller",
                    "annotations": ["RestController"],
                    "annotations_raw": ["@RestController"],
                    "methods": [{"name": "ping", "annotations": [], "annotations_raw": []}],
                }
            ],
            "methods": [{"name": "ping", "annotations": [], "annotations_raw": []}],
            "annotations": ["RestController"],
        }


def _write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def test_language_registry_registers_and_resolves_parsers() -> None:
    registry = LanguageRegistry()
    registry.register("python", lambda: object())

    parser = registry.get_parser("python")

    assert parser is not None


def test_pipeline_uses_registered_java_parser(tmp_path: Path) -> None:
    project = tmp_path / "demo"
    project.mkdir()
    _write(
        project / "pom.xml",
        """<project>
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
  </dependencies>
</project>
""",
    )
    _write(project / "src" / "main" / "java" / "HelloController.java", "public class HelloController {}\n")
    _write(project / "src" / "main" / "java" / "UserService.java", "public class UserService {}\n")

    parser_instance = _RecordingParser()
    registry = LanguageRegistry()
    registry.register("java", lambda: parser_instance)

    result = Pipeline(parser_registry=registry).run(project)

    assert result["model"] is not None
    assert parser_instance.calls == ["HelloController.java", "UserService.java"]


def test_pipeline_can_parse_in_parallel(tmp_path: Path) -> None:
        project = tmp_path / "demo"
        project.mkdir()
        _write(
                project / "pom.xml",
                """<project>
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
    </dependencies>
</project>
""",
        )
        _write(project / "src" / "main" / "java" / "HelloController.java", "public class HelloController {}\n")
        _write(project / "src" / "main" / "java" / "UserService.java", "public class UserService {}\n")

        parser_instance = _RecordingParser()
        registry = LanguageRegistry()
        registry.register("java", lambda: parser_instance)

        result = Pipeline(parser_registry=registry, parse_workers=2).run(project)

        assert result["model"] is not None
        assert set(parser_instance.calls) == {"HelloController.java", "UserService.java"}


def test_pipeline_reuses_parse_cache(tmp_path: Path) -> None:
        project = tmp_path / "demo"
        out_dir = tmp_path / "out"
        project.mkdir()
        _write(
                project / "pom.xml",
                """<project>
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
    </dependencies>
</project>
""",
        )
        _write(project / "src" / "main" / "java" / "HelloController.java", "public class HelloController {}\n")
        _write(project / "src" / "main" / "java" / "UserService.java", "public class UserService {}\n")

        parser_instance = _RecordingParser()
        registry = LanguageRegistry()
        registry.register("java", lambda: parser_instance)

        first_result = Pipeline(parser_registry=registry, parse_workers=2).run(project, output_dir=out_dir)
        second_result = Pipeline(parser_registry=registry, parse_workers=2).run(project, output_dir=out_dir)

        assert first_result["model"] is not None
        assert second_result["model"] is not None
        assert sorted(parser_instance.calls) == ["HelloController.java", "UserService.java"]


def test_cache_invalidates_when_parser_identity_changes(tmp_path: Path) -> None:
        project = tmp_path / "demo"
        out_dir = tmp_path / "out"
        project.mkdir()
        _write(
                project / "pom.xml",
                """<project>
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
    </dependencies>
</project>
""",
        )
        _write(project / "src" / "main" / "java" / "HelloController.java", "public class HelloController {}\n")

        first_parser = _RecordingParser()
        first_registry = LanguageRegistry()
        first_registry.register("java", lambda: first_parser)
        Pipeline(parser_registry=first_registry, parse_workers=1).run(project, output_dir=out_dir)

        class _NewRecordingParser(_RecordingParser):
                pass

        second_parser = _NewRecordingParser()
        second_registry = LanguageRegistry()
        second_registry.register("java", lambda: second_parser)
        Pipeline(parser_registry=second_registry, parse_workers=1).run(project, output_dir=out_dir)

        assert first_parser.calls == ["HelloController.java"]
        assert second_parser.calls == ["HelloController.java"]


def test_cache_invalidates_when_file_content_changes_same_size(tmp_path: Path) -> None:
        project = tmp_path / "demo"
        out_dir = tmp_path / "out"
        project.mkdir()
        _write(
                project / "pom.xml",
                """<project>
    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
    </dependencies>
</project>
""",
        )
        source_file = project / "src" / "main" / "java" / "HelloController.java"
        _write(source_file, "public class HelloController { int a = 1; }\n")

        parser_instance = _RecordingParser()
        registry = LanguageRegistry()
        registry.register("java", lambda: parser_instance)

        Pipeline(parser_registry=registry, parse_workers=1).run(project, output_dir=out_dir)
        _write(source_file, "public class HelloController { int b = 2; }\n")
        Pipeline(parser_registry=registry, parse_workers=1).run(project, output_dir=out_dir)

        assert parser_instance.calls == ["HelloController.java", "HelloController.java"]
