"""Git evolutionary intelligence: temporal (change) coupling and Bus Factor."""

from __future__ import annotations

from collections import Counter, defaultdict
from dataclasses import dataclass
from itertools import combinations
from typing import Any, Iterable


@dataclass(frozen=True, slots=True)
class CommitRecord:
    sha: str
    author: str
    files: tuple[str, ...]


@dataclass(frozen=True, slots=True)
class TemporalCouplingPair:
    file_a: str
    file_b: str
    co_changes: int
    coupling_ratio: float

    def to_dict(self) -> dict[str, Any]:
        return {
            "file_a": self.file_a,
            "file_b": self.file_b,
            "co_changes": self.co_changes,
            "coupling_ratio": round(self.coupling_ratio, 3),
        }


@dataclass(frozen=True, slots=True)
class ModuleBusFactor:
    module: str
    commits: int
    authors: int
    bus_factor: int
    top_author: str
    top_author_share: float
    silo_risk: bool

    def to_dict(self) -> dict[str, Any]:
        return {
            "module": self.module,
            "commits": self.commits,
            "authors": self.authors,
            "bus_factor": self.bus_factor,
            "top_author": self.top_author,
            "top_author_share": round(self.top_author_share, 3),
            "silo_risk": self.silo_risk,
        }


def analyze_temporal_coupling(
    commits: Iterable[CommitRecord],
    *,
    min_co_changes: int = 2,
    max_files_per_commit: int = 30,
) -> list[TemporalCouplingPair]:
    """Identify pairs of files that repeatedly change together in Git history."""
    file_counts: Counter[str] = Counter()
    pair_counts: Counter[tuple[str, str]] = Counter()

    for commit in commits:
        unique_files = sorted({f.replace("\\", "/") for f in commit.files if f})
        if len(unique_files) < 2 or len(unique_files) > max_files_per_commit:
            continue
        for f in unique_files:
            file_counts[f] += 1
        for a, b in combinations(unique_files, 2):
            pair_counts[(a, b)] += 1

    results: list[TemporalCouplingPair] = []
    for (a, b), count in pair_counts.items():
        if count < min_co_changes:
            continue
        denom = max(1, min(file_counts[a], file_counts[b]))
        results.append(
            TemporalCouplingPair(
                file_a=a,
                file_b=b,
                co_changes=count,
                coupling_ratio=min(1.0, count / denom),
            )
        )

    results.sort(key=lambda item: (-item.co_changes, -item.coupling_ratio, item.file_a))
    return results


def _module_of(path: str) -> str:
    parts = [p for p in path.replace("\\", "/").split("/") if p]
    if len(parts) <= 1:
        return "root"
    return "/".join(parts[:2]) if len(parts) >= 3 else parts[0]


def analyze_bus_factor(
    commits: Iterable[CommitRecord],
    *,
    min_commits_for_silo: int = 3,
) -> list[ModuleBusFactor]:
    """Compute per-module Bus Factor (minimum authors covering >=50% of commits)."""
    author_counts_by_mod: dict[str, Counter[str]] = defaultdict(Counter)

    for commit in commits:
        author = (commit.author or "unknown").strip() or "unknown"
        touched_modules = {_module_of(f) for f in commit.files if f}
        for mod in touched_modules:
            author_counts_by_mod[mod][author] += 1

    results: list[ModuleBusFactor] = []
    for mod, counts in sorted(author_counts_by_mod.items()):
        total = sum(counts.values())
        ranked = counts.most_common()
        top_author, top_count = ranked[0]
        target = total * 0.5
        acc = 0
        bus_factor = 0
        for _, c in ranked:
            acc += c
            bus_factor += 1
            if acc >= target:
                break
        results.append(
            ModuleBusFactor(
                module=mod,
                commits=total,
                authors=len(ranked),
                bus_factor=bus_factor,
                top_author=top_author,
                top_author_share=top_count / max(1, total),
                silo_risk=(bus_factor == 1 and total >= min_commits_for_silo),
            )
        )

    results.sort(key=lambda m: (m.bus_factor, -m.commits, m.module))
    return results
