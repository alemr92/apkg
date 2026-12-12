"""Test-coverage ingestion (AN-08): JaCoCo XML, Cobertura XML, LCOV.

Coverage is *evidence from the project's own test run*, never estimated:
when no report exists the result is an explicit ``available: False`` and no
class gains a ``coverage`` field. Reports are discovered in conventional
locations (``target/site/jacoco``, ``coverage/``, ``htmlcov``…) or passed
explicitly via ``APKG_COVERAGE_PATH`` / a caller argument.

Matching to model classes is by source-file path (normalized, suffix match)
and, for LCOV, by ``SF:`` record; per-method coverage is attached only when
the report carries it (JaCoCo ``method`` counters / Cobertura ``line``
hits), otherwise it stays absent rather than invented.
"""

from __future__ import annotations

import os
import xml.etree.ElementTree as ET
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

DEFAULT_CANDIDATES = (
    "target/site/jacoco/jacoco.xml",
    "target/site/jacoco.xml",
    "build/reports/jacoco/test/jacocoTestReport.xml",
    "coverage.xml",
    "coverage/cobertura-coverage.xml",
    "coverage/coverage.xml",
    "htmlcov/coverage.xml",
    "coverage/lcov.info",
    "coverage/lcov.dat",
    "lcov.info",
    "target/coverage/lcov.info",
)

SOURCE_EXTENSIONS = {".java", ".py", ".ts", ".tsx", ".js", ".jsx"}


def _normalize(path: str) -> str:
    return path.replace("\\", "/").strip().lstrip("./")


def coverage_path_from_env() -> Path | None:
    raw = os.environ.get("APKG_COVERAGE_PATH", "").strip()
    return Path(raw).expanduser() if raw else None


def discover_coverage_report(repo_path: Path) -> Path | None:
    env_path = coverage_path_from_env()
    if env_path is not None:
        candidate = env_path if env_path.is_absolute() else repo_path / env_path
        return candidate if candidate.is_file() else None
    for rel in DEFAULT_CANDIDATES:
        candidate = repo_path / rel
        if candidate.is_file():
            return candidate
    # Last resort: any conventionally named report under shallow dirs.
    for name in ("jacoco.xml", "cobertura-coverage.xml", "lcov.info"):
        hits = sorted(repo_path.rglob(name))
        hits = [h for h in hits if "node_modules" not in h.parts]
        if hits:
            return hits[0]
    return None


@dataclass
class FileCoverage:
    file: str
    lines_covered: int = 0
    lines_total: int = 0
    branches_covered: int = 0
    branches_total: int = 0
    methods: dict[str, dict[str, Any]] = field(default_factory=dict)

    @property
    def line_rate(self) -> float:
        return (self.lines_covered / self.lines_total) if self.lines_total else 0.0

    @property
    def branch_rate(self) -> float:
        return (self.branches_covered / self.branches_total) if self.branches_total else 0.0

    def to_dict(self) -> dict[str, Any]:
        return {
            "file": self.file,
            "lines_covered": self.lines_covered,
            "lines_total": self.lines_total,
            "line_rate": round(self.line_rate, 4),
            "branches_covered": self.branches_covered,
            "branches_total": self.branches_total,
            "branch_rate": round(self.branch_rate, 4),
            "methods": self.methods,
        }


def _counter_rate(counters: list[ET.Element], kind: str) -> tuple[int, int]:
    for counter in counters:
        if counter.get("type") == kind:
            covered = int(counter.get("covered") or 0)
            missed = int(counter.get("missed") or 0)
            return covered, covered + missed
    return 0, 0


def parse_jacoco(text: str) -> dict[str, FileCoverage]:
    """Parse JaCoCo XML (``<class><method><counter/>`` + ``<sourcefile>``)."""
    root = ET.fromstring(text)
    by_file: dict[str, FileCoverage] = {}

    for sourcefile in root.iter("sourcefile"):
        name = _normalize(sourcefile.get("name") or "")
        if not name:
            continue
        entry = by_file.setdefault(name, FileCoverage(file=name))
        covered, total = _counter_rate(sourcefile.findall("counter"), "LINE")
        entry.lines_covered += covered
        entry.lines_total += total
        bcov, btot = _counter_rate(sourcefile.findall("counter"), "BRANCH")
        entry.branches_covered += bcov
        entry.branches_total += btot

    for cls in root.iter("class"):
        source = _normalize(cls.get("sourcefilename") or "")
        if not source:
            continue
        entry = by_file.setdefault(source, FileCoverage(file=source))
        for method in cls.findall("method"):
            method_name = method.get("name") or ""
            if not method_name:
                continue
            mcov, mtot = _counter_rate(method.findall("counter"), "LINE")
            entry.methods[method_name] = {
                "lines_covered": mcov,
                "lines_total": mtot,
                "line_rate": round(mcov / mtot, 4) if mtot else 0.0,
            }
    return by_file


def parse_cobertura(text: str) -> dict[str, FileCoverage]:
    """Parse Cobertura XML (``<class filename><lines><line hits=``)."""
    root = ET.fromstring(text)
    by_file: dict[str, FileCoverage] = {}
    for cls in root.iter("class"):
        name = _normalize(cls.get("filename") or "")
        if not name:
            continue
        entry = by_file.setdefault(name, FileCoverage(file=name))
        for line in cls.iter("line"):
            entry.lines_total += 1
            try:
                hits = int(line.get("hits") or 0)
            except ValueError:
                hits = 0
            if hits > 0:
                entry.lines_covered += 1
            branch = line.get("branch")
            if branch == "true":
                entry.branches_total += 1
                cond = line.get("condition-coverage") or ""
                # format: "50% (1/2)"
                if "(" in cond and "/" in cond:
                    try:
                        covered_part = cond.split("(", 1)[1].split("/", 1)[0]
                        entry.branches_covered += int(covered_part)
                    except ValueError:
                        pass
    return by_file


def parse_lcov(text: str) -> dict[str, FileCoverage]:
    """Parse LCOV (``SF:``/``DA:``/``FNDA:`` records)."""
    by_file: dict[str, FileCoverage] = {}
    current: FileCoverage | None = None
    current_functions: dict[str, int] = {}

    def flush() -> None:
        if current is None:
            return
        for fname, hits in current_functions.items():
            current.methods[fname] = {
                "lines_covered": 1 if hits > 0 else 0,
                "lines_total": 1,
                "line_rate": 1.0 if hits > 0 else 0.0,
            }

    for raw in text.splitlines():
        line = raw.strip()
        if line.startswith("SF:"):
            flush()
            name = _normalize(line[3:].strip())
            current = by_file.setdefault(name, FileCoverage(file=name))
            current_functions = {}
        elif current is None:
            continue
        elif line.startswith("DA:"):
            current.lines_total += 1
            parts = line[3:].split(",")
            try:
                hits = int(parts[1]) if len(parts) > 1 else 0
            except ValueError:
                hits = 0
            if hits > 0:
                current.lines_covered += 1
        elif line.startswith("FNDA:"):
            # FNDA:<hits>,<name>
            if "," in line[5:]:
                hits_str, fname = line[5:].split(",", 1)
                try:
                    current_functions[fname.strip()] = int(hits_str)
                except ValueError:
                    current_functions[fname.strip()] = 0
        elif line == "end_of_record":
            flush()
            current = None
    flush()
    return by_file


def parse_coverage_text(text: str, hint: str = "") -> dict[str, FileCoverage]:
    """Dispatch by content (sniff) rather than extension."""
    stripped = text.lstrip()
    if stripped.startswith("<"):
        root_tag = stripped.split(None, 1)[0]
        if "cobertura" in stripped[:2000].lower() or "<packages>" in stripped[:4000]:
            return parse_cobertura(text)
        if "<report" in stripped[:2000] or "<sessioninfo" in stripped[:4000]:
            return parse_jacoco(text)
        # Generic XML reports: try JaCoCo shape first, then Cobertura.
        try:
            return parse_jacoco(text)
        except ET.ParseError:
            return parse_cobertura(text)
    return parse_lcov(text)


def _suffix_match_key(file_path: str, known: dict[str, FileCoverage]) -> str | None:
    normalized = _normalize(file_path)
    if normalized in known:
        return normalized
    basename = normalized.rsplit("/", 1)[-1]
    for key in known:
        if key == basename or key.endswith("/" + normalized) or normalized.endswith("/" + key):
            return key
    return None


def attach_coverage(
    model: dict[str, Any],
    repo_path: str | Path,
    *,
    coverage_path: str | Path | None = None,
) -> dict[str, Any]:
    """Attach ``coverage`` to classes + a ``coverage_analysis`` section.

    Returns the section dict (also stored on the model). When no report is
    found the section honestly reports ``available: False`` and the model is
    left untouched.
    """
    root = Path(repo_path)
    report = Path(coverage_path) if coverage_path else discover_coverage_report(root)
    if report is None or not Path(report).is_file():
        section: dict[str, Any] = {
            "available": False,
            "source": None,
            "reason": "no JaCoCo/Cobertura/LCOV report found",
            "files": {},
        }
        model["coverage_analysis"] = section
        return section

    try:
        text = Path(report).read_text(encoding="utf-8", errors="replace")
        by_file = parse_coverage_text(text, hint=str(report))
    except (OSError, ET.ParseError) as exc:
        section = {
            "available": False,
            "source": str(report),
            "reason": f"coverage report could not be parsed: {exc}",
            "files": {},
        }
        model["coverage_analysis"] = section
        return section

    if not by_file:
        section = {
            "available": False,
            "source": str(report),
            "reason": "coverage report contained no source files",
            "files": {},
        }
        model["coverage_analysis"] = section
        return section

    covered_files = 0
    total_lines = sum(f.lines_total for f in by_file.values())
    covered_lines = sum(f.lines_covered for f in by_file.values())

    def annotate(items: Any) -> None:
        nonlocal covered_files
        if not isinstance(items, list):
            return
        for item in items:
            if not isinstance(item, dict):
                continue
            file_path = str(item.get("file") or item.get("file_path") or "")
            key = _suffix_match_key(file_path, by_file) if file_path else None
            if key is None:
                continue
            entry = by_file[key]
            item["coverage"] = entry.to_dict()
            covered_files += 1

    entities = model.get("entities") or {}
    for bucket in ("controllers", "services", "repositories", "dtos", "events", "classes", "components"):
        annotate(entities.get(bucket))
    universal = model.get("universal") or {}
    annotate(universal.get("classes"))

    section = {
        "available": True,
        "source": str(report),
        "files": {k: v.to_dict() for k, v in sorted(by_file.items())},
        "classes_with_coverage": covered_files,
        "line_rate": round(covered_lines / total_lines, 4) if total_lines else 0.0,
        "lines_covered": covered_lines,
        "lines_total": total_lines,
    }
    model["coverage_analysis"] = section
    return section
