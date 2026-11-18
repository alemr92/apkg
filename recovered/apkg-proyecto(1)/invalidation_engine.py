"""
Smart invalidation engine with dependency propagation.

Features:
- Detect file changes (modified, added, deleted)
- Propagate invalidation through dependency graph
- Minimize re-analysis (only invalidate affected files)
- Track invalidation reasons
"""

from __future__ import annotations

from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from .file_hasher import FileHasher, FileSignature
from .graph_cache import GraphCache


@dataclass
class InvalidationResult:
    """
    Result of cache invalidation.
    
    Attributes:
        changed_files: Files that changed
        added_files: Files that were added
        deleted_files: Files that were deleted
        invalidated_files: All files invalidated (including dependents)
        reasons: Invalidation reasons per file
    """
    changed_files: list[str] = field(default_factory=list)
    added_files: list[str] = field(default_factory=list)
    deleted_files: list[str] = field(default_factory=list)
    invalidated_files: list[str] = field(default_factory=list)
    reasons: dict[str, list[str]] = field(default_factory=dict)
    
    def to_dict(self) -> dict[str, Any]:
        """Convert to dictionary."""
        return {
            "changed_files": self.changed_files,
            "added_files": self.added_files,
            "deleted_files": self.deleted_files,
            "invalidated_files": self.invalidated_files,
            "reasons": self.reasons,
        }
    
    @property
    def total_changed(self) -> int:
        """Total number of changed files."""
        return len(self.changed_files) + len(self.added_files) + len(self.deleted_files)
    
    @property
    def total_invalidated(self) -> int:
        """Total number of invalidated files."""
        return len(self.invalidated_files)
    
    @property
    def propagation_factor(self) -> float:
        """
        Propagation factor (how many files invalidated per change).
        
        Returns:
            Ratio of invalidated to changed files
        """
        if self.total_changed == 0:
            return 0.0
        return self.total_invalidated / self.total_changed


class InvalidationEngine:
    """
    Smart invalidation engine with dependency propagation.
    
    Features:
    - File change detection
    - Dependency graph traversal
    - Propagation of invalidation
    - Minimizes re-analysis
    """
    
    def __init__(
        self,
        base_path: Path,
        graph_cache: GraphCache | None = None,
        file_hasher: FileHasher | None = None,
    ):
        """
        Initialize invalidation engine.
        
        Args:
            base_path: Base path for file resolution
            graph_cache: Graph cache for dependency tracking (optional)
            file_hasher: File hasher for change detection (optional)
        """
        self.base_path = Path(base_path)
        self.graph_cache = graph_cache
        self.file_hasher = file_hasher or FileHasher(base_path)
    
    def detect_changes(
        self,
        current_files: list[Path],
        old_signatures: dict[str, FileSignature]
    ) -> InvalidationResult:
        """
        Detect file changes and determine invalidation.
        
        Args:
            current_files: Current list of source files
            old_signatures: Previous file signatures
            
        Returns:
            InvalidationResult with change details
        """
        result = InvalidationResult()
        
        # Find changed, added, deleted files
        changed, added, deleted = self.file_hasher.find_changed_files(
            current_files,
            old_signatures
        )
        
        result.changed_files = changed
        result.added_files = added
        result.deleted_files = deleted
        
        # Start with directly changed files
        invalidated = set(changed + added + deleted)
        
        # Record reasons
        for file_path in changed:
            result.reasons[file_path] = ["file_modified"]
        for file_path in added:
            result.reasons[file_path] = ["file_added"]
        for file_path in deleted:
            result.reasons[file_path] = ["file_deleted"]
        
        # Propagate invalidation through dependency graph
        if self.graph_cache:
            propagated = self._propagate_invalidation(invalidated)
            for file_path in propagated:
                if file_path not in invalidated:
                    result.reasons[file_path] = ["dependency_changed"]
            invalidated.update(propagated)
        
        result.invalidated_files = sorted(invalidated)
        
        return result
    
    def _propagate_invalidation(self, changed_files: set[str]) -> set[str]:
        """
        Propagate invalidation through dependency graph.
        
        Args:
            changed_files: Set of changed file paths
            
        Returns:
            Set of all files to invalidate (including dependents)
        """
        if not self.graph_cache:
            return changed_files
        
        invalidated = set(changed_files)
        to_check = list(changed_files)
        
        while to_check:
            file_path = to_check.pop()
            
            # Find files that depend on this file
            dependents = self.graph_cache.get_dependents(file_path)
            
            for dependent in dependents:
                if dependent not in invalidated:
                    invalidated.add(dependent)
                    to_check.append(dependent)
        
        return invalidated
    
    def compute_incremental_set(
        self,
        current_files: list[Path],
        old_signatures: dict[str, FileSignature]
    ) -> tuple[list[Path], list[Path]]:
        """
        Compute files that need re-analysis vs. can use cache.
        
        Args:
            current_files: Current list of source files
            old_signatures: Previous file signatures
            
        Returns:
            Tuple of (files_to_analyze, files_from_cache)
        """
        # Detect changes
        result = self.detect_changes(current_files, old_signatures)
        
        invalidated_set = set(result.invalidated_files)
        
        files_to_analyze = []
        files_from_cache = []
        
        for file_path in current_files:
            try:
                rel_path = str(file_path.relative_to(self.base_path))
            except ValueError:
                rel_path = str(file_path)
            
            if rel_path in invalidated_set:
                files_to_analyze.append(file_path)
            else:
                files_from_cache.append(file_path)
        
        return files_to_analyze, files_from_cache
    
    def should_invalidate_project_insights(self, result: InvalidationResult) -> bool:
        """
        Determine if project-level insights should be invalidated.
        
        Project insights need recomputation if:
        - Files were added or deleted (affects totals)
        - More than 10% of files changed
        
        Args:
            result: InvalidationResult from detect_changes
            
        Returns:
            True if project insights should be invalidated
        """
        # If files added/deleted, project totals change
        if result.added_files or result.deleted_files:
            return True
        
        # If too many files changed, recompute project metrics
        # This is a heuristic - adjust threshold as needed
        if result.propagation_factor > 1.5:
            # If propagation is high, likely structural changes
            return True
        
        return False
    
    def quick_check_files(
        self,
        files: list[Path],
        old_signatures: dict[str, FileSignature]
    ) -> list[str]:
        """
        Quick metadata-only check for changed files.
        
        Faster than full hash check, but may have false positives.
        
        Args:
            files: Files to check
            old_signatures: Previous signatures
            
        Returns:
            List of potentially changed file paths
        """
        potentially_changed = []
        
        for file_path in files:
            try:
                rel_path = str(file_path.relative_to(self.base_path))
            except ValueError:
                rel_path = str(file_path)
            
            old_sig = old_signatures.get(rel_path)
            if old_sig is None:
                # New file
                potentially_changed.append(rel_path)
                continue
            
            if self.file_hasher.quick_check(file_path, old_sig):
                potentially_changed.append(rel_path)
        
        return potentially_changed
