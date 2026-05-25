from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Iterable

from apkg.errors import ErrorCode, ErrorCollector


def _normalize_extensions(extensions: Iterable[str] | None) -> tuple[str, ...]:
    normalized: list[str] = []
    seen: set[str] = set()
    for extension in extensions or (".java",):
        value = str(extension or "").strip().lower()
        if not value:
            continue
        if not value.startswith("."):
            value = f".{value}"
        if value in seen:
            continue
        seen.add(value)
        normalized.append(value)
    return tuple(normalized) if normalized else (".java",)


@dataclass(frozen=True, slots=True)
class Scanner:
    """Recursively find source files in a repository.

    Responsibility: Filesystem scanning and filtering to configured source extensions.

    Attributes:
        root (Path): Root directory or single source file to scan.
        extensions (tuple[str, ...]): File extensions accepted by the scanner.

    Public methods:
        scan: Return all Java file paths (delegates to ``scan_safe``).
        scan_safe: Same as ``scan``, but records errors in an ``ErrorCollector``
            instead of raising.

    Relationships:
        Input to: Parser (via Pipeline).
        Depends on: ``pathlib.Path``, ``apkg.errors``.

    Example:
        >>> scanner = Scanner("./my-repo")
        >>> files = scanner.scan()
        >>> len(files) >= 0
        True

    Error handling:
        Missing path: returns ``[]`` and records ``SCAN_001`` when using
        ``scan_safe`` with a collector.
        I/O failures: returns ``[]`` and records ``SCAN_002``.

    Performance:
        O(n) over files under ``root`` when scanning a directory (``rglob``).
        Results are sorted for deterministic output. No caching between calls.
    """

    root: Path
    extensions: tuple[str, ...]

    def __init__(self, root: str | Path, extensions: Iterable[str] | None = None) -> None:
        """Initialize scanner with repository root.

        Args:
            root: Directory to scan recursively, or a single ``.java`` file path.
        """
        object.__setattr__(self, "root", Path(root))
        object.__setattr__(self, "extensions", _normalize_extensions(extensions))

    def scan(self) -> list[Path]:
        """Scan repository and return all Java files.

        Equivalent to ``scan_safe()`` without surfacing collected errors.
        Prefer ``scan_safe`` when you need ``ErrorCollector`` integration.

        Returns:
            Sorted list of paths to ``.java`` files. Empty if path is missing,
            not readable, or contains no Java sources.
        """
        return self.scan_safe()

    def scan_safe(self, collector: ErrorCollector | None = None) -> list[Path]:
        """Scan repository and return Java files with graceful error handling.

        Never raises. Filesystem errors are recorded on ``collector`` and an
        empty list is returned.

        Args:
            collector: Optional ``ErrorCollector`` for ``SCAN_001`` / ``SCAN_002``.
                If omitted, a temporary collector is used and discarded.

        Returns:
            Sorted list of ``.java`` file paths. If ``root`` is a single file,
            returns ``[root]`` only when its suffix is ``.java``.

        Performance:
            O(n) directory walk via ``Path.rglob("*.java")`` when ``root`` is a folder.
        """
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
                return [self.root] if self.root.suffix.lower() in self.extensions else []

            paths = [p for p in self.root.rglob("*") if p.is_file() and p.suffix.lower() in self.extensions]
            paths.sort()
            return paths
        except OSError as e:
            errors.add_error(ErrorCode.SCAN_002, str(e), file=str(self.root))
            return []
        except Exception as e:
            errors.add_error(ErrorCode.SCAN_002, str(e), file=str(self.root))
            return []
