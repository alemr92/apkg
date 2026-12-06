#!/usr/bin/env python3
"""Verify metrics in REST project analysis."""

import json

with open('test-rest-output/analysis/analysis_report.json') as f:
    data = json.load(f)

print(f"\n📊 Verificación de Análisis REST Completo:\n")

model = data.get("model", {})

# Controllers y endpoints
controllers = model.get("controllers", [])
print(f"✅ Controllers: {len(controllers)}")

total_endpoints = sum(len(c.get('endpoints', [])) for c in controllers)
print(f"✅ Total endpoints: {total_endpoints}")

# Universal classes
universal = model.get("universal", {})
total_classes = len(universal.get("classes", []))
print(f"✅ Total clases: {total_classes}")

# Metrics
classes_with_cohesion = sum(1 for c in universal.get('classes', []) if 'cohesion_metrics' in c)
classes_with_coupling = sum(1 for c in universal.get('classes', []) if 'coupling_metrics' in c)
classes_with_desc = sum(1 for c in universal.get('classes', []) if 'auto_description' in c)
classes_with_resp = sum(1 for c in universal.get('classes', []) if 'auto_responsibilities' in c)

print(f"\n📈 Métricas Avanzadas:")
print(f"  • Clases con cohesion_metrics: {classes_with_cohesion}/{total_classes}")
print(f"  • Clases con coupling_metrics: {classes_with_coupling}/{total_classes}")
print(f"  • Clases con auto_description: {classes_with_desc}/{total_classes}")
print(f"  • Clases con auto_responsibilities: {classes_with_resp}/{total_classes}")

# Flow analysis - THIS IS CRITICAL
sequence_diagrams = len(model.get("sequence_diagrams", []))
request_traces = len(model.get("request_traces", []))

print(f"\n🌊 Análisis de Flujos:")
print(f"  • Sequence diagrams generados: {sequence_diagrams}")
print(f"  • Request traces generados: {request_traces}")

if sequence_diagrams > 0:
    print(f"\n✅ Ejemplos de Sequence Diagrams:")
    for i, sd in enumerate(model.get("sequence_diagrams", [])[:3], 1):
        print(f"\n  {i}. {sd.get('http_method')} {sd.get('endpoint')}")
        print(f"     Participants: {', '.join(sd.get('participants', []))}")
        print(f"     Steps: {sd.get('step_count')}")
        
if request_traces > 0:
    print(f"\n⚡ Ejemplos de Request Traces:")
    for i, rt in enumerate(model.get("request_traces", [])[:3], 1):
        print(f"\n  {i}. {rt.get('http_method')} {rt.get('endpoint')}")
        print(f"     Total steps: {rt.get('total_steps')}")
        print(f"     Estimated time: {rt.get('total_estimated_time_ms')} ms")
        print(f"     Layers: {', '.join(rt.get('layers_crossed', []))}")
        hints = rt.get('performance_hints', [])
        if hints:
            print(f"     Hint: {hints[0]}")

# Sample cohesion/coupling
if classes_with_cohesion > 0:
    print(f"\n📊 Ejemplo de Cohesion Metrics:")
    for c in universal.get('classes', []):
        if 'cohesion_metrics' in c and c.get('name', '').endswith('Controller'):
            print(f"  Clase: {c['name']}")
            cm = c['cohesion_metrics']
            print(f"    LCOM4: {cm.get('lcom4')}")
            print(f"    TCC: {cm.get('tcc')}")
            print(f"    Level: {cm.get('cohesion_level')}")
            break

if classes_with_coupling > 0:
    print(f"\n🔗 Ejemplo de Coupling Metrics:")
    for c in universal.get('classes', []):
        if 'coupling_metrics' in c and c.get('name', '').endswith('Service'):
            print(f"  Clase: {c['name']}")
            cpm = c['coupling_metrics']
            print(f"    Fan-in: {cpm.get('fan_in')}")
            print(f"    Fan-out: {cpm.get('fan_out')}")
            print(f"    Instability: {cpm.get('instability')}")
            print(f"    Stability: {cpm.get('stability_level')}")
            break

print(f"\n{'='*70}")
if sequence_diagrams > 0 and request_traces > 0:
    print(f"✅ VALIDACIÓN COMPLETA - Todas las features de Prioridad 2 funcionan!")
else:
    print(f"⚠️  ADVERTENCIA - Algunos componentes no generaron datos")
print(f"{'='*70}\n")
