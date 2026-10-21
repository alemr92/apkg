import json
import sys
from pathlib import Path

# Forzar recarga del módulo para obtener cambios recientes
if 'apkg.exporters.pdf_report_exporter' in sys.modules:
    del sys.modules['apkg.exporters.pdf_report_exporter']
if 'apkg.exporters' in sys.modules:
    del sys.modules['apkg.exporters']

from apkg.exporters.pdf_report_exporter import PDFReportExporter

# Cargar el modelo generado
model_file = Path("C:/dev/apkg/temp-pdf-complete/analysis/analysis_report.json")
model_full = json.load(open(model_file))

# El formato del JSON es: { "model": {...}, "errors": [], "timing": {} }
# El exporter espera solo el "model"
model = model_full.get("model", model_full)

print(f"Claves en model: {list(model.keys())[:10]}")
print(f"Entidades: controllers={len(model.get('entities',{}).get('controllers',[]))}")

# Generar PDF
try:
    pdf_bytes = PDFReportExporter().export(model)
    output_file = Path("C:/dev/apkg/temp-pdf-complete/documentation/REPORT.pdf")
    output_file.parent.mkdir(parents=True, exist_ok=True)
    output_file.write_bytes(pdf_bytes)
    
    # Contar páginas
    import pikepdf
    with pikepdf.open(output_file) as pdf:
        num_pages = len(pdf.pages)
    
    print(f"\n✅ PDF generado exitosamente!")
    print(f"   Archivo: {output_file}")
    print(f"   Tamaño: {len(pdf_bytes)/1024:.1f} KB")
    print(f"   Páginas: {num_pages}")
except Exception as e:
    print(f"\n❌ Error al generar PDF:")
    print(f"   {type(e).__name__}: {e}")
    import traceback
    traceback.print_exc()
