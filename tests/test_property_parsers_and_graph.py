"""Deterministic property-based tests for parsers and graph blast-radius (QA-09)."""
from __future__ import annotations

import random
import string
from pathlib import Path

from apkg.graph.graph_analyzer import compute_blast_radius
from apkg.parsers.java_parser import JavaParser
from apkg.parsers.python_parser import PythonParser
from apkg.parsers.typescript_parser import TypeScriptParser


def _random_ident(rng: random.Random) -> str:
    return rng.choice(string.ascii_uppercase) + "".join(rng.choices(string.ascii_letters + string.digits, k=6))


def test_parsers_never_crash_on_generated_and_malformed_inputs(tmp_path: Path) -> None:
    rng = random.Random(42)
    py_parser = PythonParser()
    java_parser = JavaParser()
    ts_parser = TypeScriptParser()

    for i in range(15):
        ident = _random_ident(rng)
        py_file = tmp_path / f"mod_{i}.py"
        py_file.write_text(
            f"class {ident}:\n    def run(self, x):\n        return x\n" if i % 2 == 0 else "def broken(:\n  pass\n",
            encoding="utf-8",
        )
        assert py_parser.parse_file(py_file) is not None

        java_file = tmp_path / f"{ident}.java"
        java_file.write_text(
            f"public class {ident} {{ public void run() {{}} }}" if i % 2 == 0 else "class {",
            encoding="utf-8",
        )
        assert java_parser.parse_file(java_file) is not None

        ts_file = tmp_path / f"comp_{i}.ts"
        ts_file.write_text(
            f"export class {ident} {{ run(): void {{}} }}" if i % 2 == 0 else "export class {{{",
            encoding="utf-8",
        )
        assert ts_parser.parse_file(ts_file) is not None


def test_blast_radius_graph_invariants() -> None:
    rng = random.Random(123)
    nodes = [f"Node{i}" for i in range(12)]
    for _ in range(25):
        edges = [
            {"source": rng.choice(nodes), "target": rng.choice(nodes)}
            for _ in range(rng.randint(0, 24))
        ]
        model = {"architecture_analysis": {"graph": {"edges": edges}}}
        target = rng.choice(nodes)
        res = compute_blast_radius(model, target, max_hops=len(nodes))
        impacted = res["impacted_nodes"]

        assert target not in impacted
        assert len(impacted) == len(set(impacted))
        assert res["total_impacted"] == len(impacted)
        assert all(1 <= int(h) <= len(nodes) for h in res["hops"])
