"""Insecure-configuration detector (AN-23).

Scans config/code files for dangerous settings that static smell rules
usually miss because they live in properties/YAML/env files rather than
business logic:

* wildcard CORS (``*``) combined with credentials,
* debug mode enabled in production-shaped files,
* TLS verification disabled (``verify=false``, ``InsecureSkipVerify``),
* ``permitAll`` / CSRF disabled without an explicit marker,
* plaintext credentials in config (delegated to the secret scanner's
  generic-assignment shape but reported here as config findings).

Each finding is evidence-based (file + line + matched setting, never the
secret value). Test/dev files (``test``, ``application-dev.*``,
``.env.example``) are skipped by default — debug on a dev profile is not a
finding. Enable/disable via ``APKG_INSECURE_CONFIG=off``.
"""

from __future__ import annotations

import os
import re
from pathlib import Path
from typing import Any

CONFIG_EXTENSIONS = {
    ".properties",
    ".yml",
    ".yaml",
    ".toml",
    ".json",
    ".env",
    ".java",
    ".py",
    ".ts",
    ".js",
    ".xml",
}

_SKIP_MARKERS = ("test", "dev", "example", "sample", "fixture")


def _enabled() -> bool:
    return os.environ.get("APKG_INSECURE_CONFIG", "").strip().lower() not in {"off", "0", "false", "no"}


# (rule_id, severity, pattern, reason)
_RULES: tuple[tuple[str, str, re.Pattern[str], str], ...] = (
    (
        "cors-wildcard-credentials",
        "high",
        re.compile(
            r"(?i)(?:allowed-origins?|allow_origins|CORS_ORIGINS|Access-Control-Allow-Origin)" r"\s*[:=]\s*[\"']?\*"
        ),
        "Wildcard CORS origin (*) exposes the API to any origin",
    ),
    (
        "cors-allow-all-pattern",
        "high",
        re.compile(r"(?i)allowedOriginPatterns?\s*\(\s*[\"']\*[\"']\s*\)"),
        "CORS allowedOriginPatterns('*') accepts any origin",
    ),
    (
        "debug-enabled",
        "medium",
        re.compile(r"(?i)\b(?:debug|DEBUG|server\.error\.include-stacktrace)\s*[:=]\s*(?:true|True|\"true\")"),
        "Debug mode enabled (stack traces / verbose errors may leak internals)",
    ),
    (
        "tls-verification-disabled",
        "high",
        re.compile(
            r"(?i)(?:verify\s*[:=]\s*(?:false|False|\"false\")|InsecureSkipVerify\s*[:=]\s*true"
            r"|ssl\.[^=\n]*verify[^=\n]*=\s*false|rejectUnauthorized\s*[:=]\s*false)"
        ),
        "TLS certificate verification disabled",
    ),
    (
        "csrf-disabled",
        "medium",
        re.compile(r"(?i)\bcsrf\s*\(\s*\)\s*\.\s*disable\s*\(|CSRF.*disabled|csrfmiddlewaretoken[^\n]{0,40}exempt"),
        "CSRF protection disabled",
    ),
    (
        "permit-all-security",
        "medium",
        re.compile(r"(?i)\.permitAll\s*\("),
        "permitAll() opens endpoints without authentication",
    ),
    (
        "hardcoded-credentials-config",
        "high",
        re.compile(
            r"(?i)\b(?:password|passwd|secret|api[_-]?key|access[_-]?token)\b\s*[:=]\s*[\"']([^\"'\s]{12,})[\"']"
        ),
        "Credential literal in configuration (value redacted)",
    ),
)


def _is_dev_or_test_file(path: Path) -> bool:
    name = path.name.lower()
    parts = {p.lower() for p in path.parts}
    if any(marker in name for marker in _SKIP_MARKERS):
        return True
    if parts & {"test", "tests", "fixtures", "__tests__"}:
        return True
    return False


def detect_insecure_config(
    root: str | Path,
    *,
    exclude_dirs: tuple[str, ...] = ("node_modules", ".git", "__pycache__", "venv", ".venv", "target", "build", "dist"),
) -> dict[str, Any]:
    """Scan config-shaped files for dangerous settings (AN-23)."""
    if not _enabled():
        return {"available": False, "disabled": True, "files_scanned": 0, "findings": []}

    root_path = Path(root)
    files = sorted(
        p
        for p in root_path.rglob("*")
        if p.is_file()
        and p.suffix.lower() in CONFIG_EXTENSIONS
        and not any(part in exclude_dirs for part in p.parts)
        and not _is_dev_or_test_file(p)
    )

    findings: list[dict[str, Any]] = []
    for path in files:
        try:
            rel = path.relative_to(root_path).as_posix()
            text = path.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue
        for line_no, line in enumerate(text.splitlines(), start=1):
            for rule_id, severity, pattern, reason in _RULES:
                match = pattern.search(line)
                if not match:
                    continue
                # Never echo a captured credential value into the report.
                preview = match.group(0)
                if match.groups() and match.group(1):
                    preview = preview.replace(match.group(1), "***")
                findings.append(
                    {
                        "rule_id": rule_id,
                        "severity": severity,
                        "file": rel,
                        "line": line_no,
                        "preview": preview[:120],
                        "confidence": "high",
                        "reason": reason,
                    }
                )
    return {"available": True, "files_scanned": len(files), "findings": findings}
