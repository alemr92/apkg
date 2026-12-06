import json
data = json.load(open(r'c:\dev\apkg\temp-smell-ast\analysis\model.json'))

recommendations = data.get('architecture_analysis', {}).get('recommendations', [])
print(f"Total recommendations: {len(recommendations)}")
print(f"Type: {type(recommendations)}")

if recommendations:
    for i, rec in enumerate(recommendations):
        print(f"\nRecommendation {i+1}:")
        print(f"  Type: {type(rec)}")
        if isinstance(rec, dict):
            print(f"    DICT FOUND! Keys: {list(rec.keys())}")
            print(f"    Value: {rec}")
        else:
            print(f"    Value: {rec}")
