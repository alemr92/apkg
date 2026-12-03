from __future__ import annotations

import shutil
import subprocess
from pathlib import Path

import pytest


def _write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def _java_repo(root: Path) -> None:
    _write(root / "HelloController.java", "public class HelloController {}\n")


def test_pipeline_tracks_changed_files_with_cache_manager(tmp_path: Path) -> None:
    from apkg.pipeline import Pipeline

    root = tmp_path / "repo"
    output = tmp_path / "output"
    _java_repo(root)
    pipeline = Pipeline(enable_semgrep=False, enable_git=False)

    first = pipeline.run(root, output)
    second = pipeline.run(root, output)

    assert first["cache_changes"]["added_files"] == ["HelloController.java"]
    assert first["cache_changes"]["deleted_files"] == []
    assert second["cache_changes"]["changed_files"] == []
    assert second["cache_changes"]["added_files"] == []
    assert second["cache_changes"]["deleted_files"] == []
    assert (output / "cache" / "file_signatures.json").is_file()
    assert isinstance(second["cache_stats"], dict)


def test_pipeline_records_semgrep_findings(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> None:
    from apkg.pipeline import Pipeline

    root = tmp_path / "repo"
    _java_repo(root)
    seen: dict[str, str] = {}

    def fake_scan(self):
        seen["path"] = str(self.project_path)
        return [
            {
                "rule_id": "controller-repository-direct-access",
                "file": "HelloController.java",
                "line": 1,
                "message": "Use a service",
                "severity": "WARNING",
            }
        ]

    monkeypatch.setattr("apkg.pipeline.pipeline.SemgrepScanner.scan", fake_scan)

    result = Pipeline(enable_git=False).run(root)

    assert result["model"] is not None
    assert result["model"]["semgrep_findings"][0]["rule_id"] == "controller-repository-direct-access"
    assert seen["path"] == str(root.resolve())


@pytest.mark.skipif(shutil.which("git") is None, reason="git executable is not available")
def test_pipeline_attaches_git_metadata(tmp_path: Path) -> None:
    from apkg.pipeline import Pipeline

    root = tmp_path / "repo"
    _java_repo(root)
    subprocess.run(["git", "init"], cwd=root, check=True, stdin=subprocess.DEVNULL, capture_output=True)
    subprocess.run(["git", "config", "user.email", "apkg@example.test"], cwd=root, check=True, stdin=subprocess.DEVNULL, capture_output=True)
    subprocess.run(["git", "config", "user.name", "APKG Test"], cwd=root, check=True, stdin=subprocess.DEVNULL, capture_output=True)
    subprocess.run(["git", "add", "."], cwd=root, check=True, stdin=subprocess.DEVNULL, capture_output=True)
    subprocess.run(["git", "commit", "-m", "initial import"], cwd=root, check=True, stdin=subprocess.DEVNULL, capture_output=True)

    result = Pipeline(enable_semgrep=False).run(root)

    assert result["model"] is not None
    git_info = result["model"]["git"]
    assert git_info["is_git_repo"] is True
    assert git_info["current_branch"]
    assert git_info["last_commit"]["message"] == "initial import"


def test_pipeline_can_disable_optional_semgrep_and_git(tmp_path: Path) -> None:
    from apkg.pipeline import Pipeline

    root = tmp_path / "repo"
    _java_repo(root)

    result = Pipeline(enable_semgrep=False, enable_git=False).run(root)

    assert result["model"] is not None
    assert "semgrep_findings" not in result["model"]
    assert "git" not in result["model"]
