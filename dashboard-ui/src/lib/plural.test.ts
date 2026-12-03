import { describe, expect, it } from 'vitest';
import { pluralize } from './plural';

describe('pluralize (I18N-03)', () => {
  it('formats zero, singular, and plural in Spanish and English', () => {
    const esForms = { zero: 'Sin hallazgos', one: '{count} hallazgo', other: '{count} hallazgos' };
    const enForms = { zero: 'No findings', one: '{count} finding', other: '{count} findings' };

    expect(pluralize('es', 0, esForms)).toBe('Sin hallazgos');
    expect(pluralize('es', 1, esForms)).toBe('1 hallazgo');
    expect(pluralize('es', 5, esForms)).toBe('5 hallazgos');

    expect(pluralize('en', 0, enForms)).toBe('No findings');
    expect(pluralize('en', 1, enForms)).toBe('1 finding');
    expect(pluralize('en', 3, enForms)).toBe('3 findings');
  });
});
