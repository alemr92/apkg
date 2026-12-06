import json

data = json.load(open(r'c:\dev\apkg\temp-insight-final\analysis\model.json'))
c = data['universal']['classes'][0]

print('Class:', c.get('name'))
print('Methods count:', len(c.get('methods', [])))

if c.get('methods'):
    m = c['methods'][0]
    print('\nFirst method structure:')
    print('  Name:', m.get('name'))
    print('  Has complexity?', 'complexity' in m)
    if 'complexity' in m:
        print('  Complexity:', m['complexity'])
    else:
        print('  Keys:', list(m.keys()))

# Check if entities were enriched
arch_analysis = data.get('architecture_analysis', {})
print('\nArchitecture analysis present?', bool(arch_analysis))

entities = arch_analysis.get('entities', [])
print('Entities count:', len(entities))

if entities:
    e = entities[0]
    print('\nFirst entity:')
    print('  Name:', e.get('name'))
    print('  Type:', e.get('type'))
    print('  Has complexity?', 'complexity' in e)
    if 'complexity' in e:
        print('  Complexity:', e['complexity'])
    print('  Methods count:', len(e.get('methods', [])))
    if e.get('methods'):
        em = e['methods'][0]
        print('  First method has complexity?', 'complexity' in em)
        if 'complexity' in em:
            print('    Complexity:', em['complexity'])
