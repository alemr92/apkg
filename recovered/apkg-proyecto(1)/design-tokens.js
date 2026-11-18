export const colors = {
  brand: {
    primary: '#4f46e5',
    secondary: '#7c3aed',
    accent: '#06b6d4',
  },
  score: {
    excellent: { from: '#10b981', to: '#14b8a6', text: '#059669', bg: 'rgba(16,185,129,0.1)' },
    good: { from: '#4f46e5', to: '#7c3aed', text: '#4f46e5', bg: 'rgba(79,70,229,0.1)' },
    moderate: { from: '#f59e0b', to: '#f97316', text: '#d97706', bg: 'rgba(245,158,11,0.1)' },
    poor: { from: '#ef4444', to: '#e11d48', text: '#dc2626', bg: 'rgba(239,68,68,0.1)' },
  },
  severity: {
    critical: '#ef4444',
    high: '#f97316',
    medium: '#eab308',
    low: '#84cc16',
  },
  entity: {
    controller: { bg: 'rgba(59,130,246,0.1)', border: '#3b82f6', text: '#3b82f6' },
    service: { bg: 'rgba(124,58,237,0.1)', border: '#7c3aed', text: '#7c3aed' },
    repository: { bg: 'rgba(16,185,129,0.1)', border: '#10b981', text: '#10b981' },
    dto: { bg: 'rgba(245,158,11,0.1)', border: '#f59e0b', text: '#f59e0b' },
  },
  graph: {
    cycle: '#ef4444',
    hotspot: '#f59e0b',
    edge: '#64748b',
  },
  status: {
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    info: '#4f46e5',
  },
};

export const typography = {
  fontFamily: {
    sans: 'ui-sans-serif, system-ui, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"',
    mono: 'ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, "Liberation Mono", monospace',
  },
  fontSize: { xs: '0.75rem', sm: '0.875rem', base: '1rem', lg: '1.125rem', xl: '1.25rem', '2xl': '1.5rem', '3xl': '1.875rem', '4xl': '2.25rem', '5xl': '3rem' },
  fontWeight: { normal: 400, medium: 500, semibold: 600, bold: 700, black: 900 },
  lineHeight: { tight: 1.25, normal: 1.5, relaxed: 1.75 },
};

export const spacing = { 0: '0', 1: '0.25rem', 2: '0.5rem', 3: '0.75rem', 4: '1rem', 5: '1.25rem', 6: '1.5rem', 8: '2rem', 10: '2.5rem', 12: '3rem', 16: '4rem', 20: '5rem', 24: '6rem' };

export const borderRadius = { none: '0', sm: '0.125rem', base: '0.25rem', md: '0.375rem', lg: '0.5rem', xl: '0.75rem', '2xl': '1rem', '3xl': '1.5rem', full: '9999px' };

export const shadows = { sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)', base: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)', md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)', lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)', xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)', '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)' };

export const transitions = { fast: '150ms ease-in-out', base: '300ms ease-in-out', slow: '500ms ease-in-out', timingFunctions: { easeIn: 'cubic-bezier(0.4, 0, 1, 1)', easeOut: 'cubic-bezier(0, 0, 0.2, 1)', easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)' } };

export const breakpoints = { sm: '640px', md: '768px', lg: '1024px', xl: '1280px', '2xl': '1536px' };

export const zIndex = { base: 0, dropdown: 10, sticky: 20, modal: 30, popover: 40, tooltip: 50 };

export function getScoreColor(score) {
  if (score >= 85) return colors.score.excellent;
  if (score >= 70) return colors.score.good;
  if (score >= 55) return colors.score.moderate;
  return colors.score.poor;
}

export function getSeverityColor(severity) {
  return colors.severity[severity] || colors.severity.medium;
}

export function getEntityColor(kind) {
  const n = kind.toLowerCase();
  if (n.includes('controller')) return colors.entity.controller;
  if (n.includes('service')) return colors.entity.service;
  if (n.includes('repository')) return colors.entity.repository;
  if (n.includes('dto')) return colors.entity.dto;
  return colors.entity.service;
}

export function gradient(from, to, direction = 'to right') {
  return `linear-gradient(${direction}, ${from}, ${to})`;
}

export function scoreClasses(score) {
  const palette = getScoreColor(score);
  return { gradient: `linear-gradient(to right, ${palette.from}, ${palette.to})`, text: palette.text, bg: palette.bg };
}

export default { colors, typography, spacing, borderRadius, shadows, transitions, breakpoints, zIndex, getScoreColor, getSeverityColor, getEntityColor, gradient, scoreClasses };
