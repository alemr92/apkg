"""Reproducible large-repository benchmark (AN-04)."""
from __future__ import annotations

import tempfile
import time
import tracemalloc
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from apkg.parsers.java_parser import JavaParser
from scripts.generate_large_repo_fixture import generate_large_repo


def run_benchmark(file_count: int = 5000) -> dict[str, float | int]:
    """Benchmark parsing ``file_count`` deterministic Java files with memory & time."""
    with tempfile.TemporaryDirectory() as tmp:
        repo = generate_large_repo(Path(tmp) / "large_repo", file_count=file_count)
        files = sorted(repo.rglob("*.java"))
        parser = JavaParser()

        tracemalloc.start()
        t0 = time.perf_counter()
        classes_total = 0
        for f in files:
            parsed = parser.parse_file_safe(f)
            classes_total += len(parsed.get("classes", [])) if isinstance(parsed, dict) else 0
        elapsed_s = time.perf_counter() - t0
        _, peak_bytes = tracemalloc.get_traced_memory()
        tracemalloc.stop()

        return {
            "files": len(files),
            "classes": classes_total,
            "elapsed_s": round(elapsed_s, 3),
            "files_per_sec": round(len(files) / max(elapsed_s, 1e-6), 1),
            "peak_mb": round(peak_bytes / (1024 * 1024), 2),
        }


if __name__ == "__main__":
    stats = run_benchmark(5000)
    print(stats)
