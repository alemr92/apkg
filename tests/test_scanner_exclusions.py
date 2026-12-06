"""Scan exclusions for dependency and generated trees (AN-21)."""
from __future__ import annotations

from apkg.scanner import Scanner


def _write(path, content="class Demo {}"):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def test_scanner_skips_dependency_directories_by_default(tmp_path):
    _write(tmp_path / "src" / "Demo.java")
    _write(tmp_path / "node_modules" / "pkg" / "Vendor.java")
    _write(tmp_path / "target" / "generated" / "Generated.java")

    scanner = Scanner(tmp_path, extensions=(".java",))
    files = scanner.scan()

    assert [path.name for path in files] == ["Demo.java"]
    assert scanner.excluded_count == 2


def test_scanner_accepts_extra_globs(tmp_path):
    _write(tmp_path / "src" / "Demo.java")
    _write(tmp_path / "src" / "DemoTest.java")
    _write(tmp_path / "legacy" / "Old.java")

    scanner = Scanner(
        tmp_path,
        extensions=(".java",),
        exclude=("legacy", "*Test.java"),
    )
    files = scanner.scan()

    assert [path.name for path in files] == ["Demo.java"]
    assert scanner.excluded_count == 2
