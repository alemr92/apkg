"""Copy-Paste / Code Duplication Detector (AN-08 textual, AN-12 semantic).

Two modes share one detector:

* ``textual`` (default, AN-08): normalized non-empty *lines* are hashed in
  sliding windows — catches verbatim copy-paste.
* ``semantic`` (AN-12): source is tokenized and normalized — identifiers
  become ``ID``, string/char literals ``LIT``, numbers ``NUM``, while
  keywords and operators are kept. Sliding windows over the normalized
  token stream catch renamed/retyped clones (identifier renaming, literal
  changes) that the textual mode misses. The window size is configurable
  via ``min_tokens``.

Semantic blocks carry ``mode="semantic"`` and a ``token_count`` so reports
and the unified findings collector can distinguish them; textual blocks
keep their historical shape exactly.
"""
from __future__ import annotations

import hashlib
import re
from dataclasses import dataclass
from pathlib import Path
from typing import Any


@dataclass(frozen=True, slots=True)
class DuplicateBlock:
    """A duplicated block of normalized source lines (or tokens, semantic)."""

    file_a: str
    start_line_a: int
    file_b: str
    start_line_b: int
    line_count: int
    fingerprint: str
    mode: str = "textual"
    token_count: int = 0

    def to_dict(self) -> dict[str, Any]:
        payload: dict[str, Any] = {
            "file_a": self.file_a,
            "start_line_a": self.start_line_a,
            "file_b": self.file_b,
            "start_line_b": self.start_line_b,
            "line_count": self.line_count,
            "fingerprint": self.fingerprint,
            "mode": self.mode,
        }
        if self.mode == "semantic":
            payload["token_count"] = self.token_count
        return payload


def _normalize_line(line: str) -> str:
    stripped = line.strip()
    if not stripped or stripped.startswith(("//", "#", "/*", "*", "*/", "import ", "package ")):
        return ""
    return " ".join(stripped.split())


# ─── Semantic token normalization (AN-12) ────────────────────────────────

_KEYWORDS = {
    # Java / Python / TS-leaning core keywords kept verbatim.
    "abstract", "assert", "async", "await", "break", "case", "catch", "class",
    "const", "continue", "def", "default", "delete", "do", "else", "enum",
    "extends", "export", "false", "final", "finally", "for", "from", "function",
    "if", "implements", "import", "in", "instanceof", "interface", "internal",
    "is", "let", "new", "none", "None", "not", "null", "or", "and", "package",
    "private", "protected", "public", "raise", "record", "return", "sealed",
    "static", "super", "switch", "this", "throw", "throws", "try", "typeof",
    "true", "True", "False", "var", "void", "while", "with", "yield",
    "sealed", "permits",
}

_TOKEN_RE = re.compile(
    r"""
    (?P<string>"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)
  | (?P<number>\b\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?\b)
  | (?P<ident>[A-Za-z_][A-Za-z0-9_]*)
  | (?P<op>==|!=|<=|>=|&&|\|\||\+\+|--|->|=>|::|\.\.\.|[{}()\[\];.,:+\-*/%<>=!&|^~?])
    """,
    re.VERBOSE,
)


def _semantic_tokens(text: str) -> list[tuple[int, str]]:
    """Return ``(line, normalized_token)`` pairs for one source file.

    Comments are stripped first (line and block) so clone detection works
    on code structure, not on copied commentary.
    """
    # Strip block comments, then line comments (string-safe enough for the
    # heuristic: comment markers inside literals are rare in clones).
    text = re.sub(r"/\*.*?\*/", "", text, flags=re.DOTALL)
    lines_out: list[tuple[int, str]] = []
    for lineno, raw in enumerate(text.splitlines(), start=1):
        line = raw
        # Drop // and # comments (not inside strings for our purposes).
        cut = len(line)
        for marker in ("//", "#"):
            idx = line.find(marker)
            if idx != -1:
                cut = min(cut, idx)
        line = line[:cut]
        if not line.strip():
            continue
        for m in _TOKEN_RE.finditer(line):
            kind = m.lastgroup or ""
            token = m.group(0)
            if kind == "string":
                norm = "LIT"
            elif kind == "number":
                norm = "NUM"
            elif kind == "ident":
                norm = token if token in _KEYWORDS else "ID"
            else:
                norm = token
            lines_out.append((lineno, norm))
    return lines_out


def _scan_files(root: Path, extensions: tuple[str, ...]) -> list[Path]:
    return sorted(
        p
        for p in root.rglob("*")
        if p.is_file()
        and p.suffix.lower() in extensions
        and "node_modules" not in p.parts
        and ".git" not in p.parts
    )


def _detect_textual(root: Path, *, min_lines: int, extensions: tuple[str, ...]) -> dict[str, Any]:
    seen: dict[str, tuple[str, int]] = {}
    duplicates: list[DuplicateBlock] = []
    total_non_empty_lines = 0
    duplicated_line_refs: set[tuple[str, int]] = set()
    files = _scan_files(root, extensions)

    for path in files:
        try:
            rel = path.relative_to(root).as_posix()
            raw_lines = path.read_text(encoding="utf-8", errors="replace").splitlines()
        except OSError:
            continue

        norm_entries: list[tuple[int, str]] = []
        for line_no, raw in enumerate(raw_lines, start=1):
            norm = _normalize_line(raw)
            if norm:
                norm_entries.append((line_no, norm))

        total_non_empty_lines += len(norm_entries)
        if len(norm_entries) < min_lines:
            continue

        for i in range(len(norm_entries) - min_lines + 1):
            window = norm_entries[i : i + min_lines]
            payload = "\n".join(text for _, text in window)
            fp = hashlib.sha256(payload.encode("utf-8")).hexdigest()[:16]
            start_line = window[0][0]
            if fp in seen:
                first_file, first_line = seen[fp]
                if first_file == rel and abs(start_line - first_line) < min_lines:
                    continue
                duplicates.append(
                    DuplicateBlock(
                        file_a=first_file,
                        start_line_a=first_line,
                        file_b=rel,
                        start_line_b=start_line,
                        line_count=min_lines,
                        fingerprint=fp,
                    )
                )
                for lno, _ in window:
                    duplicated_line_refs.add((rel, lno))
            else:
                seen[fp] = (rel, start_line)

    pct = round((len(duplicated_line_refs) / total_non_empty_lines) * 100, 2) if total_non_empty_lines else 0.0
    return {
        "mode": "textual",
        "total_files": len(files),
        "total_lines": total_non_empty_lines,
        "duplicated_lines": len(duplicated_line_refs),
        "duplication_pct": pct,
        "blocks": [d.to_dict() for d in duplicates],
    }


def _detect_semantic(root: Path, *, min_tokens: int, extensions: tuple[str, ...]) -> dict[str, Any]:
    files = _scan_files(root, extensions)
    total_tokens = 0
    for path in files:
        try:
            total_tokens += len(_semantic_tokens(path.read_text(encoding="utf-8", errors="replace")))
        except OSError:
            continue
    return _detect_semantic_grouped(
        root, min_tokens=min_tokens, extensions=extensions, files=files, total_tokens=total_tokens
    )


def _detect_semantic_grouped(
    root: Path,
    *,
    min_tokens: int,
    extensions: tuple[str, ...],
    files: list[Path],
    total_tokens: int,
) -> dict[str, Any]:
    seen: dict[str, tuple[str, int, int]] = {}  # fp -> (file, token_idx, line)
    # Raw match windows: (file_a, token_a, line_a, file_b, token_b, line_b, end_line_b, fp)
    raw: list[tuple[str, int, int, str, int, int, int, str]] = []
    duplicated_token_refs: set[tuple[str, int]] = set()

    for path in files:
        try:
            rel = path.relative_to(root).as_posix()
            text = path.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue
        tokens = _semantic_tokens(text)
        if len(tokens) < min_tokens:
            continue
        for i in range(len(tokens) - min_tokens + 1):
            window = tokens[i : i + min_tokens]
            payload = " ".join(tok for _, tok in window)
            fp = hashlib.sha256(payload.encode("utf-8")).hexdigest()[:16]
            if fp not in seen:
                seen[fp] = (rel, i, window[0][0])
                continue
            file_a, j, line_a = seen[fp]
            if file_a == rel and abs(i - j) < min_tokens:
                continue
            raw.append((file_a, j, line_a, rel, i, window[0][0], window[-1][0], fp))
            for lno, _ in window:
                duplicated_token_refs.add((rel, lno))

    # Merge overlapping windows that share the same file pair and the same
    # token offset (token_b - token_a): they are one maximal clone, not
    # hundreds of near-identical blocks.
    raw.sort(key=lambda r: (r[0], r[3], r[5] - r[2], r[1]))
    merged: list[dict[str, Any]] = []
    for file_a, tok_a, line_a, file_b, tok_b, line_b, end_b, fp in raw:
        offset = tok_b - tok_a
        placed = False
        for span in merged:
            if (
                span["file_a"] == file_a
                and span["file_b"] == file_b
                and span["offset"] == offset
                and tok_a <= span["end_token_a"]
            ):
                span["end_token_a"] = max(span["end_token_a"], tok_a + min_tokens - 1)
                span["end_line_b"] = max(span["end_line_b"], end_b)
                placed = True
                break
        if not placed:
            merged.append(
                {
                    "file_a": file_a,
                    "start_line_a": line_a,
                    "file_b": file_b,
                    "start_line_b": line_b,
                    "end_line_b": end_b,
                    "offset": offset,
                    "end_token_a": tok_a + min_tokens - 1,
                    "fingerprint": fp,
                }
            )

    blocks = [
        DuplicateBlock(
            file_a=s["file_a"],
            start_line_a=s["start_line_a"],
            file_b=s["file_b"],
            start_line_b=s["start_line_b"],
            line_count=s["end_line_b"] - s["start_line_b"] + 1,
            fingerprint=s["fingerprint"],
            mode="semantic",
            token_count=min_tokens,
        ).to_dict()
        for s in merged
    ]
    pct = round((len(duplicated_token_refs) / total_tokens) * 100, 2) if total_tokens else 0.0
    return {
        "mode": "semantic",
        "total_files": len(files),
        "total_lines": total_tokens,
        "duplicated_lines": len(duplicated_token_refs),
        "duplication_pct": pct,
        "blocks": blocks,
    }


def detect_duplication(
    root: Path,
    *,
    min_lines: int = 6,
    min_tokens: int = 50,
    mode: str = "textual",
    extensions: tuple[str, ...] = (".java", ".py", ".ts", ".tsx", ".js", ".jsx"),
) -> dict[str, Any]:
    """Detect cross-clone duplication under ``root``.

    ``mode="textual"`` (default) keeps the historical line-window behavior.
    ``mode="semantic"`` (AN-12) tokenizes and normalizes identifiers and
    literals before windowing, with the window size configurable via
    ``min_tokens``. Unknown modes raise ``ValueError``.
    """
    if mode == "semantic":
        return _detect_semantic(root, min_tokens=max(1, int(min_tokens)), extensions=extensions)
    if mode == "textual":
        return _detect_textual(root, min_lines=min_lines, extensions=extensions)
    raise ValueError(f"Unknown duplication mode {mode!r}; expected 'textual' or 'semantic'")
