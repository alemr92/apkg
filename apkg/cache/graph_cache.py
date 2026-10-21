"""
Graph cache for dependency graphs.

Caches:
- Dependency graphs (imports, calls, inheritance)
- Graph metrics (depth, cycles, etc.)
- Node and edge lists

Invalidation:
- If a file changes, its edges are invalidated
- Dependent nodes are marked dirty
- Full graph is recomputed only if structure changes
"""

from __future__ import annotations

import json
from dataclasses import dataclass, asdict, field
from pathlib import Path
from typing import Any


@dataclass
class GraphCacheEntry:
    """
    Cached graph data.
    
    Attributes:
        nodes: List of node identifiers
        edges: List of edges (source, target, type)
        metrics: Graph metrics (optional)
        file_dependencies: Map of file -> list of files it depends on
        version: Cache version
    """
    nodes: list[str] = field(default_factory=list)
    edges: list[tuple[str, str, str]] = field(default_factory=list)
    metrics: dict[str, Any] = field(default_factory=dict)
    file_dependencies: dict[str, list[str]] = field(default_factory=dict)
    version: str = "1.0"
    
    def to_dict(self) -> dict[str, Any]:
        """Convert to dictionary."""
        return {
            "nodes": self.nodes,
            "edges": [[e[0], e[1], e[2]] for e in self.edges],  # Convert tuples to lists for JSON
            "metrics": self.metrics,
            "file_dependencies": self.file_dependencies,
            "version": self.version,
        }
    
    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> GraphCacheEntry:
        """Create from dictionary."""
        edges_data = data.get("edges", [])
        edges = [tuple(e) if len(e) == 3 else (e[0], e[1], "") for e in edges_data]
        
        return cls(
            nodes=list(data.get("nodes", [])),
            edges=edges,
            metrics=dict(data.get("metrics", {})),
            file_dependencies=dict(data.get("file_dependencies", {})),
            version=str(data.get("version", "1.0")),
        )


class GraphCache:
    """
    Cache for dependency graphs.
    
    Features:
    - Cache full dependency graph
    - Track file dependencies
    - Selective invalidation
    - Graph metrics caching
    """
    
    def __init__(self, cache_dir: Path):
        """
        Initialize graph cache.
        
        Args:
            cache_dir: Directory to store cache files
        """
        self.cache_dir = Path(cache_dir)
        self.cache_file = self.cache_dir / "graph_cache.json"
        self._cache: GraphCacheEntry | None = None
        self._dirty = False
    
    def load(self) -> GraphCacheEntry | None:
        """
        Load graph cache from disk.
        
        Returns:
            GraphCacheEntry if cache exists and is valid, None otherwise
        """
        if not self.cache_file.exists():
            return None
        
        try:
            data = json.loads(self.cache_file.read_text(encoding="utf-8"))
            
            if data.get("version") != "1.0":
                return None
            
            self._cache = GraphCacheEntry.from_dict(data)
            self._dirty = False
            return self._cache
        except (OSError, json.JSONDecodeError, ValueError, KeyError):
            return None
    
    def save(self, entry: GraphCacheEntry) -> None:
        """
        Save graph cache to disk.
        
        Args:
            entry: GraphCacheEntry to save
        """
        self.cache_dir.mkdir(parents=True, exist_ok=True)
        
        data = entry.to_dict()
        
        self.cache_file.write_text(
            json.dumps(data, indent=2, sort_keys=True, ensure_ascii=False),
            encoding="utf-8"
        )
        
        self._cache = entry
        self._dirty = False
    
    def get(self) -> GraphCacheEntry | None:
        """
        Get cached graph.
        
        Returns:
            GraphCacheEntry if available, None otherwise
        """
        if self._cache is None:
            self._cache = self.load()
        return self._cache
    
    def update(
        self,
        nodes: list[str] | None = None,
        edges: list[tuple[str, str, str]] | None = None,
        metrics: dict[str, Any] | None = None,
        file_dependencies: dict[str, list[str]] | None = None,
    ) -> None:
        """
        Update graph cache with new data.
        
        Args:
            nodes: New list of nodes (None = keep existing)
            edges: New list of edges (None = keep existing)
            metrics: New metrics (None = keep existing)
            file_dependencies: New file dependencies (None = keep existing)
        """
        if self._cache is None:
            self._cache = GraphCacheEntry()
        
        if nodes is not None:
            self._cache.nodes = nodes
            self._dirty = True
        
        if edges is not None:
            self._cache.edges = edges
            self._dirty = True
        
        if metrics is not None:
            self._cache.metrics = metrics
            self._dirty = True
        
        if file_dependencies is not None:
            self._cache.file_dependencies = file_dependencies
            self._dirty = True
    
    def invalidate_files(self, changed_files: list[str]) -> None:
        """
        Invalidate cache entries for changed files.
        
        Args:
            changed_files: List of changed file paths
        """
        if self._cache is None:
            return
        
        changed_set = set(changed_files)
        
        # Remove nodes from changed files
        self._cache.nodes = [
            node for node in self._cache.nodes
            if not any(changed_file in node for changed_file in changed_set)
        ]
        
        # Remove edges involving changed files
        self._cache.edges = [
            (src, tgt, edge_type)
            for src, tgt, edge_type in self._cache.edges
            if not any(changed_file in src or changed_file in tgt for changed_file in changed_set)
        ]
        
        # Remove file dependencies
        for changed_file in changed_files:
            self._cache.file_dependencies.pop(changed_file, None)
        
        # Also remove entries that depended on changed files
        deps_to_remove = set()
        for file_path, dependencies in self._cache.file_dependencies.items():
            if any(dep in changed_set for dep in dependencies):
                deps_to_remove.add(file_path)
        
        for file_path in deps_to_remove:
            self._cache.file_dependencies.pop(file_path, None)
        
        # Clear metrics (they need full recomputation)
        self._cache.metrics = {}
        
        self._dirty = True
    
    def clear(self) -> None:
        """Clear all cached data."""
        self._cache = GraphCacheEntry()
        self._dirty = True
    
    def flush(self) -> None:
        """Write cache to disk if dirty."""
        if self._dirty and self._cache:
            self.save(self._cache)
    
    def get_file_dependencies(self, file_path: str) -> list[str]:
        """
        Get dependencies for a specific file.
        
        Args:
            file_path: File path
            
        Returns:
            List of files that this file depends on
        """
        if self._cache is None:
            return []
        return self._cache.file_dependencies.get(file_path, [])
    
    def get_dependents(self, file_path: str) -> list[str]:
        """
        Get files that depend on the given file.
        
        Args:
            file_path: File path
            
        Returns:
            List of files that depend on this file
        """
        if self._cache is None:
            return []
        
        dependents = []
        for file, deps in self._cache.file_dependencies.items():
            if file_path in deps:
                dependents.append(file)
        
        return dependents
    
    def is_valid(self) -> bool:
        """
        Check if cache is valid and loaded.
        
        Returns:
            True if cache is loaded and not dirty
        """
        return self._cache is not None and not self._dirty
