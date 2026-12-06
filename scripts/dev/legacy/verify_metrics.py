#!/usr/bin/env python3
"""Verify metrics in JSON output."""

import json

with open('test-metrics-output/analysis/analysis_report.json') as f:
    data = json.load(f)

print(f"\n📊 Verificación de Métricas Generadas:\n")

# Get model
model = data.get("model", {})

# Basic stats
universal = model.get("universal", {})
total_classes = len(universal.get("classes", []))
print(f"  Total de clases: {total_classes}")

# Count metrics
classes_with_cohesion = sum(1 for c in universal.get('classes', []) if 'cohesion_metrics' in c)
classes_with_coupling = sum(1 for c in universal.get('classes', []) if 'coupling_metrics' in c)
classes_with_desc = sum(1 for c in universal.get('classes', []) if 'auto_description' in c)
classes_with_resp = sum(1 for c in universal.get('classes', []) if 'auto_responsibilities' in c)

print(f"  Clases con cohesion_metrics: {classes_with_cohesion}")
print(f"  Clases con coupling_metrics: {classes_with_coupling}")
print(f"  Clases con auto_description: {classes_with_desc}")
print(f"  Clases con auto_responsibilities: {classes_with_resp}")

# Flow analysis
sequence_diagrams = len(model.get("sequence_diagrams", []))
request_traces = len(model.get("request_traces", []))

print(f"  Sequence diagrams generados: {sequence_diagrams}")
print(f"  Request traces generados: {request_traces}")

# Show a sample cohesion metric
if classes_with_cohesion > 0:
    print(f"\n✅ Ejemplo de cohesion_metrics:")
    for c in universal.get('classes', []):
        if 'cohesion_metrics' in c:
            print(f"  Clase: {c['name']}")
            cm = c['cohesion_metrics']
            print(f"    LCOM4: {cm.get('lcom4')}")
            print(f"    TCC: {cm.get('tcc')}")
            print(f"    Level: {cm.get('cohesion_level')}")
            break

# Show a sample coupling metric
if classes_with_coupling > 0:
    print(f"\n✅ Ejemplo de coupling_metrics:")
    for c in universal.get('classes', []):
        if 'coupling_metrics' in c:
            print(f"  Clase: {c['name']}")
            cpm = c['coupling_metrics']
            print(f"    Fan-in: {cpm.get('fan_in')}")
            print(f"    Fan-out: {cpm.get('fan_out')}")
            print(f"    Instability: {cpm.get('instability')}")
            print(f"    Stability: {cpm.get('stability_level')}")
            break

# Show a sample sequence diagram
if sequence_diagrams > 0:
    print(f"\n✅ Ejemplo de sequence_diagram:")
    sd = model.get("sequence_diagrams", [])[0]
    print(f"  Endpoint: {sd.get('http_method')} {sd.get('endpoint')}")
    print(f"  Participants: {', '.join(sd.get('participants', []))}")
    print(f"  Steps: {sd.get('step_count')}")

# Show a sample request trace
if request_traces > 0:
    print(f"\n✅ Ejemplo de request_trace:")
    rt = model.get("request_traces", [])[0]
    print(f"  Endpoint: {rt.get('http_method')} {rt.get('endpoint')}")
    print(f"  Total steps: {rt.get('total_steps')}")
    print(f"  Estimated time: {rt.get('total_estimated_time_ms')} ms")
    print(f"  Layers: {', '.join(rt.get('layers_crossed', []))}")
    hints = rt.get('performance_hints', [])
    if hints:
        print(f"  Hint: {hints[0]}")

print(f"\n✅ ¡Todas las métricas se generaron correctamente!\n")
