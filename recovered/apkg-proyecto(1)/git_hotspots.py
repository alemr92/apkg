"""Git hotspot analysis using PyDriller."""
from __future__ import annotations

from pathlib import Path
from typing import Any
from dataclasses import dataclass


try:
    from pydriller import Repository
    HAS_PYDRILLER = True
except ImportError:
    HAS_PYDRILLER = False


@dataclass(frozen=True, slots=True)
class GitHotspotAnalyzer:
    max_commits: int = 1000

    def analyze(self, project_path: Path) -> dict[str, Any]:
        """Analyze git history to find hotspot files using PyDriller."""
        git_dir = project_path / ".git"
        if not git_dir.exists():
            return {"error": "Not a git repository"}

        if not HAS_PYDRILLER:
            return {"error": "PyDriller not installed. Run: pip install pydriller"}

        try:
            file_stats: dict[str, dict] = {}
            total_commits = 0
            authors: set[str] = set()

            for commit in Repository(str(project_path), num_workers=1).traverse_commits():
                if total_commits >= self.max_commits:
                    break
                total_commits += 1
                authors.add(commit.author.email or commit.author.name or "unknown")

                for mod in commit.modifications:
                    path = mod.new_path or mod.old_path or ""
                    if not path:
                        continue
                    if path not in file_stats:
                        file_stats[path] = {
                            "path": path,
                            "commits": 0,
                            "authors": set(),
                            "added_lines": 0,
                            "removed_lines": 0,
                            "complexity": 0,
                        }
                    file_stats[path]["commits"] += 1
                    file_stats[path]["authors"].add(commit.author.email or commit.author.name or "unknown")
                    file_stats[path]["added_lines"] += mod.added_lines or 0
                    file_stats[path]["removed_lines"] += mod.removed_lines or 0
                    file_stats[path]["complexity"] = mod.complexity or 0

            # Convert sets to counts and sort
            hotspots = []
            for fpath, stats in file_stats.items():
                hotspots.append({
                    "path": stats["path"],
                    "commits": stats["commits"],
                    "authors_count": len(stats["authors"]),
                    "added_lines": stats["added_lines"],
                    "removed_lines": stats["removed_lines"],
                    "total_churn": stats["added_lines"] + stats["removed_lines"],
                    "complexity": stats["complexity"],
                })

            hotspots.sort(key=lambda f: (f["commits"], f["total_churn"]), reverse=True)

            return {
                "total_commits_analyzed": total_commits,
                "total_authors": len(authors),
                "total_files": len(hotspots),
                "top_hotspots": hotspots[:20],
                "summary": {
                    "most_changed": hotspots[0]["path"] if hotspots else None,
                    "highest_churn": max(hotspots, key=lambda f: f["total_churn"])["path"] if hotspots else None,
                    "bus_factor_risk": sum(1 for h in hotspots if h["authors_count"] <= 2),
                },
            }
        except Exception as e:
            return {"error": str(e)}
