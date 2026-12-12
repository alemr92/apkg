"""Temporal coupling + bus factor from git history (AN-02/AN-03)."""

from __future__ import annotations

import subprocess
from pathlib import Path

import pytest

from apkg.analysis.git_cochange import detect_git_cochange
from apkg.exporters.findings import collect_model_findings


def _git(cwd: Path, *args: str) -> None:
    subprocess.run(
        ["git", "-C", str(cwd), *args],
        check=True,
        capture_output=True,
        text=True,
    )


def _commit(cwd: Path, message: str, author_name: str, author_email: str) -> None:
    env = {
        "GIT_AUTHOR_NAME": author_name,
        "GIT_AUTHOR_EMAIL": author_email,
        "GIT_COMMITTER_NAME": author_name,
        "GIT_COMMITTER_EMAIL": author_email,
    }
    import os

    merged = {**os.environ, **env}
    subprocess.run(
        ["git", "-C", str(cwd), "commit", "-q", "-m", message],
        check=True,
        capture_output=True,
        text=True,
        env=merged,
    )


def _repo(tmp_path: Path) -> Path:
    _git(tmp_path, "init", "-q")
    _git(tmp_path, "config", "user.email", "t@example.com")
    _git(tmp_path, "config", "user.name", "Tester")
    return tmp_path


def test_coupled_pair_reported_with_support_and_jaccard(tmp_path):
    repo = _repo(tmp_path)
    for index in range(4):
        (repo / "A.java").write_text(f"class A {{ int v{index}; }}\n", encoding="utf-8")
        (repo / "B.java").write_text(f"class B {{ int v{index}; }}\n", encoding="utf-8")
        _git(repo, "add", "A.java", "B.java")
        _commit(repo, f"coupled {index}", "Ana", "ana@example.com")
    # Uncoupled file, same author, enough commits for bus-factor noise check.
    (repo / "Solo.java").write_text("class Solo {}\n", encoding="utf-8")
    _git(repo, "add", "Solo.java")
    _commit(repo, "solo", "Ana", "ana@example.com")

    result = detect_git_cochange(repo, min_support=3)

    assert result["available"] is True
    pairs = {(p["file_a"], p["file_b"]): p for p in result["pairs"]}
    pair = pairs[("A.java", "B.java")]
    assert pair["support"] == 4
    assert pair["commits_a"] == 4
    assert pair["commits_b"] == 4
    assert pair["jaccard"] == pytest.approx(1.0)
    assert pair["confidence"] == "low"  # support < 5 stays honest


def test_single_author_file_flagged_bus_factor(tmp_path):
    repo = _repo(tmp_path)
    for index in range(6):
        (repo / "Critical.java").write_text(f"class Critical {{ int v{index}; }}\n", encoding="utf-8")
        _git(repo, "add", "Critical.java")
        _commit(repo, f"critical {index}", "Solo", "solo@example.com")
    # Shared file: two authors, never bus-factor.
    for version, author in enumerate(("Ana", "Ben")):
        (repo / "Shared.java").write_text(f"class Shared {{ int v{version}; }}\n", encoding="utf-8")
        _git(repo, "add", "Shared.java")
        _commit(repo, f"shared by {author}", author, f"{author.lower()}@example.com")

    result = detect_git_cochange(repo)

    flagged = {b["file"]: b for b in result["bus_factor"]}
    assert "Critical.java" in flagged
    assert flagged["Critical.java"]["authors"] == ["Solo"]
    assert flagged["Critical.java"]["commits"] == 6
    assert "Shared.java" not in flagged


def test_no_git_history_degrades_explicitly(tmp_path):
    result = detect_git_cochange(tmp_path)
    assert result["available"] is False
    assert result["pairs"] == []
    assert result["bus_factor"] == []


def test_lockfiles_and_vendor_are_not_coupled(tmp_path):
    repo = _repo(tmp_path)
    for index in range(3):
        (repo / "package-lock.json").write_text(f'{{"v": {index}}}\n', encoding="utf-8")
        (repo / "index.ts").write_text(f"export const v{index} = 1;\n", encoding="utf-8")
        _git(repo, "add", "-A")
        _commit(repo, f"change {index}", "Ana", "ana@example.com")

    result = detect_git_cochange(repo, min_support=2)
    files = {p["file_a"] for p in result["pairs"]} | {p["file_b"] for p in result["pairs"]}
    assert "package-lock.json" not in files


def test_findings_include_cochange_sources():
    model = {
        "git_cochange_analysis": {
            "available": True,
            "pairs": [
                {
                    "file_a": "A.java",
                    "file_b": "B.java",
                    "support": 12,
                    "commits_a": 15,
                    "commits_b": 14,
                    "jaccard": 0.7059,
                    "confidence": "high",
                }
            ],
            "bus_factor": [{"file": "Critical.java", "commits": 30, "authors": ["Solo"], "confidence": "high"}],
        }
    }

    findings = collect_model_findings(model)
    by_source = {f["source"]: f for f in findings}

    assert by_source["temporal_coupling"]["rule_id"] == "temporal_coupling"
    assert by_source["temporal_coupling"]["finding_id"].startswith("finding:temporal_coupling:")
    assert by_source["bus_factor"]["description"].startswith("Single author")
