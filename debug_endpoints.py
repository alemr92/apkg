#!/usr/bin/env python3
"""Debug endpoint assignment."""

import json

with open('test-rest-output/analysis/analysis_report.json') as f:
    data = json.load(f)

model = data.get('model', {})
universal = model.get('universal', {})
entities = model.get('entities', {})

print("\n🔍 DEBUG ENDPOINTS:")
print(f"\nUniversal endpoints: {len(universal.get('endpoints', []))}")

all_endpoints = universal.get('endpoints', [])
if all_endpoints:
    print(f"\n📝 First 3 endpoints in universal:")
    for ep in all_endpoints[:3]:
        print(f"  • {ep.get('method')} {ep.get('route')} (controller: {ep.get('controller')})")

controllers = entities.get('controllers', [])
print(f"\nControllers in entities: {len(controllers)}")

if controllers:
    print(f"\n📝 First controller:")
    ctrl = controllers[0]
    print(f"  Name: {ctrl.get('name')}")
    print(f"  Has 'endpoints' key: {'endpoints' in ctrl}")
    print(f"  Endpoints: {len(ctrl.get('endpoints', []))}")
    if 'endpoints' in ctrl:
        eps = ctrl.get('endpoints', [])
        if eps:
            print(f"  First endpoint: {eps[0]}")
