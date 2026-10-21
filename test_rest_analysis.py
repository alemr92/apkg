#!/usr/bin/env python3
"""Test REST analysis with classification fix."""

from pathlib import Path
from apkg.pipeline import run_analyze

print("\n🔍 Ejecutando análisis en spring-rest-full...\n")

result = run_analyze(Path('examples/spring-rest-full'), Path('test-rest-output'))

print(f"✅ Análisis completado\n")
print(f"📊 Clasificación de entidades:")
print(f"  Controllers: {len(result.get('controllers', []))}")
print(f"  Services: {len(result.get('services', []))}")
print(f"  Repositories: {len(result.get('repositories', []))}")
print(f"  DTOs: {len(result.get('dtos', []))}")

# List controller names
controllers = result.get('controllers', [])
if controllers:
    print(f"\n📝 Controllers encontrados:")
    for ctrl in controllers:
        name = ctrl.get('name', 'Unknown')
        endpoints = ctrl.get('endpoints', [])
        print(f"  • {name} ({len(endpoints)} endpoints)")
