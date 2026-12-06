#!/usr/bin/env python3
"""Quick check of analysis results."""

import json

try:
    with open('test-rest-output/analysis/analysis_report.json') as f:
        data = json.load(f)

    model = data.get('model', {})
    entities = model.get('entities', {})
    
    controllers = entities.get('controllers', [])
    total_endpoints = sum(len(c.get('endpoints', [])) for c in controllers)
    
    print(f"\n✅ RESULTADOS:")
    print(f"  Controllers: {len(controllers)}")
    print(f"  Total endpoints: {total_endpoints}")
    
    if total_endpoints > 0:
        print(f"\n📝 Endpoints por controller:")
        for ctrl in controllers:
            name = ctrl.get('name', 'Unknown')
            endpoints = ctrl.get('endpoints', [])
            if endpoints:
                print(f"  • {name}: {len(endpoints)} endpoints")
                for ep in endpoints[:2]:
                    print(f"    - {ep.get('method')} {ep.get('route')}")
    
    # Check sequence diagrams and traces
    seq_diagrams = len(model.get('sequence_diagrams', []))
    req_traces = len(model.get('request_traces', []))
    
    print(f"\n🌊 Flujos:")
    print(f"  Sequence diagrams: {seq_diagrams}")
    print(f"  Request traces: {req_traces}")
    
except FileNotFoundError:
    print("⚠️  Archivo no encontrado aún")
except Exception as e:
    print(f"❌ Error: {e}")
