#!/usr/bin/env python3
"""Debug smell detection."""

import json
from pathlib import Path

json_path = Path(r'c:\dev\apkg\temp-smell-ast\analysis\model.json')
data = json.load(open(json_path))

# Read from architecture_analysis.entities instead of universal.classes
arch_analysis = data.get('architecture_analysis', {})
entities = arch_analysis.get('entities', [])

print("ANÁLISIS PARA SMELL DETECTION:")
print(f"\nTotal entities: {len(entities)}")

# Thresholds del SmellDetector
GOD_CLASS_METHOD_THRESHOLD = 15
GOD_CLASS_COMPLEXITY_THRESHOLD = 100
FAT_CONTROLLER_METHOD_THRESHOLD = 10

print(f"\nThresholds SmellDetector:")
print(f"  - God class methods: >={GOD_CLASS_METHOD_THRESHOLD}")
print(f"  - God class complexity: >={GOD_CLASS_COMPLEXITY_THRESHOLD}")
print(f"  - Fat controller methods: >={FAT_CONTROLLER_METHOD_THRESHOLD}")

print(f"\n{'='*70}")
print("ANÁLISIS POR CLASE:")
print(f"{'='*70}")

god_class_candidates = []
fat_controller_candidates = []

for i, e in enumerate(entities[:10]):
    name = e.get('name', 'N/A')
    entity_type = e.get('type', 'N/A')
    kind = e.get('kind', 'N/A')
    num_methods = len(e.get('methods', []))
    dependencies = len(e.get('dependencies', []))
    
    methods = e.get('methods', [])
    complexity_dict = e.get('complexity', {})
    total_complexity = complexity_dict.get('total_complexity', 0)
    
    complex_methods = [
        m for m in methods
        if m.get('complexity', {}).get('cyclomatic_complexity', 0) > 5
    ]
    
    print(f"\n{i+1}. {name}:")
    print(f"   Type: {entity_type}")
    print(f"   Kind: {kind}")
    print(f"   Methods: {num_methods} (threshold god: {GOD_CLASS_METHOD_THRESHOLD})")
    print(f"   Total complexity: {total_complexity} (threshold: {GOD_CLASS_COMPLEXITY_THRESHOLD})")
    print(f"   Complex methods (>5): {len(complex_methods)} / {num_methods}")
    print(f"   Dependencies: {dependencies}")
    
    # Check god class
    if num_methods >= GOD_CLASS_METHOD_THRESHOLD and total_complexity >= GOD_CLASS_COMPLEXITY_THRESHOLD:
        print(f"   ⚠️  GOD CLASS DETECTED!")
        god_class_candidates.append(name)
    
    # Check fat controller
    if entity_type and 'controller' in entity_type.lower():
        if num_methods >= FAT_CONTROLLER_METHOD_THRESHOLD:
            if len(complex_methods) > 0:
                print(f"   ⚠️  FAT CONTROLLER DETECTED!")
                fat_controller_candidates.append(name)


print(f"\n{'='*70}")
print("RESUMEN:")
print(f"{'='*70}")
print(f"God class candidates: {len(god_class_candidates)}")
for gc in god_class_candidates:
    print(f"  - {gc}")

print(f"\nFat controller candidates: {len(fat_controller_candidates)}")
for fc in fat_controller_candidates:
    print(f"  - {fc}")

if len(god_class_candidates) == 0 and len(fat_controller_candidates) == 0:
    print("\n⚠️ NINGÚN SMELL DETECTADO PORQUE:")
    print("  - Ninguna clase supera los umbrales configurados")
    print("  - Puede que los umbrales sean demasiado altos")
    print("  - O el código está realmente bien estructurado")
