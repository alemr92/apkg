import json

model_full = json.load(open('C:/dev/apkg/temp-pdf-complete/analysis/analysis_report.json'))
model = model_full.get('model', model_full)  # Soporte para ambos formatos

entities = model.get('entities', {})
controllers = entities.get('controllers', [])

print(f"Controllers totales: {len(controllers)}")
admin = [c for c in controllers if 'Admin' in c['name']]

if admin:
    admin_ctrl = admin[0]
    print(f"\nAdminController encontrado:")
    print(f"  Nombre: {repr(admin_ctrl['name'])}")
    print(f"  Largo nombre: {len(admin_ctrl['name'])} caracteres")
    methods = admin_ctrl.get('methods', [])
    print(f"  Métodos: {len(methods)}")
    print(f"  Primeros 10 métodos:")
    for m in methods[:10]:
        print(f"    - {m}")
else:
    print("No se encontró AdminController")
    if controllers:
        print(f"\nPrimeros 3 controllers:")
        for i, c in enumerate(controllers[:3]):
            print(f"  {i+1}. {c['name']} ({len(c.get('methods', []))} métodos)")
