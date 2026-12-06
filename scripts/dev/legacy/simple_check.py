import json
data = json.load(open(r'c:\dev\apkg\temp-smell-ast\analysis\model.json'))

# Check architecture_analysis entities
arch = data.get('architecture_analysis', {})
entities = arch.get('entities', [])

print(f"Total entities: {len(entities)}")

if entities:
    e = entities[0]
    print(f"\nFirst entity: {e.get('name')}")
    print(f"Type: {e.get('type')}")
    print(f"Has complexity dict: {'complexity' in e}")
    if 'complexity' in e:
        print(f"Complexity: {e['complexity']}")
    print(f"Methods count: {len(e.get('methods', []))}")
    
    methods = e.get('methods', [])
    if methods:
        m = methods[0]
        print(f"\nFirst method:")
        print(f"  Type: {type(m)}")
        print(f"  Has complexity: {'complexity' in m if isinstance(m, dict) else 'NOT DICT'}")
        if isinstance(m, dict) and 'complexity' in m:
            print(f"  Complexity: {m['complexity']}")
            print(f"  Cyclomatic: {m['complexity'].get('cyclomatic_complexity')}")
