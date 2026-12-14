from __future__ import annotations

from dataclasses import dataclass, field
from fnmatch import fnmatch
import os
from pathlib import Path
from typing import Any, Iterable

from apkg.errors import ErrorCode, ErrorCollector


@dataclass(frozen=True, slots=True)
class SourceRoot:
    """One scan root with its own exclusions (PIPE-09 multi-root).

    ``exclude`` patterns are matched like ``Scanner.exclude`` (against
    the dir/file name and the path relative to this root) and are
    additive to the global pipeline exclusions.
    """

    path: Path
    exclude: tuple[str, ...] = ()

    def __post_init__(self) -> None:
        object.__setattr__(self, "path", Path(self.path))
        object.__setattr__(self, "exclude", _normalize_excludes(self.exclude))

    def to_dict(self) -> dict[str, Any]:
        return {"path": str(self.path), "exclude": list(self.exclude)}


def normalize_source_roots(
    repo_path: str | Path,
    roots: Iterable[SourceRoot | str | Path] | None,
) -> list[SourceRoot]:
    """Resolve the effective root list: explicit roots win over the path."""
    if roots:
        resolved: list[SourceRoot] = []
        for item in roots:
            if isinstance(item, SourceRoot):
                resolved.append(item)
            else:
                resolved.append(SourceRoot(Path(item)))
        return resolved
    return [SourceRoot(Path(repo_path))]

# Directories that never contain first-party source. Traversing them makes
# scans slow and produces noise from dependencies or generated code.
DEFAULT_EXCLUDED_DIRS = (
    ".git",
    ".hg",
    ".svn",
    "node_modules",
    "target",
    "build",
    "dist",
    "out",
    ".gradle",
    ".idea",
    ".venv",
    "venv",
    "env",
    "__pycache__",
    ".mypy_cache",
    ".pytest_cache",
    ".tox",
    "coverage",
    "htmlcov",
    "site",
    ".next",
    ".nuxt",
)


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


def _normalize_excludes(patterns: Iterable[str] | None) -> tuple[str, ...]:
    normalized: list[str] = []
    for pattern in patterns or ():
        value = str(pattern or "").strip().replace("\\", "/")
        if value and value not in normalized:
            normalized.append(value)
    return tuple(normalized)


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
    exclude: tuple[str, ...]
    excluded_count: int

    def __init__(
        self,
        root: str | Path,
        extensions: Iterable[str] | None = None,
        exclude: Iterable[str] | None = None,
    ) -> None:
        """Initialize scanner with repository root.

        Args:
            root: Directory to scan recursively, or a single ``.java`` file path.
            extensions: Accepted file extensions.
            exclude: Glob patterns matched against the path relative to ``root``
                and against individual path segments. Defaults add the common
                dependency/generated directories (``node_modules``, ``target``…).
        """
        object.__setattr__(self, "root", Path(root))
        object.__setattr__(self, "extensions", _normalize_extensions(extensions))
        object.__setattr__(self, "exclude", _normalize_excludes(exclude))
        object.__setattr__(self, "excluded_count", 0)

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

            paths: list[Path] = []
            excluded = 0
            patterns = (*DEFAULT_EXCLUDED_DIRS, *self.exclude)
            for current_root, dirnames, filenames in os.walk(self.root):
                root_path = Path(current_root)
                kept_dirs = []
                for name in dirnames:
                    candidate = root_path / name
                    relative = candidate.relative_to(self.root).as_posix()
                    if any(fnmatch(name, pattern) or fnmatch(relative, pattern) for pattern in patterns):
                        excluded += 1
                        continue
                    kept_dirs.append(name)
                dirnames[:] = sorted(kept_dirs)
                for filename in filenames:
                    candidate = root_path / filename
                    if candidate.suffix.lower() not in self.extensions:
                        continue
                    relative = candidate.relative_to(self.root).as_posix()
                    if any(
                        fnmatch(filename, pattern) or fnmatch(relative, pattern)
                        for pattern in patterns
                    ):
                        excluded += 1
                        continue
                    paths.append(candidate)
            object.__setattr__(self, "excluded_count", excluded)
            paths.sort()
            return paths
        except OSError as e:
            errors.add_error(ErrorCode.SCAN_002, str(e), file=str(self.root))
            return []
        except Exception as e:
            errors.add_error(ErrorCode.SCAN_002, str(e), file=str(self.root))
            return []


def scan_source_roots(
    roots: list[SourceRoot],
    *,
    extensions: Iterable[str] | None = None,
    global_exclude: Iterable[str] | None = None,
    collector: ErrorCollector | None = None,
) -> tuple[list[Path], int]:
    """Scan several roots (PIPE-09), each with its own exclusions.

    Returns ``(files, excluded_count)`` with files sorted and de-duplicated
    by resolved path. A missing root records ``SCAN_001`` for that root
    only; other roots still scan.
    """
    errors = collector if collector is not None else ErrorCollector()
    all_paths: list[Path] = []
    excluded_total = 0
    for source_root in roots:
        scanner = Scanner(
            source_root.path,
            extensions=extensions,
            exclude=(*tuple(global_exclude or ()), *source_root.exclude),
        )
        all_paths.extend(scanner.scan_safe(collector=errors))
        excluded_total += scanner.excluded_count
    seen: set[str] = set()
    unique: list[Path] = []
    for path in sorted(all_paths):
        key = str(path.resolve()) if path.exists() else str(path)
        if key in seen:
            continue
        seen.add(key)
        unique.append(path)
    return unique, excluded_total
