from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True, slots=True)
class Scanner:
    root: Path

    def __init__(self, root: str | Path):
        object.__setattr__(self, "root", Path(root))

    def scan(self) -> list[Path]:
        if not self.root.exists():
            return []

        if self.root.is_file():
            return [self.root] if self.root.suffix == ".java" else []

        paths = [p for p in self.root.rglob("*.java") if p.is_file()]
        paths.sort()
        return paths

