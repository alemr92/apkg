import os
from pathlib import Path

doc_dir = Path("C:/dev/apkg/temp-pdf-complete/documentation")

print("📁 Archivos en documentation/:\n")
for file in sorted(doc_dir.glob("*.pdf")):
    size_kb = file.stat().st_size / 1024
    
    # Contar páginas
    with open(file, 'rb') as f:
        content = f.read()
        pages = content.count(b'/Type /Page') - content.count(b'/Type /Pages')
    
    print(f"  📄 {file.name}")
    print(f"      Tamaño: {size_kb:.1f} KB")
    print(f"      Páginas: {pages}\n")

print("\n✅ PDF generation complete!")
