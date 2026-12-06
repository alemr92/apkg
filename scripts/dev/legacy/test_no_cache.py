#!/usr/bin/env python3
"""Rerun analysis without cache."""

from pathlib import Path
from apkg.pipeline import Pipeline

print("\n🔄 Ejecutando análisis SIN cache...")

# Use Pipeline directly (bypasses cache)
pipeline = Pipeline()
result = pipeline.run(Path('examples/spring-rest-full'), Path('test-rest-output'))

model = result.get('model', {})
entities = model.get('entities', {})
controllers = entities.get('controllers', [])

print(f"\n✅ Análisis completado")
print(f"  Controllers: {len(controllers)}")

if controllers:
    total_endpoints = sum(len(c.get('endpoints', [])) for c in controllers)
    print(f"  Total endpoints: {total_endpoints}")
    
    if total_endpoints > 0:
        print(f"\n📝 Controllers con endpoints:")
        for ctrl in controllers:
            name = ctrl.get('name', 'Unknown')
            endpoints = ctrl.get('endpoints', [])
            if endpoints:
                print(f"  • {name}: {len(endpoints)} endpoints")
