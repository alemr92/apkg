"""SEC-08/09: audit gates + Dependabot config are wired and honest."""

from __future__ import annotations

from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]


def test_dependabot_covers_pip_npm_and_actions():
    config = yaml.safe_load((ROOT / ".github" / "dependabot.yml").read_text(encoding="utf-8"))
    ecosystems = {u["package-ecosystem"] for u in config["updates"]}
    assert ecosystems == {"pip", "npm", "github-actions"}
    # Minor/patch grouped; majors stay individual (never blind-merged).
    for update in config["updates"]:
        groups = update.get("groups") or {}
        for group in groups.values():
            kinds = set(group.get("update-types") or [])
            assert kinds <= {"minor", "patch"}, f"group may swallow majors: {group}"


def test_ci_wires_pip_audit_and_npm_audit():
    workflow = (ROOT / ".github" / "workflows" / "tests.yaml").read_text(encoding="utf-8")
    assert "pip_audit -r requirements.lock" in workflow
    assert "npm audit" in workflow
    assert "SEC-08" in workflow


def test_lockfile_has_no_known_vulnerabilities():
    # Local mirror of the CI step: requires pip-audit installed; skips
    # gracefully when absent (CI installs it before running).
    import importlib.util
    import subprocess
    import sys

    if importlib.util.find_spec("pip_audit") is None:
        import pytest

        pytest.skip("pip-audit not installed (CI installs it)")
    proc = subprocess.run(
        [sys.executable, "-m", "pip_audit", "-r", "requirements.lock", "--format", "columns"],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        check=False,
    )
    assert proc.returncode == 0, (proc.stdout + proc.stderr)[-1000:]
