# Cache System Architecture

**Version:** 2.2.0  
**Feature:** Multilevel cache system for 5-10x faster incremental analysis

---

## 📋 Overview

APKG's cache system provides **multilevel caching** with **smart invalidation** to dramatically speed up incremental analysis. The system automatically detects file changes and only re-analyzes what's necessary.

**Key benefits:**
- 🚀 **5-10x faster** incremental analysis
- 💾 **Automatic** cache management
- 🎯 **Smart invalidation** with dependency propagation
- ⚡ **Parallel parsing** for maximum throughput
- 🧠 **Memory-efficient** with lazy loading and streaming

---

## 🏗️ Architecture

### Cache Levels

The system has **3 cache levels**:

1. **Parse Cache** (`apkg/cache/file_hasher.py`)
   - Caches file signatures (SHA256, mtime, size)
   - Detects changed files quickly
   - Avoids re-parsing unchanged files

2. **Graph Cache** (`apkg/cache/graph_cache.py`)
   - Caches dependency graphs
   - Tracks file dependencies
   - Enables dependency propagation

3. **Insights Cache** (`apkg/cache/insights_cache.py`)
   - Caches computed metrics (complexity, smells, etc.)
   - File-level and project-level caching
   - Incremental updates

### Components

```
┌─────────────────────────────────────────────────────────┐
│                    CacheManager                         │
│  (Unified interface for all caches)                     │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ FileHasher   │  │ GraphCache   │  │InsightsCache │  │
│  │              │  │              │  │              │  │
│  │ - SHA256     │  │ - Nodes/     │  │ - Complexity │  │
│  │ - Metadata   │  │   edges      │  │ - Smells     │  │
│  │ - Quick      │  │ - Deps       │  │ - Hotspots   │  │
│  │   check      │  │   tracking   │  │ - Quality    │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│                                                         │
│  ┌──────────────────────────────────────────────────┐  │
│  │         InvalidationEngine                        │  │
│  │  - Change detection                               │  │
│  │  - Dependency propagation                         │  │
│  │  - Incremental set computation                    │  │
│  └──────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

---

## 🚀 Usage

### Basic Usage

```python
from apkg.pipeline import Pipeline

# Enable cache (default)
pipeline = Pipeline(enable_cache=True)
result = pipeline.run("/path/to/project", output_dir="./output")

# Disable cache
pipeline = Pipeline(enable_cache=False)
result = pipeline.run("/path/to/project", output_dir="./output")
```

### Incremental Analysis

```python
from apkg.pipeline import Pipeline

# Incremental mode: only analyze changed files
pipeline = Pipeline(enable_cache=True, incremental=True)
result = pipeline.run("/path/to/project", output_dir="./output")

# Cache statistics
cache_stats = result.get("cache_stats", {})
print(f"Hit rate: {cache_stats['hit_rate'] * 100:.1f}%")
print(f"Hits: {cache_stats['hits']}")
print(f"Misses: {cache_stats['misses']}")
```

### CLI Usage

```bash
# First run (cold cache)
apkg analyze /path/to/project --output ./output

# Second run (warm cache - much faster!)
apkg analyze /path/to/project --output ./output

# Incremental mode
apkg analyze /path/to/project --output ./output --incremental
```

---

## 📊 Performance

### Benchmarking

Use the benchmark script to measure performance:

```bash
python scripts/benchmark_cache.py examples/spring-rest-full --runs=5 --output=bench.json
```

**Sample output:**
```
BENCHMARK SUMMARY
==========================================
Project: examples/spring-rest-full
Total files: 45

Average times:
  Cold (no cache):      12.34s
  Warm (with cache):    1.52s (8.12x faster)
  Incremental:          0.89s (13.87x faster)

Target: 5-10x speedup
✅ Warm cache speedup: 8.12x (PASS)
✅ Incremental speedup: 13.87x (PASS)
```

### Expected Speedups

| Project Size | Cold Cache | Warm Cache | Incremental | Speedup (Warm) | Speedup (Incr) |
|--------------|------------|------------|-------------|----------------|----------------|
| Small (10-20 files) | 2-3s | 0.5-0.8s | 0.2-0.4s | 3-5x | 6-10x |
| Medium (50-100 files) | 10-15s | 1.5-2.5s | 0.5-1.0s | 5-8x | 10-20x |
| Large (200+ files) | 30-60s | 4-8s | 1-3s | 7-10x | 15-30x |

---

## 🔧 Configuration

### Cache Location

Cache files are stored in: `<output_dir>/cache/`

```
output/
└── cache/
    ├── file_signatures.json   # File hashes and metadata
    ├── graph_cache.json        # Dependency graphs
    └── insights_cache.json     # Computed metrics
```

### Cache Invalidation

Cache is automatically invalidated when:
1. **File content changes** (SHA256 hash differs)
2. **File metadata changes** (mtime, size)
3. **Dependencies change** (if A imports B, and B changes, A is invalidated)

### Tuning

```python
from apkg.cache import CacheManager

# Custom cache directory
cache_manager = CacheManager(Path("./my_cache"))

# Detect changes
changed_files = cache_manager.detect_changes(all_files)

# Get incremental set (files to re-analyze)
incremental_set = cache_manager.get_incremental_set(all_files, changed_files)

# Get statistics
stats = cache_manager.get_stats()
print(f"Hit rate: {stats.hit_rate * 100:.1f}%")
```

---

## ⚡ Optimization Tips

### 1. Enable Parallel Parsing

```python
# Use multiple workers for parsing
pipeline = Pipeline(enable_cache=True, parse_workers=4)
```

### 2. Use Incremental Mode

For large projects where only a few files change:

```python
pipeline = Pipeline(enable_cache=True, incremental=True)
```

### 3. Memory Optimization

For projects with very large files:

```python
from apkg.cache import StreamProcessor, LazyLoader

# Stream large files line-by-line
processor = StreamProcessor(chunk_size=8192)
for line in processor.read_lines(large_file):
    process(line)

# Lazy load AST data
loader = LazyLoader(lambda: expensive_parse())
ast = loader.get()  # Only loads when accessed
```

### 4. Clear Cache When Needed

```bash
# Clear cache to start fresh
rm -rf output/cache/
```

---

## 🐛 Troubleshooting

### Issue: Low Hit Rate

**Symptom:** Cache hit rate < 50% on second run

**Causes:**
- Files changing between runs
- System time drift (mtime changes)
- Cache corruption

**Solution:**
```bash
# Clear cache and rebuild
rm -rf output/cache/
apkg analyze /path/to/project --output ./output
```

### Issue: Stale Cache

**Symptom:** Analysis results don't reflect code changes

**Causes:**
- Invalidation not propagating
- Dependency graph incomplete

**Solution:**
```python
# Force full re-analysis
pipeline = Pipeline(enable_cache=False)
```

### Issue: Out of Memory

**Symptom:** MemoryError during analysis

**Causes:**
- Too many files loaded at once
- Large AST trees in memory

**Solution:**
```python
# Use batch processing with memory limits
from apkg.cache import BatchMemoryManager

manager = BatchMemoryManager(max_memory_mb=500.0)
results = manager.process_batches(items, process_func)
```

---

## 🧪 Testing

### Unit Tests

```bash
# Run cache tests
pytest tests/unit/cache/ -v
```

### Integration Tests

```bash
# Run pipeline integration tests with cache
pytest tests/integration/test_pipeline_cache.py -v
```

### Manual Testing

```python
from apkg.cache import FileHasher, CacheManager
from pathlib import Path

# Test file hashing
hasher = FileHasher(Path("./cache"))
sig1 = hasher.compute_signature(Path("example.java"))
sig2 = hasher.compute_signature(Path("example.java"))
assert sig1 == sig2  # Same file = same signature

# Test cache manager
manager = CacheManager(Path("./cache"))
changed = manager.detect_changes([Path("example.java")])
print(f"Modified: {len(changed.modified)}")
print(f"Added: {len(changed.added)}")
print(f"Deleted: {len(changed.deleted)}")
```

---

## 📚 API Reference

### CacheManager

```python
class CacheManager:
    def __init__(self, cache_dir: Path):
        """Initialize cache manager."""
    
    def detect_changes(self, files: list[Path]) -> ChangedFiles:
        """Detect which files changed since last run."""
    
    def get_incremental_set(
        self,
        all_files: list[Path],
        changed: ChangedFiles,
    ) -> set[str]:
        """Get set of files to re-analyze (including dependents)."""
    
    def get_stats(self) -> CacheStats:
        """Get cache statistics (hit rate, etc.)."""
    
    def flush(self) -> None:
        """Save all caches to disk."""
```

### FileHasher

```python
class FileHasher:
    def compute_signature(self, file_path: Path) -> FileSignature:
        """Compute SHA256 + metadata signature."""
    
    def find_changed_files(
        self,
        files: list[Path],
    ) -> tuple[list[Path], list[Path], list[Path]]:
        """Find modified, added, deleted files."""
```

### Pipeline Integration

```python
class Pipeline:
    enable_cache: bool = True  # Enable cache system
    incremental: bool = False  # Incremental mode
    
    def run(
        self,
        repo_path: str | Path,
        output_dir: str | Path | None = None,
    ) -> dict[str, Any]:
        """
        Run analysis with optional caching.
        
        Returns:
            {
                "model": {...},
                "timing": {...},
                "cache_stats": {  # If enable_cache=True
                    "hit_rate": 0.85,
                    "hits": 120,
                    "misses": 20,
                    ...
                }
            }
        """
```

---

## 🎯 Best Practices

1. **Always use `output_dir`** for cache persistence
2. **Enable incremental mode** for iterative development
3. **Clear cache** after major refactorings
4. **Monitor hit rate** to validate cache effectiveness
5. **Use parallel parsing** for large projects (>50 files)
6. **Tune memory limits** for very large codebases

---

## 📖 See Also

- [Performance Optimization Guide](performance.md)
- [CLI Reference](cli_reference.md)
- [Developer Guide](developer_guide.md)
- [Architecture Overview](architecture.md)
