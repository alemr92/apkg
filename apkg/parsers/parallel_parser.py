"""
Parallel parsing utilities for improved performance.

Features:
- Multiprocessing for CPU-bound parsing
- Thread pool for I/O operations
- Batch processing
- Progress tracking
- Error handling
"""

from __future__ import annotations

import multiprocessing as mp
from concurrent.futures import ThreadPoolExecutor, ProcessPoolExecutor, as_completed
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Callable, TypeVar

T = TypeVar('T')


@dataclass
class ParallelResult:
    """
    Result from parallel processing.
    
    Attributes:
        results: List of successful results
        errors: List of errors (file_path, error_message)
        total_processed: Total items processed
        success_count: Number of successful items
        error_count: Number of failed items
    """
    results: list[Any]
    errors: list[tuple[str, str]]
    total_processed: int
    success_count: int
    error_count: int
    
    @property
    def success_rate(self) -> float:
        """Success rate (0.0 - 1.0)."""
        if self.total_processed == 0:
            return 0.0
        return self.success_count / self.total_processed


class ParallelParser:
    """
    Parallel parsing with multiprocessing.
    
    Features:
    - CPU-bound: ProcessPoolExecutor
    - I/O-bound: ThreadPoolExecutor
    - Automatic worker count selection
    - Progress callbacks
    - Error handling
    """
    
    def __init__(self, max_workers: int | None = None, use_processes: bool = True):
        """
        Initialize parallel parser.
        
        Args:
            max_workers: Maximum number of workers (None = auto-detect)
            use_processes: Use processes (CPU-bound) vs threads (I/O-bound)
        """
        if max_workers is None:
            # Auto-detect: use CPU count for processes, 2x for threads
            cpu_count = mp.cpu_count()
            max_workers = cpu_count if use_processes else cpu_count * 2
        
        self.max_workers = max_workers
        self.use_processes = use_processes
    
    def map(
        self,
        func: Callable[[T], Any],
        items: list[T],
        progress_callback: Callable[[int, int], None] | None = None,
    ) -> ParallelResult:
        """
        Map function over items in parallel.
        
        Args:
            func: Function to apply to each item
            items: List of items to process
            progress_callback: Optional callback(current, total)
            
        Returns:
            ParallelResult with results and errors
        """
        if not items:
            return ParallelResult([], [], 0, 0, 0)
        
        results = []
        errors = []
        total = len(items)
        
        # Single worker = sequential
        if self.max_workers == 1:
            for i, item in enumerate(items):
                try:
                    result = func(item)
                    results.append(result)
                except Exception as e:
                    errors.append((str(item), str(e)))
                
                if progress_callback:
                    progress_callback(i + 1, total)
            
            return ParallelResult(
                results=results,
                errors=errors,
                total_processed=total,
                success_count=len(results),
                error_count=len(errors),
            )
        
        # Parallel processing
        executor_class = ProcessPoolExecutor if self.use_processes else ThreadPoolExecutor
        
        with executor_class(max_workers=self.max_workers) as executor:
            # Submit all tasks
            future_to_item = {executor.submit(func, item): item for item in items}
            
            # Collect results as they complete
            completed = 0
            for future in as_completed(future_to_item):
                item = future_to_item[future]
                try:
                    result = future.result()
                    results.append(result)
                except Exception as e:
                    errors.append((str(item), str(e)))
                
                completed += 1
                if progress_callback:
                    progress_callback(completed, total)
        
        return ParallelResult(
            results=results,
            errors=errors,
            total_processed=total,
            success_count=len(results),
            error_count=len(errors),
        )
    
    def map_batched(
        self,
        func: Callable[[list[T]], Any],
        items: list[T],
        batch_size: int = 10,
        progress_callback: Callable[[int, int], None] | None = None,
    ) -> ParallelResult:
        """
        Map function over batches of items in parallel.
        
        Useful when function has overhead that can be amortized over batches.
        
        Args:
            func: Function to apply to each batch
            items: List of items to process
            batch_size: Number of items per batch
            progress_callback: Optional callback(current, total)
            
        Returns:
            ParallelResult with results and errors
        """
        if not items:
            return ParallelResult([], [], 0, 0, 0)
        
        # Create batches
        batches = [
            items[i:i + batch_size]
            for i in range(0, len(items), batch_size)
        ]
        
        results = []
        errors = []
        total_items = len(items)
        processed_items = 0
        
        # Process batches
        executor_class = ProcessPoolExecutor if self.use_processes else ThreadPoolExecutor
        
        with executor_class(max_workers=self.max_workers) as executor:
            # Submit all batches
            future_to_batch = {executor.submit(func, batch): batch for batch in batches}
            
            # Collect results as they complete
            for future in as_completed(future_to_batch):
                batch = future_to_batch[future]
                try:
                    batch_results = future.result()
                    if isinstance(batch_results, list):
                        results.extend(batch_results)
                    else:
                        results.append(batch_results)
                except Exception as e:
                    for item in batch:
                        errors.append((str(item), str(e)))
                
                processed_items += len(batch)
                if progress_callback:
                    progress_callback(processed_items, total_items)
        
        return ParallelResult(
            results=results,
            errors=errors,
            total_processed=total_items,
            success_count=len(results),
            error_count=len(errors),
        )


def parse_files_parallel(
    files: list[Path],
    parse_func: Callable[[Path], dict[str, Any]],
    max_workers: int | None = None,
    progress_callback: Callable[[int, int], None] | None = None,
) -> tuple[list[dict[str, Any]], list[tuple[str, str]]]:
    """
    Parse files in parallel.
    
    Args:
        files: List of files to parse
        parse_func: Function to parse a single file
        max_workers: Maximum number of workers (None = auto)
        progress_callback: Optional callback(current, total)
        
    Returns:
        Tuple of (results, errors)
    """
    parser = ParallelParser(max_workers=max_workers, use_processes=False)
    result = parser.map(parse_func, files, progress_callback)
    return result.results, result.errors


def process_batches_parallel(
    items: list[Any],
    batch_func: Callable[[list[Any]], Any],
    batch_size: int = 10,
    max_workers: int | None = None,
    progress_callback: Callable[[int, int], None] | None = None,
) -> ParallelResult:
    """
    Process items in batches in parallel.
    
    Args:
        items: List of items to process
        batch_func: Function to process a batch
        batch_size: Number of items per batch
        max_workers: Maximum number of workers (None = auto)
        progress_callback: Optional callback(current, total)
        
    Returns:
        ParallelResult with results and errors
    """
    parser = ParallelParser(max_workers=max_workers, use_processes=False)
    return parser.map_batched(batch_func, items, batch_size, progress_callback)
