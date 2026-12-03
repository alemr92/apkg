"""Automated release readiness check script (DOC-10)."""
from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
UI = ROOT / "dashboard-ui"
NODE_BIN = r"C:\Users\Alejandro\AppData\Local\ms-playwright-go\1.57.0"


def _run(cmd: list[str], cwd: Path) -> None:
    env = os.environ.copy()
    if Path(NODE_BIN).exists():
        env["PATH"] = NODE_BIN + os.pathsep + env.get("PATH", "")
    print(f"[release_check] Running: {' '.join(cmd)} (cwd={cwd.name})")
    subprocess.run(cmd, cwd=str(cwd), env=env, check=True)


def main() -> int:
    _run(["npm.cmd" if os.name == "nt" else "npm", "run", "typecheck"], UI)
    _run(["node", "./node_modules/vitest/vitest.mjs", "run"], UI)
    _run(["node", "./node_modules/vite/bin/vite.js", "build"], UI)
    _run(["node", "./scripts/check-bundle.mjs"], UI)
    _run([sys.executable, "scripts/check_coverage.py"], ROOT)
    _run(
        [
            sys.executable,
            "-m",
            "pytest",
            "tests/test_api_contract.py",
            "tests/test_openapi_types.py",
            "tests/test_docs_claims.py",
            "-q",
        ],
        ROOT,
    )
    print("[release_check] ALL RELEASE CHECKS PASSED")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
