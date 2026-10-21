"""
Unified cache manager for APKG.

Manages all cache types:
- Parse cache (AST and extracted data)
- Graph cache (dependency graphs)
- Insights cache (metrics and analysis)

Features:
- Unified interface
- Smart invalidation
- Cache statistics
- Automatic persistence
"""

from __future__ import annotations

import json
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from .file_hasher import FileHasher, FileSignature
from .graph_cache import GraphCache, GraphCacheEntry
from .insights_cache import InsightsCache, InsightsCacheEntry
from .invalidation_engine import InvalidationEngine, InvalidationResult


@dataclass
class CacheStats:
    """
    Cache statistics.
    
    Attributes:
        parse_hits: Number of parse cache hits
        parse_misses: Number of parse cache misses
        graph_hits: Number of graph cache hits
        graph_misses: Number of graph cache misses
        insights_hits: Number of insights cache hits
        insights_misses: Number of insights cache misses
        files_analyzed: Total files analyzed
        files_cached: Total files from cache
    """
    parse_hits: int = 0
    parse_misses: int = 0
    graph_hits: int = 0
    graph_misses: int = 0
    insights_hits: int = 0
    insights_misses: int = 0
    files_analyzed: int = 0
    files_cached: int = 0
    
    @property
    def parse_hit_rate(self) -> float:
        """Parse cache hit rate (0.0 - 1.0)."""
        total = self.parse_hits + self.parse_misses
        return self.parse_hits / total if total > 0 else 0.0
    
    @property
    def graph_hit_rate(self) -> float:
        """Graph cache hit rate (0.0 - 1.0)."""
        total = self.graph_hits + self.graph_misses
        return self.graph_hits / total if total > 0 else 0.0
    
    @property
    def insights_hit_rate(self) -> float:
        """Insights cache hit rate (0.0 - 1.0)."""
        total = self.insights_hits + self.insights_misses
        return self.insights_hits / total if total > 0 else 0.0
    
    @property
    def overall_hit_rate(self) -> float:
        """Overall cache hit rate (0.0 - 1.0)."""
        total_files = self.files_analyzed + self.files_cached
        return self.files_cached / total_files if total_files > 0 else 0.0
    
    def to_dict(self) -> dict[str, Any]:
        """Convert to dictionary."""
        return {
            "parse_hits": self.parse_hits,
            "parse_misses": self.parse_misses,
            "parse_hit_rate": round(self.parse_hit_rate, 3),
            "graph_hits": self.graph_hits,
            "graph_misses": self.graph_misses,
            "graph_hit_rate": round(self.graph_hit_rate, 3),
            "insights_hits": self.insights_hits,
            "insights_misses": self.insights_misses,
            "insights_hit_rate": round(self.insights_hit_rate, 3),
            "files_analyzed": self.files_analyzed,
            "files_cached": self.files_cached,
            "overall_hit_rate": round(self.overall_hit_rate, 3),
        }


class CacheManager:
    """
    Unified cache manager.
    
    Manages all cache types with:
    - Smart invalidation
    - Dependency tracking
    - Statistics
    - Automatic persistence
    """
    
    def __init__(self, cache_dir: Path, base_path: Path):
        """
        Initialize cache manager.
        
        Args:
            cache_dir: Directory to store cache files
            base_path: Base path for file resolution
        """
        self.cache_dir = Path(cache_dir)
        self.base_path = Path(base_path)
        
        # Initialize cache components
        self.file_hasher = FileHasher(base_path)
        self.graph_cache = GraphCache(cache_dir)
        self.insights_cache = InsightsCache(cache_dir)
        self.invalidation_engine = InvalidationEngine(
            base_path,
            graph_cache=self.graph_cache,
            file_hasher=self.file_hasher,
        )
        
        # Cache statistics
        self.stats = CacheStats()
        
        # File signatures for change detection
        self.signatures: dict[str, FileSignature] = {}
        self._load_signatures()
    
    def _load_signatures(self) -> None:
        """Load file signatures from disk."""
        sig_path = self.cache_dir / "file_signatures.json"
        self.signatures = self.file_hasher.load_signatures(sig_path)
    
    def _save_signatures(self) -> None:
        """Save file signatures to disk."""
        sig_path = self.cache_dir / "file_signatures.json"
        self.file_hasher.save_signatures(sig_path, self.signatures)
    
    def detect_changes(self, current_files: list[Path]) -> InvalidationResult:
        """
        Detect file changes and compute invalidation.
        
        Args:
            current_files: Current list of source files
            
        Returns:
            InvalidationResult with change details
        """
        return self.invalidation_engine.detect_changes(
            current_files,
            self.signatures
        )
    
    def invalidate(self, current_files: list[Path]) -> InvalidationResult:
        """
        Invalidate caches based on file changes.
        
        Args:
            current_files: Current list of source files
            
        Returns:
            InvalidationResult with change details
        """
        # Detect changes
        result = self.detect_changes(current_files)
        
        if not result.invalidated_files:
            # No changes, nothing to invalidate
            return result
        
        # Invalidate graph cache
        self.graph_cache.invalidate_files(result.invalidated_files)
        self.stats.graph_misses += 1
        
        # Invalidate insights cache
        self.insights_cache.invalidate_files(result.invalidated_files)
        self.stats.insights_misses += 1
        
        # Check if project-level insights need invalidation
        if self.invalidation_engine.should_invalidate_project_insights(result):
            self.insights_cache.invalidate_project()
        
        return result
    
    def update_signatures(self, files: list[Path]) -> None:
        """
        Update file signatures after analysis.
        
        Args:
            files: Files to update signatures for
        """
        new_signatures = self.file_hasher.compute_signatures(files)
        self.signatures.update(new_signatures)
        self._save_signatures()
    
    def get_incremental_set(
        self,
        current_files: list[Path]
    ) -> tuple[list[Path], list[Path]]:
        """
        Compute files that need re-analysis vs. can use cache.
        
        Args:
            current_files: Current list of source files
            
        Returns:
            Tuple of (files_to_analyze, files_from_cache)
        """
        files_to_analyze, files_from_cache = self.invalidation_engine.compute_incremental_set(
            current_files,
            self.signatures
        )
        
        # Update stats
        self.stats.files_analyzed += len(files_to_analyze)
        self.stats.files_cached += len(files_from_cache)
        
        return files_to_analyze, files_from_cache
    
    def get_graph(self) -> GraphCacheEntry | None:
        """
        Get cached dependency graph.
        
        Returns:
            GraphCacheEntry if available
        """
        entry = self.graph_cache.get()
        if entry:
            self.stats.graph_hits += 1
        else:
            self.stats.graph_misses += 1
        return entry
    
    def set_graph(
        self,
        nodes: list[str],
        edges: list[tuple[str, str, str]],
        metrics: dict[str, Any] | None = None,
        file_dependencies: dict[str, list[str]] | None = None,
    ) -> None:
        """
        Cache dependency graph.
        
        Args:
            nodes: List of node identifiers
            edges: List of edges (source, target, type)
            metrics: Graph metrics (optional)
            file_dependencies: File dependencies map (optional)
        """
        entry = GraphCacheEntry(
            nodes=nodes,
            edges=edges,
            metrics=metrics or {},
            file_dependencies=file_dependencies or {},
        )
        self.graph_cache.save(entry)
    
    def get_insights(self, file_path: str) -> InsightsCacheEntry | None:
        """
        Get cached insights for a file.
        
        Args:
            file_path: File path
            
        Returns:
            InsightsCacheEntry if available
        """
        entry = self.insights_cache.get(file_path)
        if entry:
            self.stats.insights_hits += 1
        else:
            self.stats.insights_misses += 1
        return entry
    
    def set_insights(self, file_path: str, entry: InsightsCacheEntry) -> None:
        """
        Cache insights for a file.
        
        Args:
            file_path: File path
            entry: InsightsCacheEntry to cache
        """
        self.insights_cache.set(file_path, entry)
    
    def get_project_insights(self) -> InsightsCacheEntry | None:
        """
        Get cached project-level insights.
        
        Returns:
            InsightsCacheEntry if available
        """
        entry = self.insights_cache.get_project_insights()
        if entry:
            self.stats.insights_hits += 1
        else:
            self.stats.insights_misses += 1
        return entry
    
    def set_project_insights(self, entry: InsightsCacheEntry) -> None:
        """
        Cache project-level insights.
        
        Args:
            entry: InsightsCacheEntry for project
        """
        self.insights_cache.set_project_insights(entry)
    
    def flush(self) -> None:
        """Write all caches to disk."""
        self.graph_cache.flush()
        self.insights_cache.flush()
        self._save_signatures()
    
    def clear_all(self) -> None:
        """Clear all caches."""
        self.graph_cache.clear()
        self.insights_cache.clear()
        self.signatures = {}
        self._save_signatures()
        self.stats = CacheStats()
    
    def get_stats(self) -> CacheStats:
        """
        Get cache statistics.
        
        Returns:
            CacheStats object
        """
        return self.stats
    
    def save_stats(self) -> None:
        """Save cache statistics to file."""
        stats_file = self.cache_dir / "cache_stats.json"
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        stats_file.write_text(
            json.dumps(self.stats.to_dict(), indent=2),
            encoding="utf-8"
        )
