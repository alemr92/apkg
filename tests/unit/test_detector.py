from __future__ import annotations

from pathlib import Path


def _write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def test_detect_java_maven(tmp_path: Path) -> None:
    from apkg.detector import Detector

    root = tmp_path / "java_maven"
    root.mkdir()
    _write(
        root / "pom.xml",
        """<project>
  <modelVersion>4.0.0</modelVersion>
  <groupId>com.example</groupId>
  <artifactId>demo</artifactId>
  <version>0.0.1</version>
</project>
""",
    )
    _write(root / "src" / "main" / "java" / "App.java", "class App {}")

    result = Detector(root).detect()

    assert result["language"]["name"] == "Java"
    assert result["language"]["confidence"] >= 0.8
    assert result["build_tool"]["name"] == "Maven"
    assert result["build_tool"]["confidence"] >= 0.8


def test_detect_java_gradle(tmp_path: Path) -> None:
    from apkg.detector import Detector

    root = tmp_path / "java_gradle"
    root.mkdir()
    _write(root / "build.gradle", "plugins { id 'java' }")
    _write(root / "src" / "main" / "java" / "App.java", "class App {}")

    result = Detector(root).detect()

    assert result["language"]["name"] == "Java"
    assert result["language"]["confidence"] >= 0.8
    assert result["build_tool"]["name"] == "Gradle"
    assert result["build_tool"]["confidence"] >= 0.8


def test_detect_spring_boot(tmp_path: Path) -> None:
    from apkg.detector import Detector

    root = tmp_path / "spring_boot"
    root.mkdir()
    _write(
        root / "pom.xml",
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
    _write(root / "src" / "main" / "java" / "DemoApplication.java", "class DemoApplication {}")

    result = Detector(root).detect()

    assert any(fw["name"] == "Spring Boot" and fw["confidence"] >= 0.8 for fw in result["frameworks"])


def test_no_detection(tmp_path: Path) -> None:
    from apkg.detector import Detector

    root = tmp_path / "unknown"
    root.mkdir()
    _write(root / "README.md", "hello")

    result = Detector(root).detect()

    assert result["language"]["name"] is None
    assert result["language"]["confidence"] == 0.0
    assert result["build_tool"] is None
    assert result["frameworks"] == []


def test_detect_typescript_from_tsx_and_mts(tmp_path: Path) -> None:
    from apkg.detector import Detector

    root = tmp_path / "react_app"
    root.mkdir()
    _write(root / "src" / "App.tsx", "export function App() { return null; }\n")
    _write(root / "src" / "main.mts", "export const value = 1;\n")

    result = Detector(root).detect()

    assert result["language"]["name"] == "TypeScript"
    assert result["languages"][0]["file_count"] == 2


def test_detect_picks_the_most_common_language(tmp_path: Path) -> None:
    from apkg.detector import Detector

    root = tmp_path / "mixed"
    root.mkdir()
    _write(root / "src" / "main" / "java" / "App.java", "class App {}\n")
    for index in range(3):
        _write(root / "web" / f"module{index}.ts", "export const value = 1;\n")

    result = Detector(root).detect()

    assert result["language"]["name"] == "TypeScript"
    assert result["languages"][0]["file_count"] == 3
    assert [entry["name"] for entry in result["languages"]][0] == "TypeScript"

