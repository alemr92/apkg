"""
Benchmark suite for cache system performance validation.

Measures:
- Parse time with/without cache
- Incremental analysis speedup
- Cache hit/miss rates
- Memory usage
- Throughput (files/second)

Usage:
    python scripts/benchmark_cache.py <project_path> [--runs=5] [--output=results.json]
"""

from __future__ import annotations

import argparse
import json
import shutil
import time
from dataclasses import dataclass, asdict
from pathlib import Path
from typing import Any

import sys
sys.path.insert(0, str(Path(__file__).parent.parent))

from apkg.pipeline import Pipeline


@dataclass
class BenchmarkResult:
    """Single benchmark run result."""
    run_id: int
    mode: str  # "cold", "warm", "incremental"
    total_time: float
    parse_time: float
    files_parsed: int
    cache_hit_rate: float
    memory_peak_mb: float
    throughput: float  # files/second
    
    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass
class BenchmarkSuite:
    """Complete benchmark suite results."""
    project_path: str
    total_files: int
    runs: list[BenchmarkResult]
    speedup_warm: float  # warm / cold
    speedup_incremental: float  # incremental / cold
    
    def to_dict(self) -> dict[str, Any]:
        return {
            "project_path": self.project_path,
            "total_files": self.total_files,
            "runs": [r.to_dict() for r in self.runs],
            "speedup_warm": round(self.speedup_warm, 2),
            "speedup_incremental": round(self.speedup_incremental, 2),
        }


def run_benchmark(
    project_path: Path,
    mode: str,
    run_id: int,
    temp_dir: Path,
) -> BenchmarkResult:
    """
    Run a single benchmark.
    
    Args:
        project_path: Path to project to analyze
        mode: "cold" (no cache), "warm" (with cache), or "incremental"
        run_id: Run number
        temp_dir: Temporary output directory
        
    Returns:
        BenchmarkResult
    """
    output_dir = temp_dir / f"run_{run_id}_{mode}"
    output_dir.mkdir(parents=True, exist_ok=True)
    
    # Configure pipeline based on mode
    if mode == "cold":
        # No cache, no incremental
        pipeline = Pipeline(enable_cache=False, incremental=False, parse_workers=1)
    elif mode == "warm":
        # Cache enabled, no incremental (re-analyze everything but use cache)
        pipeline = Pipeline(enable_cache=True, incremental=False, parse_workers=1)
    elif mode == "incremental":
        # Cache + incremental (only changed files)
        pipeline = Pipeline(enable_cache=True, incremental=True, parse_workers=1)
    else:
        raise ValueError(f"Unknown mode: {mode}")
    
    # Run analysis
    start_time = time.perf_counter()
    result = pipeline.run(project_path, output_dir)
    total_time = time.perf_counter() - start_time
    
    # Extract metrics
    parse_time = result["timing"].get("parser", 0.0)
    files_parsed = len(result.get("model", {}).get("entities", [])) if result.get("model") else 0
    cache_stats = result.get("cache_stats", {})
    cache_hit_rate = cache_stats.get("overall_hit_rate", cache_stats.get("hit_rate", 0.0))
    
    # Estimate memory (would need tracemalloc for actual measurement)
    memory_peak_mb = 0.0  # Placeholder
    
    # Calculate throughput
    throughput = files_parsed / total_time if total_time > 0 else 0.0
    
    return BenchmarkResult(
        run_id=run_id,
        mode=mode,
        total_time=total_time,
        parse_time=parse_time,
        files_parsed=files_parsed,
        cache_hit_rate=cache_hit_rate,
        memory_peak_mb=memory_peak_mb,
        throughput=throughput,
    )


def run_suite(
    project_path: Path,
    num_runs: int = 5,
    output_file: Path | None = None,
) -> BenchmarkSuite:
    """
    Run complete benchmark suite.
    
    Args:
        project_path: Path to project to analyze
        num_runs: Number of runs per mode
        output_file: Optional output file for results
        
    Returns:
        BenchmarkSuite with results
    """
    temp_dir = Path(".benchmark_temp")
    temp_dir.mkdir(exist_ok=True)
    
    try:
        results: list[BenchmarkResult] = []
        
        # Run cold benchmarks (no cache)
        print(f"Running {num_runs} cold runs (no cache)...")
        for i in range(num_runs):
            # Clear cache before each cold run
            if (temp_dir / f"run_{i}_cold" / "cache").exists():
                shutil.rmtree(temp_dir / f"run_{i}_cold" / "cache")
            
            result = run_benchmark(project_path, "cold", i, temp_dir)
            results.append(result)
            print(f"  Run {i+1}/{num_runs}: {result.total_time:.2f}s ({result.files_parsed} files)")
        
        # Run warm benchmarks (with cache, second run)
        print(f"\nRunning {num_runs} warm runs (with cache)...")
        for i in range(num_runs):
            # First run to populate cache
            _ = run_benchmark(project_path, "warm", i, temp_dir)
            
            # Second run with warm cache
            result = run_benchmark(project_path, "warm", i, temp_dir)
            results.append(result)
            print(f"  Run {i+1}/{num_runs}: {result.total_time:.2f}s ({result.cache_hit_rate*100:.1f}% hit rate)")
        
        # Run incremental benchmarks (only changed files)
        print(f"\nRunning {num_runs} incremental runs...")
        for i in range(num_runs):
            # First run to establish baseline
            _ = run_benchmark(project_path, "incremental", i, temp_dir)
            
            # Second run (no changes = maximum cache benefit)
            result = run_benchmark(project_path, "incremental", i, temp_dir)
            results.append(result)
            print(f"  Run {i+1}/{num_runs}: {result.total_time:.2f}s ({result.files_parsed} files analyzed)")
        
        # Calculate averages and speedup
        cold_avg = sum(r.total_time for r in results if r.mode == "cold") / num_runs
        warm_avg = sum(r.total_time for r in results if r.mode == "warm") / num_runs
        incr_avg = sum(r.total_time for r in results if r.mode == "incremental") / num_runs
        
        speedup_warm = cold_avg / warm_avg if warm_avg > 0 else 0.0
        speedup_incremental = cold_avg / incr_avg if incr_avg > 0 else 0.0
        
        # Count total files
        total_files = results[0].files_parsed if results else 0
        
        suite = BenchmarkSuite(
            project_path=str(project_path),
            total_files=total_files,
            runs=results,
            speedup_warm=speedup_warm,
            speedup_incremental=speedup_incremental,
        )
        
        # Print summary
        print("\n" + "=" * 60)
        print("BENCHMARK SUMMARY")
        print("=" * 60)
        print(f"Project: {project_path}")
        print(f"Total files: {total_files}")
        print(f"\nAverage times:")
        print(f"  Cold (no cache):      {cold_avg:.2f}s")
        print(f"  Warm (with cache):    {warm_avg:.2f}s ({speedup_warm:.2f}x faster)")
        print(f"  Incremental:          {incr_avg:.2f}s ({speedup_incremental:.2f}x faster)")
        print(f"\nTarget: 5-10x speedup")
        if speedup_warm >= 5.0:
            print(f"✅ Warm cache speedup: {speedup_warm:.2f}x (PASS)")
        else:
            print(f"⚠️  Warm cache speedup: {speedup_warm:.2f}x (below target)")
        
        if speedup_incremental >= 5.0:
            print(f"✅ Incremental speedup: {speedup_incremental:.2f}x (PASS)")
        else:
            print(f"⚠️  Incremental speedup: {speedup_incremental:.2f}x (below target)")
        
        # Save to file
        if output_file:
            output_file.write_text(
                json.dumps(suite.to_dict(), indent=2),
                encoding="utf-8",
            )
            print(f"\n✅ Results saved to: {output_file}")
        
        return suite
        
    finally:
        # Cleanup
        if temp_dir.exists():
            shutil.rmtree(temp_dir)


def main() -> None:
    """Main entry point."""
    parser = argparse.ArgumentParser(description="Benchmark cache system performance")
    parser.add_argument("project_path", type=Path, help="Path to project to analyze")
    parser.add_argument("--runs", type=int, default=5, help="Number of runs per mode (default: 5)")
    parser.add_argument("--output", type=Path, default=None, help="Output file for results (JSON)")
    
    args = parser.parse_args()
    
    if not args.project_path.exists():
        print(f"Error: Project path does not exist: {args.project_path}")
        sys.exit(1)
    
    run_suite(args.project_path, args.runs, args.output)


if __name__ == "__main__":
    main()
