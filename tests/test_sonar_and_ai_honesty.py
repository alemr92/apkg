"""INT27-05/07: Sonar SSRF+vault and honest AI mode disclosure (no network)."""

from __future__ import annotations

import json

from fastapi.testclient import TestClient

from apkg.server.app import create_app
from apkg.server.routes import ai as ai_routes
from apkg.server.routes import analysis_ext
from apkg.analysis.sonar import SonarScanner
from apkg.workspace.manager import WorkspaceManager


class _FakeResponse:
    status = 200

    def __enter__(self):
        return self

    def __exit__(self, *exc) -> bool:
        return False

    def read(self) -> bytes:
        payload = {
            "component": {
                "key": "demo",
                "name": "Demo",
                "measures": [
                    {"metric": "bugs", "value": "3"},
                    {"metric": "coverage", "value": "71.5"},
                ],
            }
        }
        return json.dumps(payload).encode("utf-8")


def test_sonar_scanner_refuses_private_host_without_contacting_it(monkeypatch) -> None:
    calls: list = []

    def recording_urlopen(req, timeout=None):  # noqa: ARG001
        calls.append(req)
        return _FakeResponse()

    import apkg.analysis.sonar as sonar_module

    monkeypatch.setattr(sonar_module.urllib.request, "urlopen", recording_urlopen)

    result = SonarScanner(
        host="https://192.168.1.10:9000", token="tok", project_key="demo"
    ).fetch_metrics()

    assert result["error"] == "Sonar host refused by SSRF policy"
    assert calls == []


def test_sonar_scanner_fetches_public_host_with_basic_auth(monkeypatch) -> None:
    seen: dict = {}

    def recording_urlopen(req, timeout=None):  # noqa: ARG001
        seen["url"] = req.full_url
        seen["auth"] = req.get_header("Authorization")
        return _FakeResponse()

    import apkg.analysis.sonar as sonar_module

    monkeypatch.setattr(sonar_module.urllib.request, "urlopen", recording_urlopen)

    result = SonarScanner(
        host="https://sonar.example.com", token="secret-token", project_key="demo"
    ).fetch_metrics()

    assert result["summary"]["bugs"] == 3
    assert result["summary"]["coverage"] == 71.5
    # Token travels in the Authorization header only — never in the URL.
    assert "secret-token" not in seen["url"]
    assert seen["auth"] is not None and seen["auth"].startswith("Basic ")


def test_sonar_route_reads_credentials_from_vault(tmp_path, monkeypatch) -> None:
    manager = WorkspaceManager(apkg_home=tmp_path / "home")
    manager.set_credential("sonar_token", "vault-token")
    manager.set_credential("sonar_url", "https://sonar.example.com")
    monkeypatch.setattr(analysis_ext, "_manager", manager)

    def recording_urlopen(req, timeout=None):  # noqa: ARG001
        return _FakeResponse()

    import apkg.analysis.sonar as sonar_module

    monkeypatch.setattr(sonar_module.urllib.request, "urlopen", recording_urlopen)

    client = TestClient(create_app())
    response = client.post(
        "/api/projects/any-id/analysis/sonar",
        json={"host": "", "token": "", "project_key": "demo"},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["source"] == "sonar"
    assert body["summary"]["bugs"] == 3


def _ai_client(tmp_path, monkeypatch, *, token: str | None):
    manager = WorkspaceManager(apkg_home=tmp_path / "home")
    monkeypatch.setattr(ai_routes, "_manager", manager)
    if token:
        manager.set_credential("openai_token", token)

    class _Project:
        name = "demo"
        path = str(tmp_path)

    monkeypatch.setattr(manager, "get_project", lambda pid: _Project())
    monkeypatch.setattr(
        manager,
        "load_model",
        lambda pid: {
            "universal": {"classes": []},
            "endpoints": [],
            "architecture_analysis": {"score": {"overall": 80}, "smells": {"detected": []}},
        },
    )
    return TestClient(create_app())


def test_ai_chat_without_provider_discloses_local_fallback(tmp_path, monkeypatch) -> None:
    client = _ai_client(tmp_path, monkeypatch, token=None)

    response = client.post("/api/projects/p1/ai/chat", json={"query": "hola"})

    assert response.status_code == 200
    body = response.json()
    assert body["mode"] == "local-fallback"
    assert body["mode_reason"] == "no-provider-configured"


def test_ai_chat_provider_error_is_disclosed_not_swallowed(tmp_path, monkeypatch) -> None:
    client = _ai_client(tmp_path, monkeypatch, token="sk-test")

    def failing_urlopen(req, timeout=None):  # noqa: ARG001
        raise OSError("network down")

    monkeypatch.setattr(ai_routes.urllib.request, "urlopen", failing_urlopen)

    response = client.post("/api/projects/p1/ai/chat", json={"query": "hola"})

    assert response.status_code == 200
    body = response.json()
    assert body["mode"] == "local-fallback"
    assert body["mode_reason"] == "provider-error: OSError"
