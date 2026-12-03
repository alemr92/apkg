"""Deterministic synthetic large-repository generator (AN-19)."""
from __future__ import annotations

import argparse
from pathlib import Path


def generate_large_repo(target_dir: Path, file_count: int = 5000) -> Path:
    """Create ``file_count`` deterministic Java classes under ``target_dir``."""
    src_root = target_dir / "src" / "main" / "java" / "com" / "acme" / "scale"
    src_root.mkdir(parents=True, exist_ok=True)

    for idx in range(file_count):
        module_idx = idx // 100
        mod_dir = src_root / f"mod{module_idx:03d}"
        if idx % 100 == 0:
            mod_dir.mkdir(parents=True, exist_ok=True)
        cls_name = f"ScaleService{idx:04d}"
        dep_line = (
            f"  private ScaleService{idx - 1:04d} prev;\n"
            if idx > 0 and idx % 10 != 0
            else ""
        )
        (mod_dir / f"{cls_name}.java").write_text(
            f"package com.acme.scale.mod{module_idx:03d};\n"
            f"public class {cls_name} {{\n"
            f"{dep_line}"
            f"  public int compute(int x) {{ return x + {idx % 17}; }}\n"
            f"}}\n",
            encoding="utf-8",
        )
    return target_dir


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate synthetic large Java repo")
    parser.add_argument("target", type=Path, help="Output repository directory")
    parser.add_argument("--count", type=int, default=5000, help="Number of Java files")
    args = parser.parse_args()
    generate_large_repo(args.target, file_count=args.count)
    print(f"Generated {args.count} files in {args.target}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
