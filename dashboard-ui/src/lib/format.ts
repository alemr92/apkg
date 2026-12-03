/**
 * Shared locale-aware number, percentage, date, pluralization, and IDE link helpers
 * (TR-09, I18N-03, I18N-04, IN-07).
 */
import type { Locale } from '@/i18n/translations';

const LOCALE_TAG: Record<Locale, string> = {
  es: 'es-ES',
  en: 'en-US',
};

export function formatNumber(
  value: number | null | undefined,
  locale: Locale = 'es',
  options?: Intl.NumberFormatOptions,
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }
  return new Intl.NumberFormat(LOCALE_TAG[locale] ?? 'es-ES', options).format(value);
}

export function formatPercent(
  value: number | null | undefined,
  locale: Locale = 'es',
  fractionDigits = 1,
): string {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return '—';
  }
  return `${formatNumber(value, locale, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })}%`;
}

export function formatDate(
  iso: string | null | undefined,
  locale: Locale = 'es',
): string {
  if (!iso) return '—';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  return new Intl.DateTimeFormat(LOCALE_TAG[locale] ?? 'es-ES', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(parsed);
}

export function pluralize(
  count: number,
  singular: string,
  plural: string,
  locale: Locale = 'es',
): string {
  const formatted = formatNumber(count, locale);
  return `${formatted} ${count === 1 ? singular : plural}`;
}

export function buildIdeUrl(
  filePath: string,
  line?: number | null,
  ide: 'vscode' | 'idea' = 'vscode',
): string {
  const normalized = filePath.replace(/\\/g, '/');
  const safeLine = line && line > 0 ? Math.trunc(line) : 1;
  if (ide === 'idea') {
    return `idea://open?file=${encodeURIComponent(normalized)}&line=${safeLine}`;
  }
  const leading = normalized.startsWith('/') ? '' : '/';
  return `vscode://file${leading}${encodeURI(normalized)}:${safeLine}`;
}
