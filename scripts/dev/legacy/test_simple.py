#!/usr/bin/env python3
"""Test without emojis."""

from pathlib import Path
from apkg.pipeline import Pipeline

print("\nEjecutando analisis...")

pipeline = Pipeline()
result = pipeline.run(Path('examples/spring-rest-full'), Path('test-rest-output'))

model = result.get('model', {})
entities = model.get('entities', {})
controllers = entities.get('controllers', [])

print(f"\nControllers: {len(controllers)}")

if controllers:
    total_endpoints = sum(len(c.get('endpoints', [])) for c in controllers)
    print(f"Total endpoints: {total_endpoints}")
    
    for ctrl in controllers:
        name = ctrl.get('name', 'Unknown')
        endpoints = ctrl.get('endpoints', [])
        print(f"  {name}: {len(endpoints)} endpoints")
        if endpoints:
            for ep in endpoints[:2]:
                print(f"    - {ep.get('method')} {ep.get('route')}")
