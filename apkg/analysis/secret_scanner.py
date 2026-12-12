"""Native secret scanner (AN-06): patterns + entropy, always redacted.

Runs on the source tree with no external tool. Findings never contain the
secret value — only its kind, location and a redacted preview — so model
exports, SARIF and CSV stay safe to share. Placeholders, test fixtures and
env-var lookups are excluded by design; an allowlist (``APKG_SECRET_ALLOW``)
suppresses known-benign literals.
"""

from __future__ import annotations

import math
import os
import re
from pathlib import Path
from typing import Any

# (rule_id, severity, compiled pattern) — keep patterns specific: the point
# is precision on real credential shapes, not entropy guessing alone.
_PATTERNS: tuple[tuple[str, str, re.Pattern[str]], ...] = (
    ("aws-access-key-id", "high", re.compile(r"\b(?:AKIA|ASIA)[0-9A-Z]{16}\b")),
    ("github-token", "high", re.compile(r"\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{30,}\b")),
    ("github-fine-grained", "high", re.compile(r"\bgithub_pat_[A-Za-z0-9_]{20,}\b")),
    ("gitlab-token", "high", re.compile(r"\bglpat-[A-Za-z0-9_-]{20,}\b")),
    ("slack-token", "high", re.compile(r"\bxox[baprs]-[A-Za-z0-9-]{10,}\b")),
    ("google-api-key", "high", re.compile(r"\bAIza[0-9A-Za-z_-]{35}\b")),
    ("stripe-live-key", "high", re.compile(r"\bsk_live_[A-Za-z0-9]{16,}\b")),
    ("jwt", "medium", re.compile(r"\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b")),
    (
        "private-key",
        "critical",
        re.compile(r"-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----"),
    ),
    (
        "generic-credential-assignment",
        "medium",
        re.compile(
            r"(?i)\b(?:password|passwd|pwd|secret|api[_-]?key|access[_-]?token|auth[_-]?token)\b"
            r"\s*[:=]\s*[\"']([^\"'\s]{8,})[\"']"
        ),
    ),
)

_PLACEHOLDERS = {
    "",
    "changeme",
    "change-me",
    "example",
    "placeholder",
    "your-key-here",
    "your_api_key",
    "your-api-key",
    "xxxxxxxx",
    "test",
    "testing",
    "dummy",
    "fake",
    "null",
    "none",
    "todo",
    "redacted",
}
_ENV_LOOKUP_HINTS = ("env", "getenv", "process.env", "os.environ", "${", "{{")


def _entropy(value: str) -> float:
    if not value:
        return 0.0
    counts: dict[str, int] = {}
    for ch in value:
        counts[ch] = counts.get(ch, 0) + 1
    total = len(value)
    return -sum((n / total) * math.log2(n / total) for n in counts.values())


def _is_placeholder(value: str) -> bool:
    lowered = value.strip().lower()
    if lowered in _PLACEHOLDERS or lowered.startswith(("your-", "your_", "<", "${")):
        return True
    if set(lowered) <= {"x", "*", "-", "_"}:
        return True
    return any(hint in value for hint in _ENV_LOOKUP_HINTS)


def _redact(value: str) -> str:
    if len(value) <= 4:
        return "****"
    return value[:2] + "***" + value[-2:]


def allowlist_from_env() -> tuple[str, ...]:
    raw = os.environ.get("APKG_SECRET_ALLOW", "")
    return tuple(p.strip() for p in raw.split(",") if p.strip())


def _is_allowlisted(value: str, rule_id: str, allowlist: tuple[str, ...]) -> bool:
    for entry in allowlist:
        if entry == rule_id or entry == value or (entry and entry in value):
            return True
    return False


def detect_secrets(
    root: str | Path,
    *,
    allowlist: tuple[str, ...] | None = None,
    entropy_threshold: float = 4.0,
    exclude_dirs: tuple[str, ...] = ("node_modules", ".git", "__pycache__", "venv", ".venv"),
) -> dict[str, Any]:
    """Scan source files under ``root`` for embedded credentials.

    Returns ``{"available", "files_scanned", "findings": [...]}`` where each
    finding has ``rule_id``, ``severity``, ``file``, ``line``, ``preview``
    (redacted), ``confidence`` and ``reason``. Low-signal generic matches
    require entropy above ``entropy_threshold`` so ordinary assignments
    ("password policy text") do not flood the report.
    """
    resolved_allowlist = allowlist if allowlist is not None else allowlist_from_env()
    root_path = Path(root)
    extensions = {
        ".java",
        ".py",
        ".ts",
        ".tsx",
        ".js",
        ".jsx",
        ".json",
        ".yml",
        ".yaml",
        ".toml",
        ".properties",
        ".env",
        ".sh",
        ".ps1",
        ".md",
    }
    files = sorted(
        p
        for p in root_path.rglob("*")
        if p.is_file() and p.suffix.lower() in extensions and not any(part in exclude_dirs for part in p.parts)
    )

    findings: list[dict[str, Any]] = []
    for path in files:
        try:
            rel = path.relative_to(root_path).as_posix()
            text = path.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue
        for line_no, line in enumerate(text.splitlines(), start=1):
            for rule_id, severity, pattern in _PATTERNS:
                for match in pattern.finditer(line):
                    value = match.group(1) if match.groups() else match.group(0)
                    if not value or _is_placeholder(value):
                        continue
                    if _is_allowlisted(value, rule_id, resolved_allowlist):
                        continue
                    confidence = "high"
                    if rule_id == "generic-credential-assignment":
                        if _entropy(value) < entropy_threshold:
                            continue
                        confidence = "medium"
                    findings.append(
                        {
                            "rule_id": rule_id,
                            "severity": severity,
                            "file": rel,
                            "line": line_no,
                            "preview": _redact(value),
                            "confidence": confidence,
                            "reason": f"Embedded credential matching '{rule_id}' (redacted)",
                        }
                    )
    return {"available": True, "files_scanned": len(files), "findings": findings}
