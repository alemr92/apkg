from __future__ import annotations

from pathlib import Path

import pytest


def _touch(path: Path, content: str = "") -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def test_empty_dir(tmp_path: Path) -> None:
    from apkg.scanner import Scanner

    empty_dir = tmp_path / "empty_dir"
    empty_dir.mkdir()

    result = Scanner(empty_dir).scan()

    assert result == []


def test_single_file(tmp_path: Path) -> None:
    from apkg.scanner import Scanner

    root = tmp_path / "dir_con_un_java"
    root.mkdir()
    java_file = root / "Hello.java"
    _touch(java_file, "class Hello {}")

    result = Scanner(root).scan()

    assert result == [java_file]


def test_multiple_files(tmp_path: Path) -> None:
    from apkg.scanner import Scanner

    root = tmp_path / "dir_con_varios_java"
    root.mkdir()
    a = root / "A.java"
    b = root / "nested" / "B.java"
    c = root / "nested" / "deeper" / "C.java"
    not_java = root / "README.md"
    also_not_java = root / "nested" / "notes.txt"

    _touch(a, "class A {}")
    _touch(b, "class B {}")
    _touch(c, "class C {}")
    _touch(not_java, "# readme")
    _touch(also_not_java, "notes")

    result = Scanner(root).scan()

    assert result == [a, b, c]

