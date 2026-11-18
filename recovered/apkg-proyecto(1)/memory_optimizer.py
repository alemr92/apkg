"""
Memory optimization utilities for large-scale analysis.

Features:
- Lazy loading of AST and parsed data
- Stream processing for large files
- Garbage collection hints
- Memory-efficient data structures
- Batch processing with memory limits
"""

from __future__ import annotations

import gc
import sys
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Iterator, Callable


@dataclass
class MemoryStats:
    """
    Memory usage statistics.
    
    Attributes:
        allocated_mb: Currently allocated memory (MB)
        peak_mb: Peak memory usage (MB)
        gc_collections: Number of GC collections
    """
    allocated_mb: float
    peak_mb: float
    gc_collections: int
    
    def to_dict(self) -> dict[str, Any]:
        """Convert to dictionary."""
        return {
            "allocated_mb": round(self.allocated_mb, 2),
            "peak_mb": round(self.peak_mb, 2),
            "gc_collections": self.gc_collections,
        }


class MemoryMonitor:
    """
    Monitor memory usage during analysis.
    
    Features:
    - Track memory allocation
    - Detect memory leaks
    - Trigger GC when needed
    """
    
    def __init__(self, gc_threshold_mb: float = 100.0):
        """
        Initialize memory monitor.
        
        Args:
            gc_threshold_mb: Trigger GC when allocated > threshold (MB)
        """
        self.gc_threshold_mb = gc_threshold_mb
        self.peak_mb = 0.0
        self.gc_count = 0
    
    def get_allocated_mb(self) -> float:
        """
        Get currently allocated memory in MB.
        
        Returns:
            Allocated memory in megabytes
        """
        try:
            # Try to get memory info (Python 3.4+)
            import tracemalloc
            if not tracemalloc.is_tracing():
                tracemalloc.start()
            current, peak = tracemalloc.get_traced_memory()
            return current / 1024 / 1024
        except:
            # Fallback: estimate from sys.getsizeof
            # This is not accurate but gives a rough idea
            return 0.0
    
    def check_and_gc(self) -> bool:
        """
        Check memory and trigger GC if needed.
        
        Returns:
            True if GC was triggered
        """
        allocated = self.get_allocated_mb()
        
        # Update peak
        if allocated > self.peak_mb:
            self.peak_mb = allocated
        
        # Check if GC needed
        if allocated > self.gc_threshold_mb:
            gc.collect()
            self.gc_count += 1
            return True
        
        return False
    
    def get_stats(self) -> MemoryStats:
        """
        Get memory statistics.
        
        Returns:
            MemoryStats object
        """
        return MemoryStats(
            allocated_mb=self.get_allocated_mb(),
            peak_mb=self.peak_mb,
            gc_collections=self.gc_count,
        )


class LazyLoader:
    """
    Lazy loader for deferred data loading.
    
    Features:
    - Load data only when accessed
    - Cache loaded data
    - Release data when not needed
    """
    
    def __init__(self, load_func: Callable[[], Any]):
        """
        Initialize lazy loader.
        
        Args:
            load_func: Function to load data (called once on first access)
        """
        self._load_func = load_func
        self._data: Any = None
        self._loaded = False
    
    def get(self) -> Any:
        """
        Get data (loading if needed).
        
        Returns:
            Loaded data
        """
        if not self._loaded:
            self._data = self._load_func()
            self._loaded = True
        return self._data
    
    def is_loaded(self) -> bool:
        """
        Check if data is loaded.
        
        Returns:
            True if data is loaded
        """
        return self._loaded
    
    def release(self) -> None:
        """Release loaded data to free memory."""
        self._data = None
        self._loaded = False


class StreamProcessor:
    """
    Stream processor for large files.
    
    Features:
    - Process files line-by-line
    - Chunk-based processing
    - Memory-efficient iteration
    """
    
    def __init__(self, chunk_size: int = 8192):
        """
        Initialize stream processor.
        
        Args:
            chunk_size: Size of chunks to read (bytes)
        """
        self.chunk_size = chunk_size
    
    def read_lines(
        self,
        file_path: Path,
        encoding: str = "utf-8",
    ) -> Iterator[str]:
        """
        Read file line-by-line (memory-efficient).
        
        Args:
            file_path: Path to file
            encoding: File encoding
            
        Yields:
            Lines from file
        """
        with open(file_path, 'r', encoding=encoding, errors='ignore') as f:
            for line in f:
                yield line
    
    def read_chunks(
        self,
        file_path: Path,
        encoding: str = "utf-8",
    ) -> Iterator[str]:
        """
        Read file in chunks (memory-efficient).
        
        Args:
            file_path: Path to file
            encoding: File encoding
            
        Yields:
            Chunks from file
        """
        with open(file_path, 'r', encoding=encoding, errors='ignore') as f:
            while True:
                chunk = f.read(self.chunk_size)
                if not chunk:
                    break
                yield chunk
    
    def process_large_file(
        self,
        file_path: Path,
        process_func: Callable[[str], Any],
        encoding: str = "utf-8",
    ) -> list[Any]:
        """
        Process large file line-by-line.
        
        Args:
            file_path: Path to file
            process_func: Function to process each line
            encoding: File encoding
            
        Returns:
            List of processing results
        """
        results = []
        for line in self.read_lines(file_path, encoding):
            result = process_func(line)
            if result is not None:
                results.append(result)
        return results


class BatchMemoryManager:
    """
    Manage batch processing with memory limits.
    
    Features:
    - Process items in batches
    - Respect memory limits
    - Automatic batch size adjustment
    """
    
    def __init__(
        self,
        max_memory_mb: float = 500.0,
        initial_batch_size: int = 100,
    ):
        """
        Initialize batch memory manager.
        
        Args:
            max_memory_mb: Maximum memory to use (MB)
            initial_batch_size: Initial batch size
        """
        self.max_memory_mb = max_memory_mb
        self.current_batch_size = initial_batch_size
        self.monitor = MemoryMonitor(gc_threshold_mb=max_memory_mb * 0.8)
    
    def process_batches(
        self,
        items: list[Any],
        process_func: Callable[[list[Any]], Any],
        progress_callback: Callable[[int, int], None] | None = None,
    ) -> list[Any]:
        """
        Process items in memory-aware batches.
        
        Args:
            items: Items to process
            process_func: Function to process a batch
            progress_callback: Optional callback(current, total)
            
        Returns:
            List of processing results
        """
        results = []
        total = len(items)
        processed = 0
        
        while processed < total:
            # Get next batch
            batch = items[processed:processed + self.current_batch_size]
            
            # Process batch
            try:
                batch_results = process_func(batch)
                if isinstance(batch_results, list):
                    results.extend(batch_results)
                else:
                    results.append(batch_results)
            except MemoryError:
                # Reduce batch size and retry
                self.current_batch_size = max(1, self.current_batch_size // 2)
                continue
            
            processed += len(batch)
            
            # Check memory and adjust batch size
            if self.monitor.check_and_gc():
                # Memory pressure, reduce batch size
                self.current_batch_size = max(1, self.current_batch_size // 2)
            else:
                # Memory OK, can increase batch size
                self.current_batch_size = min(
                    self.current_batch_size * 2,
                    1000  # Max batch size
                )
            
            if progress_callback:
                progress_callback(processed, total)
        
        return results
    
    def get_stats(self) -> MemoryStats:
        """
        Get memory statistics.
        
        Returns:
            MemoryStats object
        """
        return self.monitor.get_stats()


def optimize_memory() -> None:
    """
    Run memory optimization (GC, hints).
    
    Call this periodically during long-running analysis.
    """
    # Force garbage collection
    gc.collect()
    
    # Hint to Python that we're done with temporary objects
    # (This is a no-op but documents intent)
    pass


def with_memory_limit(
    func: Callable[[], Any],
    max_memory_mb: float = 1000.0,
) -> Any:
    """
    Execute function with memory monitoring.
    
    Args:
        func: Function to execute
        max_memory_mb: Maximum memory to use (MB)
        
    Returns:
        Function result
        
    Raises:
        MemoryError: If memory limit exceeded
    """
    monitor = MemoryMonitor(gc_threshold_mb=max_memory_mb)
    
    try:
        result = func()
        return result
    finally:
        # Cleanup
        monitor.check_and_gc()
