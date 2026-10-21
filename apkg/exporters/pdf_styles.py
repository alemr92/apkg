"""
PDF Styles - Centralized Professional Styling for PDF Reports
==============================================================

This module provides centralized styling constants and utilities for all PDF exports.
Ensures consistent branding, typography, and color schemes across all PDF reports.
"""

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT, TA_JUSTIFY
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm

from apkg.ui import THEME

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# COLOR PALETTE
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# Base colors from theme
DARK = colors.HexColor(THEME.text)  # #0f172a
MID = colors.HexColor(THEME.text_muted)  # #334155
LIGHT = colors.HexColor("#64748b")  # Lighter gray for subtle text
BG = colors.HexColor(THEME.bg)  # #f8fafc
CARD = colors.HexColor(THEME.border)  # #cbd5e1

# Soft backgrounds (for tables and cards with dark text)
BLUE_SOFT = colors.HexColor(THEME.info_soft)  # #dbeafe
GREEN_SOFT = colors.HexColor(THEME.success_soft)  # #dcfce7
AMBER_SOFT = colors.HexColor(THEME.warning_soft)  # #fef3c7
TEAL_SOFT = colors.HexColor(THEME.teal_soft)  # #ccfbf1
ROSE_SOFT = colors.HexColor(THEME.danger_soft)  # #ffe4e6
PURPLE_SOFT = colors.HexColor("#f3e8ff")  # Light purple
INDIGO_SOFT = colors.HexColor("#e0e7ff")  # Light indigo

# Strong colors (for charts, badges, highlights)
BLUE = colors.HexColor(THEME.info)  # #2563eb
GREEN = colors.HexColor(THEME.success)  # #2a9d8f
AMBER = colors.HexColor(THEME.warning)  # #d97706
TEAL = colors.HexColor(THEME.teal)  # #14b8a6
ROSE = colors.HexColor(THEME.danger)  # #e11d48
PURPLE = colors.HexColor("#7c3aed")  # Purple
INDIGO = colors.HexColor("#4f46e5")  # Indigo

# Gradient colors (for backgrounds and visual effects)
GRADIENT_START = colors.HexColor("#1e40af")  # Deep blue
GRADIENT_MID = colors.HexColor("#3b82f6")  # Medium blue
GRADIENT_END = colors.HexColor("#60a5fa")  # Light blue

# White and black
WHITE = colors.white
BLACK = colors.black


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# TYPOGRAPHY
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# Font families
FONT_SANS = 'Helvetica'
FONT_SANS_BOLD = 'Helvetica-Bold'
FONT_SANS_OBLIQUE = 'Helvetica-Oblique'
FONT_MONO = 'Courier'
FONT_MONO_BOLD = 'Courier-Bold'

# Font sizes
FONT_SIZE_TITLE = 32
FONT_SIZE_HEADING_1 = 24
FONT_SIZE_HEADING_2 = 18
FONT_SIZE_HEADING_3 = 14
FONT_SIZE_BODY = 10
FONT_SIZE_SMALL = 9
FONT_SIZE_TINY = 8
FONT_SIZE_CODE = 8

# Leading (line height)
LEADING_TITLE = 38
LEADING_HEADING_1 = 28
LEADING_HEADING_2 = 22
LEADING_HEADING_3 = 18
LEADING_BODY = 14
LEADING_SMALL = 12
LEADING_TINY = 10


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# PARAGRAPH STYLES
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# Cover page styles
STYLE_COVER_TITLE = ParagraphStyle(
    'CoverTitle',
    fontName=FONT_SANS_BOLD,
    fontSize=FONT_SIZE_TITLE,
    leading=LEADING_TITLE,
    textColor=DARK,
    alignment=TA_CENTER,
    spaceAfter=8,
)

STYLE_COVER_SUBTITLE = ParagraphStyle(
    'CoverSubtitle',
    fontName=FONT_SANS,
    fontSize=FONT_SIZE_HEADING_3,
    leading=LEADING_HEADING_3,
    textColor=MID,
    alignment=TA_CENTER,
    spaceAfter=12,
)

STYLE_COVER_BANNER = ParagraphStyle(
    'CoverBanner',
    fontName=FONT_SANS_BOLD,
    fontSize=FONT_SIZE_BODY + 2,
    leading=LEADING_BODY + 2,
    textColor=WHITE,
    alignment=TA_CENTER,
)

STYLE_COVER_META_LABEL = ParagraphStyle(
    'CoverMetaLabel',
    fontName=FONT_SANS_BOLD,
    fontSize=FONT_SIZE_SMALL,
    textColor=DARK,
)

STYLE_COVER_META_VALUE = ParagraphStyle(
    'CoverMetaValue',
    fontName=FONT_SANS,
    fontSize=FONT_SIZE_SMALL,
    textColor=MID,
)

# Heading styles
STYLE_HEADING_1 = ParagraphStyle(
    'Heading1',
    fontName=FONT_SANS_BOLD,
    fontSize=FONT_SIZE_HEADING_1,
    leading=LEADING_HEADING_1,
    textColor=DARK,
    spaceBefore=16,
    spaceAfter=12,
)

STYLE_HEADING_2 = ParagraphStyle(
    'Heading2',
    fontName=FONT_SANS_BOLD,
    fontSize=FONT_SIZE_HEADING_2,
    leading=LEADING_HEADING_2,
    textColor=DARK,
    spaceBefore=12,
    spaceAfter=8,
)

STYLE_HEADING_3 = ParagraphStyle(
    'Heading3',
    fontName=FONT_SANS_BOLD,
    fontSize=FONT_SIZE_HEADING_3,
    leading=LEADING_HEADING_3,
    textColor=DARK,
    spaceBefore=10,
    spaceAfter=6,
)

# Body text styles
STYLE_BODY = ParagraphStyle(
    'Body',
    fontName=FONT_SANS,
    fontSize=FONT_SIZE_BODY,
    leading=LEADING_BODY,
    textColor=DARK,
    alignment=TA_LEFT,
)

STYLE_BODY_CENTERED = ParagraphStyle(
    'BodyCentered',
    parent=STYLE_BODY,
    alignment=TA_CENTER,
)

STYLE_BODY_RIGHT = ParagraphStyle(
    'BodyRight',
    parent=STYLE_BODY,
    alignment=TA_RIGHT,
)

STYLE_BODY_JUSTIFIED = ParagraphStyle(
    'BodyJustified',
    parent=STYLE_BODY,
    alignment=TA_JUSTIFY,
)

# Special text styles
STYLE_SMALL = ParagraphStyle(
    'Small',
    fontName=FONT_SANS,
    fontSize=FONT_SIZE_SMALL,
    leading=LEADING_SMALL,
    textColor=MID,
)

STYLE_TINY = ParagraphStyle(
    'Tiny',
    fontName=FONT_SANS,
    fontSize=FONT_SIZE_TINY,
    leading=LEADING_TINY,
    textColor=LIGHT,
)

STYLE_CODE = ParagraphStyle(
    'Code',
    fontName=FONT_MONO,
    fontSize=FONT_SIZE_CODE,
    leading=LEADING_SMALL,
    textColor=DARK,
    leftIndent=12,
    rightIndent=12,
)

STYLE_CAPTION = ParagraphStyle(
    'Caption',
    fontName=FONT_SANS_OBLIQUE,
    fontSize=FONT_SIZE_SMALL,
    leading=LEADING_SMALL,
    textColor=MID,
    alignment=TA_CENTER,
)

STYLE_HIGHLIGHT = ParagraphStyle(
    'Highlight',
    fontName=FONT_SANS_BOLD,
    fontSize=FONT_SIZE_BODY,
    leading=LEADING_BODY,
    textColor=BLUE,
)


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# LAYOUT CONSTANTS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

# Page margins
MARGIN_TOP = 20 * mm
MARGIN_BOTTOM = 20 * mm
MARGIN_LEFT = 16 * mm
MARGIN_RIGHT = 16 * mm

# Spacing
SPACER_SMALL = 6
SPACER_MEDIUM = 12
SPACER_LARGE = 20
SPACER_XLARGE = 30

# Table padding
TABLE_PADDING_SMALL = 4
TABLE_PADDING_MEDIUM = 6
TABLE_PADDING_LARGE = 8

# Border widths
BORDER_THIN = 0.5
BORDER_MEDIUM = 1.0
BORDER_THICK = 2.0


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# UTILITY FUNCTIONS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def get_score_color(score: float, soft: bool = False) -> colors.Color:
    """
    Get color based on score (0-100).
    
    Args:
        score: Score value (0-100)
        soft: If True, return soft background color; otherwise return strong color
        
    Returns:
        ReportLab Color object
    """
    if score >= 85:
        return GREEN_SOFT if soft else GREEN
    elif score >= 70:
        return TEAL_SOFT if soft else TEAL
    elif score >= 55:
        return AMBER_SOFT if soft else AMBER
    else:
        return ROSE_SOFT if soft else ROSE


def get_grade_color(grade: str, soft: bool = False) -> colors.Color:
    """
    Get color based on letter grade.
    
    Args:
        grade: Letter grade (A, B, C, D, F)
        soft: If True, return soft background color; otherwise return strong color
        
    Returns:
        ReportLab Color object
    """
    grade_map = {
        'A': (GREEN_SOFT, GREEN),
        'B': (TEAL_SOFT, TEAL),
        'C': (AMBER_SOFT, AMBER),
        'D': (ROSE_SOFT, ROSE),
        'F': (ROSE_SOFT, ROSE),
    }
    colors_tuple = grade_map.get(grade.upper(), (CARD, DARK))
    return colors_tuple[0] if soft else colors_tuple[1]


def get_severity_color(severity: str, soft: bool = False) -> colors.Color:
    """
    Get color based on severity level.
    
    Args:
        severity: Severity level (critical, high, medium, low, info)
        soft: If True, return soft background color; otherwise return strong color
        
    Returns:
        ReportLab Color object
    """
    severity_map = {
        'critical': (ROSE_SOFT, ROSE),
        'high': (AMBER_SOFT, AMBER),
        'medium': (AMBER_SOFT, AMBER),
        'low': (TEAL_SOFT, TEAL),
        'info': (BLUE_SOFT, BLUE),
    }
    colors_tuple = severity_map.get(severity.lower(), (CARD, DARK))
    return colors_tuple[0] if soft else colors_tuple[1]


def escape_html(value: str) -> str:
    """
    Escape HTML entities for safe use in Paragraphs.
    
    Args:
        value: String to escape
        
    Returns:
        Escaped string
    """
    return str(value).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


__all__ = [
    # Colors
    'DARK', 'MID', 'LIGHT', 'BG', 'CARD', 'WHITE', 'BLACK',
    'BLUE_SOFT', 'GREEN_SOFT', 'AMBER_SOFT', 'TEAL_SOFT', 'ROSE_SOFT', 'PURPLE_SOFT', 'INDIGO_SOFT',
    'BLUE', 'GREEN', 'AMBER', 'TEAL', 'ROSE', 'PURPLE', 'INDIGO',
    'GRADIENT_START', 'GRADIENT_MID', 'GRADIENT_END',
    
    # Typography
    'FONT_SANS', 'FONT_SANS_BOLD', 'FONT_SANS_OBLIQUE', 'FONT_MONO', 'FONT_MONO_BOLD',
    'FONT_SIZE_TITLE', 'FONT_SIZE_HEADING_1', 'FONT_SIZE_HEADING_2', 'FONT_SIZE_HEADING_3',
    'FONT_SIZE_BODY', 'FONT_SIZE_SMALL', 'FONT_SIZE_TINY', 'FONT_SIZE_CODE',
    
    # Styles
    'STYLE_COVER_TITLE', 'STYLE_COVER_SUBTITLE', 'STYLE_COVER_BANNER',
    'STYLE_COVER_META_LABEL', 'STYLE_COVER_META_VALUE',
    'STYLE_HEADING_1', 'STYLE_HEADING_2', 'STYLE_HEADING_3',
    'STYLE_BODY', 'STYLE_BODY_CENTERED', 'STYLE_BODY_RIGHT', 'STYLE_BODY_JUSTIFIED',
    'STYLE_SMALL', 'STYLE_TINY', 'STYLE_CODE', 'STYLE_CAPTION', 'STYLE_HIGHLIGHT',
    
    # Layout
    'MARGIN_TOP', 'MARGIN_BOTTOM', 'MARGIN_LEFT', 'MARGIN_RIGHT',
    'SPACER_SMALL', 'SPACER_MEDIUM', 'SPACER_LARGE', 'SPACER_XLARGE',
    'TABLE_PADDING_SMALL', 'TABLE_PADDING_MEDIUM', 'TABLE_PADDING_LARGE',
    'BORDER_THIN', 'BORDER_MEDIUM', 'BORDER_THICK',
    
    # Utilities
    'get_score_color', 'get_grade_color', 'get_severity_color', 'escape_html',
]
