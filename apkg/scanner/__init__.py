from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path

from apkg.errors import ErrorCode, ErrorCollector


@dataclass(frozen=True, slots=True)
class Scanner:
    root: Path

    def __init__(self, root: str | Path):
        object.__setattr__(self, "root", Path(root))

    def scan(self) -> list[Path]:
        return self.scan_safe()

    def scan_safe(self, collector: ErrorCollector | None = None) -> list[Path]:
        errors = collector if collector is not None else ErrorCollector()
        try:
            if not self.root.exists():
                errors.add_error(
                    ErrorCode.SCAN_001,
                    f"Repository path does not exist: {self.root}",
                    file=str(self.root),
                )
                return []

            if self.root.is_file():
                return [self.root] if self.root.suffix == ".java" else []

            paths = [p for p in self.root.rglob("*.java") if p.is_file()]
            paths.sort()
            return paths
        except OSError as e:
            errors.add_error(ErrorCode.SCAN_002, str(e), file=str(self.root))
            return []
        except Exception as e:
            errors.add_error(ErrorCode.SCAN_002, str(e), file=str(self.root))
            return []

