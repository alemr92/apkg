"""
PDF Export Enhancements - Professional Cover, Headers, and Visual Elements
===========================================================================

This module provides enhanced visual elements for PDF reports:
- Professional cover page with logo and branding
- Headers/footers with APKG logo
- Score gauge charts (circular progress)
- Color-coded metrics (green/yellow/red)
- Advanced gradient backgrounds
- Professional typography
"""

from reportlab.graphics.charts.piecharts import Pie
from reportlab.graphics.shapes import Drawing, Circle, String, Line, Rect
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.platypus import Paragraph, Table, TableStyle, Spacer, Image, PageBreak
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.styles import ParagraphStyle
from typing import Any, List

# Import centralized styles
from .pdf_styles import (
    DARK, MID, LIGHT, BG, CARD, WHITE,
    BLUE_SOFT, GREEN_SOFT, AMBER_SOFT, TEAL_SOFT, ROSE_SOFT,
    BLUE, GREEN, AMBER, TEAL, ROSE, PURPLE, INDIGO,
    GRADIENT_START, GRADIENT_MID, GRADIENT_END,
    STYLE_COVER_TITLE, STYLE_COVER_SUBTITLE, STYLE_COVER_BANNER,
    STYLE_COVER_META_LABEL, STYLE_COVER_META_VALUE,
    get_score_color, get_grade_color, escape_html,
)

# Legacy color aliases for backward compatibility
BLUE_S = BLUE
GREEN_S = GREEN
AMBER_S = AMBER
TEAL_S = TEAL
ROSE_S = ROSE


def create_score_gauge(score: float, size: int = 80) -> Drawing:
    """
    Create a circular gauge chart showing architecture score.
    
    Args:
        score: Score value (0-100)
        size: Diameter of the gauge in points
        
    Returns:
        ReportLab Drawing with the gauge
    """
    drawing = Drawing(size, size)
    
    # Get colors based on score using centralized function
    fill_color = get_score_color(score, soft=False)
    bg_color = get_score_color(score, soft=True)
    
    # Background circle (full circle, light color)
    bg_circle = Circle(size/2, size/2, size/2 - 4)
    bg_circle.fillColor = bg_color
    bg_circle.strokeColor = None
    drawing.add(bg_circle)
    
    # Progress arc (pie chart showing score percentage)
    pie = Pie()
    pie.x = 8
    pie.y = 8
    pie.width = size - 16
    pie.height = size - 16
    pie.data = [score, 100 - score]
    pie.slices[0].fillColor = fill_color
    pie.slices[0].strokeColor = None
    pie.slices[1].fillColor = colors.transparent
    pie.slices[1].strokeColor = None
    pie.startAngle = 90  # Start from top
    pie.direction = 'clockwise'
    drawing.add(pie)
    
    # Inner white circle to create donut effect
    inner_circle = Circle(size/2, size/2, size/3)
    inner_circle.fillColor = WHITE
    inner_circle.strokeColor = None
    drawing.add(inner_circle)
    
    # Score text in center
    score_text = String(size/2, size/2 + 2, f"{int(score)}", textAnchor='middle')
    score_text.fontSize = size/4
    score_text.fontName = 'Helvetica-Bold'
    score_text.fillColor = DARK
    drawing.add(score_text)
    
    # Label below score
    label = String(size/2, size/2 - size/6, "/ 100", textAnchor='middle')
    label.fontSize = size/8
    label.fontName = 'Helvetica'
    label.fillColor = MID
    drawing.add(label)
    
    return drawing


def create_grade_badge(grade: str, size: int = 50) -> Drawing:
    """
    Create a grade badge (A, B, C, D, F) with color coding.
    
    Args:
        grade: Letter grade (A, B, C, D, F)
        size: Size of the badge in points
        
    Returns:
        ReportLab Drawing with the badge
    """
    drawing = Drawing(size, size)
    
    # Get colors based on grade using centralized function
    fill_color = get_grade_color(grade, soft=False)
    border_color = get_grade_color(grade, soft=True)
    
    # Circle badge
    badge_circle = Circle(size/2, size/2, size/2 - 2)
    badge_circle.fillColor = fill_color
    badge_circle.strokeColor = border_color
    badge_circle.strokeWidth = 2
    drawing.add(badge_circle)
    
    # Grade letter
    grade_text = String(size/2, size/2 - size/8, grade, textAnchor='middle')
    grade_text.fontSize = size/2
    grade_text.fontName = 'Helvetica-Bold'
    grade_text.fillColor = WHITE
    drawing.add(grade_text)
    
    return drawing


def create_metric_bar(value: float, max_value: float = 100, width: int = 100, height: int = 12) -> Drawing:
    """
    Create a horizontal progress bar for metrics.
    
    Args:
        value: Current value
        max_value: Maximum value (scale)
        width: Width of the bar in points
        height: Height of the bar in points
        
    Returns:
        ReportLab Drawing with the progress bar
    """
    drawing = Drawing(width, height)
    
    percentage = min(100, (value / max_value) * 100) if max_value > 0 else 0
    
    # Get color based on percentage using centralized function
    fill_color = get_score_color(percentage, soft=False)
    
    # Background bar (light gray)
    bg_rect = Rect(0, 0, width, height, rx=height/2, ry=height/2)
    bg_rect.fillColor = CARD
    bg_rect.strokeColor = None
    drawing.add(bg_rect)
    
    # Progress bar (colored)
    if percentage > 0:
        progress_width = (width * percentage) / 100
        progress_rect = Rect(0, 0, progress_width, height, rx=height/2, ry=height/2)
        progress_rect.fillColor = fill_color
        progress_rect.strokeColor = None
        drawing.add(progress_rect)
    
    return drawing


def create_enhanced_cover(
    project_name: str,
    summary: str,
    version: str,
    date: str,
    score: float = None,
    grade: str = None
) -> list:
    """
    Create an enhanced professional cover page with logo and branding.
    
    Args:
        project_name: Name of the project
        summary: Project summary description
        version: APKG version
        date: Analysis date
        score: Optional architecture score (0-100)
        grade: Optional grade (A-F)
        
    Returns:
        List of ReportLab flowables for the cover page
    """
    story = []
    
    # Top banner with gradient-like background and branding
    banner = Table(
        [[Paragraph(f"<b>🏗️ APKG v{escape_html(version)}</b> · Análisis Arquitectónico Profesional", STYLE_COVER_BANNER)]],
        colWidths=[178 * mm],
    )
    banner.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), BLUE),
        ("LEFTPADDING", (0, 0), (-1, -1), 16),
        ("RIGHTPADDING", (0, 0), (-1, -1), 16),
        ("TOPPADDING", (0, 0), (-1, -1), 12),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 12),
    ]))
    story.append(banner)
    story.append(Spacer(1, 20))
    
    # Project title section
    story.append(Paragraph(escape_html(project_name), STYLE_COVER_TITLE))
    story.append(Spacer(1, 8))
    
    # Project summary
    story.append(Paragraph(escape_html(summary), STYLE_COVER_SUBTITLE))
    story.append(Spacer(1, 20))
    
    # Score visualization (if available)
    if score is not None and grade is not None:
        # Create score gauge and grade badge side by side
        score_row = Table(
            [[create_score_gauge(score, 100), '', create_grade_badge(grade, 60)]],
            colWidths=[100, 20, 60]
        )
        score_row.setStyle(TableStyle([
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ]))
        story.append(score_row)
        story.append(Spacer(1, 20))
    
    # Metadata table with professional styling
    metadata = Table(
        [
            [Paragraph("📅 Fecha de Análisis", STYLE_COVER_META_LABEL), Paragraph(escape_html(date), STYLE_COVER_META_VALUE)],
            [Paragraph("🔧 Motor de Análisis", STYLE_COVER_META_LABEL), Paragraph(f"APKG v{escape_html(version)}", STYLE_COVER_META_VALUE)],
            [Paragraph("📊 Tipo de Informe", STYLE_COVER_META_LABEL), Paragraph("Análisis Arquitectónico Completo", STYLE_COVER_META_VALUE)],
        ],
        colWidths=[60 * mm, 110 * mm],
        rowHeights=[8 * mm, 8 * mm, 8 * mm],
    )
    metadata.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), BLUE_SOFT),
        ("BACKGROUND", (1, 0), (1, -1), WHITE),
        ("GRID", (0, 0), (-1, -1), 0.5, CARD),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ]))
    story.append(metadata)
    
    return story


def enhanced_footer(canvas, doc, with_logo: bool = True) -> None:
    """
    Enhanced footer with optional logo.
    
    Args:
        canvas: ReportLab canvas
        doc: Document template
        with_logo: Whether to include APKG logo
    """
    canvas.saveState()
    
    # Footer line
    canvas.setStrokeColor(CARD)
    canvas.setLineWidth(0.5)
    canvas.line(16 * mm, 14 * mm, doc.pagesize[0] - 16 * mm, 14 * mm)
    
    # Left side: Logo + Title
    canvas.setFillColor(MID)
    canvas.setFont("Helvetica", 8)
    if with_logo:
        # Simple text logo (can be replaced with actual image)
        canvas.setFont("Helvetica-Bold", 9)
        canvas.drawString(16 * mm, 10 * mm, "🏗️ APKG")
        canvas.setFont("Helvetica", 8)
        canvas.drawString(30 * mm, 10 * mm, "· Análisis Arquitectónico")
    else:
        canvas.drawString(16 * mm, 10 * mm, "Informe APKG · Análisis de Arquitectura")
    
    # Right side: Page number
    canvas.setFont("Helvetica", 8)
    page_text = f"Página {canvas.getPageNumber()}"
    canvas.drawRightString(doc.pagesize[0] - 16 * mm, 10 * mm, page_text)
    
    canvas.restoreState()


def create_advanced_cover_v2(
    project_name: str,
    summary: str,
    version: str,
    date: str,
    score: float = None,
    grade: str = None,
    author: str = None,
    company: str = None
) -> List:
    """
    Create an advanced professional cover page with gradient effects and sophisticated design.
    
    This is an enhanced version of create_enhanced_cover with additional features:
    - Multi-color gradient background effect
    - Larger score gauge (120pt instead of 100pt)
    - Additional metadata (author, company)
    - More visual hierarchy
    
    Args:
        project_name: Name of the project
        summary: Project summary description
        version: APKG version
        date: Analysis date
        score: Optional architecture score (0-100)
        grade: Optional grade (A-F)
        author: Optional author name
        company: Optional company/organization name
        
    Returns:
        List of ReportLab flowables for the advanced cover page
    """
    story = []
    
    # Hero banner with gradient-like effect (using multiple rows with different shades)
    gradient_rows = [
        [Paragraph("", STYLE_COVER_BANNER)],
        [Paragraph("<b>🏗️ APKG</b>", STYLE_COVER_BANNER)],
        [Paragraph(f"Análisis Arquitectónico v{escape_html(version)}", STYLE_COVER_BANNER)],
    ]
    hero_banner = Table(gradient_rows, colWidths=[178 * mm], rowHeights=[4, 12, 10])
    hero_banner.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), GRADIENT_START),
        ("BACKGROUND", (0, 1), (-1, 1), GRADIENT_MID),
        ("BACKGROUND", (0, 2), (-1, 2), GRADIENT_END),
        ("LEFTPADDING", (0, 0), (-1, -1), 16),
        ("RIGHTPADDING", (0, 0), (-1, -1), 16),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    story.append(hero_banner)
    story.append(Spacer(1, 30))
    
    # Large project title with decorative line
    large_title_style = ParagraphStyle(
        'LargeCoverTitle',
        parent=STYLE_COVER_TITLE,
        fontSize=36,
        leading=42,
        spaceAfter=4,
    )
    story.append(Paragraph(escape_html(project_name), large_title_style))
    
    # Decorative line under title
    decorative_line = Table([['']], colWidths=[100 * mm], rowHeights=[2])
    decorative_line.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), BLUE),
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
    ]))
    decorative_line.hAlign = 'CENTER'
    story.append(decorative_line)
    story.append(Spacer(1, 12))
    
    # Project summary with more visual weight
    story.append(Paragraph(escape_html(summary), STYLE_COVER_SUBTITLE))
    story.append(Spacer(1, 30))
    
    # Score visualization with larger gauges (if available)
    if score is not None and grade is not None:
        score_row = Table(
            [[create_score_gauge(score, 120), '', create_grade_badge(grade, 80)]],
            colWidths=[120, 30, 80]
        )
        score_row.setStyle(TableStyle([
            ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
            ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ]))
        story.append(score_row)
        story.append(Spacer(1, 30))
    
    # Extended metadata table with more information
    metadata_rows = [
        [Paragraph("📅 Fecha de Análisis", STYLE_COVER_META_LABEL), Paragraph(escape_html(date), STYLE_COVER_META_VALUE)],
        [Paragraph("🔧 Motor de Análisis", STYLE_COVER_META_LABEL), Paragraph(f"APKG v{escape_html(version)}", STYLE_COVER_META_VALUE)],
        [Paragraph("📊 Tipo de Informe", STYLE_COVER_META_LABEL), Paragraph("Análisis Arquitectónico Completo", STYLE_COVER_META_VALUE)],
    ]
    
    # Add optional fields if provided
    if author:
        metadata_rows.append([
            Paragraph("👤 Analista", STYLE_COVER_META_LABEL), 
            Paragraph(escape_html(author), STYLE_COVER_META_VALUE)
        ])
    if company:
        metadata_rows.append([
            Paragraph("🏢 Organización", STYLE_COVER_META_LABEL), 
            Paragraph(escape_html(company), STYLE_COVER_META_VALUE)
        ])
    
    metadata = Table(
        metadata_rows,
        colWidths=[60 * mm, 110 * mm],
        rowHeights=[8 * mm] * len(metadata_rows),
    )
    metadata.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), BLUE_SOFT),
        ("BACKGROUND", (1, 0), (1, -1), WHITE),
        ("GRID", (0, 0), (-1, -1), 0.5, CARD),
        ("LEFTPADDING", (0, 0), (-1, -1), 8),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ]))
    story.append(metadata)
    
    return story


def enhanced_header(canvas, doc, title: str = "APKG Report", with_logo: bool = True) -> None:
    """
    Enhanced header with branding and title.
    
    Args:
        canvas: ReportLab canvas
        doc: Document template
        title: Header title text
        with_logo: Whether to include APKG logo
    """
    canvas.saveState()
    
    # Header line
    canvas.setStrokeColor(BLUE)
    canvas.setLineWidth(1.5)
    canvas.line(16 * mm, doc.pagesize[1] - 14 * mm, doc.pagesize[0] - 16 * mm, doc.pagesize[1] - 14 * mm)
    
    # Left side: Logo + Title
    if with_logo:
        canvas.setFillColor(BLUE)
        canvas.setFont("Helvetica-Bold", 10)
        canvas.drawString(16 * mm, doc.pagesize[1] - 11 * mm, "🏗️ APKG")
        
        canvas.setFillColor(DARK)
        canvas.setFont("Helvetica", 9)
        canvas.drawString(35 * mm, doc.pagesize[1] - 11 * mm, f"· {title}")
    else:
        canvas.setFillColor(DARK)
        canvas.setFont("Helvetica", 9)
        canvas.drawString(16 * mm, doc.pagesize[1] - 11 * mm, title)
    
    # Right side: Page number
    canvas.setFillColor(MID)
    canvas.setFont("Helvetica", 8)
    page_text = f"{canvas.getPageNumber()}"
    canvas.drawRightString(doc.pagesize[0] - 16 * mm, doc.pagesize[1] - 11 * mm, page_text)
    
    canvas.restoreState()


__all__ = [
    'create_score_gauge',
    'create_grade_badge',
    'create_metric_bar',
    'create_enhanced_cover',
    'create_advanced_cover_v2',
    'enhanced_header',
    'enhanced_footer',
]
