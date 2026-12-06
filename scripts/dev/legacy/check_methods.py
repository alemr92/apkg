import json

data = json.load(open(r'c:\dev\apkg\temp-insight-engine-test\analysis\model.json'))
c = data['universal']['classes'][0]
m = c['methods'][0] if c.get('methods') else {}

print('Class:', c.get('name'))
print('Methods in class dict:', len(c.get('methods', [])))
print('\nFirst method:', m.get('name', 'N/A'))
print('Has complexity?', 'complexity' in m)
if 'complexity' in m:
    print('Complexity:', m['complexity'])
else:
    print('Keys in method:', list(m.keys())[:10])

# Check universal methods too
universal_methods = data['universal'].get('methods', [])
print(f'\nTotal methods in universal: {len(universal_methods)}')
if universal_methods:
    um = universal_methods[0]
    print('First universal method:', um.get('name'))
    print('Has complexity?', 'complexity' in um)
    if 'complexity' in um:
        print('Complexity:', um['complexity'])
