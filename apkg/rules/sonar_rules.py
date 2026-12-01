"""Deterministic Sonar-style bug, security, and maintainability rules for source files."""

from __future__ import annotations

import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Iterable


@dataclass(frozen=True, slots=True)
class SonarFinding:
    rule_id: str
    severity: str  # "critical" | "high" | "medium" | "low" | "info"
    file_path: str
    line: int
    entity: str
    description: str
    recommendation: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "type": self.rule_id,
            "rule_id": self.rule_id,
            "severity": self.severity,
            "file_path": self.file_path,
            "line": self.line,
            "entity": self.entity,
            "description": self.description,
            "recommendation": self.recommendation,
        }


_RULES: list[tuple[str, str, re.Pattern[str], str, str]] = [
    (
        "sonar:empty-catch",
        "high",
        re.compile(r"catch\s*\([^)]*\)\s*\{\s*\}"),
        "Bloque catch vacío que silencia excepciones.",
        "Registrar el error o propagar una excepción de dominio explícita.",
    ),
    (
        "sonar:hardcoded-secret",
        "critical",
        re.compile(
            r"""(?:password|api_key|secret_key|auth_token)\s*=\s*["'][^"']{4,}["']""",
            re.IGNORECASE,
        ),
        "Posible credencial o secreto hardcodeado en el código fuente.",
        "Mover el secreto a variables de entorno o a un gestor de secretos.",
    ),
    (
        "sonar:system-out",
        "low",
        re.compile(r"System\.(?:out|err)\.println\s*\(|\.printStackTrace\s*\("),
        "Uso de System.out/err o printStackTrace en lugar de logger estructurado.",
        "Sustituir por SLF4J/Logger con nivel adecuado.",
    ),
    (
        "sonar:sql-concat",
        "critical",
        re.compile(
            r"""(?:SELECT|INSERT|UPDATE|DELETE)\b[^;"'\n]{0,80}["']\s*\+\s*[a-zA-Z_]""",
            re.IGNORECASE,
        ),
        "Posible concatenación dinámica de consulta SQL.",
        "Usar consultas parametrizadas o PreparedStatement.",
    ),
    (
        "sonar:todo-marker",
        "info",
        re.compile(r"\b(?:TODO|FIXME|HACK)\b"),
        "Marcador de deuda técnica pendiente (TODO/FIXME/HACK).",
        "Resolver o enlazar con un ticket de seguimiento.",
    ),
]


def scan_source_text(text: str, file_path: str) -> list[SonarFinding]:
    """Scan a single source text and return grounded line-level Sonar findings."""
    findings: list[SonarFinding] = []
    entity = Path(file_path).stem or file_path
    for idx, line_text in enumerate(text.splitlines(), start=1):
        for rule_id, severity, pattern, description, recommendation in _RULES:
            if pattern.search(line_text):
                findings.append(
                    SonarFinding(
                        rule_id=rule_id,
                        severity=severity,
                        file_path=file_path.replace("\\", "/"),
                        line=idx,
                        entity=entity,
                        description=description,
                        recommendation=recommendation,
                    )
                )
    return findings


def scan_project_sources(
    root: Path,
    extensions: Iterable[str] = (".java", ".py", ".ts", ".tsx", ".js", ".jsx"),
) -> list[SonarFinding]:
    """Scan all matching source files under `root`."""
    ext_set = {e.lower() for e in extensions}
    findings: list[SonarFinding] = []
    for path in sorted(root.rglob("*")):
        if not path.is_file() or path.suffix.lower() not in ext_set:
            continue
        if any(part in {"node_modules", ".git", "dist", "build", "__pycache__"} for part in path.parts):
            continue
        rel = path.relative_to(root).as_posix()
        text = path.read_text(encoding="utf-8", errors="replace")
        findings.extend(scan_source_text(text, rel))
    return findings
