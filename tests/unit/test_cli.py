from __future__ import annotations

from pathlib import Path

from click.testing import CliRunner

from apkg.cli import cli


def _write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def _sample_java_project(root: Path) -> None:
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
    _write(
        root / "src" / "main" / "java" / "HelloController.java",
        """
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
public class HelloController {
  @GetMapping("/hello")
  public String hello() { return "ok"; }
}
""".lstrip(),
    )
    _write(
        root / "src" / "main" / "java" / "UserService.java",
        """
import org.springframework.stereotype.Service;

@Service
public class UserService {
  public String getUser() { return "user"; }
}
""".lstrip(),
    )


def test_analyze_command_basic(tmp_path: Path) -> None:
    project = tmp_path / "demo"
    project.mkdir()
    _sample_java_project(project)
    out_dir = tmp_path / "output"

    runner = CliRunner()
    result = runner.invoke(cli, ["analyze", str(project), "--out", str(out_dir)])

    assert result.exit_code == 0, result.output
    assert "Scanning" in result.output or "scan" in result.output.lower()


def test_output_directory_created(tmp_path: Path) -> None:
    project = tmp_path / "demo"
    project.mkdir()
    _sample_java_project(project)
    out_dir = tmp_path / "out"

    runner = CliRunner()
    result = runner.invoke(cli, ["analyze", str(project), "--out", str(out_dir)])

    assert result.exit_code == 0
    assert out_dir.is_dir()
    assert (out_dir / "model.json").is_file()
    assert (out_dir / "README.md").is_file()
    assert (out_dir / "ARCHITECTURE.md").is_file()
    assert (out_dir / "ENDPOINTS.md").is_file()
    assert (out_dir / "DATAFLOW.md").is_file()
    assert (out_dir / "COMPONENTS.md").is_file()
    assert (out_dir / "architecture.mmd").is_file()


def test_all_exporters_run(tmp_path: Path) -> None:
    project = tmp_path / "demo"
    project.mkdir()
    _sample_java_project(project)
    out_dir = tmp_path / "artifacts"

    runner = CliRunner()
    result = runner.invoke(cli, ["analyze", str(project), "--out", str(out_dir)])

    assert result.exit_code == 0

    md = (out_dir / "README.md").read_text(encoding="utf-8")
    architecture = (out_dir / "ARCHITECTURE.md").read_text(encoding="utf-8")
    endpoints = (out_dir / "ENDPOINTS.md").read_text(encoding="utf-8")
    dataflow = (out_dir / "DATAFLOW.md").read_text(encoding="utf-8")
    components = (out_dir / "COMPONENTS.md").read_text(encoding="utf-8")
    json_text = (out_dir / "model.json").read_text(encoding="utf-8")
    mermaid = (out_dir / "architecture.mmd").read_text(encoding="utf-8")

    assert md.startswith("# demo - Architecture Analysis")
    assert architecture.startswith("# Project Architecture")
    assert endpoints.startswith("# API Endpoints Reference")
    assert dataflow.startswith("# Data Flow & Use Cases")
    assert components.startswith("# Components Reference")
    assert '"schema_version"' in json_text
    assert "graph" in mermaid.lower()


def test_error_handling(tmp_path: Path) -> None:
    missing = tmp_path / "does-not-exist"
    out_dir = tmp_path / "out"

    runner = CliRunner()
    result = runner.invoke(cli, ["analyze", str(missing), "--out", str(out_dir)])

    assert result.exit_code != 0
