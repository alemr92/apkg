"""INT27-01: GitHub Checks publisher (dry-run default, annotations real)."""

from __future__ import annotations

import json

import pytest

from apkg.analysis.pr_diff_publisher import (
    build_check_annotations,
    publish_github_check_run,
)

FINDINGS = [
    {
        "type": "god_class",
        "severity": "critical",
        "entity": "OrderService",
        "file": "src\\OrderService.java",
        "line": 42,
        "description": "Class too large",
    },
    {"type": "long_method", "severity": "low", "file": "src/Util.java", "line": 7, "description": "Long"},
    {"type": "no_file", "severity": "high", "description": "No evidence path"},
]


class _FakeResponse:
    status = 201

    def __enter__(self):
        return self

    def __exit__(self, *exc) -> bool:
        return False

    def read(self) -> bytes:
        return json.dumps({"id": 99, "html_url": "https://github.com/o/r/runs/99"}).encode()


def test_annotations_use_real_path_and_line_only() -> None:
    annotations = build_check_annotations(FINDINGS)
    # The finding without a file cannot become an annotation (no invented line).
    assert len(annotations) == 2
    assert annotations[0]["path"] == "src/OrderService.java"
    assert annotations[0]["start_line"] == 42
    assert annotations[0]["annotation_level"] == "failure"
    assert annotations[1]["annotation_level"] == "notice"


def test_check_run_dry_run_never_contacts_github(monkeypatch) -> None:
    calls: list = []
    monkeypatch.setattr(
        "apkg.analysis.pr_diff_publisher.urllib.request.urlopen",
        lambda *a, **k: calls.append(a),
    )

    result = publish_github_check_run("acme/app", "abc123", FINDINGS)

    assert result["dry_run"] is True
    assert result["published"] is False
    assert result["payload"]["conclusion"] == "failure"
    assert result["payload"]["head_sha"] == "abc123"
    assert len(result["payload"]["output"]["annotations"]) == 2
    assert calls == []


def test_check_run_real_posts_annotations_with_token_header(monkeypatch) -> None:
    seen: dict = {}

    def recording_urlopen(req, timeout=None):  # noqa: ARG001
        seen["url"] = req.full_url
        seen["auth"] = req.get_header("Authorization")
        seen["data"] = req.data
        return _FakeResponse()

    monkeypatch.setattr(
        "apkg.analysis.pr_diff_publisher.urllib.request.urlopen", recording_urlopen
    )

    result = publish_github_check_run(
        "acme/app", "abc123", FINDINGS, token="ghp_test", dry_run=False
    )

    assert result["published"] is True
    assert result["check_run_id"] == 99
    assert seen["url"] == "https://api.github.com/repos/acme/app/check-runs"
    assert seen["auth"] == "Bearer ghp_test"
    payload = json.loads(seen["data"].decode("utf-8"))
    assert payload["output"]["annotations"][0]["start_line"] == 42


def test_check_run_requires_token_for_real_mode() -> None:
    with pytest.raises(ValueError, match="token is required"):
        publish_github_check_run("acme/app", "abc123", FINDINGS, dry_run=False)


def test_check_run_rejects_http_api_base() -> None:
    with pytest.raises(ValueError, match="HTTPS"):
        publish_github_check_run("acme/app", "abc123", FINDINGS, api_base="http://example.com")
