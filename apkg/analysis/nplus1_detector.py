"""N+1 query detector (AN-04): data access inside loops.

Flags the classic N+1 shape — a repository/ORM query issued per iteration
of a loop — with line-level evidence, without a full parser:

* **Java/Spring**: ``for``/``while``/enhanced-for headers open a loop
  scope (brace-matched). Inside it, calls on variables whose name looks
  like a repository (``*Repository``, ``*Repo``) or that invoke the
  conventional finders (``findBy*``, ``findAll*``, ``findOne``,
  ``getById``...) are reported once per (loop, callee) pair.
* **Python**: ``ast`` walk. ``for``/``while`` bodies containing a call to
  an ORM-ish attribute (``.filter(``, ``.get(``, ``.all(``, ``.exclude(``,
  ``.objects.``...) or a session ``execute``/``query`` are reported.
  Comprehension element expressions are *not* flagged (they are usually
  intentional bulk transforms, and false positives here are costly).

Conservative by design: accesses outside any loop, lazy ``@property``
loaders, and bulk prefetches (``findAllById``, ``in``-clauses evaluated
outside loops) are not reported. Each finding carries
``entity``/``evidence``-compatible fields so it flows through the unified
findings collector into CSV/SARIF like every other detector.
"""

from __future__ import annotations

import ast
import re
from pathlib import Path
from typing import Any

# ── Java ────────────────────────────────────────────────────────────────────

_JAVA_LOOP_RE = re.compile(r"\b(?:for|while)\s*\(")
_JAVA_REPO_VAR_RE = re.compile(r"\b(\w*(?:Repository|Repo))\s*\.\s*(\w+)\s*\(")
_JAVA_FINDER_RE = re.compile(
    r"\.\s*(findBy\w*|findAll\w*|findOne\w*|getById\w*|findFirst\w*|existsBy\w+|countBy\w+)\s*\("
)
_JAVA_BULK_HINT = re.compile(r"\bfindAllById\b|\.in\s*\(")


def _java_loop_spans(lines: list[str]) -> list[tuple[int, int]]:
    """(start, end) 1-based inclusive line spans for each loop body."""
    spans: list[tuple[int, int]] = []
    text_lines = lines
    for index, line in enumerate(text_lines):
        if not _JAVA_LOOP_RE.search(line):
            continue
        # Find the opening brace of this loop (same or following lines).
        brace_line = None
        depth = 0
        started = False
        for probe in range(index, min(len(text_lines), index + 4)):
            for char in text_lines[probe]:
                if char == "{":
                    if not started:
                        started = True
                        brace_line = probe
                    depth += 1
                elif char == "}" and started:
                    depth -= 1
                    if depth == 0:
                        spans.append((index + 1, probe + 1))
                        brace_line = None
                        break
            if not started:
                continue
            if brace_line is None:
                break
        # Braceless single-statement bodies: only the header line itself is
        # reported; statements on following lines are out of scope.
    return spans


def _java_findings(rel: str, lines: list[str]) -> list[dict[str, Any]]:
    findings: list[dict[str, Any]] = []
    spans = _java_loop_spans(lines)
    if not spans:
        return findings
    reported: set[tuple[int, str]] = set()
    for start, end in spans:
        for lineno in range(start, end + 1):
            line = lines[lineno - 1]
            if _JAVA_BULK_HINT.search(line):
                continue
            callees: list[str] = []
            repo_match = _JAVA_REPO_VAR_RE.search(line)
            if repo_match:
                callees.append(f"{repo_match.group(1)}.{repo_match.group(2)}(")
            finder_match = _JAVA_FINDER_RE.search(line)
            if finder_match:
                callees.append(f"{finder_match.group(1)}(")
            for callee in callees:
                key = (start, callee)
                if key in reported:
                    continue
                reported.add(key)
                findings.append(
                    {
                        "symbol": callee.rstrip("("),
                        "kind": "n_plus_one",
                        "file": rel,
                        "line": lineno,
                        "confidence": "medium",
                        "reason": (
                            "Data access inside a loop body (potential N+1): " f"{callee} executes once per iteration"
                        ),
                        "construct": callee,
                        "loop_line": start,
                    }
                )
    return findings


# ── Python (ast) ────────────────────────────────────────────────────────────

_PY_ORM_ATTRS = frozenset(
    {
        "filter",
        "exclude",
        "get",
        "all",
        "first",
        "last",
        "count",
        "exists",
        "aggregate",
        "annotate",
        "select_related",
        "prefetch_related",
        "execute",
        "query",
        "scalar",
    }
)
_PY_LOOP_NODES = (ast.For, ast.AsyncFor, ast.While)


def _python_call_label(node: ast.Call) -> str | None:
    func = node.func
    if isinstance(func, ast.Attribute) and func.attr in _PY_ORM_ATTRS:
        return f".{func.attr}("
    return None


def _python_findings(rel: str, lines: list[str], path: Path) -> list[dict[str, Any]]:
    text = "\n".join(lines)
    try:
        tree = ast.parse(text)
    except SyntaxError:
        return []
    findings: list[dict[str, Any]] = []
    reported: set[tuple[int, str]] = set()

    def visit(node: ast.AST, loop_start: int | None) -> None:
        if isinstance(node, _PY_LOOP_NODES):
            # Only the body/orelse execute per iteration; the iterable or
            # condition is evaluated once and must not be flagged.
            for child in list(getattr(node, "body", [])) + list(getattr(node, "orelse", [])):
                visit(child, node.lineno)
            return
        if isinstance(node, ast.Call) and loop_start is not None:
            label = _python_call_label(node)
            if label and (loop_start, label) not in reported:
                reported.add((loop_start, label))
                findings.append(
                    {
                        "symbol": label.rstrip("("),
                        "kind": "n_plus_one",
                        "file": rel,
                        "line": node.lineno,
                        "confidence": "medium",
                        "reason": (
                            "ORM/data access inside a loop body (potential "
                            f"N+1): {label} executes once per iteration"
                        ),
                        "construct": label,
                        "loop_line": loop_start,
                    }
                )
        # Always descend: nested calls (arguments, chained attributes)
        # inside a flagged call still execute per iteration.
        for child in ast.iter_child_nodes(node):
            visit(child, loop_start)

    for statement in tree.body:
        visit(statement, None)
    return findings


# ── TS/JS (line heuristics, low confidence) ─────────────────────────────────

_TS_LOOP_RE = re.compile(r"\b(?:for|while)\s*\(")
_TS_DB_CALL_RE = re.compile(r"\.\s*(findMany|findUnique|findFirst|findOne|query|execute|select|find)\s*\(")


def _ts_findings(rel: str, lines: list[str]) -> list[dict[str, Any]]:
    findings: list[dict[str, Any]] = []
    in_loop_until = -1
    loop_start = -1
    depth = 0
    reported: set[tuple[int, str]] = set()
    for index, line in enumerate(lines, start=1):
        if _TS_LOOP_RE.search(line) and "{" in line:
            in_loop_until = index + 40  # bounded window; documented heuristic
            loop_start = index
            depth = line.count("{") - line.count("}")
            continue
        if in_loop_until < 0:
            continue
        depth += line.count("{") - line.count("}")
        if index > in_loop_until or depth < 0:
            in_loop_until = -1
            continue
        match = _TS_DB_CALL_RE.search(line)
        if match:
            callee = f"{match.group(1)}("
            key = (loop_start, callee)
            if key not in reported:
                reported.add(key)
                findings.append(
                    {
                        "symbol": match.group(1),
                        "kind": "n_plus_one",
                        "file": rel,
                        "line": index,
                        "confidence": "low",
                        "reason": (
                            "Database call inside a loop body (potential " f"N+1): {callee} executes once per iteration"
                        ),
                        "construct": callee,
                        "loop_line": loop_start,
                    }
                )
    return findings


def _read_lines(path: Path) -> list[str]:
    try:
        return path.read_text(encoding="utf-8", errors="replace").splitlines()
    except OSError:
        return []


def detect_n_plus_one(
    root: str | Path,
    *,
    extensions: tuple[str, ...] = (".java", ".py", ".ts", ".tsx", ".js", ".jsx"),
    exclude_dirs: tuple[str, ...] = (
        "node_modules",
        ".git",
        "__pycache__",
        "venv",
        ".venv",
        "target",
        "build",
        "dist",
    ),
) -> dict[str, Any]:
    """Scan ``root`` for data access inside loops (AN-04)."""
    root_path = Path(root)
    files = sorted(
        p
        for p in root_path.rglob("*")
        if p.is_file() and p.suffix.lower() in extensions and not any(part in exclude_dirs for part in p.parts)
    )
    findings: list[dict[str, Any]] = []
    for path in files:
        rel = path.relative_to(root_path).as_posix()
        lines = _read_lines(path)
        if not lines:
            continue
        suffix = path.suffix.lower()
        if suffix == ".java":
            findings.extend(_java_findings(rel, lines))
        elif suffix == ".py":
            findings.extend(_python_findings(rel, lines, path))
        else:
            findings.extend(_ts_findings(rel, lines))
    findings.sort(key=lambda f: (f.get("file") or "", f.get("line") or 0, f.get("symbol") or ""))
    return {"available": True, "files_scanned": len(files), "findings": findings}
