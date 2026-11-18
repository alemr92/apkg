from __future__ import annotations

from pathlib import Path


def _write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def test_parse_simple_class(tmp_path: Path) -> None:
    from apkg.parsers import JavaParser

    src = tmp_path / "Simple.java"
    _write(
        src,
        """
package com.example;

public class Simple {
  private int x;
}
""".lstrip(),
    )

    result = JavaParser().parse_file(src)

    assert result["classes"][0]["name"] == "Simple"
    assert result["classes"][0]["annotations"] == []
    assert result["classes"][0]["methods"] == []
    assert result["universal"]["language"] == "java"
    assert result["universal"]["classes"][0]["name"] == "Simple"
    assert result["universal"]["fields"][0]["name"] == "x"


def test_parse_controller_with_annotations(tmp_path: Path) -> None:
    from apkg.parsers import JavaParser

    src = tmp_path / "HelloController.java"
    _write(
        src,
        """
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;

@RestController
public class HelloController {
  @GetMapping("/hello")
  public String hello() { return "ok"; }
}
""".lstrip(),
    )

    result = JavaParser().parse_file(src)
    cls = result["classes"][0]

    assert cls["name"] == "HelloController"
    assert "RestController" in cls["annotations"]
    assert cls["stereotype"] == "RestController"
    assert cls["methods"][0]["name"] == "hello"
    assert "GetMapping" in cls["methods"][0]["annotations"]
    assert cls["methods"][0]["return_type"] == "String"
    assert cls["methods"][0]["parameters"] == []
    assert cls["methods"][0]["source_span"]["start_line"] == 6
    assert result["universal"]["endpoints"][0]["route"] == "/hello"


def test_parse_multiple_methods(tmp_path: Path) -> None:
    from apkg.parsers import JavaParser

    src = tmp_path / "Multi.java"
    _write(
        src,
        """
public class Multi {
  public void a() {}
  private int b(int x) { return x; }
  protected static String c(String s) { return s; }
}
""".lstrip(),
    )

    result = JavaParser().parse_file(src)
    methods = [m["name"] for m in result["classes"][0]["methods"]]

    assert methods == ["a", "b", "c"]
    assert result["universal"]["methods"]


def test_extract_annotations(tmp_path: Path) -> None:
    from apkg.parsers import JavaParser

    src = tmp_path / "Stereotypes.java"
    _write(
        src,
        """
import org.springframework.stereotype.Service;
import org.springframework.stereotype.Repository;
import org.springframework.stereotype.Component;

@Service
public class MyService {}

@Repository
class MyRepo {}

@Component
class MyComponent {}
""".lstrip(),
    )

    result = JavaParser().parse_file(src)
    by_name = {c["name"]: c for c in result["classes"]}

    assert by_name["MyService"]["stereotype"] == "Service"
    assert by_name["MyRepo"]["stereotype"] == "Repository"
    assert by_name["MyComponent"]["stereotype"] == "Component"
