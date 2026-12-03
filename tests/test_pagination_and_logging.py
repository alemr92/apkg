"""Tests for list pagination/filtering/sorting and structured logging (BE-03, BE-12)."""
from __future__ import annotations

import json
import logging

from fastapi.testclient import TestClient

from apkg.server.app import create_app
from apkg.server.logging_config import (
    StructuredJsonFormatter,
    redact_sensitive,
    request_id_var,
)
from apkg.server.pagination import apply_list_query


def test_apply_list_query_filter_sort_slice() -> None:
    items = [
        {"id": "1", "name": "Beta Service", "path": "/b"},
        {"id": "2", "name": "Alpha Core", "path": "/a"},
        {"id": "3", "name": "Alpha UI", "path": "/c"},
    ]
    filtered = apply_list_query(items, q="alpha", sort="-name", offset=0, limit=10)
    assert [x["name"] for x in filtered] == ["Alpha UI", "Alpha Core"]

    sliced = apply_list_query(items, sort="name", offset=1, limit=1)
    assert [x["name"] for x in sliced] == ["Alpha UI"]


def test_get_projects_pagination_and_request_id_header() -> None:
    client = TestClient(create_app())
    resp = client.get(
        "/api/projects?limit=1&offset=0&sort=-name",
        headers={"X-Request-ID": "req-test-123"},
    )
    assert resp.status_code == 200
    assert resp.headers.get("X-Request-ID") == "req-test-123"
    data = resp.json()
    assert isinstance(data, list)
    assert len(data) <= 1


def test_structured_json_formatter_and_redaction() -> None:
    sanitized = redact_sensitive("Auth Bearer abc.def.123 and api_key=supersecret")
    assert "abc.def.123" not in sanitized
    assert "supersecret" not in sanitized
    assert "[REDACTED]" in sanitized

    formatter = StructuredJsonFormatter()
    token = request_id_var.set("req-json-42")
    try:
        record = logging.LogRecord(
            name="apkg.server",
            level=logging.INFO,
            pathname=__file__,
            lineno=1,
            msg="GET /api/projects token=secret123",
            args=(),
            exc_info=None,
        )
        record.method = "GET"
        record.path = "/api/projects"
        record.status_code = 200
        record.duration_ms = 4.2
        rendered = formatter.format(record)
    finally:
        request_id_var.reset(token)

    parsed = json.loads(rendered)
    assert parsed["request_id"] == "req-json-42"
    assert parsed["status_code"] == 200
    assert "secret123" not in parsed["message"]
    assert "[REDACTED]" in parsed["message"]
