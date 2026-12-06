import json

data = json.load(open(r'c:\dev\apkg\temp-insight-final3\analysis\model.json'))
c = data['universal']['classes'][0]

print('Class:', c.get('name'))
print('Type of methods:', type(c.get('methods')))
print('Methods count:', len(c.get('methods', [])))

if c.get('methods'):
    m = c['methods'][0]
    print('\nFirst method:')
    print('  Type:', type(m))
    if isinstance(m, dict):
        print('  Is a dict')
        print('  Keys:', list(m.keys())[:15])
        print('  name value:', m.get('name'))
        print('  Has complexity?', 'complexity' in m)
        
        # Check nested structure
        if 'name' in m and isinstance(m['name'], dict):
            print('\n  name is dict:')
            nested = m['name']
            print('    nested.name:', nested.get('name'))
            print('    Has complexity?', 'complexity' in nested)
            if 'complexity' in nested:
                print('    Complexity:', nested['complexity'])
    else:
        print('  Is not a dict, is:', type(m))

# Check entities from architecture_analysis
arch = data.get('architecture_analysis', {})
entities = arch.get('entities', [])
print(f'\n\nEntities in architecture_analysis: {len(entities)}')

if entities:
    e = entities[0]
    print(f'\nFirst entity: {e.get("name")}')
    print(f'  Has complexity? {"complexity" in e}')
    if 'complexity' in e:
        print(f'  Complexity: {e["complexity"]}')
    print(f'  Methods: {len(e.get("methods", []))}')
    if e.get('methods'):
        em = e['methods'][0]
        print(f'  First method has complexity? {"complexity" in em}')
        if 'complexity' in em:
            print(f'    Complexity: {em["complexity"]}')
