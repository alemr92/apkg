#!/usr/bin/env python3
"""Debug classification issue."""

import json

with open('test-rest-output/analysis/analysis_report.json') as f:
    data = json.load(f)

model = data.get('model', {})
entities = model.get('entities', {})
universal = model.get('universal', {})
classes = universal.get('classes', [])

print(f"\n🔍 Debugging Classification:\n")
print(f"Total classes in universal: {len(classes)}")
print(f"Controllers in entities: {len(entities.get('controllers', []))}")
print(f"Services in entities: {len(entities.get('services', []))}")
print(f"Repositories in entities: {len(entities.get('repositories', []))}")

# Find controllers
controllers_in_universal = [c for c in classes if 'Controller' in c.get('name', '')]
print(f"\nClasses with 'Controller' in name: {len(controllers_in_universal)}")

if controllers_in_universal:
    ctrl = controllers_in_universal[0]
    print(f"\nFirst controller:")
    print(f"  Name: {ctrl.get('name')}")
    print(f"  Annotations: {ctrl.get('annotations', [])}")
    print(f"  Endpoints: {len(ctrl.get('endpoints', []))}")
    print(f"  Methods: {len(ctrl.get('methods', []))}")
