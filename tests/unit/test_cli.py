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
    assert (out_dir / "documentation" / "REPORT.html").is_file()
    assert (out_dir / "documentation" / "REPORT.pdf").is_file()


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
    report_html = (out_dir / "documentation" / "REPORT.html").read_text(encoding="utf-8")
    report_pdf = (out_dir / "documentation" / "REPORT.pdf").read_bytes()

    assert md.startswith("# demo - Architecture Analysis")
    assert architecture.startswith("# Project Architecture")
    assert endpoints.startswith("# API Endpoints Reference")
    assert dataflow.startswith("# Data Flow & Use Cases")
    assert components.startswith("# Components Reference")
    assert '"schema_version"' in json_text
    assert "graph" in mermaid.lower()
    assert '"artifact_type": "resumen_onboarding"' in summary_json
    # REPORT.html can be either the legacy HTML exporter or the Vite dashboard (when npm is available)
    assert "APKG" in report_html and "<html" in report_html.lower()
    assert report_pdf.startswith(b"%PDF")


def test_analyze_with_baseline_writes_comparison_report(tmp_path: Path) -> None:
    project = tmp_path / "demo"
    project.mkdir()
    _sample_java_project(project)
    baseline_out = tmp_path / "baseline"
    out_dir = tmp_path / "comparison"

    runner = CliRunner()
    baseline_result = runner.invoke(cli, ["analyze", str(project), "--out", str(baseline_out)])
    assert baseline_result.exit_code == 0, baseline_result.output

    result = runner.invoke(cli, ["analyze", str(project), "--out", str(out_dir), "--baseline", str(baseline_out)])

    assert result.exit_code == 0, result.output
    report_path = out_dir / "analysis" / "comparison_report.json"
    summary_path = out_dir / "analysis" / "comparison_summary.md"
    assert report_path.is_file()
    assert summary_path.is_file()
    payload = json.loads(report_path.read_text(encoding="utf-8"))
    assert payload["artifact_type"] == "comparison_report"
    assert payload["metrics"]


def test_compare_command_writes_comparison_report(tmp_path: Path) -> None:
    project = tmp_path / "demo"
    project.mkdir()
    _sample_java_project(project)
    current_out = tmp_path / "current"
    baseline_out = tmp_path / "baseline"
    compare_out = tmp_path / "compare"

    runner = CliRunner()
    baseline_result = runner.invoke(cli, ["analyze", str(project), "--out", str(baseline_out)])
    assert baseline_result.exit_code == 0, baseline_result.output

    current_result = runner.invoke(cli, ["analyze", str(project), "--out", str(current_out)])
    assert current_result.exit_code == 0, current_result.output

    result = runner.invoke(cli, ["compare", str(current_out), str(baseline_out), "--out", str(compare_out)])

    assert result.exit_code == 0, result.output
    assert "comparison_report.json written" in result.output
    assert "comparison_summary.md written" in result.output
    assert "Changed metrics:" in result.output
    assert "Changed fingerprints:" in result.output
    report_path = compare_out / "analysis" / "comparison_report.json"
    summary_path = compare_out / "analysis" / "comparison_summary.md"
    assert report_path.is_file()
    assert summary_path.is_file()
    payload = json.loads(report_path.read_text(encoding="utf-8"))
    assert payload["artifact_type"] == "comparison_report"
    assert payload["architecture"]["module_map"]
    assert payload["architecture"]["module_dependencies"]
    assert payload["audit"]["current_output"].endswith("current")
    assert payload["audit"]["report_output"].endswith("compare")
    assert payload["metrics"]
    summary_text = summary_path.read_text(encoding="utf-8")
    # Summary is in Spanish; module snapshot section only appears when modules are detected
    assert "Resumen de comparación" in summary_text
    assert "Trazabilidad" in summary_text or "auditor" in summary_text.lower()
    assert "Métricas comparadas" in summary_text


def test_cli_help_mentions_compare_and_baseline() -> None:
    runner = CliRunner()

    result = runner.invoke(cli, ["--help"])

    assert result.exit_code == 0, result.output
    assert "compare" in result.output
    assert "analyze" in result.output

    analyze_help = runner.invoke(cli, ["analyze", "--help"])

    assert analyze_help.exit_code == 0, analyze_help.output
    assert "--baseline" in analyze_help.output


def test_cli_version_reports_package_version() -> None:
    runner = CliRunner()

    result = runner.invoke(cli, ["--version"])

    assert result.exit_code == 0, result.output
    assert "apkg, version 1.1.0" in result.output


def test_error_handling(tmp_path: Path) -> None:
    missing = tmp_path / "does-not-exist"
    out_dir = tmp_path / "out"

    runner = CliRunner()
    result = runner.invoke(cli, ["analyze", str(missing), "--out", str(out_dir)])

    assert result.exit_code != 0
