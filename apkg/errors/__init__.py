from __future__ import annotations

import json
from dataclasses import dataclass, field
from enum import Enum
from pathlib import Path
from typing import Any


class ErrorCode(str, Enum):
    """APKG error codes."""

    SCAN_001 = "SCAN_001"  # path not found
    SCAN_002 = "SCAN_002"  # scanner failure
    DET_001 = "DET_001"  # detector failure
    PARSE_001 = "PARSE_001"  # per-file parse / missing file
    PARSE_002 = "PARSE_002"  # parser step failure
    ANALYZE_001 = "ANALYZE_001"  # analyzer failure
    MODEL_001 = "MODEL_001"  # model build failure
    MODEL_002 = "MODEL_002"  # model schema validation failure
    LIMIT_001 = "LIMIT_001"  # resource limit exceeded
    INVALID_001 = "INVALID_001"  # invalid input / path


_SUGGESTIONS: dict[ErrorCode, str] = {
    ErrorCode.SCAN_001: "Verify the repository path exists and is readable.",
    ErrorCode.SCAN_002: "Check filesystem permissions and retry the scan.",
    ErrorCode.DET_001: "Ensure build files (pom.xml, build.gradle) are accessible.",
    ErrorCode.PARSE_001: "Fix Java syntax or exclude invalid files from analysis.",
    ErrorCode.PARSE_002: "Review parser logs and confirm tree-sitter-java is installed.",
    ErrorCode.ANALYZE_001: "Check parser output structure and annotation metadata.",
    ErrorCode.MODEL_001: "Validate analyzer entities and JSON schema requirements.",
    ErrorCode.MODEL_002: "Open the reported JSON path and fix the model shape against schema v1.0.",
    ErrorCode.LIMIT_001: "Reduce project scope or increase scan limits.",
    ErrorCode.INVALID_001: "Provide a valid project directory path.",
}


@dataclass(frozen=True, slots=True)
class ErrorReport:
    code: ErrorCode
    message: str
    entity: str | None = None
    file: str | None = None
    line: int | None = None
    suggestion: str | None = None
    step: str | None = None

    def __post_init__(self) -> None:
        if self.suggestion is None:
            object.__setattr__(
                self,
                "suggestion",
                _SUGGESTIONS.get(self.code, "Review the error message and retry."),
            )

    def to_dict(self) -> dict[str, Any]:
        d: dict[str, Any] = {
            "code": self.code.value,
            "message": self.message,
            "entity": self.entity,
            "file": self.file,
            "line": self.line,
            "suggestion": self.suggestion,
        }
        if self.step is not None:
            d["step"] = self.step
        return d


@dataclass
class ErrorCollector:
    reports: list[ErrorReport] = field(default_factory=list)

    def add(self, report: ErrorReport) -> None:
        self.reports.append(report)

    def add_error(
        self,
        code: ErrorCode,
        message: str,
        *,
        entity: str | None = None,
        file: str | None = None,
        line: int | None = None,
        suggestion: str | None = None,
        step: str | None = None,
    ) -> ErrorReport:
        report = ErrorReport(
            code=code,
            message=message,
            entity=entity,
            file=file,
            line=line,
            suggestion=suggestion,
            step=step or _step_for_code(code),
        )
        self.add(report)
        return report

    def to_dict(self) -> dict[str, Any]:
        return {
            "count": len(self.reports),
            "errors": [r.to_dict() for r in self.reports],
        }


def _step_for_code(code: ErrorCode) -> str:
    prefix = code.value.split("_", 1)[0]
    mapping = {
        "SCAN": "scanner",
        "DET": "detector",
        "PARSE": "parser",
        "ANALYZE": "analyzer",
        "MODEL": "model",
        "LIMIT": "scanner",
        "INVALID": "scanner",
    }
    return mapping.get(prefix, "pipeline")


def write_error_report(collector: ErrorCollector, path: str | Path) -> Path:
    """Write collected errors to error_report.json."""
    out = Path(path)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(
        json.dumps(collector.to_dict(), indent=2, sort_keys=True, ensure_ascii=False),
        encoding="utf-8",
    )
    return out


__all__ = [
    "ErrorCode",
    "ErrorReport",
    "ErrorCollector",
    "write_error_report",
]
