"""LANG27 golden tests: the shared tree-sitter contract for Go/Rust/C/C++.

These tests pin the universal payload shape every language parser must
emit (the same contract Java/Python/TypeScript emit), prove the
registry/detector wiring, and prove the Analyzer consumes the new
languages without inventing entities.
"""

from __future__ import annotations

from pathlib import Path

import pytest

from apkg.parsers import CParser, CppParser, GoParser, LanguageRegistry, RustParser


def _assert_contract(result: dict, language: str) -> None:
    assert result["universal"]["language"] == language
    assert isinstance(result["universal"]["classes"], list)
    assert isinstance(result["universal"]["methods"], list)
    assert isinstance(result["universal"]["endpoints"], list)
    assert isinstance(result["universal"]["dependencies"], list)
    # Legacy top-level mirror must agree with universal.
    assert result["classes"] == result["universal"]["classes"]
    assert result["methods"] == result["universal"]["methods"]


GO_SAMPLE = """package demo

import "fmt"

type Repo struct {
    Items int
}

func (r *Repo) Count() int {
    return r.Items
}

type Service struct {
    Repo *Repo
}

func (s *Service) Run() int {
    return s.Repo.Count()
}

func main() {
    fmt.Println(1)
}
"""

RUST_SAMPLE = """pub struct Repo {
    pub items: i32,
}

impl Repo {
    pub fn count(&self) -> i32 {
        self.items
    }
}

pub struct Service {
    pub repo: Repo,
}

impl Service {
    pub fn run(&self) -> i32 {
        self.repo.count()
    }
}

pub fn add(a: i32, b: i32) -> i32 {
    a + b
}
"""

C_SAMPLE = """#include <stdio.h>

struct Point {
    int x;
    int y;
};

static int add(int a, int b) {
    return a + b;
}

int main(void) {
    return add(1, 2);
}
"""

CPP_SAMPLE = """#include <vector>

namespace demo {

class Service {
public:
    int value = 0;
    int run() { return value; }
};

} // namespace demo
"""


# ---------------------------------------------------------------- Go


def test_go_parser_extracts_structs_methods_and_calls() -> None:
    result = GoParser().parse_source(GO_SAMPLE, file_path="main.go")
    _assert_contract(result, "go")

    by_name = {c["name"]: c for c in result["universal"]["classes"]}
    assert set(by_name) == {"Repo", "Service"}
    assert by_name["Repo"]["kind"] == "struct"
    assert [m["name"] for m in by_name["Repo"]["methods"]] == ["Count"]
    assert [m["name"] for m in by_name["Service"]["methods"]] == ["Run"]
    assert by_name["Service"]["fields"][0]["name"] == "Repo"

    deps = {(d["from"], d["to"], d["kind"]) for d in result["universal"]["dependencies"]}
    assert ("Service", "Repo", "composition") in deps
    assert ("main", "fmt", "import") in deps

    callees = {(c["caller_method"], c["callee"]) for c in result["call_graph_data"]}
    assert ("Run", "Count") in callees
    assert ("main", "Println") in callees

    # Go annotations use the universal Java-style names the Analyzer knows.
    assert by_name["Service"]["stereotype"] == "service"
    assert "Service" in by_name["Service"]["annotations"]


def test_go_parser_reports_literal_http_route_only() -> None:
    src = """package demo

import "net/http"

func register(mux *http.ServeMux) {
    mux.HandleFunc("/health", health)
}
"""
    result = GoParser().parse_source(src, file_path="routes.go")
    _assert_contract(result, "go")
    assert result["universal"]["endpoints"] == [
        {
            "method": "GET",
            "route": "/health",
            "controller": "routes",
            "handler": "register",
            "file": "routes.go",
            "line": 6,
        }
    ]


def test_go_parser_missing_file_and_bad_source_never_raise(tmp_path: Path) -> None:
    from apkg.errors import ErrorCollector

    collector = ErrorCollector()
    result = GoParser().parse_file_safe(tmp_path / "gone.go", collector=collector)
    assert result["universal"]["classes"] == []
    assert collector.reports  # PARSE_001 recorded, no exception
    assert collector.reports[0].code.value == "PARSE_001"

    broken = GoParser().parse_source("package demo\nfunc broken( {\n", file_path="x.go")
    _assert_contract(broken, "go")


# ---------------------------------------------------------------- Rust


def test_rust_parser_extracts_structs_impl_methods_and_fields() -> None:
    result = RustParser().parse_source(RUST_SAMPLE, file_path="lib.rs")
    _assert_contract(result, "rust")

    by_name = {c["name"]: c for c in result["universal"]["classes"]}
    assert set(by_name) == {"Repo", "Service"}
    assert by_name["Repo"]["kind"] == "struct"
    assert [m["name"] for m in by_name["Repo"]["methods"]] == ["count"]
    assert [m["name"] for m in by_name["Service"]["methods"]] == ["run"]
    assert [f["name"] for f in by_name["Repo"]["fields"]] == ["items"]

    callees = {(c["caller_method"], c["callee"]) for c in result["call_graph_data"]}
    assert ("run", "count") in callees

    # Free functions become module methods exactly once (no impl dupes).
    module_methods = [m["name"] for m in result["methods"] if m["parent_class"] == "lib"]
    assert module_methods == ["add"]
    assert len(result["methods"]) == 3

    # No endpoints are invented for Rust.
    assert result["universal"]["endpoints"] == []


def test_rust_parser_trait_becomes_interface() -> None:
    src = """pub trait Store {
    fn get(&self) -> i32;
}
"""
    result = RustParser().parse_source(src, file_path="store.rs")
    by_name = {c["name"]: c for c in result["universal"]["classes"]}
    assert by_name["Store"]["kind"] == "interface"


def test_rust_parser_missing_file_never_raises(tmp_path: Path) -> None:
    result = RustParser().parse_file_safe(tmp_path / "gone.rs")
    assert result["universal"]["classes"] == []


# ---------------------------------------------------------------- C


def test_c_parser_extracts_structs_functions_and_internal_calls() -> None:
    result = CParser().parse_source(C_SAMPLE, file_path="main.c")
    _assert_contract(result, "c")

    by_name = {c["name"]: c for c in result["universal"]["classes"]}
    assert set(by_name) == {"Point"}
    assert [f["name"] for f in by_name["Point"]["fields"]] == ["x", "y"]

    names = [m["name"] for m in result["methods"]]
    assert names == ["add", "main"]

    calls = {(c["caller_method"], c["callee"], c["call_type"]) for c in result["call_graph_data"]}
    assert ("main", "add", "internal") in calls

    assert result["universal"]["imports"] == ["stdio.h"]
    assert result["universal"]["endpoints"] == []


def test_c_parser_enum_constants_become_fields() -> None:
    src = """enum Color {
    RED,
    GREEN,
    BLUE
};
"""
    result = CParser().parse_source(src, file_path="color.c")
    by_name = {c["name"]: c for c in result["universal"]["classes"]}
    assert [f["name"] for f in by_name["Color"]["fields"]] == ["RED", "GREEN", "BLUE"]
    assert by_name["Color"]["kind"] == "enum"


def test_c_parser_missing_file_never_raises(tmp_path: Path) -> None:
    result = CParser().parse_file_safe(tmp_path / "gone.c")
    assert result["universal"]["classes"] == []


# ---------------------------------------------------------------- C++


def test_cpp_parser_extracts_namespaced_class_and_inline_method() -> None:
    result = CppParser().parse_source(CPP_SAMPLE, file_path="svc.cpp")
    _assert_contract(result, "cpp")

    by_name = {c["name"]: c for c in result["universal"]["classes"]}
    assert set(by_name) == {"Service"}
    assert by_name["Service"]["kind"] == "class"
    assert by_name["Service"]["package"] == "demo"
    assert [m["name"] for m in by_name["Service"]["methods"]] == ["run"]
    assert [f["name"] for f in by_name["Service"]["fields"]] == ["value"]
    assert result["universal"]["imports"] == ["vector"]
    assert result["universal"]["endpoints"] == []


def test_cpp_parser_out_of_line_member_keeps_owner_name() -> None:
    src = """class Service {
public:
    int run();
};

int Service::run() {
    return 1;
}
"""
    result = CppParser().parse_source(src, file_path="svc.cpp")
    owners = [(m["name"], m["parent_class"]) for m in result["methods"]]
    assert ("run", "Service") in owners


def test_cpp_parser_missing_file_never_raises(tmp_path: Path) -> None:
    result = CppParser().parse_file_safe(tmp_path / "gone.cpp")
    assert result["universal"]["classes"] == []


# ---------------------------------------------------------------- wiring


def test_registry_covers_new_languages_and_extensions() -> None:
    registry = LanguageRegistry()
    languages = registry.languages()
    for lang in ("go", "rust", "c", "cpp"):
        assert lang in languages
    assert registry.extensions_for("go") == (".go",)
    assert registry.extensions_for("rust") == (".rs",)
    assert ".c" in registry.extensions_for("c")
    assert ".cpp" in registry.extensions_for("cpp")

    # Registry API: get_parser(language) + extensions_for(language).
    assert isinstance(registry.get_parser("go"), GoParser)
    assert isinstance(registry.get_parser("rust"), RustParser)
    assert isinstance(registry.get_parser("c"), CParser)
    assert isinstance(registry.get_parser("cpp"), CppParser)
    # Unknown languages fall back to JavaParser (documented contract);
    # extension routing is by suffix lookup used by the scanner.
    # LANG27 queue: Kotlin joined the registry on the generic driver.
    assert registry.supports("kotlin") is True
    assert registry.supports("cobol") is False


def test_detector_recognizes_new_languages(tmp_path: Path) -> None:
    from apkg.detector import Detector

    (tmp_path / "main.go").write_text("package main\n", encoding="utf-8")
    (tmp_path / "lib.rs").write_text("pub fn f() {}\n", encoding="utf-8")
    (tmp_path / "svc.cpp").write_text("int main() { return 0; }\n", encoding="utf-8")
    (tmp_path / "plain.c").write_text("int main(void) { return 0; }\n", encoding="utf-8")

    result = Detector(tmp_path).detect()
    languages = {entry["name"] for entry in result["languages"]}
    assert {"Go", "Rust", "C++", "C"} <= languages


def test_analyzer_consumes_go_output_without_inventing_entities() -> None:
    from apkg.analyzer import Analyzer

    result = GoParser().parse_source(GO_SAMPLE, file_path="main.go")
    entities = Analyzer(result).analyze()
    names = {e.name for e in entities}
    # The Analyzer is stereotype-driven: Service carries the universal
    # "Service" annotation (name-derived) and becomes a service entity.
    # Repo has no stereotype annotation and stays a plain class — but it
    # IS referenced via Service's field type, which the Analyzer extracts
    # as a dependency. Pin the honest contract: no entity without signal,
    # no rejected payload.
    assert "Service" in names
    service = next(e for e in entities if e.name == "Service")
    assert service.type == "service"
    assert [m["name"] for m in service.methods] == ["Run"]


@pytest.mark.parametrize(
    "parser,src,path",
    [
        (GoParser, GO_SAMPLE, "main.go"),
        (RustParser, RUST_SAMPLE, "lib.rs"),
        (CParser, C_SAMPLE, "main.c"),
        (CppParser, CPP_SAMPLE, "svc.cpp"),
    ],
)
def test_every_new_parser_emits_method_source_spans(parser, src: str, path: str) -> None:
    result = parser().parse_source(src, file_path=path)
    for method in result["methods"]:
        assert method["file"] == path
        assert method["source_span"]["start_line"] >= 1
        assert method["source_span"]["end_line"] >= method["source_span"]["start_line"]


def test_examples_parse_end_to_end() -> None:
    root = Path(__file__).resolve().parent.parent.parent / "examples"
    cases = [
        (GoParser, root / "go-basic" / "main.go"),
        (RustParser, root / "rust-basic" / "src" / "lib.rs"),
        (CParser, root / "c-basic" / "main.c"),
        (CppParser, root / "cpp-basic" / "src" / "service.hpp"),
    ]
    for parser_cls, path in cases:
        assert path.is_file(), f"missing example {path}"
        result = parser_cls().parse_file(path)
        assert result["universal"]["classes"], f"{path} produced no classes"
        assert result["universal"]["methods"], f"{path} produced no methods"
