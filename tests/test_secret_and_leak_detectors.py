"""Native secret scanner (AN-06) + resource leaks (AN-05)."""

from __future__ import annotations

from pathlib import Path

from apkg.analysis.quality_signals import attach_quality_signals
from apkg.analysis.resource_leaks import detect_resource_leaks
from apkg.analysis.secret_scanner import detect_secrets
from apkg.exporters.findings import collect_model_findings


def _write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def test_detects_known_credential_shapes_without_leaking_values(tmp_path):
    _write(tmp_path / "src" / "Config.java", 'String key = "AKIAIOSFODNN7EXAMPLE";\n')
    _write(tmp_path / "app.py", 'token = "ghp_1234567890abcdefghijklmnopqrstuv"\n')

    result = detect_secrets(tmp_path)
    rules = {f["rule_id"] for f in result["findings"]}

    assert "aws-access-key-id" in rules
    assert "github-token" in rules
    # The secret itself must never appear in the report.
    blob = str(result)
    assert "AKIAIOSFODNN7EXAMPLE" not in blob
    assert "ghp_1234567890" not in blob
    assert all(f["preview"].startswith(("AK", "gh")) for f in result["findings"])


def test_placeholders_and_env_lookups_are_not_flagged(tmp_path):
    _write(
        tmp_path / "app.py",
        'password = "changeme"\n' 'api_key = os.environ.get("API_KEY", "your-key-here")\n' "from_env: ${API_KEY}\n",
    )

    result = detect_secrets(tmp_path)

    assert result["findings"] == []


def test_generic_assignment_requires_entropy(tmp_path):
    _write(tmp_path / "app.py", 'password = "aaaaaaaa"\n')
    _write(tmp_path / "real.py", 'api_key = "x9K2mQ7pL4wR8zB3nV6c"\n')

    rules = {f["rule_id"] for f in detect_secrets(tmp_path)["findings"]}

    assert "generic-credential-assignment" in rules


def test_allowlist_suppresses_benign_literals(tmp_path):
    _write(tmp_path / "Config.java", 'String key = "AKIAIOSFODNN7EXAMPLE";\n')

    result = detect_secrets(tmp_path, allowlist=("AKIAIOSFODNN7EXAMPLE",))

    assert result["findings"] == []


def test_java_leak_without_close_path(tmp_path):
    _write(
        tmp_path / "Reader.java",
        "class Reader {\n"
        "  void read() throws Exception {\n"
        '    java.io.FileInputStream in = new java.io.FileInputStream("data.txt");\n'
        "    in.read();\n"
        "  }\n"
        "}\n",
    )

    findings = detect_resource_leaks(tmp_path)["findings"]

    assert len(findings) == 1
    assert findings[0]["symbol"] == "in"
    assert findings[0]["line"] == 3


def test_java_try_with_resources_is_safe(tmp_path):
    _write(
        tmp_path / "Reader.java",
        "class Reader {\n"
        "  void read() throws Exception {\n"
        '    try (java.io.FileInputStream in = new java.io.FileInputStream("data.txt")) { in.read(); }\n'
        "  }\n"
        "}\n",
    )

    assert detect_resource_leaks(tmp_path)["findings"] == []


def test_python_bare_open_flagged_with_block_safe(tmp_path):
    _write(tmp_path / "leaky.py", 'data = open("x.txt").read()\n')
    _write(tmp_path / "safe.py", 'with open("x.txt") as fh:\n    fh.read()\n')
    _write(tmp_path / "closed.py", 'fh = open("x.txt")\nprint(fh.read())\nfh.close()\n')

    symbols = {f["file"] for f in detect_resource_leaks(tmp_path)["findings"]}

    assert symbols == {"leaky.py"}


def test_quality_signals_attach_secret_and_leak_sections(tmp_path):
    _write(tmp_path / "Config.java", 'String key = "AKIAIOSFODNN7EXAMPLE";\n')
    _write(tmp_path / "leaky.py", 'data = open("x.txt").read()\n')
    model: dict = {"entities": {"services": [], "repositories": [], "dtos": [], "controllers": []}}

    status = attach_quality_signals(model, tmp_path)

    assert status["secrets"]["count"] == 1
    assert status["resource_leaks"]["count"] == 1
    assert "AKIAIOSFODNN7EXAMPLE" not in str(model["secret_scan"])


def test_findings_collector_includes_secret_and_leak_sources():
    model = {
        "secret_scan": {
            "findings": [
                {
                    "rule_id": "aws-access-key-id",
                    "severity": "high",
                    "file": "src/Config.java",
                    "line": 4,
                    "confidence": "high",
                    "reason": "Embedded credential matching 'aws-access-key-id' (redacted)",
                }
            ]
        },
        "resource_leak_analysis": {
            "findings": [
                {
                    "symbol": "in",
                    "file": "src/Reader.java",
                    "line": 3,
                    "confidence": "medium",
                    "reason": "Java resource opened without try-with-resources",
                }
            ]
        },
    }

    findings = collect_model_findings(model)
    by_source = {f["source"]: f for f in findings}

    assert by_source["secret"]["rule_id"] == "secret:aws-access-key-id"
    assert by_source["secret"]["finding_id"].startswith("finding:secret:")
    assert by_source["resource_leak"]["rule_id"] == "resource_leak"
    assert by_source["resource_leak"]["entity"] == "in"
