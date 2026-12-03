/**
 * Locale-aware pluralization helper (I18N-03).
 */
export interface PluralForms {
  zero?: string;
  one: string;
  other: string;
}

export function pluralize(
  locale: 'es' | 'en',
  count: number,
  forms: PluralForms,
): string {
  if (count === 0 && forms.zero !== undefined) {
    return forms.zero.replace('{count}', String(count));
  }
  const rule = new Intl.PluralRules(locale).select(Math.abs(count));
  const template = rule === 'one' ? forms.one : forms.other;
  return template.replace('{count}', String(count));
}
