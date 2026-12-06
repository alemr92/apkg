#!/usr/bin/env python3
"""Final validation of all Priority 2 features."""

from pathlib import Path
from apkg.pipeline import Pipeline

print("\nEjecutando validacion final...\n")

pipeline = Pipeline()
result = pipeline.run(Path('examples/spring-rest-full'), Path('test-rest-output'))

model = result.get('model', {})
entities = model.get('entities', {})

controllers = entities.get('controllers', [])
total_endpoints = sum(len(c.get('endpoints', [])) for c in controllers)

universal = model.get('universal', {})
total_classes = len(universal.get('classes', []))

# Metrics
classes_with_cohesion = sum(1 for c in universal.get('classes', []) if 'cohesion_metrics' in c)
classes_with_coupling = sum(1 for c in universal.get('classes', []) if 'coupling_metrics' in c)
classes_with_desc = sum(1 for c in universal.get('classes', []) if 'auto_description' in c)
classes_with_resp = sum(1 for c in universal.get('classes', []) if 'auto_responsibilities' in c)

# Flow analysis
sequence_diagrams = len(model.get('sequence_diagrams', []))
request_traces = len(model.get('request_traces', []))

print("=" * 70)
print("  VALIDACION FINAL - PRIORITY 2: INSIGHT ENGINE")
print("=" * 70)
print(f"\nCLASIFICACION DE ENTIDADES:")
print(f"  Controllers: {len(controllers)}")
print(f"  Services: {len(entities.get('services', []))}")
print(f"  Repositories: {len(entities.get('repositories', []))}")
print(f"  Total classes: {total_classes}")
print(f"  Total endpoints: {total_endpoints}")

print(f"\nMETRICAS AVANZADAS:")
print(f"  Cohesion metrics: {classes_with_cohesion}/{total_classes}")
print(f"  Coupling metrics: {classes_with_coupling}/{total_classes}")
print(f"  Auto-descriptions: {classes_with_desc}/{total_classes}")
print(f"  Auto-responsibilities: {classes_with_resp}/{total_classes}")

print(f"\nANALISIS DE FLUJOS:")
print(f"  Sequence diagrams: {sequence_diagrams}")
print(f"  Request traces: {request_traces}")

if sequence_diagrams > 0:
    print(f"\n  SEQUENCE DIAGRAMS (primeros 3):")
    for i, sd in enumerate(model.get('sequence_diagrams', [])[:3], 1):
        print(f"    {i}. {sd.get('http_method')} {sd.get('endpoint')}")
        print(f"       Participants: {', '.join(sd.get('participants', []))}")

if request_traces > 0:
    print(f"\n  REQUEST TRACES (primeros 3):")
    for i, rt in enumerate(model.get('request_traces', [])[:3], 1):
        print(f"    {i}. {rt.get('http_method')} {rt.get('endpoint')}")
        print(f"       Steps: {rt.get('total_steps')}, Time: {rt.get('total_estimated_time_ms')}ms")

print(f"\n{'='*70}")
if sequence_diagrams > 0 and request_traces > 0 and classes_with_cohesion == total_classes:
    print("  TODAS LAS FEATURES DE PRIORITY 2 FUNCIONAN!")
    print(f"{'='*70}\n")
else:
    print("  ALGUNAS FEATURES NECESITAN ATENCION")
    print(f"{'='*70}\n")
    if sequence_diagrams == 0:
        print("  - Sequence diagrams: NO SE GENERARON")
    if request_traces == 0:
        print("  - Request traces: NO SE GENERARON")
    if classes_with_cohesion < total_classes:
        print(f"  - Cohesion metrics: Solo {classes_with_cohesion}/{total_classes}")
