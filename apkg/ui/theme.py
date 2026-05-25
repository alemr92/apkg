from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class VisualTheme:
    bg: str = "#f8fafc"
    background_soft: str = "#f1f5f9"
    surface: str = "#ffffff"
    surface_alt: str = "#eff6ff"
    text: str = "#0f172a"
    text_muted: str = "#334155"
    border: str = "#cbd5e1"
    accent: str = "#0b4f6c"
    accent_soft: str = "#dbeafe"
    success: str = "#2a9d8f"
    success_soft: str = "#dcfce7"
    warning: str = "#d97706"
    warning_soft: str = "#fef3c7"
    info: str = "#2563eb"
    info_soft: str = "#dbeafe"
    teal: str = "#14b8a6"
    teal_soft: str = "#ccfbf1"
    highlight: str = "#f4a261"
    highlight_soft: str = "#ffedd5"
    danger: str = "#e11d48"
    danger_soft: str = "#ffe4e6"
    hero_start: str = "rgba(7,22,34,0.96)"
    hero_end: str = "rgba(20,68,92,0.92)"


THEME = VisualTheme()


ENTITY_TONES = {
    "controllers": THEME.accent,
    "services": THEME.success,
    "repositories": "#d4a017",
    "dtos": THEME.highlight,
}

RELATION_TONES = {
    "calls": THEME.info,
    "dependencies": THEME.warning,
}

LAYER_LABELS = {
    "controllers": "Controladores",
    "services": "Servicios",
    "repositories": "Repositorios",
    "dtos": "DTOs",
}

def rgba(hex_color: str, alpha: float) -> str:
    color = hex_color.lstrip("#")
    red = int(color[0:2], 16)
    green = int(color[2:4], 16)
    blue = int(color[4:6], 16)
    return f"rgba({red}, {green}, {blue}, {alpha})"
