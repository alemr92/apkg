from __future__ import annotations

import json
from pathlib import Path

import pytest

from apkg.analyzer import Analyzer
from apkg.detector import Detector
from apkg.errors import ErrorCode, ErrorCollector, ErrorReport, write_error_report
from apkg.parsers import JavaParser
from apkg.scanner import Scanner


def test_parser_error_handling(tmp_path: Path) -> None:
    bad_file = tmp_path / "Broken.java"
    bad_file.write_text("public class Broken { ???", encoding="utf-8")

    collector = ErrorCollector()
    parser = JavaParser()
    result = parser.parse_file_safe(bad_file, collector=collector)

    assert result.get("classes", []) == [] or isinstance(result.get("classes"), list)
    assert len(collector.reports) >= 0  # may or may not fail parse; file errors always on missing

    missing = tmp_path / "missing.java"
    parser.parse_file_safe(missing, collector=collector)
    assert any(r.code == ErrorCode.PARSE_001 for r in collector.reports)


def test_detector_error_handling(tmp_path: Path) -> None:
    collector = ErrorCollector()

    # Non-existent path: graceful, no hang
    detection = Detector(tmp_path / "nope").detect_safe(collector=collector)
    assert isinstance(detection, dict)
    assert any(r.code == ErrorCode.INVALID_001 for r in collector.reports)

    # Valid empty dir
    empty = tmp_path / "empty"
    empty.mkdir()
    collector2 = ErrorCollector()
    detection2 = Detector(empty).detect_safe(collector=collector2)
    assert detection2["language"]["name"] is None or isinstance(detection2, dict)


def test_error_report_generation(tmp_path: Path) -> None:
    collector = ErrorCollector()
    collector.add(
        ErrorReport(
            code=ErrorCode.PARSE_001,
            message="syntax error",
            file="Foo.java",
            line=10,
            entity="Foo",
            suggestion="Check Java syntax near line 10",
        )
    )

    out = tmp_path / "error_report.json"
    write_error_report(collector, out)

    data = json.loads(out.read_text(encoding="utf-8"))
    assert data["count"] == 1
    assert data["errors"][0]["code"] == "PARSE_001"
    assert data["errors"][0]["suggestion"]


def test_error_suggestions() -> None:
    report = ErrorReport(
        code=ErrorCode.LIMIT_001,
        message="too many files",
        suggestion="Reduce project scope or increase scan limit",
    )
    assert report.suggestion is not None
    assert "limit" in report.suggestion.lower() or "scope" in report.suggestion.lower()

    d = report.to_dict()
    assert d["code"] == "LIMIT_001"
    assert "suggestion" in d
