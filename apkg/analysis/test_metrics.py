"""Test-metrics detector (AN-22): test ratio and classes without a nearby test.

Deterministic, convention-based proximity — no coverage report needed:

* A file is a *test file* when its name or path follows the usual
  conventions: Java ``*Test.java`` / ``*Tests.java`` / ``*IT.java`` under
  ``src/test/java`` (or any ``test`` segment), Python ``test_*.py`` /
  ``*_test.py`` (or under ``tests``), TypeScript ``*.test.tsx`` /
  ``*.spec.ts`` (or ``__tests__``).
* A test file is *near* a production class when either
  (a) it references the class name as a word in its content, or
  (b) the class name matches the test file stem after stripping common
      suffixes (``Test``/``Tests``/``IT``/``TestCase``/``Spec``).
* Production classes without any nearby test file get one finding each
  (``no_nearby_test``) with the class file/line as evidence.

The result also reports totals (production files/classes, test files,
files without tests, test ratio) so absence of tests is visible as a
metric, not just as findings. When the repo has no test files at all,
``available`` stays True (the signal is real) and every production class
is flagged — that is the honest answer, not a silent skip.

Findings use the unified collector shape (``symbol``/``kind``/``file``/
``line``/``confidence``/``reason``) so they flow into CSV/SARIF like any
other finding.
"""

from __future__ import annotations

import re
from pathlib import Path
from typing import Any

_EXTENSIONS = (".java", ".py", ".ts", ".tsx", ".js", ".jsx")
_EXCLUDE_DIRS = (
    "node_modules", ".git", "__pycache__", "venv", ".venv", "target",
    "build", "dist", "site-packages",
)

_TEST_SUFFIXES = ("Tests", "Test", "IT", "TestCase", "Spec", "_test", "test")
_WORD = re.compile(r"[A-Za-z_][A-Za-z0-9_]*")


def _is_test_file(rel_parts: tuple[str, ...], name: str) -> bool:
    lower_parts = {p.lower() for p in rel_parts}
    stem = Path(name).stem
    suffix = Path(name).suffix.lower()

    if suffix == ".java":
        if any(p == "test" for p in lower_parts):
            return True
        return stem.endswith(("Test", "Tests", "IT", "TestCase"))
    if suffix == ".py":
        if "tests" in lower_parts or "test" in lower_parts:
            return True
        return stem.startswith("test_") or stem.endswith("_test")
    # ts/tsx/js/jsx
    if "__tests__" in lower_parts:
        return True
    return stem.endswith((".test", ".spec")) or ".test." in name or ".spec." in name


def _class_name_from_test_stem(stem: str) -> str:
    """Strip test suffixes to recover the class under test, if any."""
    if stem.startswith("test_"):
        # test_foo -> Foo (capitalized); also handles test_foo_bar -> FooBar-ish
        rest = stem[len("test_"):]
        parts = [p for p in rest.split("_") if p]
        if parts:
            return "".join(p[:1].upper() + p[1:] for p in parts)
    for suffix in _TEST_SUFFIXES:
        if stem.endswith(suffix) and len(stem) > len(suffix):
            base = stem[: -len(suffix)]
            return base.rstrip("_") or base
    return stem


def _read_text(path: Path) -> str:
    try:
        return path.read_text(encoding="utf-8", errors="replace")
    except OSError:
        return ""


def _class_names_in_java(text: str) -> list[tuple[str, int]]:
    """(name, line) for top-level class/interface/enum declarations."""
    out: list[tuple[str, int]] = []
    pattern = re.compile(
        r"^[ \t]*(?:public[ \t]+|final[ \t]+|abstract[ \t]+|static[ \t]+)*"
        r"(?:class|interface|enum|record)[ \t]+(\w+)",
        re.MULTILINE,
    )
    for m in pattern.finditer(text):
        line = text.count("\n", 0, m.start()) + 1
        out.append((m.group(1), line))
    return out


def _python_top_classes(text: str) -> list[tuple[str, int]]:
    out: list[tuple[str, int]] = []
    pattern = re.compile(r"^class\s+(\w+)", re.MULTILINE)
    for m in pattern.finditer(text):
        line = text.count("\n", 0, m.start()) + 1
        out.append((m.group(1), line))
    return out


def _ts_exported_names(text: str) -> list[tuple[str, int]]:
    out: list[tuple[str, int]] = []
    for m in re.finditer(
        r"(?:export\s+)?(?:class|function|const|interface)\s+(\w+)", text
    ):
        line = text.count("\n", 0, m.start()) + 1
        out.append((m.group(1), line))
    return out


_CLASS_EXTRACTORS = {
    ".java": _class_names_in_java,
    ".py": _python_top_classes,
    ".ts": _ts_exported_names,
    ".tsx": _ts_exported_names,
    ".js": _ts_exported_names,
    ".jsx": _ts_exported_names,
}


def detect_test_metrics(root: str | Path) -> dict[str, Any]:
    """Measure test proximity for every production class under ``root``."""
    root_path = Path(root)
    files = sorted(
        p
        for p in root_path.rglob("*")
        if p.is_file()
        and p.suffix.lower() in _EXTENSIONS
        and not any(part in _EXCLUDE_DIRS for part in p.parts)
    )

    test_files: list[Path] = []
    prod_files: list[Path] = []
    for path in files:
        rel_parts = path.relative_to(root_path).parts
        if _is_test_file(rel_parts[:-1], path.name):
            test_files.append(path)
        else:
            prod_files.append(path)

    # Words referenced by test files (class-name references) and stems.
    test_words: set[str] = set()
    test_stem_classes: set[str] = set()
    for path in test_files:
        test_words.update(_WORD.findall(_read_text(path)))
        test_stem_classes.add(_class_name_from_test_stem(path.stem))

    findings: list[dict[str, Any]] = []
    prod_file_count = 0
    files_without_tests = 0
    classes_total = 0
    classes_with_test = 0

    for path in prod_files:
        rel = path.relative_to(root_path).as_posix()
        suffix = path.suffix.lower()
        extractor = _CLASS_EXTRACTORS.get(suffix)
        if extractor is None:
            continue
        text = _read_text(path)
        classes = extractor(text)
        if not classes:
            continue
        prod_file_count += 1
        file_has_test = False
        for class_name, line in classes:
            classes_total += 1
            near = class_name in test_words or class_name in test_stem_classes
            if near:
                classes_with_test += 1
                file_has_test = True
            else:
                findings.append(
                    {
                        "symbol": class_name,
                        "kind": "no_nearby_test",
                        "file": rel,
                        "line": line,
                        "confidence": "medium",
                        "reason": (
                            f"No test file references '{class_name}' "
                            f"({len(test_files)} test file(s) scanned)"
                        ),
                    }
                )
        if not file_has_test:
            files_without_tests += 1

    return {
        "available": True,
        "files_scanned": len(files),
        "production_files": prod_file_count,
        "test_files": len(test_files),
        "files_without_tests": files_without_tests,
        "classes_total": classes_total,
        "classes_with_nearby_test": classes_with_test,
        "test_ratio": round(len(test_files) / len(files), 4) if files else 0.0,
        "findings": findings,
    }
