from __future__ import annotations

import json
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
    assert (out_dir / "analysis").is_dir()
    assert (out_dir / "documentation").is_dir()
    assert (out_dir / "analysis" / "model.json").is_file()
    assert (out_dir / "analysis" / "README.md").is_file()
    assert (out_dir / "analysis" / "ARCHITECTURE.md").is_file()
    assert (out_dir / "analysis" / "ENDPOINTS.md").is_file()
    assert (out_dir / "analysis" / "DATAFLOW.md").is_file()
    assert (out_dir / "analysis" / "COMPONENTS.md").is_file()
    assert (out_dir / "analysis" / "architecture.mmd").is_file()
    assert (out_dir / "analysis" / "SUMMARY.json").is_file()
    assert (out_dir / "analysis" / "analysis_report.json").is_file()
    assert (out_dir / "documentation" / "openapi.json").is_file()


def test_all_exporters_run(tmp_path: Path) -> None:
    project = tmp_path / "demo"
    project.mkdir()
    _sample_java_project(project)
    out_dir = tmp_path / "artifacts"

    runner = CliRunner()
    result = runner.invoke(cli, ["analyze", str(project), "--out", str(out_dir)])

    assert result.exit_code == 0

    md = (out_dir / "analysis" / "README.md").read_text(encoding="utf-8")
    architecture = (out_dir / "analysis" / "ARCHITECTURE.md").read_text(encoding="utf-8")
    endpoints = (out_dir / "analysis" / "ENDPOINTS.md").read_text(encoding="utf-8")
    dataflow = (out_dir / "analysis" / "DATAFLOW.md").read_text(encoding="utf-8")
    components = (out_dir / "analysis" / "COMPONENTS.md").read_text(encoding="utf-8")
    json_text = (out_dir / "analysis" / "model.json").read_text(encoding="utf-8")
    mermaid = (out_dir / "analysis" / "architecture.mmd").read_text(encoding="utf-8")
    summary_json = (out_dir / "analysis" / "SUMMARY.json").read_text(encoding="utf-8")

    assert md.startswith("# demo - Architecture Analysis")
    assert architecture.startswith("# Project Architecture")
    assert endpoints.startswith("# API Endpoints Reference")
    assert dataflow.startswith("# Data Flow & Use Cases")
    assert components.startswith("# Components Reference")
    assert '"schema_version"' in json_text
    assert "graph" in mermaid.lower()
    assert '"artifact_type": "resumen_onboarding"' in summary_json


def test_analyze_supports_out_option(tmp_path: Path) -> None:
    project = tmp_path / "demo"
    project.mkdir()
    _sample_java_project(project)
    out_dir = tmp_path / "analysis"

    runner = CliRunner()
    result = runner.invoke(cli, ["analyze", str(project), "--out", str(out_dir)])

    assert result.exit_code == 0, result.output
    assert (out_dir / "analysis" / "model.json").is_file()
    assert (out_dir / "analysis" / "analysis_report.json").is_file()


def test_analyze_no_dashboard_skips_static_build(tmp_path: Path) -> None:
    project = tmp_path / "demo"
    project.mkdir()
    _sample_java_project(project)
    out_dir = tmp_path / "nodash"

    runner = CliRunner()
    result = runner.invoke(cli, ["analyze", str(project), "--out", str(out_dir), "--no-dashboard"])

    assert result.exit_code == 0, result.output
    assert "skipped (--no-dashboard)" in result.output
    assert (out_dir / "analysis" / "model.json").is_file()
    assert (out_dir / "documentation" / "REPORT.pdf").is_file()
    # The self-contained dashboard page is only produced by the Vite build.
    assert not (out_dir / "documentation" / "APKG_DASHBOARD.html").exists()


def test_analyze_no_pdfs_skips_pdf_reports(tmp_path: Path) -> None:
    project = tmp_path / "demo"
    project.mkdir()
    _sample_java_project(project)
    out_dir = tmp_path / "nopdfs"

    runner = CliRunner()
    result = runner.invoke(
        cli,
        [
            "analyze",
            str(project),
            "--out",
            str(out_dir),
            "--no-dashboard",
            "--no-pdfs",
        ],
    )

    assert result.exit_code == 0, result.output
    assert "skipped (--no-pdfs)" in result.output
    assert (out_dir / "analysis" / "model.json").is_file()
    docs = out_dir / "documentation"
    assert not (docs / "REPORT.pdf").exists()
    assert not (docs / "AUDIT_REPORT.pdf").exists()
    assert not (docs / "TECHNICAL_REPORT.pdf").exists()
    # Non-PDF documentation artifacts are still produced.
    assert (docs / "REPORT.html").is_file()
    assert (docs / "CONFLUENCE.html").is_file()


def test_demo_command_analyzes_bundled_example(tmp_path: Path) -> None:
    """PROD-12: `apkg demo` is reproducible from a clean directory."""
    out_dir = tmp_path / "demo-out"

    runner = CliRunner()
    result = runner.invoke(cli, ["demo", "--example", "spring-basic", "--out", str(out_dir)])

    assert result.exit_code == 0, result.output
    assert "Demo ready" in result.output
    assert (out_dir / "source").is_dir()
    assert (out_dir / "analysis" / "model.json").is_file()
    assert (out_dir / "documentation" / "REPORT.html").is_file()
    # Demo is fast-path: no embedded Vite build, no PDFs.
    assert not (out_dir / "documentation" / "REPORT.pdf").exists()


def test_demo_command_rejects_unknown_example(tmp_path: Path) -> None:
    runner = CliRunner()
    result = runner.invoke(cli, ["demo", "--example", "does-not-exist", "--out", str(tmp_path / "x")])

    assert result.exit_code != 0
    assert "Bundled example not found" in result.output


def test_cli_help_mentions_commands() -> None:
    runner = CliRunner()

    result = runner.invoke(cli, ["--help"])

    assert result.exit_code == 0, result.output
    assert "analyze" in result.output
    assert "demo" in result.output
    assert "open" in result.output


def test_cli_version_reports_package_version() -> None:
    runner = CliRunner()

    result = runner.invoke(cli, ["--version"])

    assert result.exit_code == 0, result.output
    assert "apkg, version 2.6.0" in result.output


def test_error_handling(tmp_path: Path) -> None:
    missing = tmp_path / "does-not-exist"
    out_dir = tmp_path / "out"

    runner = CliRunner()
    result = runner.invoke(cli, ["analyze", str(missing), "--out", str(out_dir)])

    assert result.exit_code != 0


def test_open_command_opens_stable_dashboard_file(tmp_path: Path, monkeypatch) -> None:
    target = tmp_path / "documentation" / "APKG_DASHBOARD.html"
    target.parent.mkdir(parents=True)
    target.write_text("<!doctype html>", encoding="utf-8")
    opened: list[str] = []
    monkeypatch.setattr("apkg.cli.webbrowser.open", opened.append)

    runner = CliRunner()
    result = runner.invoke(cli, ["open", "--path", str(tmp_path)])

    assert result.exit_code == 0, result.output
    assert opened == [target.resolve().as_uri()]


def test_open_command_reports_missing_artifact(tmp_path: Path) -> None:
    runner = CliRunner()
    result = runner.invoke(cli, ["open", "--path", str(tmp_path)])

    assert result.exit_code != 0
    assert "No dashboard or report found" in result.output
