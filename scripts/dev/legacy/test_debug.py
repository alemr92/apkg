#!/usr/bin/env python3
"""Debug script to find JSON serialization error."""

import traceback
import sys
from pathlib import Path

sys.path.insert(0, '.')

from apkg.pipeline import run_analyze

try:
    result = run_analyze(Path('examples/spring-basic'), Path('test-metrics-output'))
    print("\nAnalysis completed successfully!")
    print(f"Model keys: {result.keys() if result else 'No result'}")
except Exception as e:
    print(f"\nError: {e}\n")
    traceback.print_exc()
    sys.exit(1)
