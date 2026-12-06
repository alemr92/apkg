from pathlib import Path

doc_dir = Path("C:/dev/apkg/temp-pdf-complete/documentation")

print("\n📊 RESUMEN DE PDFs GENERADOS\n")
print("=" * 70)

total_pages = 0
for file in sorted(doc_dir.glob("*.pdf")):
    size_kb = file.stat().st_size / 1024
    
    # Contar páginas
    with open(file, 'rb') as f:
        content = f.read()
        pages = content.count(b'/Type /Page') - content.count(b'/Type /Pages')
    
    total_pages += pages
    
    print(f"\n  📄 {file.name}")
    print(f"      • Tamaño: {size_kb:.1f} KB")
    print(f"      • Páginas: {pages}")

print(f"\n{'=' * 70}")
print(f"\n  ✅ Total: {len(list(doc_dir.glob('*.pdf')))} PDFs generados")
print(f"  📖 Total páginas: {total_pages}")
print(f"\n{'=' * 70}\n")
