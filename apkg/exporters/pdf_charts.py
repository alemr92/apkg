"""
PDF Charts - Advanced Chart Components for PDF Reports
=======================================================

This module provides advanced chart visualizations for PDF exports:
- Radar/Spider charts (complexity analysis)
- Trend line charts (evolution over time)
- Heatmaps (hotspot visualization)
- Bar charts (comparative metrics)
- Pie charts (distribution analysis)
"""

from reportlab.graphics.charts.barcharts import VerticalBarChart, HorizontalBarChart
from reportlab.graphics.charts.linecharts import HorizontalLineChart
from reportlab.graphics.charts.piecharts import Pie
from reportlab.graphics.charts.spider import SpiderChart
from reportlab.graphics.shapes import Drawing, Circle, Rect, Line, String, Polygon
from reportlab.lib import colors
from reportlab.lib.units import mm
from typing import List, Tuple, Optional

from .pdf_styles import (
    BLUE, GREEN, AMBER, TEAL, ROSE, PURPLE, INDIGO,
    BLUE_SOFT, GREEN_SOFT, AMBER_SOFT, TEAL_SOFT, ROSE_SOFT,
    DARK, MID, LIGHT, CARD, WHITE,
    get_score_color,
)


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# RADAR / SPIDER CHARTS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def create_complexity_radar(
    maintainability: float,
    coupling: float,
    complexity: float,
    modularity: float,
    testability: float,
    size: int = 150
) -> Drawing:
    """
    Create a radar/spider chart for architecture quality metrics.
    
    Args:
        maintainability: Maintainability score (0-100)
        coupling: Coupling score (0-100, inverted - lower is better)
        complexity: Complexity score (0-100, inverted - lower is better)
        modularity: Modularity score (0-100)
        testability: Testability score (0-100)
        size: Size of the chart in points
        
    Returns:
        ReportLab Drawing with the radar chart
    """
    drawing = Drawing(size, size)
    
    # Use SpiderChart from reportlab
    chart = SpiderChart()
    chart.x = 20
    chart.y = 20
    chart.width = size - 40
    chart.height = size - 40
    
    # Data (normalize to 0-100 scale)
    chart.data = [[
        maintainability,
        100 - coupling,  # Invert coupling (lower is better)
        100 - complexity,  # Invert complexity (lower is better)
        modularity,
        testability,
    ]]
    
    # Labels
    chart.labels = [
        'Maintainability',
        'Low Coupling',
        'Low Complexity',
        'Modularity',
        'Testability',
    ]
    
    # Styling
    chart.strands[0].fillColor = colors.Color(0.145, 0.388, 0.922, alpha=0.3)  # BLUE with transparency
    chart.strands[0].strokeColor = BLUE
    chart.strands[0].strokeWidth = 2
    
    # Spider web styling
    chart.spokes.strokeColor = CARD
    chart.spokes.strokeWidth = 1
    chart.spokeLabels.fontName = 'Helvetica'
    chart.spokeLabels.fontSize = 8
    chart.spokeLabels.fillColor = DARK
    
    # Strand labels (values)
    chart.strandLabels.fontName = 'Helvetica-Bold'
    chart.strandLabels.fontSize = 7
    chart.strandLabels.fillColor = BLUE
    
    drawing.add(chart)
    
    return drawing


def create_simple_radar(
    values: List[float],
    labels: List[str],
    size: int = 150,
    fill_color: colors.Color = None,
    stroke_color: colors.Color = None
) -> Drawing:
    """
    Create a simple custom radar chart (alternative to SpiderChart).
    
    Args:
        values: List of values (0-100 scale)
        labels: List of labels for each axis
        size: Size of the chart in points
        fill_color: Fill color for the polygon
        stroke_color: Stroke color for the polygon
        
    Returns:
        ReportLab Drawing with the radar chart
    """
    if fill_color is None:
        fill_color = colors.Color(0.145, 0.388, 0.922, alpha=0.3)
    if stroke_color is None:
        stroke_color = BLUE
    
    drawing = Drawing(size, size)
    
    center_x = size / 2
    center_y = size / 2
    radius = (size / 2) - 25
    
    num_axes = len(values)
    if num_axes < 3:
        # Need at least 3 axes for radar chart
        return drawing
    
    import math
    angle_step = 360 / num_axes
    
    # Draw background circles (grid)
    for i in range(5, 0, -1):
        grid_radius = radius * (i / 5)
        circle = Circle(center_x, center_y, grid_radius)
        circle.fillColor = None
        circle.strokeColor = CARD
        circle.strokeWidth = 0.5
        drawing.add(circle)
    
    # Draw axes
    for i in range(num_axes):
        angle_rad = math.radians(90 - i * angle_step)
        end_x = center_x + radius * math.cos(angle_rad)
        end_y = center_y + radius * math.sin(angle_rad)
        
        line = Line(center_x, center_y, end_x, end_y)
        line.strokeColor = CARD
        line.strokeWidth = 0.5
        drawing.add(line)
        
        # Add labels
        label_distance = radius + 12
        label_x = center_x + label_distance * math.cos(angle_rad)
        label_y = center_y + label_distance * math.sin(angle_rad)
        
        label = String(label_x, label_y, labels[i] if i < len(labels) else f"Axis {i+1}", textAnchor='middle')
        label.fontSize = 7
        label.fontName = 'Helvetica'
        label.fillColor = DARK
        drawing.add(label)
    
    # Draw data polygon
    points = []
    for i in range(num_axes):
        angle_rad = math.radians(90 - i * angle_step)
        value_normalized = min(100, max(0, values[i])) / 100
        point_radius = radius * value_normalized
        point_x = center_x + point_radius * math.cos(angle_rad)
        point_y = center_y + point_radius * math.sin(angle_rad)
        points.extend([point_x, point_y])
    
    polygon = Polygon(points)
    polygon.fillColor = fill_color
    polygon.strokeColor = stroke_color
    polygon.strokeWidth = 2
    drawing.add(polygon)
    
    return drawing


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# TREND LINE CHARTS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def create_trend_chart(
    data: List[Tuple[str, float]],
    width: int = 150,
    height: int = 80,
    y_min: float = 0,
    y_max: float = 100,
    line_color: colors.Color = None
) -> Drawing:
    """
    Create a trend line chart showing evolution over time.
    
    Args:
        data: List of (label, value) tuples
        width: Width of the chart in points
        height: Height of the chart in points
        y_min: Minimum Y axis value
        y_max: Maximum Y axis value
        line_color: Color for the trend line
        
    Returns:
        ReportLab Drawing with the trend chart
    """
    if line_color is None:
        line_color = BLUE
    
    drawing = Drawing(width, height)
    
    if len(data) < 2:
        # Need at least 2 points for a line chart
        return drawing
    
    chart = HorizontalLineChart()
    chart.x = 20
    chart.y = 15
    chart.width = width - 40
    chart.height = height - 30
    
    # Extract values and labels
    labels = [item[0] for item in data]
    values = [item[1] for item in data]
    
    # Data
    chart.data = [values]
    
    # X-axis (category labels)
    chart.categoryAxis.labels.boxAnchor = 'n'
    chart.categoryAxis.labels.angle = 45
    chart.categoryAxis.labels.fontSize = 6
    chart.categoryAxis.labels.fillColor = MID
    chart.categoryAxis.categoryNames = labels
    
    # Y-axis (value range)
    chart.valueAxis.valueMin = y_min
    chart.valueAxis.valueMax = y_max
    chart.valueAxis.labels.fontSize = 6
    chart.valueAxis.labels.fillColor = MID
    
    # Line styling
    chart.lines[0].strokeColor = line_color
    chart.lines[0].strokeWidth = 2
    chart.lines[0].symbol = None  # No markers on points
    
    # Grid
    chart.valueAxis.gridStart = chart.x
    chart.valueAxis.gridEnd = chart.x + chart.width
    chart.valueAxis.gridStrokeColor = CARD
    chart.valueAxis.gridStrokeWidth = 0.5
    
    drawing.add(chart)
    
    return drawing


def create_multi_trend_chart(
    datasets: List[Tuple[str, List[Tuple[str, float]], colors.Color]],
    width: int = 150,
    height: int = 80,
    y_min: float = 0,
    y_max: float = 100
) -> Drawing:
    """
    Create a trend line chart with multiple series.
    
    Args:
        datasets: List of (series_name, data, color) tuples
        width: Width of the chart in points
        height: Height of the chart in points
        y_min: Minimum Y axis value
        y_max: Maximum Y axis value
        
    Returns:
        ReportLab Drawing with the multi-trend chart
    """
    drawing = Drawing(width, height)
    
    if not datasets or len(datasets[0][1]) < 2:
        return drawing
    
    chart = HorizontalLineChart()
    chart.x = 20
    chart.y = 15
    chart.width = width - 40
    chart.height = height - 30
    
    # Extract first dataset for labels
    labels = [item[0] for item in datasets[0][1]]
    
    # Extract all values
    all_values = []
    colors_list = []
    for series_name, data, color in datasets:
        values = [item[1] for item in data]
        all_values.append(values)
        colors_list.append(color)
    
    # Data
    chart.data = all_values
    
    # X-axis
    chart.categoryAxis.labels.boxAnchor = 'n'
    chart.categoryAxis.labels.angle = 45
    chart.categoryAxis.labels.fontSize = 6
    chart.categoryAxis.labels.fillColor = MID
    chart.categoryAxis.categoryNames = labels
    
    # Y-axis
    chart.valueAxis.valueMin = y_min
    chart.valueAxis.valueMax = y_max
    chart.valueAxis.labels.fontSize = 6
    chart.valueAxis.labels.fillColor = MID
    
    # Line styling for each series
    for i, color in enumerate(colors_list):
        chart.lines[i].strokeColor = color
        chart.lines[i].strokeWidth = 2
        chart.lines[i].symbol = None
    
    # Grid
    chart.valueAxis.gridStart = chart.x
    chart.valueAxis.gridEnd = chart.x + chart.width
    chart.valueAxis.gridStrokeColor = CARD
    chart.valueAxis.gridStrokeWidth = 0.5
    
    drawing.add(chart)
    
    return drawing


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# HEATMAPS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def create_heatmap(
    data: List[List[float]],
    row_labels: List[str],
    col_labels: List[str],
    width: int = 150,
    height: int = 100,
    min_value: float = 0,
    max_value: float = 100
) -> Drawing:
    """
    Create a heatmap visualization.
    
    Args:
        data: 2D list of values
        row_labels: Labels for rows
        col_labels: Labels for columns
        width: Width of the chart in points
        height: Height of the chart in points
        min_value: Minimum value for color scale
        max_value: Maximum value for color scale
        
    Returns:
        ReportLab Drawing with the heatmap
    """
    drawing = Drawing(width, height)
    
    if not data or not data[0]:
        return drawing
    
    rows = len(data)
    cols = len(data[0])
    
    # Calculate cell size
    label_width = 40
    label_height = 20
    grid_width = width - label_width - 10
    grid_height = height - label_height - 10
    
    cell_width = grid_width / cols
    cell_height = grid_height / rows
    
    # Draw cells
    for i, row in enumerate(data):
        for j, value in enumerate(row):
            # Normalize value to 0-1 range
            normalized = (value - min_value) / (max_value - min_value) if max_value > min_value else 0
            normalized = min(1, max(0, normalized))
            
            # Get color based on value
            if normalized >= 0.85:
                cell_color = GREEN_SOFT
            elif normalized >= 0.70:
                cell_color = TEAL_SOFT
            elif normalized >= 0.55:
                cell_color = AMBER_SOFT
            else:
                cell_color = ROSE_SOFT
            
            # Draw cell
            x = label_width + j * cell_width
            y = height - label_height - (i + 1) * cell_height
            
            rect = Rect(x, y, cell_width, cell_height)
            rect.fillColor = cell_color
            rect.strokeColor = WHITE
            rect.strokeWidth = 1
            drawing.add(rect)
            
            # Draw value text
            text = String(x + cell_width/2, y + cell_height/2 - 2, f"{int(value)}", textAnchor='middle')
            text.fontSize = 7
            text.fontName = 'Helvetica-Bold'
            text.fillColor = DARK
            drawing.add(text)
    
    # Draw row labels
    for i, label in enumerate(row_labels):
        y = height - label_height - (i + 0.5) * cell_height
        text = String(label_width - 5, y - 2, label, textAnchor='end')
        text.fontSize = 7
        text.fontName = 'Helvetica'
        text.fillColor = DARK
        drawing.add(text)
    
    # Draw column labels
    for j, label in enumerate(col_labels):
        x = label_width + (j + 0.5) * cell_width
        y = height - label_height + 5
        text = String(x, y, label, textAnchor='middle')
        text.fontSize = 7
        text.fontName = 'Helvetica'
        text.fillColor = DARK
        drawing.add(text)
    
    return drawing


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# BAR CHARTS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def create_vertical_bar_chart(
    data: List[Tuple[str, float]],
    width: int = 150,
    height: int = 80,
    y_max: float = None,
    bar_colors: List[colors.Color] = None
) -> Drawing:
    """
    Create a vertical bar chart.
    
    Args:
        data: List of (label, value) tuples
        width: Width of the chart in points
        height: Height of the chart in points
        y_max: Maximum Y axis value (auto-calculated if None)
        bar_colors: List of colors for bars (uses default if None)
        
    Returns:
        ReportLab Drawing with the bar chart
    """
    drawing = Drawing(width, height)
    
    if not data:
        return drawing
    
    chart = VerticalBarChart()
    chart.x = 20
    chart.y = 15
    chart.width = width - 40
    chart.height = height - 30
    
    # Extract labels and values
    labels = [item[0] for item in data]
    values = [item[1] for item in data]
    
    # Data
    chart.data = [values]
    
    # X-axis
    chart.categoryAxis.labels.boxAnchor = 'n'
    chart.categoryAxis.labels.angle = 45
    chart.categoryAxis.labels.fontSize = 6
    chart.categoryAxis.labels.fillColor = MID
    chart.categoryAxis.categoryNames = labels
    
    # Y-axis
    if y_max is None:
        y_max = max(values) * 1.1 if values else 100
    chart.valueAxis.valueMin = 0
    chart.valueAxis.valueMax = y_max
    chart.valueAxis.labels.fontSize = 6
    chart.valueAxis.labels.fillColor = MID
    
    # Bar colors
    if bar_colors is None:
        bar_colors = [BLUE, TEAL, GREEN, AMBER, ROSE, PURPLE, INDIGO]
    
    # Set bar color for the series (all bars same color for single series)
    chart.bars[0].fillColor = bar_colors[0]
    
    # Grid
    chart.valueAxis.gridStart = chart.x
    chart.valueAxis.gridEnd = chart.x + chart.width
    chart.valueAxis.gridStrokeColor = CARD
    chart.valueAxis.gridStrokeWidth = 0.5
    
    drawing.add(chart)
    
    return drawing


def create_horizontal_bar_chart(
    data: List[Tuple[str, float]],
    width: int = 150,
    height: int = 80,
    x_max: float = None,
    bar_colors: List[colors.Color] = None
) -> Drawing:
    """
    Create a horizontal bar chart.
    
    Args:
        data: List of (label, value) tuples
        width: Width of the chart in points
        height: Height of the chart in points
        x_max: Maximum X axis value (auto-calculated if None)
        bar_colors: List of colors for bars (uses default if None)
        
    Returns:
        ReportLab Drawing with the bar chart
    """
    drawing = Drawing(width, height)
    
    if not data:
        return drawing
    
    chart = HorizontalBarChart()
    chart.x = 40
    chart.y = 15
    chart.width = width - 60
    chart.height = height - 30
    
    # Extract labels and values
    labels = [item[0] for item in data]
    values = [item[1] for item in data]
    
    # Data
    chart.data = [values]
    
    # Y-axis (categories)
    chart.categoryAxis.labels.fontSize = 6
    chart.categoryAxis.labels.fillColor = MID
    chart.categoryAxis.categoryNames = labels
    
    # X-axis (values)
    if x_max is None:
        x_max = max(values) * 1.1 if values else 100
    chart.valueAxis.valueMin = 0
    chart.valueAxis.valueMax = x_max
    chart.valueAxis.labels.fontSize = 6
    chart.valueAxis.labels.fillColor = MID
    
    # Bar colors
    if bar_colors is None:
        bar_colors = [BLUE, TEAL, GREEN, AMBER, ROSE, PURPLE, INDIGO]
    
    # Set bar color for the series (all bars same color for single series)
    chart.bars[0].fillColor = bar_colors[0]
    
    # Grid
    chart.valueAxis.gridStart = chart.y
    chart.valueAxis.gridEnd = chart.y + chart.height
    chart.valueAxis.gridStrokeColor = CARD
    chart.valueAxis.gridStrokeWidth = 0.5
    
    drawing.add(chart)
    
    return drawing


# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# PIE CHARTS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

def create_pie_chart(
    data: List[Tuple[str, float]],
    size: int = 100,
    colors_list: List[colors.Color] = None
) -> Drawing:
    """
    Create a pie chart.
    
    Args:
        data: List of (label, value) tuples
        size: Diameter of the pie chart in points
        colors_list: List of colors for slices (uses default if None)
        
    Returns:
        ReportLab Drawing with the pie chart
    """
    drawing = Drawing(size, size)
    
    if not data:
        return drawing
    
    pie = Pie()
    pie.x = 10
    pie.y = 10
    pie.width = size - 20
    pie.height = size - 20
    
    # Extract values
    values = [item[1] for item in data]
    labels = [item[0] for item in data]
    
    pie.data = values
    pie.labels = labels
    
    # Colors
    if colors_list is None:
        colors_list = [BLUE, TEAL, GREEN, AMBER, ROSE, PURPLE, INDIGO]
    
    for i in range(len(values)):
        pie.slices[i].fillColor = colors_list[i % len(colors_list)]
        pie.slices[i].strokeColor = WHITE
        pie.slices[i].strokeWidth = 1
    
    # Label styling
    pie.slices.fontSize = 7
    pie.slices.fontName = 'Helvetica'
    pie.slices.fontColor = DARK
    
    drawing.add(pie)
    
    return drawing


__all__ = [
    'create_complexity_radar',
    'create_simple_radar',
    'create_trend_chart',
    'create_multi_trend_chart',
    'create_heatmap',
    'create_vertical_bar_chart',
    'create_horizontal_bar_chart',
    'create_pie_chart',
]
