/**
 * Pure presentation config for AIInsightsView (FE-05 split).
 *
 * Extracted verbatim from AIInsightsView.tsx: category badge/color maps,
 * impact/priority colors, and the label helpers. No state, no JSX.
 */

export type Translator = {
  get: (key: string, fallback?: string) => string;
  replace: (text: string, variables: Record<string, string | number>) => string;
};

export const CATEGORY_CONFIG: Record<
  string,
  { color: string; badge: 'critical' | 'warning' | 'success' | 'info' | 'error' }
> = {
  architecture: { color: 'var(--gold)', badge: 'info' },
  coupling: { color: 'var(--gold)', badge: 'warning' },
  cohesion: { color: 'var(--sky)', badge: 'info' },
  quality: { color: 'var(--rose)', badge: 'warning' },
  dependencies: { color: 'var(--emerald)', badge: 'success' },
  complexity: { color: 'var(--sky)', badge: 'info' },
  security: { color: 'var(--coral)', badge: 'critical' },
  performance: { color: 'var(--rose)', badge: 'warning' },
  refactor: { color: 'var(--sky)', badge: 'info' },
  compliance: { color: 'var(--emerald)', badge: 'success' },
  risk: { color: 'var(--coral)', badge: 'critical' },
  observation: { color: 'var(--sky)', badge: 'info' },
  strength: { color: 'var(--emerald)', badge: 'success' },
};

export const IMPACT_COLORS: Record<string, string> = {
  very_high: 'var(--coral)',
  high: 'var(--coral)',
  medium: 'var(--gold)',
  low: 'var(--emerald)',
};

export const PRIORITY_COLORS: Record<string, string> = {
  critical: 'var(--coral)',
  high: 'var(--coral)',
  medium: 'var(--gold)',
  low: 'var(--emerald)',
  info: 'var(--sky)',
};

export function categoryLabel(category: string, t: Translator): string {
  const fallback = category.charAt(0).toUpperCase() + category.slice(1);
  return t.get(`aiInsights.categories.${category}`, fallback);
}

export function categoryBadge(
  category: string,
): 'critical' | 'warning' | 'success' | 'info' | 'error' {
  return CATEGORY_CONFIG[category]?.badge || 'info';
}

export function categoryColor(category: string): string {
  return CATEGORY_CONFIG[category]?.color || 'var(--sky)';
}
