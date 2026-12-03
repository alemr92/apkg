"""Copy-Paste / Code Duplication Detector (AN-08)."""
from __future__ import annotations

import hashlib
from dataclasses import dataclass
from pathlib import Path
from typing import Any


@dataclass(frozen=True, slots=True)
class DuplicateBlock:
    """A duplicated block of normalized source lines."""

    file_a: str
    start_line_a: int
    file_b: str
    start_line_b: int
    line_count: int
    fingerprint: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "file_a": self.file_a,
            "start_line_a": self.start_line_a,
            "file_b": self.file_b,
            "start_line_b": self.start_line_b,
            "line_count": self.line_count,
            "fingerprint": self.fingerprint,
        }


def _normalize_line(line: str) -> str:
    stripped = line.strip()
    if not stripped or stripped.startswith(("//", "#", "/*", "*", "*/", "import ", "package ")):
        return ""
    return " ".join(stripped.split())


def detect_duplication(
    root: Path,
    *,
    min_lines: int = 6,
    extensions: tuple[str, ...] = (".java", ".py", ".ts", ".tsx", ".js", ".jsx"),
) -> dict[str, Any]:
    """Detect duplicated line windows of length >= ``min_lines`` across ``root``."""
    seen: dict[str, tuple[str, int]] = {}
    duplicates: list[DuplicateBlock] = []
    total_non_empty_lines = 0
    duplicated_line_refs: set[tuple[str, int]] = set()

    files = sorted(
        p
        for p in root.rglob("*")
        if p.is_file()
        and p.suffix.lower() in extensions
        and "node_modules" not in p.parts
        and ".git" not in p.parts
    )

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
        "total_files": len(files),
        "total_lines": total_non_empty_lines,
        "duplicated_lines": len(duplicated_line_refs),
        "duplication_pct": pct,
        "blocks": [d.to_dict() for d in duplicates],
    }
