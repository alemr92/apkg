from __future__ import annotations

import json
from pathlib import Path

from apkg.analysis.pr_diff import build_pr_diff_markdown, main


def test_build_pr_diff_markdown_and_cli_exit_code(tmp_path: Path):
    base = {
        "architecture_analysis": {"score": {"overall": 80.0}, "graph": {"num_cycles": 1}},
        "smell_analysis": {"smells": []},
        "vulnerabilities": [],
    }
    head = {
        "architecture_analysis": {"score": {"overall": 86.0}, "graph": {"num_cycles": 0}},
        "smell_analysis": {"smells": []},
        "vulnerabilities": [],
    }

    md, passed = build_pr_diff_markdown(base, head)
    assert passed is True
    assert "✅ PASS" in md
    assert "+6.0" in md
    assert "-1" in md

    head_path = tmp_path / "head.json"
    base_path = tmp_path / "base.json"
    head_path.write_text(json.dumps(head), encoding="utf-8")
    base_path.write_text(json.dumps(base), encoding="utf-8")

    assert main([str(head_path), "--base", str(base_path)]) == 0
