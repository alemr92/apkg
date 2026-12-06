import json
data = json.load(open(r'c:\dev\apkg\temp-smell-ast\analysis\model.json'))

insights = data.get('architecture_analysis', {}).get('insights', {}).get('all', [])
print(f"Total insights: {len(insights)}")

for i, insight in enumerate(insights):
    affected = insight.get('affected_entities', [])
    if affected:
        print(f"\nInsight {i+1}: {insight.get('title', 'No title')}")
        print(f"  affected_entities type: {type(affected)}")
        print(f"  affected_entities length: {len(affected)}")
        if affected:
            first = affected[0]
            print(f"  First element type: {type(first)}")
            if isinstance(first, dict):
                print(f"    DICT FOUND! Keys: {list(first.keys())[:5]}")
            else:
                print(f"    Value: {first}")
