"""
File hashing and change detection for cache invalidation.

Provides efficient file hashing using SHA256 with support for:
- Content-based hashing (SHA256)
- Metadata hashing (mtime, size)
- Batch hashing
- Change detection
"""

from __future__ import annotations

import hashlib
import json
from dataclasses import dataclass, asdict
from pathlib import Path
from typing import Any


@dataclass
class FileSignature:
    """
    Signature of a file for change detection.
    
    Attributes:
        path: Relative path to file
        mtime_ns: Last modification time (nanoseconds)
        size: File size in bytes
        sha256: SHA256 hash of file content
    """
    path: str
    mtime_ns: int
    size: int
    sha256: str
    
    def to_dict(self) -> dict[str, Any]:
        """Convert to dictionary."""
        return asdict(self)
    
    @classmethod
    def from_dict(cls, data: dict[str, Any]) -> FileSignature:
        """Create from dictionary."""
        return cls(
            path=str(data.get("path", "")),
            mtime_ns=int(data.get("mtime_ns", 0)),
            size=int(data.get("size", 0)),
            sha256=str(data.get("sha256", "")),
        )
    
    def __eq__(self, other: object) -> bool:
        """Compare signatures for equality."""
        if not isinstance(other, FileSignature):
            return False
        # Compare SHA256 first (most reliable)
        if self.sha256 and other.sha256:
            return self.sha256 == other.sha256
        # Fall back to mtime + size
        return self.mtime_ns == other.mtime_ns and self.size == other.size
    
    def has_changed(self, other: FileSignature) -> bool:
        """Check if file has changed compared to another signature."""
        return not self.__eq__(other)


class FileHasher:
    """
    Efficient file hashing and change detection.
    
    Features:
    - SHA256 content hashing
    - Metadata-based quick checks (mtime, size)
    - Batch processing
    - Change detection
    """
    
    def __init__(self, base_path: Path | None = None):
        """
        Initialize file hasher.
        
        Args:
            base_path: Base path for relative path calculations
        """
        self.base_path = Path(base_path) if base_path else None
        self._signature_cache: dict[str, FileSignature] = {}
    
    def compute_signature(self, file_path: Path) -> FileSignature:
        """
        Compute file signature (hash + metadata).
        
        Args:
            file_path: Path to file
            
        Returns:
            FileSignature with hash and metadata
        """
        if not file_path.exists():
            raise FileNotFoundError(f"File not found: {file_path}")
        
        # Get relative path
        if self.base_path:
            try:
                rel_path = str(file_path.relative_to(self.base_path))
            except ValueError:
                rel_path = str(file_path)
        else:
            rel_path = str(file_path)
        
        # Get metadata
        stat = file_path.stat()
        mtime_ns = int(stat.st_mtime_ns)
        size = int(stat.st_size)
        
        # Compute SHA256
        try:
            sha256_hash = hashlib.sha256(file_path.read_bytes()).hexdigest()
        except (OSError, IOError) as e:
            # If can't read, use empty hash
            sha256_hash = ""
        
        signature = FileSignature(
            path=rel_path,
            mtime_ns=mtime_ns,
            size=size,
            sha256=sha256_hash,
        )
        
        # Cache signature
        self._signature_cache[rel_path] = signature
        
        return signature

    def hash_file(self, file_path: Path) -> FileSignature:
        """Alias for compute_signature for backwards compatibility."""
        return self.compute_signature(file_path)
    
    def compute_signatures(self, file_paths: list[Path]) -> dict[str, FileSignature]:
        """
        Compute signatures for multiple files.
        
        Args:
            file_paths: List of file paths
            
        Returns:
            Dictionary mapping relative path to signature
        """
        signatures = {}
        
        for file_path in file_paths:
            try:
                signature = self.compute_signature(file_path)
                signatures[signature.path] = signature
            except FileNotFoundError:
                # Skip missing files
                continue
        
        return signatures
    
    def has_changed(self, file_path: Path, old_signature: FileSignature) -> bool:
        """
        Check if file has changed compared to old signature.
        
        Args:
            file_path: Path to file
            old_signature: Previous signature
            
        Returns:
            True if file has changed
        """
        try:
            current_signature = self.compute_signature(file_path)
            return current_signature.has_changed(old_signature)
        except FileNotFoundError:
            # File deleted = changed
            return True
    
    def find_changed_files(
        self,
        file_paths: list[Path],
        old_signatures: dict[str, FileSignature]
    ) -> tuple[list[str], list[str], list[str]]:
        """
        Find changed, added, and deleted files.
        
        Args:
            file_paths: Current list of file paths
            old_signatures: Previous signatures
            
        Returns:
            Tuple of (changed, added, deleted) file paths
        """
        current_signatures = self.compute_signatures(file_paths)
        current_paths = set(current_signatures.keys())
        old_paths = set(old_signatures.keys())
        
        # Added files
        added = list(current_paths - old_paths)
        
        # Deleted files
        deleted = list(old_paths - current_paths)
        
        # Changed files
        changed = []
        for path in current_paths & old_paths:
            current_sig = current_signatures[path]
            old_sig = old_signatures[path]
            if current_sig.has_changed(old_sig):
                changed.append(path)
        
        return changed, added, deleted
    
    def quick_check(self, file_path: Path, old_signature: FileSignature) -> bool:
        """
        Quick check if file might have changed (metadata only).
        
        Args:
            file_path: Path to file
            old_signature: Previous signature
            
        Returns:
            True if file might have changed (needs full check)
        """
        try:
            stat = file_path.stat()
            mtime_ns = int(stat.st_mtime_ns)
            size = int(stat.st_size)
            
            # If mtime or size changed, file definitely changed
            if mtime_ns != old_signature.mtime_ns or size != old_signature.size:
                return True
            
            # Metadata unchanged, probably not changed
            return False
        except (OSError, FileNotFoundError):
            # File missing = changed
            return True
    
    def save_signatures(self, output_path: Path, signatures: dict[str, FileSignature]) -> None:
        """
        Save signatures to JSON file.
        
        Args:
            output_path: Path to save signatures
            signatures: Dictionary of signatures
        """
        data = {
            "schema_version": "1.0",
            "signatures": {
                path: sig.to_dict()
                for path, sig in signatures.items()
            }
        }
        
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_text(
            json.dumps(data, indent=2, sort_keys=True, ensure_ascii=False),
            encoding="utf-8"
        )
    
    def load_signatures(self, input_path: Path) -> dict[str, FileSignature]:
        """
        Load signatures from JSON file.
        
        Args:
            input_path: Path to load signatures from
            
        Returns:
            Dictionary of signatures
        """
        if not input_path.exists():
            return {}
        
        try:
            data = json.loads(input_path.read_text(encoding="utf-8"))
            
            if data.get("schema_version") != "1.0":
                return {}
            
            signatures_data = data.get("signatures", {})
            if not isinstance(signatures_data, dict):
                return {}
            
            signatures = {}
            for path, sig_data in signatures_data.items():
                try:
                    signatures[path] = FileSignature.from_dict(sig_data)
                except (ValueError, KeyError):
                    # Skip invalid signatures
                    continue
            
            return signatures
        except (OSError, json.JSONDecodeError):
            return {}
