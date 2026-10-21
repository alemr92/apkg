import re

# Método simple para contar páginas sin PyPDF2
pdf_path = "C:/dev/apkg/temp-pdf-complete/documentation/REPORT.pdf"
with open(pdf_path, 'rb') as f:
    content = f.read()
    # Buscar /Type /Page en el PDF
    pages = content.count(b'/Type /Page')
    # Menos las que son /Type /Pages (nodos padre)
    pages_nodes = content.count(b'/Type /Pages')
    actual_pages = pages - pages_nodes
    
    print(f"📄 PDF: REPORT.pdf")
    print(f"📏 Tamaño: {len(content) / 1024:.1f} KB")
    print(f"📖 Páginas estimadas: {actual_pages}")
