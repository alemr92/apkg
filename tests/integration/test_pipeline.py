from __future__ import annotations

import json
from pathlib import Path

import pytest
from click.testing import CliRunner

from apkg.cli import cli
from apkg.errors import ErrorCode
from apkg.pipeline import Pipeline, PipelineError, run_analyze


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


def test_pipeline_full_flow(tmp_path: Path) -> None:
    project = tmp_path / "demo"
    project.mkdir()
    _sample_java_project(project)

    result = Pipeline().run(project)

    assert result["model"] is not None
    assert result["errors"] == []
    assert result["timing"]["total"] > 0
    assert "scanner" in result["timing"]


def test_pipeline_error_handling(tmp_path: Path) -> None:
    missing = tmp_path / "missing-project"

    result = Pipeline().run(missing)

    assert result["model"] is None
    assert any(e["code"] == ErrorCode.SCAN_001.value for e in result["errors"])

    out_dir = tmp_path / "out"
    with pytest.raises(PipelineError):
        run_analyze(missing, out_dir)


def test_pipeline_output_structure(tmp_path: Path) -> None:
    project = tmp_path / "demo"
    project.mkdir()
    _sample_java_project(project)

    result = Pipeline().run(project)

    assert set(result.keys()) == {"model", "errors", "timing", "excluded_entries"}
    model = result["model"]
    assert model["schema_version"] == "1.0"
    assert set(model["entities"].keys()) == {"controllers", "services", "repositories", "dtos", "events"}
    assert "universal" in model
    for err in result["errors"]:
        assert "code" in err
        assert "message" in err
        assert "step" in err


def test_pipeline_with_real_code(tmp_path: Path) -> None:
    project = tmp_path / "spring-demo"
    project.mkdir()
    _sample_java_project(project)

    result = Pipeline().run(project)
    model = result["model"]

    controllers = [e["name"] for e in model["entities"]["controllers"]]
    services = [e["name"] for e in model["entities"]["services"]]

    assert "HelloController" in controllers
    assert "UserService" in services
    assert result["timing"]["scanner"] >= 0

    # CLI path still writes analysis_report.json
    out_dir = tmp_path / "artifacts"
    run_analyze(project, out_dir)
    report = json.loads((out_dir / "analysis" / "analysis_report.json").read_text(encoding="utf-8"))
    assert report["model"] is not None
    assert (out_dir / "analysis" / "model.json").is_file()


def test_cli_compare_with_real_outputs(tmp_path: Path) -> None:
    project = tmp_path / "spring-demo"
    project.mkdir()
    _sample_java_project(project)

    current_out = tmp_path / "current"
    baseline_out = tmp_path / "baseline"
    compare_out = tmp_path / "compare"

    run_analyze(project, baseline_out)
    run_analyze(project, current_out)

    runner = CliRunner()
    result = runner.invoke(cli, ["compare", str(current_out), str(baseline_out), "--out", str(compare_out)])

    assert result.exit_code == 0, result.output
    report_path = compare_out / "analysis" / "comparison_report.json"
    summary_path = compare_out / "analysis" / "comparison_summary.md"
    assert report_path.is_file()
    assert summary_path.is_file()
    payload = json.loads(report_path.read_text(encoding="utf-8"))
    assert payload["artifact_type"] == "comparison_report"
    assert payload["metrics"]
