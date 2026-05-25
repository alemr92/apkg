from __future__ import annotations

import json
from pathlib import Path

from apkg.service import AnalysisService


def _write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def _sample_java_project(root: Path, class_name: str) -> None:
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
        root / "src" / "main" / "java" / f"{class_name}.java",
        f"public class {class_name} {{\n  public String ping() {{ return \"ok\"; }}\n}}\n",
    )


def test_analysis_service_analyze_many(tmp_path: Path) -> None:
    project_a = tmp_path / "alpha"
    project_b = tmp_path / "beta"
    _sample_java_project(project_a, "AlphaController")
    _sample_java_project(project_b, "BetaController")

    service = AnalysisService(parse_workers=2)
    results = service.analyze_many([project_a, project_b], tmp_path / "outputs")

    assert len(results) == 2
    assert (tmp_path / "outputs" / "alpha" / "analysis" / "model.json").is_file()
    assert (tmp_path / "outputs" / "beta" / "analysis" / "model.json").is_file()
    assert results[0]["result"]["model"] is not None
    assert results[1]["result"]["model"] is not None
    assert results[0]["request"]["artifact_type"] == "analysis_request"


def test_analysis_service_analyze_many_async(tmp_path: Path) -> None:
    project_a = tmp_path / "alpha"
    project_b = tmp_path / "beta"
    _sample_java_project(project_a, "AlphaController")
    _sample_java_project(project_b, "BetaController")

    service = AnalysisService(parse_workers=2)
    results = service.analyze_many_async([project_a, project_b], tmp_path / "outputs", max_workers=2)

    assert len(results) == 2
    assert [item["project_path"] for item in results] == [str(project_a), str(project_b)]
    assert (tmp_path / "outputs" / "alpha" / "analysis" / "model.json").is_file()
    assert (tmp_path / "outputs" / "beta" / "analysis" / "model.json").is_file()
    assert results[0]["result"]["model"] is not None
    assert results[1]["result"]["model"] is not None


def test_analysis_service_builds_contract(tmp_path: Path) -> None:
    project = tmp_path / "demo"
    _sample_java_project(project, "ContractController")

    service = AnalysisService(parse_workers=1)
    result = service.analyze_project(project, tmp_path / "output")
    contract = service.build_contract(project_path=project, output_dir=tmp_path / "output", result=result)

    assert contract["artifact_type"] == "analysis_response"
    assert contract["request"]["project_path"] == str(project)
    assert contract["status"] == "ok"
    assert contract["model"] is not None
    json.dumps(contract, ensure_ascii=False)