"""Incremental file-hash change detector for `apkg watch` mode."""

from __future__ import annotations

import hashlib
from dataclasses import dataclass, field
from pathlib import Path
from typing import Iterable


DEFAULT_WATCH_EXTENSIONS = (".java", ".py", ".ts", ".tsx", ".js", ".jsx")


def _hash_file(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open("rb") as handle:
        for chunk in iter(lambda: handle.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest()


@dataclass
class WatchDelta:
    added: list[str] = field(default_factory=list)
    modified: list[str] = field(default_factory=list)
    removed: list[str] = field(default_factory=list)

    @property
    def has_changes(self) -> bool:
        return bool(self.added or self.modified or self.removed)


@dataclass
class IncrementalWatchState:
    root: Path
    extensions: tuple[str, ...] = DEFAULT_WATCH_EXTENSIONS
    hashes: dict[str, str] = field(default_factory=dict)

    def scan_hashes(self) -> dict[str, str]:
        current: dict[str, str] = {}
        for path in sorted(self.root.rglob("*")):
            if not path.is_file():
                continue
            if path.suffix.lower() not in self.extensions:
                continue
            rel = path.relative_to(self.root).as_posix()
            current[rel] = _hash_file(path)
        return current

    def poll(self) -> WatchDelta:
        current = self.scan_hashes()
        prev = self.hashes

        added = sorted(k for k in current if k not in prev)
        removed = sorted(k for k in prev if k not in current)
        modified = sorted(k for k in current if k in prev and current[k] != prev[k])

        self.hashes = current
        return WatchDelta(added=added, modified=modified, removed=removed)
