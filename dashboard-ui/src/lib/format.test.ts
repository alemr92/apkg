import { describe, expect, it } from 'vitest';
import { buildIdeUrl, formatDate, formatNumber, formatPercent, pluralize } from './format';

describe('format helpers', () => {
  it('formats numbers, percentages, and dates safely with null fallbacks', () => {
    expect(formatNumber(null, 'es')).toBe('—');
    expect(formatNumber(undefined, 'en')).toBe('—');
    expect(formatNumber(Number.NaN, 'es')).toBe('—');
    expect(formatPercent(82.45, 'en', 1)).toBe('82.5%');
    expect(formatDate(null, 'es')).toBe('—');
    expect(formatDate('not-a-date', 'es')).toBe('—');
    expect(formatDate('2026-12-03T08:00:00Z', 'en')).not.toBe('—');
  });

  it('pluralizes counts and builds vscode/idea IDE URLs', () => {
    expect(pluralize(1, 'hallazgo', 'hallazgos', 'es')).toBe('1 hallazgo');
    expect(pluralize(3, 'finding', 'findings', 'en')).toBe('3 findings');
    expect(buildIdeUrl('src\\App.tsx', 42, 'vscode')).toBe('vscode://file/src/App.tsx:42');
    expect(buildIdeUrl('src/App.tsx', 42, 'idea')).toBe('idea://open?file=src%2FApp.tsx&line=42');
  });
});
