import json

model_full = json.load(open('C:/dev/apkg/temp-pdf-complete/analysis/analysis_report.json'))
model = model_full['model']
controllers = model['entities']['controllers']
admin = [c for c in controllers if 'Admin' in str(c.get('name', ''))]

if admin:
    ac = admin[0]
    name_value = ac.get('name', '')
    print(f"AdminController 'name' field:")
    print(f"  Type: {type(name_value)}")
    print(f"  Length: {len(str(name_value))} chars")
    print(f"  First 500 chars: {str(name_value)[:500]}")
    print(f"\n  Last 200 chars: ...{str(name_value)[-200:]}")
else:
    print("No AdminController found")
