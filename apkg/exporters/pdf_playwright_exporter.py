"""
APKG PDF Exporter using Playwright (Modern HTML → PDF)

Generates professional PDFs from HTML templates using Playwright headless browser.
Features:
- Tailwind CSS styling via CDN
- High-DPI export (2x scale)
- CSS-based page breaks and layout control
- Professional cover pages and section headers
- Responsive design for print media
- Fallback to reportlab if Playwright unavailable
"""

from __future__ import annotations

import asyncio
import html
import json
import re
import tempfile
from io import BytesIO
from pathlib import Path
from typing import TYPE_CHECKING, Any, Optional

try:
    from playwright.async_api import async_playwright
    PLAYWRIGHT_AVAILABLE = True
except ImportError:
    PLAYWRIGHT_AVAILABLE = False

from apkg import __version__ as APKG_VERSION

if TYPE_CHECKING:
    from apkg.model import AnalysisModel
    from apkg.exporters.summary_json_exporter import Summary


def sanitize_for_html(value: Any) -> Any:
    """Recursively HTML-escape model strings before interpolating into HTML.

    Project names, entity names and source snippets come from untrusted
    repositories. The optional Playwright renderer executes JavaScript, so
    every model-derived string must be treated as text, never markup.
    """
    if isinstance(value, str):
        return html.escape(value, quote=True)
    if isinstance(value, dict):
        return {key: sanitize_for_html(item) for key, item in value.items()}
    if isinstance(value, (list, tuple)):
        return [sanitize_for_html(item) for item in value]
    return value


class PlaywrightPDFExporter:
    """
    Generates professional PDFs from HTML using Playwright headless browser.
    
    Benefits over ReportLab:
    - Modern CSS styling (Tailwind CSS via CDN)
    - Better typography and layout control
    - Professional design patterns (cards, gradients, shadows)
    - CSS-based page breaks with @page rules
    - Print-optimized stylesheets
    - 2x scale for high-DPI output
    - Easier to maintain and extend with HTML/CSS
    """

    def __init__(self, model: AnalysisModel, summary: Optional[Summary] = None):
        """
        Initialize PDF exporter.
        
        Args:
            model: Analysis model with architecture data
            summary: Summary data (enriched analysis)
        """
        if not PLAYWRIGHT_AVAILABLE:
            raise ImportError(
                "Playwright required for PDF generation. "
                "Install with: pip install playwright && playwright install"
            )
        
        self.model = model
        self.summary = summary
        self.version = APKG_VERSION

    def generate(self) -> bytes:
        """Generate PDF and return bytes."""
        try:
            pdf_bytes = asyncio.run(self._generate_async())
            return pdf_bytes
        except Exception as e:
            raise RuntimeError(f"Failed to generate PDF with Playwright: {e}")

    async def _generate_async(self) -> bytes:
        """Generate PDF asynchronously using Playwright."""
        html_content = self._generate_html()
        
        async with async_playwright() as p:
            browser = await p.chromium.launch()
            try:
                page = await browser.new_page(
                    viewport={'width': 1280, 'height': 720},
                    device_scale_factor=2  # High-DPI (2x scale)
                )
                
                # Set content and wait for fonts/styles to load
                await page.set_content(html_content, wait_until='networkidle')
                
                # Generate PDF with print CSS
                pdf_bytes = await page.pdf(
                    format='A4',
                    print_background=True,
                    prefer_css_page_size=True,
                    outline=True,
                    tagged=True,
                )
                
                return apply_pdf_metadata(
                    pdf_bytes,
                    document_title(html_content, fallback="APKG Architecture Analysis Report"),
                )
            finally:
                await browser.close()

    def _generate_html(self) -> str:
        """Generate complete HTML document with Tailwind CSS."""
        sections = []
        
        # Cover page
        sections.append(self._generate_cover_page())
        
        # Summary section
        if self.summary:
            sections.append(self._generate_summary_section())
        
        # Architecture score breakdown
        if self.summary and 'dimensions' in self.summary:
            sections.append(self._generate_dimensions_section())
        
        # Insights and findings
        if self.summary and 'insights' in self.summary:
            sections.append(self._generate_insights_section())
        
        # Entity summary
        if self.model.entities:
            sections.append(self._generate_entities_section())
        
        # Table of contents would go here (2-pass rendering needed)
        html_content = "\n".join(sections)
        
        return self._wrap_with_html(html_content)

    def _wrap_with_html(self, content: str) -> str:
        """Wrap content in HTML document with Tailwind CSS."""
        return f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>APKG Architecture Analysis Report</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap');
        
        * {{
            font-family: 'Inter', sans-serif;
        }}
        
        /* Print styles */
        @media print {{
            body {{
                background: white;
                margin: 0;
                padding: 0;
            }}
            
            .page-break {{
                page-break-after: always;
                break-after: page;
            }}
            
            .avoid-break {{
                page-break-inside: avoid;
                break-inside: avoid;
            }}
            
            /* Hide links in PDF */
            a {{
                color: inherit;
                text-decoration: none;
            }}
        }}
        
        /* Page breaks */
        .page-break {{
            page-break-after: always;
            break-after: page;
        }}
        
        .avoid-break {{
            page-break-inside: avoid;
            break-inside: avoid;
        }}
        
        /* Custom page rule for margins */
        @page {{
            size: A4;
            margin: 1cm;
        }}
        
        /* Heading styles for print */
        h1 {{ page-break-after: avoid; }}
        h2 {{ page-break-after: avoid; }}
        h3 {{ page-break-after: avoid; }}
        
        /* Table styles */
        table {{ border-collapse: collapse; width: 100%; }}
        th, td {{ border: 1px solid #e5e7eb; padding: 0.75rem; text-align: left; }}
        th {{ background-color: #f3f4f6; font-weight: 600; }}
        
        /* Badge styles */
        .badge {{
            display: inline-block;
            padding: 0.25rem 0.75rem;
            border-radius: 0.25rem;
            font-size: 0.875rem;
            font-weight: 500;
        }}
        
        .badge-success {{ background-color: #dcfce7; color: #166534; }}
        .badge-warning {{ background-color: #fef3c7; color: #92400e; }}
        .badge-error {{ background-color: #fee2e2; color: #991b1b; }}
        .badge-info {{ background-color: #dbeafe; color: #1e40af; }}
        
        /* Score circle styles */
        .score-circle {{
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 50%;
            font-weight: 700;
            font-size: 1.5rem;
            width: 100px;
            height: 100px;
        }}
        
        .score-a {{ background-color: #dcfce7; color: #166534; }}
        .score-b {{ background-color: #dbeafe; color: #1e40af; }}
        .score-c {{ background-color: #fef3c7; color: #92400e; }}
        .score-d {{ background-color: #fee2e2; color: #991b1b; }}
    </style>
</head>
<body class="bg-white text-gray-900">
    {content}
</body>
</html>"""

    def _generate_cover_page(self) -> str:
        """Generate professional cover page."""
        project_name = self.model.name or "Architecture Analysis"
        entity_count = len(self.model.entities)
        
        score = "N/A"
        score_class = "score-c"
        if self.summary and 'score' in self.summary:
            score_val = self.summary['score']
            if isinstance(score_val, dict):
                score = score_val.get('overall_score', 'N/A')
                if isinstance(score, (int, float)):
                    score = round(score)
            else:
                score = score_val
            
            # Color based on score
            if isinstance(score, (int, float)):
                if score >= 80:
                    score_class = "score-a"
                elif score >= 70:
                    score_class = "score-b"
                elif score >= 60:
                    score_class = "score-c"
                else:
                    score_class = "score-d"
        
        return f"""
<div class="page-break bg-gradient-to-br from-indigo-600 to-blue-700 text-white min-h-screen flex flex-col justify-center items-center px-8">
    <div class="text-center">
        <h1 class="text-5xl font-bold mb-4">APKG</h1>
        <h2 class="text-2xl font-light mb-12">Architecture Analysis Report</h2>
        
        <div class="mb-12">
            <div class="{score_class} score-circle mx-auto mb-8">
                {score}
            </div>
        </div>
        
        <h3 class="text-3xl font-semibold mb-6">{project_name}</h3>
        
        <div class="bg-slate-900/30 rounded-lg p-6 mb-8">
            <div class="grid grid-cols-3 gap-6 text-center">
                <div>
                    <div class="text-3xl font-bold">{entity_count}</div>
                    <div class="text-sm opacity-90">Entities</div>
                </div>
                <div>
                    <div class="text-3xl font-bold">{len(self.model.relations.calls)}</div>
                    <div class="text-sm opacity-90">Relations</div>
                </div>
                <div>
                    <div class="text-3xl font-bold">v{self.version}</div>
                    <div class="text-sm opacity-90">APKG Version</div>
                </div>
            </div>
        </div>
        
        <p class="text-sm opacity-75">Generated with APKG - Automated Platform Governance Kit</p>
    </div>
</div>
"""

    def _generate_summary_section(self) -> str:
        """Generate summary section."""
        summary = self.summary or {}
        
        description = summary.get('description', '')
        patterns = summary.get('patterns', [])
        
        patterns_html = ""
        if patterns:
            patterns_html = "<h4 class='text-lg font-semibold mb-3'>Identified Patterns:</h4>"
            patterns_html += "<ul class='list-disc list-inside space-y-1 text-sm'>"
            for pattern in patterns[:5]:  # Limit to 5
                patterns_html += f"<li>{pattern}</li>"
            patterns_html += "</ul>"
        
        return f"""
<div class="page-break p-8">
    <h2 class="text-3xl font-bold mb-6 text-indigo-600">Project Summary</h2>
    
    <div class="avoid-break mb-8">
        <h3 class="text-xl font-semibold mb-3">Overview</h3>
        <p class="text-gray-700 leading-relaxed">{description or 'No description available.'}</p>
    </div>
    
    <div class="avoid-break">
        {patterns_html}
    </div>
</div>
"""

    def _generate_dimensions_section(self) -> str:
        """Generate architecture dimensions breakdown."""
        summary = self.summary or {}
        dimensions = summary.get('dimensions', {})
        
        dimension_rows = ""
        for dim_name, dim_value in dimensions.items():
            if isinstance(dim_value, dict):
                score = dim_value.get('score', 'N/A')
                interpretation = dim_value.get('interpretation', '')
            else:
                score = dim_value
                interpretation = ''
            
            # Color badge based on score
            if isinstance(score, (int, float)):
                if score >= 80:
                    badge_class = "badge-success"
                elif score >= 60:
                    badge_class = "badge-warning"
                else:
                    badge_class = "badge-error"
            else:
                badge_class = "badge-info"
            
            dimension_rows += f"""
            <tr>
                <td class="font-semibold">{dim_name.replace('_', ' ').title()}</td>
                <td><span class="badge {badge_class}">{score}</span></td>
                <td class="text-sm text-gray-600">{interpretation}</td>
            </tr>
            """
        
        return f"""
<div class="page-break p-8">
    <h2 class="text-3xl font-bold mb-6 text-indigo-600">Architecture Score Dimensions</h2>
    
    <table class="avoid-break mb-8">
        <thead>
            <tr>
                <th>Dimension</th>
                <th>Score</th>
                <th>Interpretation</th>
            </tr>
        </thead>
        <tbody>
            {dimension_rows}
        </tbody>
    </table>
    
    <div class="text-sm text-gray-600 bg-gray-50 p-4 rounded">
        <p><strong>Note:</strong> Scores range from 0-100. Higher is better. Each dimension measures a specific architectural quality aspect.</p>
    </div>
</div>
"""

    def _generate_insights_section(self) -> str:
        """Generate insights and findings section."""
        summary = self.summary or {}
        insights = summary.get('insights', [])
        
        insights_html = ""
        for insight in insights[:10]:  # Limit to 10
            category = insight.get('category', 'general').replace('_', ' ').title()
            priority = insight.get('priority', 'MEDIUM').upper()
            description = insight.get('description', '')
            
            # Priority badge color
            if priority == "CRITICAL":
                priority_badge = "badge-error"
            elif priority == "HIGH":
                priority_badge = "badge-warning"
            else:
                priority_badge = "badge-info"
            
            insights_html += f"""
            <div class="avoid-break mb-4 p-4 border-l-4 border-indigo-600 bg-gray-50 rounded">
                <div class="flex items-start justify-between mb-2">
                    <h4 class="font-semibold text-gray-900">{category}</h4>
                    <span class="badge {priority_badge}">{priority}</span>
                </div>
                <p class="text-sm text-gray-700">{description}</p>
            </div>
            """
        
        return f"""
<div class="page-break p-8">
    <h2 class="text-3xl font-bold mb-6 text-indigo-600">Key Insights & Findings</h2>
    
    <div class="space-y-2">
        {insights_html}
    </div>
</div>
"""

    def _generate_entities_section(self) -> str:
        """Generate entities reference section."""
        entities_summary = {}
        
        # Group by stereotype
        for entity in self.model.entities:
            stereotype = entity.stereotype or "OTHER"
            if stereotype not in entities_summary:
                entities_summary[stereotype] = []
            entities_summary[stereotype].append(entity)
        
        sections = []
        
        for stereotype, entities in sorted(entities_summary.items()):
            # Color based on stereotype
            colors_map = {
                "CONTROLLER": "text-blue-600",
                "SERVICE": "text-purple-600",
                "REPOSITORY": "text-green-600",
                "DTO": "text-amber-600"
            }
            color = colors_map.get(stereotype, "text-gray-600")
            
            rows = ""
            for entity in entities[:20]:  # Limit per stereotype
                methods = len(entity.methods) if entity.methods else 0
                rows += f"""
                <tr>
                    <td class="font-mono text-sm">{entity.name}</td>
                    <td class="text-sm">{entity.file_path or 'N/A'}</td>
                    <td class="text-center text-sm">{methods}</td>
                </tr>
                """
            
            sections.append(f"""
            <div class="avoid-break mb-8">
                <h3 class="text-lg font-semibold mb-3 {color}">{stereotype}</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>File</th>
                            <th>Methods</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows}
                    </tbody>
                </table>
            </div>
            """)
        
        return f"""
<div class="page-break p-8">
    <h2 class="text-3xl font-bold mb-6 text-indigo-600">Entities Reference</h2>
    
    {"".join(sections)}
</div>
"""


def export_pdf_playwright(
    model: AnalysisModel,
    summary: Optional[Summary] = None,
    output_path: Optional[Path] = None
) -> bytes | None:
    """
    Export architecture analysis to PDF using Playwright.
    """
    if not PLAYWRIGHT_AVAILABLE:
        return None
    
    try:
        exporter = PlaywrightPDFExporter(model, summary)
        pdf_bytes = exporter.generate()
        
        if output_path:
            output_path.write_bytes(pdf_bytes)
        
        return pdf_bytes
    except Exception as e:
        raise RuntimeError(f"PDF export failed: {e}")


def document_title(html_content: str, fallback: str = "Informe APKG") -> str:
    """Read the document title from the generated HTML."""
    match = re.search(r"<title>(.*?)</title>", html_content, re.IGNORECASE | re.DOTALL)
    if not match:
        return fallback
    title = re.sub(r"<[^>]+>", "", match.group(1))
    return html.unescape(title).strip() or fallback


def _footer_template(title: str) -> str:
    """Build the Chromium footer with the report title and page numbers."""
    safe_title = html.escape(title, quote=True)
    return (
        '<div style="width:100%;font-size:8px;color:#64748b;'
        'font-family:Outfit,Arial,sans-serif;padding:0 1.5cm;'
        'display:flex;justify-content:space-between;align-items:center;">'
        f'<span>{safe_title}</span>'
        '<span>Página <span class="pageNumber"></span> de '
        '<span class="totalPages"></span></span></div>'
    )


def _pdfua_xmp(title: str, lang: str = "es") -> bytes:
    """Minimal XMP packet declaring PDF/UA-1 identification (veraPDF 7.1.8)."""
    safe_title = html.escape(title, quote=True)
    xmp = f"""<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
 <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
  <rdf:Description rdf:about=""
    xmlns:dc="http://purl.org/dc/elements/1.1/"
    xmlns:pdfuaid="http://www.aiim.org/pdfua/ns/id/"
    xmlns:xmp="http://ns.adobe.com/xap/1.0/"
    xmlns:pdf="http://ns.adobe.com/pdf/1.3/">
   <dc:title><rdf:Alt><rdf:li xml:lang="x-default">{safe_title}</rdf:li></rdf:Alt></dc:title>
   <dc:language><rdf:Bag><rdf:li>{lang}</rdf:li></rdf:Bag></dc:language>
   <dc:creator><rdf:Seq><rdf:li>APKG</rdf:li></rdf:Seq></dc:creator>
   <pdfuaid:part>1</pdfuaid:part>
   <xmp:CreatorTool>APKG v{APKG_VERSION}</xmp:CreatorTool>
   <pdf:Producer>APKG v{APKG_VERSION}</pdf:Producer>
  </rdf:Description>
 </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>"""
    return xmp.encode("utf-8")


def apply_pdf_metadata(
    pdf_bytes: bytes,
    title: str,
    subject: str | None = None,
    keywords: str | None = None,
    lang: str = "es",
) -> bytes:
    """Add author, subject and keywords that Chromium does not write.

    The rewrite also copies the structure tree and language back into the
    document, so the PDF stays tagged after pypdf processes it. It also
    stamps the two catalog requirements veraPDF checks for PDF/UA-1:
    ``ViewerPreferences/DisplayDocTitle=true`` (7.1.10) and an XMP
    ``/Metadata`` stream declaring ``pdfuaid:part=1`` (7.1.8). If pypdf
    is not installed the original bytes are returned unchanged.
    """
    try:
        from pypdf import PdfReader, PdfWriter
        from pypdf.generic import (
            BooleanObject,
            DictionaryObject,
            NameObject,
            StreamObject,
            TextStringObject,
        )
    except ImportError:
        return pdf_bytes

    reader = PdfReader(BytesIO(pdf_bytes))
    root = reader.trailer["/Root"]
    # QA/PDF27-07: clone (not append) so Chromium's tagged structure and
    # artifact streams survive the metadata stamp. `append` was measured
    # by veraPDF to inflate untagged-content failures ~10x (699 → 7177).
    writer = PdfWriter(clone_from=reader)
    writer.add_metadata(
        {
            "/Title": title,
            "/Author": "APKG",
            "/Subject": subject or "Informe generado por APKG",
            "/Keywords": keywords or "arquitectura, análisis estático, apkg",
            "/Creator": f"APKG v{APKG_VERSION}",
            "/Producer": f"APKG v{APKG_VERSION}",
        }
    )
    # NOTE: do NOT re-copy /MarkInfo, /StructTreeRoot or /Lang from the
    # reader here — with clone_from they are already in the catalog, and
    # re-inserting reader objects was measured (veraPDF) to break the
    # structure tree (700 → 7224 untagged-content failures).
    _ = root  # kept for signature parity; clone carries the catalog.

    catalog = writer._root_object
    # PDF/UA-1 7.1.10: show the document title in the viewer title bar.
    viewer_prefs = DictionaryObject()
    viewer_prefs.update({NameObject("/DisplayDocTitle"): BooleanObject(True)})
    existing_prefs = catalog.get(NameObject("/ViewerPreferences"))
    if isinstance(existing_prefs, DictionaryObject):
        for key, value in existing_prefs.items():
            viewer_prefs.setdefault(NameObject(key), value)
    catalog[NameObject("/ViewerPreferences")] = viewer_prefs

    # PDF/UA-1 7.1.8: XMP metadata stream with pdfuaid:part.
    metadata = StreamObject()
    metadata.set_data(_pdfua_xmp(title, lang=lang))
    metadata.update(
        {
            NameObject("/Type"): NameObject("/Metadata"),
            NameObject("/Subtype"): NameObject("/XML"),
        }
    )
    catalog[NameObject("/Metadata")] = writer._add_object(metadata)

    output = BytesIO()
    writer.write(output)
    return output.getvalue()


def render_html_to_pdf(html_content: str) -> bytes:
    """Render HTML to PDF using Playwright Chromium Headless.
    
    Waits for Mermaid JS to finish rendering all diagrams before
    capturing the PDF, with a generous timeout.
    """
    if not PLAYWRIGHT_AVAILABLE:
        raise ImportError("Playwright is not available.")

    title = document_title(html_content)
    footer = _footer_template(title)

    async def _run():
        async with async_playwright() as p:
            browser = await p.chromium.launch()
            try:
                page = await browser.new_page(
                    viewport={'width': 1440, 'height': 900},
                    device_scale_factor=1  # 1x is enough; Chromium PDF is already crisp
                )
                await page.set_content(html_content, wait_until='networkidle')

                # Wait for Mermaid to finish rendering ALL diagrams.
                # Mermaid converts .mermaid divs into SVG elements — we wait
                # until every .mermaid div contains an <svg> child.
                try:
                    await page.wait_for_function(
                        """
                        () => {
                            const nodes = document.querySelectorAll('.mermaid');
                            if (nodes.length === 0) return true; // no diagrams, proceed
                            return Array.from(nodes).every(n => n.querySelector('svg') !== null);
                        }
                        """,
                        timeout=12000  # up to 12 seconds
                    )
                except Exception:
                    # Timeout: proceed anyway with whatever rendered
                    pass

                # Extra settle time so SVG layout is fully painted
                await asyncio.sleep(0.5)

                # PDF/UA (measured): Chromium's native header/footer adds
                # ~50 untagged-content failures (7.1.3) per report — its
                # footer layer is not part of the tagged structure. The
                # document keeps title/outline and the in-body TOC page
                # numbers, so no native footer is rendered.
                pdf_bytes = await page.pdf(
                    format='A4',
                    print_background=True,
                    prefer_css_page_size=True,
                    margin={'top': '1.5cm', 'bottom': '1.5cm', 'left': '1.5cm', 'right': '1.5cm'},
                    display_header_footer=False,
                    # Chromium builds the PDF outline from the heading structure
                    # and marks the document as tagged for assistive technology.
                    outline=True,
                    tagged=True,
                )
                return pdf_bytes
            finally:
                await browser.close()
    
    return apply_pdf_metadata(asyncio.run(_run()), title)



def wrap_report_html(title: str, content: str) -> str:
    """Wrap content in HTML layout with Tailwind CSS and Mermaid JS."""
    safe_title = html.escape(str(title), quote=True)
    return f"""<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>{safe_title}</title>
    <meta name="author" content="APKG">
    <meta name="description" content="Informe generado por APKG a partir del análisis estático del repositorio.">
    <meta name="keywords" content="arquitectura, análisis estático, apkg">
    <meta name="generator" content="APKG v{APKG_VERSION}">
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://cdn.jsdelivr.net/npm/mermaid/dist/mermaid.min.js"></script>
    <script>
        mermaid.initialize({{
            startOnLoad: true,
            theme: 'neutral',
            securityLevel: 'strict',
            maxTextSize: 1000000,
            flowchart: {{ useWidth: true, htmlLabels: true, rankSpacing: 60, nodeSpacing: 40 }},
            sequence: {{ useMaxWidth: true }},
            er: {{ useMaxWidth: true }},
        }});
    </script>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
        
        * {{ font-family: 'Outfit', sans-serif; }}
        pre, code, .font-mono {{ font-family: 'JetBrains Mono', monospace !important; }}

        /* ─── Diagram containers ──────────────────────────────────────── */
        /* Ensure Mermaid divs are block-level and full-width */
        .mermaid {{
            display: block;
            width: 100%;
            overflow: visible;
        }}

        /* SVG produced by Mermaid: fill container width, auto height */
        .mermaid svg {{
            display: block;
            width: 100% !important;
            height: auto !important;
            max-width: 100% !important;
        }}

        /* ─── Page breaks ─────────────────────────────────────────────── */
        .page-break {{
            page-break-before: always;
            break-before: page;
        }}

        .avoid-break {{
            page-break-inside: avoid;
            break-inside: avoid;
        }}

        /* Diagram wrappers should never be split across pages */
        .mermaid, [class*="mermaid"] {{
            page-break-inside: avoid;
            break-inside: avoid;
        }}

        /* ─── Portrait page (default) ─────────────────────────────────── */
        @page {{
            size: A4 portrait;
            margin: 1.5cm;
        }}

        /* ─── Landscape page (for large diagrams) ─────────────────────── */
        /* Named page — Chromium supports this */
        @page landscape-layout {{
            size: A4 landscape;
            margin: 1.5cm;
        }}

        .landscape-page {{
            page: landscape-layout;
            page-break-before: always;
            break-before: page;
        }}

        /* On landscape pages, let SVG use full width (~257mm usable) */
        .landscape-page .mermaid {{
            width: 100% !important;
            max-width: 100% !important;
        }}
        .landscape-page .mermaid svg {{
            width: 100% !important;
            height: auto !important;
            max-width: 100% !important;
        }}

        /* ─── Print overrides ─────────────────────────────────────────── */
        @media print {{
            body {{ background: white; margin: 0; padding: 0; }}

            .page-break {{ page-break-before: always; break-before: page; }}
            .avoid-break {{ page-break-inside: avoid; break-inside: avoid; }}

            /* All SVG diagrams: respect container width, auto height */
            svg {{
                display: block;
                width: 100% !important;
                height: auto !important;
                max-width: 100% !important;
                page-break-inside: avoid;
                break-inside: avoid;
            }}
        }}

        /* ─── TOC formatting ──────────────────────────────────────────── */
        .toc-list {{ display: flex; flex-direction: column; gap: 0.5rem; }}
        .toc-item {{ display: flex; align-items: baseline; justify-content: space-between; }}
        .toc-title {{ order: 1; }}
        .toc-dots {{ order: 2; flex-grow: 1; border-bottom: 2px dotted #cbd5e1; margin: 0 0.5rem; }}
        .toc-page {{ order: 3; font-weight: 600; }}
    </style>
</head>
<body class="bg-white text-slate-800 leading-relaxed antialiased">
    {content}
</body>
</html>"""

