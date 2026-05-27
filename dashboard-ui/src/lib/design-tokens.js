/**
 * APKG Dashboard - Design System Tokens
 * 
 * Central source of truth for design values used across the dashboard.
 * Import these tokens instead of hardcoding values for consistency.
 */

// ─── Color Palette ────────────────────────────────────────────────────────────

export const colors = {
  // Brand colors
  brand: {
    primary: '#4f46e5',      // Indigo-600
    secondary: '#7c3aed',    // Violet-600
    accent: '#fbbf24',       // Amber-400
  },

  // Architecture score colors
  score: {
    excellent: {
      from: '#10b981',       // Emerald-500
      to: '#14b8a6',         // Teal-500
      text: '#059669',       // Emerald-600
      bg: '#d1fae5',         // Emerald-100
    },
    good: {
      from: '#3b82f6',       // Blue-500
      to: '#6366f1',         // Indigo-500
      text: '#2563eb',       // Blue-600
      bg: '#dbeafe',         // Blue-100
    },
    moderate: {
      from: '#f59e0b',       // Amber-500
      to: '#f97316',         // Orange-500
      text: '#d97706',       // Amber-600
      bg: '#fef3c7',         // Amber-100
    },
    poor: {
      from: '#ef4444',       // Red-500
      to: '#f43f5e',         // Rose-500
      text: '#dc2626',       // Red-600
      bg: '#fee2e2',         // Red-100
    },
  },

  // Smell severity colors
  severity: {
    critical: '#ef4444',     // Red-500
    high: '#f97316',         // Orange-500
    medium: '#eab308',       // Yellow-500
    low: '#84cc16',          // Lime-500
  },

  // Entity type colors
  entity: {
    controller: {
      bg: '#dbeafe',         // Blue-100
      border: '#2563eb',     // Blue-600
      text: '#1e3a8a',       // Blue-900
    },
    service: {
      bg: '#ede9fe',         // Violet-100
      border: '#7c3aed',     // Violet-600
      text: '#4c1d95',       // Violet-900
    },
    repository: {
      bg: '#d1fae5',         // Emerald-100
      border: '#059669',     // Emerald-600
      text: '#064e3b',       // Emerald-900
    },
    dto: {
      bg: '#fef3c7',         // Amber-100
      border: '#f59e0b',     // Amber-500
      text: '#78350f',       // Amber-900
    },
  },

  // Graph visualization
  graph: {
    cycle: '#dc2626',        // Red-600 for cycles
    hotspot: '#fbbf24',      // Amber-400 for hotspots
    edge: '#94a3b8',         // Slate-400 for normal edges
  },

  // Status colors
  status: {
    success: '#10b981',      // Emerald-500
    warning: '#f59e0b',      // Amber-500
    error: '#ef4444',        // Red-500
    info: '#3b82f6',         // Blue-500
  },
};

// ─── Typography ───────────────────────────────────────────────────────────────

export const typography = {
  fontFamily: {
    sans: 'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"',
    mono: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
  },

  fontSize: {
    xs: '0.75rem',           // 12px
    sm: '0.875rem',          // 14px
    base: '1rem',            // 16px
    lg: '1.125rem',          // 18px
    xl: '1.25rem',           // 20px
    '2xl': '1.5rem',         // 24px
    '3xl': '1.875rem',       // 30px
    '4xl': '2.25rem',        // 36px
    '5xl': '3rem',           // 48px
  },

  fontWeight: {
    normal: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
    black: 900,
  },

  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
};

// ─── Spacing ──────────────────────────────────────────────────────────────────

export const spacing = {
  0: '0',
  1: '0.25rem',      // 4px
  2: '0.5rem',       // 8px
  3: '0.75rem',      // 12px
  4: '1rem',         // 16px
  5: '1.25rem',      // 20px
  6: '1.5rem',       // 24px
  8: '2rem',         // 32px
  10: '2.5rem',      // 40px
  12: '3rem',        // 48px
  16: '4rem',        // 64px
  20: '5rem',        // 80px
  24: '6rem',        // 96px
};

// ─── Border Radius ────────────────────────────────────────────────────────────

export const borderRadius = {
  none: '0',
  sm: '0.125rem',    // 2px
  base: '0.25rem',   // 4px
  md: '0.375rem',    // 6px
  lg: '0.5rem',      // 8px
  xl: '0.75rem',     // 12px
  '2xl': '1rem',     // 16px
  '3xl': '1.5rem',   // 24px
  full: '9999px',
};

// ─── Shadows ──────────────────────────────────────────────────────────────────

export const shadows = {
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  base: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
};

// ─── Transitions ──────────────────────────────────────────────────────────────

export const transitions = {
  fast: '150ms ease-in-out',
  base: '300ms ease-in-out',
  slow: '500ms ease-in-out',
  
  timingFunctions: {
    easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
    easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
    easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  },
};

// ─── Breakpoints ──────────────────────────────────────────────────────────────

export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
};

// ─── Z-Index ──────────────────────────────────────────────────────────────────

export const zIndex = {
  base: 0,
  dropdown: 10,
  sticky: 20,
  modal: 30,
  popover: 40,
  tooltip: 50,
};

// ─── Helper Functions ─────────────────────────────────────────────────────────

/**
 * Get score color based on value
 */
export function getScoreColor(score) {
  if (score >= 85) return colors.score.excellent;
  if (score >= 70) return colors.score.good;
  if (score >= 55) return colors.score.moderate;
  return colors.score.poor;
}

/**
 * Get severity color
 */
export function getSeverityColor(severity) {
  return colors.severity[severity] || colors.severity.medium;
}

/**
 * Get entity color palette
 */
export function getEntityColor(kind) {
  const normalized = kind.toLowerCase();
  if (normalized.includes('controller')) return colors.entity.controller;
  if (normalized.includes('service')) return colors.entity.service;
  if (normalized.includes('repository')) return colors.entity.repository;
  if (normalized.includes('dto')) return colors.entity.dto;
  return colors.entity.service; // default
}

/**
 * Format CSS gradient
 */
export function gradient(from, to, direction = 'to right') {
  return `linear-gradient(${direction}, ${from}, ${to})`;
}

/**
 * Generate score CSS classes (removed - Tailwind can't process dynamic classes)
 * Use getScoreColor() directly and apply inline styles instead
 */
export function scoreClasses(score) {
  const palette = getScoreColor(score);
  return {
    gradient: `linear-gradient(to right, ${palette.from}, ${palette.to})`,
    text: palette.text,
    bg: palette.bg,
  };
}

// Export all tokens as default
export default {
  colors,
  typography,
  spacing,
  borderRadius,
  shadows,
  transitions,
  breakpoints,
  zIndex,
  getScoreColor,
  getSeverityColor,
  getEntityColor,
  gradient,
  scoreClasses,
};
