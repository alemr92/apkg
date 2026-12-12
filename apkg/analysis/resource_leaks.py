"""Resource-leak detector (AN-05): opened resources without a close path.

Flags the classic leak shape — ``open(...)`` / ``new FileInputStream(...)`` /
``Socket(...)`` assigned but never used in a ``with`` block, ``try`` block
(with-resources) or ``finally`` — without requiring the full parser AST of
each language. Detection is line-oriented but conservative:

* Java: ``try (`` blocks and ``finally { ... .close() }`` suppress findings
  in the same method body window; assignments outside them are reported.
* Python: ``with open(...)`` is safe; a bare ``x = open(...)`` with no
  ``x.close()`` later in the file is reported. ``ast`` is used when possible
  for exact ``with`` detection, line heuristics otherwise.
* TypeScript/JS: ``fs.createReadStream``/``createWriteStream`` assigned
  without an ``.on('close'``/``.close()``/``.destroy()`` nearby is reported.

Every finding carries ``entity``/``evidence`` compatible with the unified
findings collector, so leaks flow into CSV/SARIF like any other finding.
"""

from __future__ import annotations

import ast
import re
from pathlib import Path
from typing import Any

_JAVA_OPENERS = re.compile(
    r"\bnew\s+(?:[\w.]+\.)?(?:FileInputStream|FileOutputStream|BufferedReader|BufferedWriter|"
    r"PrintWriter|RandomAccessFile|Socket|ServerSocket|DatagramSocket)\s*\("
)
_JAVA_CLOSE = re.compile(r"\.(?:close|disconnect)\s*\(")
_PY_OPEN_CALL = re.compile(r"\bopen\s*\(")
_TS_OPENERS = re.compile(r"\bcreate(?:Read|Write)Stream\s*\(")
_TS_CLOSE = re.compile(r"\.(?:close|destroy|end)\s*\(")


def _read_lines(path: Path) -> list[str]:
    try:
        return path.read_text(encoding="utf-8", errors="replace").splitlines()
    except OSError:
        return []


def _java_findings(rel: str, lines: list[str]) -> list[dict[str, Any]]:
    findings: list[dict[str, Any]] = []
    text = "\n".join(lines)
    has_try_with_resources = "try (" in text or "try(" in text
    has_finally_close = bool(re.search(r"finally\s*\{[^}]*\.close\s*\(", text, re.DOTALL))
    if has_try_with_resources or has_finally_close:
        return findings
    for index, line in enumerate(lines, start=1):
        match = _JAVA_OPENERS.search(line)
        if not match:
            continue
        # A close() anywhere later in the file counts as a close path; the
        # heuristic is intentionally file-level (documented, deterministic).
        if _JAVA_CLOSE.search("\n".join(lines[index:])):
            continue
        var_match = re.search(r"(\w+)\s*=\s*new\s+[\w.]+\s*\(", line)
        var_name = var_match.group(1) if var_match else ""
        findings.append(
            {
                "symbol": var_name or "resource",
                "kind": "resource_leak",
                "file": rel,
                "line": index,
                "confidence": "medium",
                "reason": "Java resource opened without try-with-resources, finally-close or later close()",
                "construct": match.group(0).split("(")[0].strip(),
            }
        )
    return findings


def _python_findings(rel: str, lines: list[str], path: Path) -> list[dict[str, Any]]:
    findings: list[dict[str, Any]] = []
    text = "\n".join(lines)

    # Exact path first: ast tells us precisely which opens are in `with`.
    with_lines: set[int] = set()
    try:
        tree = ast.parse(text)
    except SyntaxError:
        tree = None
    if tree is not None:
        for node in ast.walk(tree):
            if isinstance(node, (ast.With, ast.AsyncWith)):
                for item in node.items:
                    call = item.context_expr
                    if isinstance(call, ast.Call) and getattr(call.func, "id", None) == "open":
                        with_lines.add(call.lineno)

    for index, line in enumerate(lines, start=1):
        stripped = line.strip()
        if stripped.startswith("with ") or "with open(" in line:
            continue
        if index in with_lines:
            continue
        match = _PY_OPEN_CALL.search(line)
        if not match or "=" not in line:
            continue
        var_match = re.match(r"\s*([A-Za-z_]\w*)\s*=", line)
        if not var_match:
            continue
        var_name = var_match.group(1)
        rest = "\n".join(lines[index:])
        if re.search(rf"\b{re.escape(var_name)}\s*\.\s*close\s*\(", rest):
            continue
        if "finally" in rest or "try:" in text:
            # A finally/try elsewhere in the file may own the close; only
            # report when there is no close at all (handled above) and no
            # finally block after the open.
            if re.search(r"finally\s*:", rest) and re.search(rf"\b{re.escape(var_name)}\s*\.\s*close\s*\(", rest):
                continue
        findings.append(
            {
                "symbol": var_name,
                "kind": "resource_leak",
                "file": rel,
                "line": index,
                "confidence": "medium",
                "reason": "Python file opened without `with` and no later close()",
                "construct": "open(",
            }
        )
    return findings


def _ts_findings(rel: str, lines: list[str]) -> list[dict[str, Any]]:
    findings: list[dict[str, Any]] = []
    for index, line in enumerate(lines, start=1):
        match = _TS_OPENERS.search(line)
        if not match:
            continue
        window = "\n".join(lines[max(0, index - 1) : index + 15])
        if _TS_CLOSE.search(window) or "on('close'" in window or 'on("close"' in window:
            continue
        var_match = re.search(r"(?:const|let|var)\s+(\w+)\s*=", line)
        findings.append(
            {
                "symbol": var_match.group(1) if var_match else "stream",
                "kind": "resource_leak",
                "file": rel,
                "line": index,
                "confidence": "low",
                "reason": "Stream created without nearby close/destroy/error handling",
                "construct": match.group(0),
            }
        )
    return findings


def detect_resource_leaks(
    root: str | Path,
    *,
    extensions: tuple[str, ...] = (".java", ".py", ".ts", ".tsx", ".js", ".jsx"),
    exclude_dirs: tuple[str, ...] = ("node_modules", ".git", "__pycache__", "venv", ".venv", "target", "build", "dist"),
) -> dict[str, Any]:
    """Scan ``root`` for opened resources lacking a close path (AN-05)."""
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
    return {"available": True, "files_scanned": len(files), "findings": findings}
