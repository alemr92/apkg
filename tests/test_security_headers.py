"""Security headers must be present on every HTTP response."""

from __future__ import annotations

from fastapi.testclient import TestClient

from apkg.server.app import create_app

EXPECTED = {
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "no-referrer",
    "permissions-policy": "camera=(), microphone=(), geolocation=()",
}


def _assert_headers(response) -> None:
    for name, value in EXPECTED.items():
        assert response.headers.get(name) == value, f"missing or wrong {name}"


def test_security_headers_on_successful_response(monkeypatch):
    monkeypatch.delenv("APKG_API_TOKEN", raising=False)
    client = TestClient(create_app())

    response = client.get("/api/health")

    assert response.status_code == 200
    _assert_headers(response)


def test_security_headers_on_unauthorized_response(monkeypatch):
    monkeypatch.setenv("APKG_API_TOKEN", "audit-secret")
    client = TestClient(create_app())

    response = client.get("/api/projects")

    assert response.status_code == 401
    _assert_headers(response)


def test_security_headers_on_not_found(monkeypatch):
    monkeypatch.delenv("APKG_API_TOKEN", raising=False)
    client = TestClient(create_app())

    response = client.get("/api/does-not-exist")

    assert response.status_code == 404
    _assert_headers(response)


def test_csp_report_only_by_default(monkeypatch):
    monkeypatch.delenv("APKG_API_TOKEN", raising=False)
    monkeypatch.delenv("APKG_CSP", raising=False)
    client = TestClient(create_app())

    response = client.get("/api/health")

    policy = response.headers.get("content-security-policy-report-only")
    assert policy is not None
    assert "default-src 'self'" in policy
    # Report-only must never silently become enforcing.
    assert response.headers.get("content-security-policy") is None


def test_csp_enforce_mode_and_off_mode(monkeypatch):
    monkeypatch.delenv("APKG_API_TOKEN", raising=False)

    monkeypatch.setenv("APKG_CSP", "enforce")
    enforced = TestClient(create_app()).get("/api/health")
    assert enforced.headers.get("content-security-policy") is not None
    assert enforced.headers.get("content-security-policy-report-only") is None

    monkeypatch.setenv("APKG_CSP", "off")
    disabled = TestClient(create_app()).get("/api/health")
    assert disabled.headers.get("content-security-policy") is None
    assert disabled.headers.get("content-security-policy-report-only") is None


def test_csp_custom_policy_is_honored(monkeypatch):
    monkeypatch.delenv("APKG_API_TOKEN", raising=False)
    monkeypatch.setenv("APKG_CSP_POLICY", "default-src 'none'; frame-ancestors 'none'")
    client = TestClient(create_app())

    response = client.get("/api/health")

    assert response.headers["content-security-policy-report-only"] == ("default-src 'none'; frame-ancestors 'none'")


def test_security_headers_on_cors_preflight(monkeypatch):
    monkeypatch.delenv("APKG_API_TOKEN", raising=False)
    client = TestClient(create_app())

    response = client.options(
        "/api/projects",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )

    assert response.status_code in (200, 204)
    _assert_headers(response)
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"
