/**
 * Pure presentation helpers for ServicesView (FE-05 split).
 *
 * Extracted verbatim: table window constants, drawer tabs, header
 * visibility classes, and the displayType/LOC/risk/domain helpers.
 * No state, no JSX.
 */

export const TABLE_ROW_HEIGHT = 37;
export const TABLE_COMPACT_ROW_HEIGHT = 28;
export const TABLE_VIEWPORT_HEIGHT = 520;
export const TABLE_OVERSCAN = 6;

import type { Entity } from '@/types';

export type ViewMode = 'grid' | 'table' | 'graph';
export type RiskLevel = 'high' | 'medium' | 'low' | 'none';
export type Translate = (key: string, fallback?: string) => string;

/** Entity as flattened by ServicesView: category bucket attached. */
export interface ServiceEntity extends Entity {
  _category?: string;
  lines_of_code?: number;
  source_span?: { start_line?: number; end_line?: number };
}

export interface ServiceEndpoint {
  method?: string;
  httpMethod?: string;
  http_method?: string;
  path?: string;
  route?: string;
}

export interface ServiceDependency {
  name?: string;
}

export const DRAWER_TABS = ['summary', 'endpoints', 'dependencies', 'detail'] as const;

export const TABLE_HEADERS = ['name', 'type', 'methods', 'dependencies', 'loc', 'risk'] as const;

/**
 * Keep the table readable at 320 px by dropping metadata columns before the
 * name and risk, which are the identifying and actionable fields.
 */
export const TABLE_HEADER_CLASS: Record<(typeof TABLE_HEADERS)[number], string> = {
  name: '',
  type: 'hidden sm:table-cell',
  methods: 'hidden sm:table-cell',
  dependencies: 'hidden md:table-cell',
  loc: 'hidden lg:table-cell',
  risk: '',
};

export function displayType(entity: ServiceEntity | null | undefined, get: Translate): string {
  const category = entity?._category
    ? get(`servicesView.categories.${entity._category}`, entity._category)
    : '';
  const raw = entity?.stereotype || category || get('servicesView.componentFallback');
  return get(`servicesView.stereotypes.${String(raw).toLowerCase()}`, raw);
}

export function entityLoc(entity: ServiceEntity | null | undefined): number {
  const span = entity?.source_span;
  if (span?.start_line && span?.end_line) {
    return Math.max(0, span.end_line - span.start_line + 1);
  }
  return entity?.lines_of_code || 0;
}

export const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
};

export function riskColor(level: RiskLevel): string {
  if (level === 'high') return 'var(--coral)';
  if (level === 'medium') return 'var(--gold)';
  if (level === 'low') return 'var(--teal)';
  return 'var(--faint-foreground)';
}

export function riskLabel(level: RiskLevel, get: Translate): string {
  return get(`servicesView.riskLevels.${level}`, level);
}

export function domainColor(index: number): string {
  const colors = ['var(--sky)', 'var(--teal)', 'var(--gold)', 'var(--rose)', 'var(--emerald)'];
  return colors[index % colors.length]!;
}
