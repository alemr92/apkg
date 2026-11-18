"""
Insights cache for computed metrics and analysis results.

Caches:
- Complexity metrics (cyclomatic, cognitive, etc.)
- Code smells and hotspots
- Quality scores
- Architecture insights

Invalidation:
- File-level: if file changes, its insights are invalidated
- Project-level: some metrics need full recomputation
"""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any


@dataclass
class InsightsCacheEntry:
    """
    Cached insights for a file or project.
    
    Attributes:
        file_path: Path to file (or "project" for project-level)
        complexity: Complexity metrics
        smells: Code smells detected
        hotspots: Hotspot analysis
        quality_score: Quality/maintainability score
        metadata: Additional metadata
        version: Cache version
    """
    file_path: str = ""
    complexity: dict[str, Any] = field(default_factory=dict)
    smells: list[dict[str, Any]] = field(default_factory=list)
    hotspots: dict[str, Any] = field(default_factory=dict)
    quality_score: float = 0.0
    metadata: dict[str, Any] = field(default_factory=dict)
    version: str = "1.0"
    
    def to_dict(self) -> dict[str, Any]:
        """Convert to dictionary."""
        return {
            "file_path": self.file_path,
            "complexity": self.complexity,
            "smells": self.smells,
            "hotspots": self.hotspots,
            "quality_score": self.quality_score,
            "metadata": self.metadata,
            "version": self.version,
        }
    
    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> InsightsCacheEntry:
        """Create from dictionary."""
        return cls(
            file_path=str(data.get("file_path", "")),
            complexity=dict(data.get("complexity", {})),
            smells=list(data.get("smells", [])),
            hotspots=dict(data.get("hotspots", {})),
            quality_score=float(data.get("quality_score", 0.0)),
            metadata=dict(data.get("metadata", {})),
            version=str(data.get("version", "1.0")),
        )


class InsightsCache:
    """
    Cache for computed insights and metrics.
    
    Features:
    - File-level insights caching
    - Project-level insights caching
    - Selective invalidation
    - Incremental updates
    """
    
    def __init__(self, cache_dir: Path):
        """
        Initialize insights cache.
        
        Args:
            cache_dir: Directory to store cache files
        """
        self.cache_dir = Path(cache_dir)
        self.cache_file = self.cache_dir / "insights_cache.json"
        self._cache: dict[str, InsightsCacheEntry] = {}
        self._dirty = False
    
    def load(self) -> dict[str, InsightsCacheEntry]:
        """
        Load insights cache from disk.
        
        Returns:
            Dictionary of file_path -> InsightsCacheEntry
        """
        if not self.cache_file.exists():
            return {}
        
        try:
            data = json.loads(self.cache_file.read_text(encoding="utf-8"))
            
            if data.get("version") != "1.0":
                return {}
            
            entries_data = data.get("entries", {})
            if not isinstance(entries_data, dict):
                return {}
            
            entries = {}
            for file_path, entry_data in entries_data.items():
                try:
                    entries[file_path] = InsightsCacheEntry.from_dict(entry_data)
                except (ValueError, KeyError):
                    # Skip invalid entries
                    continue
            
            self._cache = entries
            self._dirty = False
            return entries
        except (OSError, json.JSONDecodeError):
            return {}
    
    def save(self) -> None:
        """Save insights cache to disk."""
        if not self._dirty:
            return
        
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        
        data = {
            "version": "1.0",
            "entries": {
                file_path: entry.to_dict()
                for file_path, entry in self._cache.items()
            }
        }
        
        self.cache_file.write_text(
            json.dumps(data, indent=2, sort_keys=True, ensure_ascii=False),
            encoding="utf-8"
        )
        
        self._dirty = False
    
    def get(self, file_path: str) -> InsightsCacheEntry | None:
        """
        Get cached insights for a file.
        
        Args:
            file_path: File path
            
        Returns:
            InsightsCacheEntry if available, None otherwise
        """
        if not self._cache:
            self._cache = self.load()
        return self._cache.get(file_path)
    
    def set(self, file_path: str, entry: InsightsCacheEntry) -> None:
        """
        Set cached insights for a file.
        
        Args:
            file_path: File path
            entry: InsightsCacheEntry to cache
        """
        self._cache[file_path] = entry
        self._dirty = True
    
    def update(
        self,
        file_path: str,
        complexity: dict[str, Any] | None = None,
        smells: list[dict[str, Any]] | None = None,
        hotspots: dict[str, Any] | None = None,
        quality_score: float | None = None,
        metadata: dict[str, Any] | None = None,
    ) -> None:
        """
        Update insights for a file.
        
        Args:
            file_path: File path
            complexity: Complexity metrics (None = keep existing)
            smells: Code smells (None = keep existing)
            hotspots: Hotspot data (None = keep existing)
            quality_score: Quality score (None = keep existing)
            metadata: Additional metadata (None = keep existing)
        """
        if file_path not in self._cache:
            self._cache[file_path] = InsightsCacheEntry(file_path=file_path)
        
        entry = self._cache[file_path]
        
        if complexity is not None:
            entry.complexity = complexity
            self._dirty = True
        
        if smells is not None:
            entry.smells = smells
            self._dirty = True
        
        if hotspots is not None:
            entry.hotspots = hotspots
            self._dirty = True
        
        if quality_score is not None:
            entry.quality_score = quality_score
            self._dirty = True
        
        if metadata is not None:
            entry.metadata.update(metadata)
            self._dirty = True
    
    def invalidate_files(self, file_paths: list[str]) -> None:
        """
        Invalidate cached insights for files.
        
        Args:
            file_paths: List of file paths to invalidate
        """
        for file_path in file_paths:
            if file_path in self._cache:
                del self._cache[file_path]
                self._dirty = True
    
    def invalidate_project(self) -> None:
        """
        Invalidate project-level insights.
        
        Keeps file-level insights but removes project-level.
        """
        if "project" in self._cache:
            del self._cache["project"]
            self._dirty = True
    
    def clear(self) -> None:
        """Clear all cached insights."""
        self._cache = {}
        self._dirty = True
    
    def flush(self) -> None:
        """Write cache to disk if dirty."""
        if self._dirty:
            self.save()
    
    def get_project_insights(self) -> InsightsCacheEntry | None:
        """
        Get project-level insights.
        
        Returns:
            InsightsCacheEntry for project, or None
        """
        return self.get("project")
    
    def set_project_insights(self, entry: InsightsCacheEntry) -> None:
        """
        Set project-level insights.
        
        Args:
            entry: InsightsCacheEntry for project
        """
        entry.file_path = "project"
        self.set("project", entry)
    
    def get_all_files(self) -> list[str]:
        """
        Get list of all cached file paths.
        
        Returns:
            List of file paths (excluding "project")
        """
        if not self._cache:
            self._cache = self.load()
        return [fp for fp in self._cache.keys() if fp != "project"]
    
    def has_insights(self, file_path: str) -> bool:
        """
        Check if insights are cached for a file.
        
        Args:
            file_path: File path
            
        Returns:
            True if insights are cached
        """
        if not self._cache:
            self._cache = self.load()
        return file_path in self._cache
    
    def is_valid(self) -> bool:
        """
        Check if cache is loaded.
        
        Returns:
            True if cache is loaded
        """
        return bool(self._cache)
