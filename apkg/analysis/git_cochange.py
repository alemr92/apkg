"""Temporal coupling + bus-factor signals from commit history (AN-02/AN-03).

Two deterministic signals derived only from the repository's own Git log:

* **Temporal coupling** — file pairs that change together in the same commits
  more often than chance. Reported with support (number of shared commits),
  per-file commit counts and a Jaccard coefficient, so a pair is never
  presented as coupled on a single coincidence.
* **Bus factor** — files touched by exactly one author across the window:
  if that author leaves, nobody else knows the file. Only files with enough
  commits to matter are reported.

Both read history through the same single-pass ``git log --name-only``
helper used for ``recent_commits`` (no per-commit subprocess, no PyDriller).
When Git is unavailable or history is empty the result is an explicit
``available: False`` — never fabricated pairs.
"""

from __future__ import annotations

import itertools
import os
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any

# Files that change together by construction (lockfiles, generated code,
# vendored trees) would dominate every pair list; they carry no coupling
# signal about first-party code.
_DEFAULT_IGNORED_BASENAMES = {
    "package-lock.json",
    "yarn.lock",
    "pnpm-lock.yaml",
    "poetry.lock",
    "uv.lock",
    "cargo.lock",
    "gemfile.lock",
    "composer.lock",
    "go.sum",
    "pnpm-workspace.yaml",
}


def _ignored_env() -> tuple[str, ...]:
    raw = os.environ.get("APKG_COCHANGE_IGNORE", "")
    return tuple(p.strip() for p in raw.split(",") if p.strip())


def _is_ignored(file_path: str, extra: tuple[str, ...]) -> bool:
    normalized = file_path.replace("\\", "/")
    basename = normalized.rsplit("/", 1)[-1]
    if basename in _DEFAULT_IGNORED_BASENAMES:
        return True
    parts = normalized.split("/")
    if any(part in {"node_modules", "vendor", ".git"} for part in parts):
        return True
    return any(basename == pattern or normalized == pattern or normalized.endswith("/" + pattern) for pattern in extra)


def detect_git_cochange(
    repo_path: str | Path,
    *,
    max_commits: int = 200,
    min_support: int = 3,
    min_file_commits_for_bus: int = 5,
    ignore: tuple[str, ...] | None = None,
) -> dict[str, Any]:
    """Compute temporal coupling pairs and single-author files.

    Returns a dict with ``available``, ``commits_considered``, ``pairs``
    (each: ``file_a``, ``file_b``, ``support``, ``commits_a``, ``commits_b``,
    ``jaccard``, ``confidence``) and ``bus_factor`` (each: ``file``,
    ``commits``, ``authors``, ``confidence``).
    """
    from apkg.git_integration.git_info import _git_log_recent

    repo_root = str(Path(repo_path))
    extra_ignore = ignore if ignore is not None else _ignored_env()
    commits = _git_log_recent(repo_root, max(1, int(max_commits)))

    if not commits:
        return {
            "available": False,
            "commits_considered": 0,
            "pairs": [],
            "bus_factor": [],
            "reason": "no git history available for temporal coupling",
        }

    def clean(files: list[str]) -> list[str]:
        seen: list[str] = []
        for f in files:
            normalized = str(f).replace("\\", "/").strip()
            if normalized and not _is_ignored(normalized, extra_ignore) and normalized not in seen:
                seen.append(normalized)
        return seen

    file_commit_count: Counter[str] = Counter()
    file_authors: dict[str, set[str]] = defaultdict(set)
    pair_support: Counter[tuple[str, str]] = Counter()

    for commit in commits:
        files = clean(commit.get("files") or [])
        if not files:
            continue
        author = str(commit.get("author") or "unknown")
        for f in files:
            file_commit_count[f] += 1
            file_authors[f].add(author)
        for a, b in itertools.combinations(sorted(files), 2):
            pair_support[(a, b)] += 1

    pairs: list[dict[str, Any]] = []
    for (file_a, file_b), support in pair_support.items():
        if support < max(1, int(min_support)):
            continue
        commits_a = file_commit_count[file_a]
        commits_b = file_commit_count[file_b]
        union = commits_a + commits_b - support
        jaccard = round(support / union, 4) if union else 0.0
        confidence = "high" if support >= 10 else "medium" if support >= 5 else "low"
        pairs.append(
            {
                "file_a": file_a,
                "file_b": file_b,
                "support": support,
                "commits_a": commits_a,
                "commits_b": commits_b,
                "jaccard": jaccard,
                "confidence": confidence,
            }
        )
    pairs.sort(key=lambda p: (-p["jaccard"], -p["support"], p["file_a"], p["file_b"]))

    bus_factor: list[dict[str, Any]] = []
    for file_path, count in file_commit_count.items():
        authors = file_authors.get(file_path) or set()
        if count < max(1, int(min_file_commits_for_bus)) or len(authors) != 1:
            continue
        bus_factor.append(
            {
                "file": file_path,
                "commits": count,
                "authors": sorted(authors),
                "confidence": "high" if count >= 20 else "medium" if count >= 10 else "low",
            }
        )
    bus_factor.sort(key=lambda b: (-b["commits"], b["file"]))

    return {
        "available": True,
        "commits_considered": len(commits),
        "pairs": pairs,
        "bus_factor": bus_factor,
    }
