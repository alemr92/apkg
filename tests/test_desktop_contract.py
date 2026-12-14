"""APP-01/02 contract tests (no Rust toolchain required).

The desktop shell cannot be compiled on machines without cargo, so
this suite pins the *contract* instead: valid Tauri config/capabilities,
sidecar spawn + health + injection logic present in `main.rs`, the
webview config consumed by `api.ts`, and Tauri origins allowed by CORS.
`tauri build` itself remains an honest skip until cargo exists.
"""

from __future__ import annotations

import json
import shutil
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
TAURI_DIR = ROOT / "src-tauri"


def test_tauri_config_declares_sidecar_dev_and_bundle() -> None:
    config = json.loads((TAURI_DIR / "tauri.conf.json").read_text(encoding="utf-8"))
    assert config["build"]["devUrl"].startswith("http://127.0.0.1:")
    assert "beforeDevCommand" in config["build"]
    assert config["bundle"]["externalBin"] == ["binaries/apkg-sidecar"]
    assert config["app"]["windows"][0]["label"] == "main"
    csp = config["app"]["security"]["csp"]
    assert "127.0.0.1" in csp


def test_capabilities_are_minimal_and_loopback_only() -> None:
    caps = json.loads(
        (TAURI_DIR / "capabilities" / "default.json").read_text(encoding="utf-8")
    )
    permissions = json.dumps(caps["permissions"])
    assert "apkg-sidecar" in permissions
    # No http plugin permission exists in Tauri 2 core; loopback HTTP is
    # governed by the CSP `connect-src` in tauri.conf.json instead.
    assert "http:allow-fetch" not in permissions
    # No broad filesystem/shell grants.
    assert "fs:default" not in permissions
    assert "shell:allow-execute" not in permissions
    assert caps["windows"] == ["main"]


def test_main_rs_spawns_sidecar_waits_health_injects_and_kills() -> None:
    source = (TAURI_DIR / "src" / "main.rs").read_text(encoding="utf-8")
    for needle in (
        "sidecar(SIDECAR_NAME)",
        "/api/v1/health",
        "__APKG_CONFIG__",
        "APKG_DESKTOP_TOKEN",
        ".kill()",
        "WindowEvent::Destroyed",
        "wait_for_health",
        "free_loopback_port",
    ):
        assert needle in source, needle
    # The engine is never reimplemented in Rust (doc 30 decision).
    assert "uvicorn" in source


def test_build_rs_and_plugin_deps_are_declared() -> None:
    assert (TAURI_DIR / "build.rs").is_file()
    cargo = (TAURI_DIR / "Cargo.toml").read_text(encoding="utf-8")
    assert "tauri-build" in cargo
    assert "tauri-plugin-shell" in cargo


def test_api_ts_reads_desktop_config_before_env() -> None:
    api_ts = (ROOT / "dashboard-ui" / "src" / "lib" / "api.ts").read_text(encoding="utf-8")
    assert "__APKG_CONFIG__" in api_ts
    # Desktop injection must win over build-time env.
    desktop_pos = api_ts.index("window.__APKG_CONFIG__?.apiBaseUrl")
    env_pos = api_ts.index("import.meta.env.VITE_API_URL")
    assert desktop_pos < env_pos


def test_cors_allows_tauri_webview_origins(tmp_path, monkeypatch) -> None:
    from fastapi.testclient import TestClient

    from apkg.server.app import create_app

    monkeypatch.setenv("APKG_HOME", str(tmp_path))
    client = TestClient(create_app())
    response = client.options(
        "/api/v1/health",
        headers={
            "Origin": "https://tauri.localhost",
            "Access-Control-Request-Method": "GET",
        },
    )
    assert response.status_code == 200
    assert response.headers.get("access-control-allow-origin") == "https://tauri.localhost"


def _cargo_executable() -> str | None:
    found = shutil.which("cargo")
    if found:
        return found
    candidate = Path.home() / ".cargo" / "bin" / ("cargo.exe" if shutil.which("cargo") is None else "cargo")
    return str(candidate) if candidate.is_file() else None


@pytest.mark.skipif(_cargo_executable() is None, reason="Rust toolchain not installed")
def test_tauri_shell_compiles_when_cargo_exists() -> None:
    import subprocess

    cargo = _cargo_executable()
    assert cargo is not None
    proc = subprocess.run(
        [cargo, "check", "--manifest-path", str(TAURI_DIR / "Cargo.toml")],
        capture_output=True,
        text=True,
        timeout=900,
        check=False,
    )
    assert proc.returncode == 0, proc.stderr[-4000:]
