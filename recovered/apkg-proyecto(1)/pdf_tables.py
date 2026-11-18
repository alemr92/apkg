"""
PDF Professional Tables - Enhanced Table Styling for PDF Reports
=================================================================

This module provides professional table styling utilities for PDF exports:
- Modern table styles with subtle borders
- Alternating row colors
- Header styling with gradients
- Icon support inline
- Responsive column widths
- Category-specific color schemes
"""

from reportlab.platypus import Table, TableStyle
from reportlab.lib import colors
from reportlab.lib.units import mm
from typing import List, Optional, Tuple

from .pdf_styles import (
    DARK, MID, LIGHT, CARD, WHITE,
    BLUE_SOFT, GREEN_SOFT, AMBER_SOFT, TEAL_SOFT, ROSE_SOFT,
    BLUE, GREEN, AMBER, TEAL, ROSE,
    BORDER_THIN, BORDER_MEDIUM,
    TABLE_PADDING_SMALL, TABLE_PADDING_MEDIUM, TABLE_PADDING_LARGE,
)


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# TABLE STYLE PRESETS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def create_basic_table_style() -> TableStyle:
    """
    Create a basic professional table style.
    
    Features:
    - Header row with blue background
    - Alternating row colors (white/light gray)
    - Subtle borders
    - Proper padding
    
    Returns:
        TableStyle object ready to apply to a Table
    """
    return TableStyle([
        # Header row
        ("BACKGROUND", (0, 0), (-1, 0), BLUE),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("ALIGN", (0, 0), (-1, 0), "LEFT"),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 0), 10),
        ("BOTTOMPADDING", (0, 0), (-1, 0), TABLE_PADDING_LARGE),
        ("TOPPADDING", (0, 0), (-1, 0), TABLE_PADDING_LARGE),
        
        # Data rows
        ("BACKGROUND", (0, 1), (-1, -1), WHITE),
        ("ALIGN", (0, 1), (-1, -1), "LEFT"),
        ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 1), (-1, -1), 9),
        ("TEXTCOLOR", (0, 1), (-1, -1), DARK),
        
        # Alternating rows
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, BLUE_SOFT]),
        
        # Borders
        ("GRID", (0, 0), (-1, -1), BORDER_THIN, CARD),
        ("BOX", (0, 0), (-1, -1), BORDER_MEDIUM, BLUE),
        
        # Padding
        ("LEFTPADDING", (0, 0), (-1, -1), TABLE_PADDING_MEDIUM),
        ("RIGHTPADDING", (0, 0), (-1, -1), TABLE_PADDING_MEDIUM),
        ("TOPPADDING", (0, 1), (-1, -1), TABLE_PADDING_SMALL),
        ("BOTTOMPADDING", (0, 1), (-1, -1), TABLE_PADDING_SMALL),
        
        # Alignment
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ])


def create_metric_table_style() -> TableStyle:
    """
    Create a table style optimized for metrics and scores.
    
    Features:
    - Green header for positive metrics
    - Right-aligned numeric columns
    - Bold values
    
    Returns:
        TableStyle object for metric tables
    """
    return TableStyle([
        # Header
        ("BACKGROUND", (0, 0), (-1, 0), GREEN),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("ALIGN", (0, 0), (0, 0), "LEFT"),
        ("ALIGN", (1, 0), (-1, 0), "CENTER"),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 0), 10),
        ("BOTTOMPADDING", (0, 0), (-1, 0), TABLE_PADDING_LARGE),
        ("TOPPADDING", (0, 0), (-1, 0), TABLE_PADDING_LARGE),
        
        # Data rows - labels
        ("BACKGROUND", (0, 1), (0, -1), BLUE_SOFT),
        ("ALIGN", (0, 1), (0, -1), "LEFT"),
        ("FONTNAME", (0, 1), (0, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 1), (0, -1), 9),
        ("TEXTCOLOR", (0, 1), (0, -1), DARK),
        
        # Data rows - values
        ("BACKGROUND", (1, 1), (-1, -1), WHITE),
        ("ALIGN", (1, 1), (-1, -1), "CENTER"),
        ("FONTNAME", (1, 1), (-1, -1), "Helvetica"),
        ("FONTSIZE", (1, 1), (-1, -1), 9),
        ("TEXTCOLOR", (1, 1), (-1, -1), DARK),
        
        # Borders
        ("GRID", (0, 0), (-1, -1), BORDER_THIN, CARD),
        ("BOX", (0, 0), (-1, -1), BORDER_MEDIUM, GREEN),
        
        # Padding
        ("LEFTPADDING", (0, 0), (-1, -1), TABLE_PADDING_MEDIUM),
        ("RIGHTPADDING", (0, 0), (-1, -1), TABLE_PADDING_MEDIUM),
        ("TOPPADDING", (0, 1), (-1, -1), TABLE_PADDING_SMALL),
        ("BOTTOMPADDING", (0, 1), (-1, -1), TABLE_PADDING_SMALL),
        
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ])


def create_warning_table_style() -> TableStyle:
    """
    Create a table style for warnings, issues, or smells.
    
    Features:
    - Amber/orange header
    - Emphasis on severity
    
    Returns:
        TableStyle object for warning tables
    """
    return TableStyle([
        # Header
        ("BACKGROUND", (0, 0), (-1, 0), AMBER),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("ALIGN", (0, 0), (-1, 0), "LEFT"),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 0), 10),
        ("BOTTOMPADDING", (0, 0), (-1, 0), TABLE_PADDING_LARGE),
        ("TOPPADDING", (0, 0), (-1, 0), TABLE_PADDING_LARGE),
        
        # Data rows
        ("BACKGROUND", (0, 1), (-1, -1), WHITE),
        ("ALIGN", (0, 1), (-1, -1), "LEFT"),
        ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 1), (-1, -1), 9),
        ("TEXTCOLOR", (0, 1), (-1, -1), DARK),
        
        # Alternating rows
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, AMBER_SOFT]),
        
        # Borders
        ("GRID", (0, 0), (-1, -1), BORDER_THIN, CARD),
        ("BOX", (0, 0), (-1, -1), BORDER_MEDIUM, AMBER),
        
        # Padding
        ("LEFTPADDING", (0, 0), (-1, -1), TABLE_PADDING_MEDIUM),
        ("RIGHTPADDING", (0, 0), (-1, -1), TABLE_PADDING_MEDIUM),
        ("TOPPADDING", (0, 1), (-1, -1), TABLE_PADDING_SMALL),
        ("BOTTOMPADDING", (0, 1), (-1, -1), TABLE_PADDING_SMALL),
        
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ])


def create_error_table_style() -> TableStyle:
    """
    Create a table style for errors or critical issues.
    
    Features:
    - Red header for critical items
    - Strong visual emphasis
    
    Returns:
        TableStyle object for error tables
    """
    return TableStyle([
        # Header
        ("BACKGROUND", (0, 0), (-1, 0), ROSE),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("ALIGN", (0, 0), (-1, 0), "LEFT"),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 0), 10),
        ("BOTTOMPADDING", (0, 0), (-1, 0), TABLE_PADDING_LARGE),
        ("TOPPADDING", (0, 0), (-1, 0), TABLE_PADDING_LARGE),
        
        # Data rows
        ("BACKGROUND", (0, 1), (-1, -1), WHITE),
        ("ALIGN", (0, 1), (-1, -1), "LEFT"),
        ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 1), (-1, -1), 9),
        ("TEXTCOLOR", (0, 1), (-1, -1), DARK),
        
        # Alternating rows
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, ROSE_SOFT]),
        
        # Borders
        ("GRID", (0, 0), (-1, -1), BORDER_THIN, CARD),
        ("BOX", (0, 0), (-1, -1), BORDER_MEDIUM, ROSE),
        
        # Padding
        ("LEFTPADDING", (0, 0), (-1, -1), TABLE_PADDING_MEDIUM),
        ("RIGHTPADDING", (0, 0), (-1, -1), TABLE_PADDING_MEDIUM),
        ("TOPPADDING", (0, 1), (-1, -1), TABLE_PADDING_SMALL),
        ("BOTTOMPADDING", (0, 1), (-1, -1), TABLE_PADDING_SMALL),
        
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ])


def create_compact_table_style() -> TableStyle:
    """
    Create a compact table style for dense data.
    
    Features:
    - Minimal padding
    - Subtle colors
    - Good for large tables
    
    Returns:
        TableStyle object for compact tables
    """
    return TableStyle([
        # Header
        ("BACKGROUND", (0, 0), (-1, 0), TEAL),
        ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
        ("ALIGN", (0, 0), (-1, 0), "LEFT"),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, 0), 9),
        ("BOTTOMPADDING", (0, 0), (-1, 0), TABLE_PADDING_SMALL),
        ("TOPPADDING", (0, 0), (-1, 0), TABLE_PADDING_SMALL),
        
        # Data rows
        ("BACKGROUND", (0, 1), (-1, -1), WHITE),
        ("ALIGN", (0, 1), (-1, -1), "LEFT"),
        ("FONTNAME", (0, 1), (-1, -1), "Helvetica"),
        ("FONTSIZE", (0, 1), (-1, -1), 8),
        ("TEXTCOLOR", (0, 1), (-1, -1), DARK),
        
        # Alternating rows
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [WHITE, TEAL_SOFT]),
        
        # Borders
        ("GRID", (0, 0), (-1, -1), BORDER_THIN, CARD),
        
        # Minimal padding
        ("LEFTPADDING", (0, 0), (-1, -1), TABLE_PADDING_SMALL),
        ("RIGHTPADDING", (0, 0), (-1, -1), TABLE_PADDING_SMALL),
        ("TOPPADDING", (0, 1), (-1, -1), 2),
        ("BOTTOMPADDING", (0, 1), (-1, -1), 2),
        
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ])


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# TABLE FACTORY FUNCTIONS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def create_professional_table(
    data: List[List[str]],
    col_widths: Optional[List[float]] = None,
    style_type: str = "basic",
    repeat_header: bool = True
) -> Table:
    """
    Create a professional table with predefined styling.
    
    Args:
        data: 2D list with header row first, then data rows
        col_widths: Optional list of column widths in mm
        style_type: Style preset ("basic", "metric", "warning", "error", "compact")
        repeat_header: Whether to repeat header on page breaks
        
    Returns:
        Styled Table object ready to add to story
    """
    if not data or not data[0]:
        return Table([[""]])
    
    # Convert col_widths from mm to points if provided
    if col_widths:
        col_widths_pts = [w * mm for w in col_widths]
    else:
        col_widths_pts = None
    
    # Create table
    table = Table(data, colWidths=col_widths_pts, repeatRows=1 if repeat_header else 0)
    
    # Apply style based on type
    style_map = {
        "basic": create_basic_table_style(),
        "metric": create_metric_table_style(),
        "warning": create_warning_table_style(),
        "error": create_error_table_style(),
        "compact": create_compact_table_style(),
    }
    
    style = style_map.get(style_type, create_basic_table_style())
    table.setStyle(style)
    
    return table


def create_key_value_table(
    pairs: List[Tuple[str, str]],
    col_widths: Optional[List[float]] = None,
    header_color: colors.Color = None
) -> Table:
    """
    Create a key-value pair table (2 columns).
    
    Args:
        pairs: List of (key, value) tuples
        col_widths: Optional [key_width, value_width] in mm
        header_color: Optional color for key column background
        
    Returns:
        Styled Table object
    """
    if not pairs:
        return Table([[""]])
    
    # Convert to table data
    data = [[key, value] for key, value in pairs]
    
    # Default widths if not provided
    if not col_widths:
        col_widths = [60, 110]  # mm
    
    col_widths_pts = [w * mm for w in col_widths]
    
    # Create table
    table = Table(data, colWidths=col_widths_pts)
    
    # Custom style for key-value
    if header_color is None:
        header_color = BLUE_SOFT
    
    style = TableStyle([
        # Key column
        ("BACKGROUND", (0, 0), (0, -1), header_color),
        ("ALIGN", (0, 0), (0, -1), "LEFT"),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (0, -1), 9),
        ("TEXTCOLOR", (0, 0), (0, -1), DARK),
        
        # Value column
        ("BACKGROUND", (1, 0), (1, -1), WHITE),
        ("ALIGN", (1, 0), (1, -1), "LEFT"),
        ("FONTNAME", (1, 0), (1, -1), "Helvetica"),
        ("FONTSIZE", (1, 0), (1, -1), 9),
        ("TEXTCOLOR", (1, 0), (1, -1), DARK),
        
        # Borders
        ("GRID", (0, 0), (-1, -1), BORDER_THIN, CARD),
        
        # Padding
        ("LEFTPADDING", (0, 0), (-1, -1), TABLE_PADDING_MEDIUM),
        ("RIGHTPADDING", (0, 0), (-1, -1), TABLE_PADDING_MEDIUM),
        ("TOPPADDING", (0, 0), (-1, -1), TABLE_PADDING_SMALL),
        ("BOTTOMPADDING", (0, 0), (-1, -1), TABLE_PADDING_SMALL),
        
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ])
    
    table.setStyle(style)
    return table


__all__ = [
    'create_basic_table_style',
    'create_metric_table_style',
    'create_warning_table_style',
    'create_error_table_style',
    'create_compact_table_style',
    'create_professional_table',
    'create_key_value_table',
]
