import { describe, expect, it } from 'vitest';
import { translations } from './translations';

type Dict = Record<string, unknown>;

function keyPaths(value: unknown, prefix = ''): string[] {
  if (value === null || typeof value !== 'object') {
    return [prefix];
  }
  return Object.entries(value as Dict).flatMap(([key, child]) =>
    keyPaths(child, prefix ? `${prefix}.${key}` : key),
  );
}

function leafStrings(value: unknown): string[] {
  if (typeof value === 'string') return [value];
  if (value === null || typeof value !== 'object') return [];
  return Object.values(value as Dict).flatMap(leafStrings);
}

describe('translations', () => {
  it('keeps the same keys in Spanish and English', () => {
    expect(keyPaths(translations.es).sort()).toEqual(keyPaths(translations.en).sort());
  });

  it('does not ship empty strings', () => {
    for (const language of ['es', 'en'] as const) {
      const empty = keyPaths(translations[language]).filter((path) => {
        const parts = path.split('.');
        let current: unknown = translations[language];
        for (const part of parts) {
          current = (current as Dict)[part];
        }
        return typeof current === 'string' && current.trim() === '';
      });
      expect(empty, `${language} has empty translations`).toEqual([]);
    }
  });

  it('centralizes the settings view strings', () => {
    const required = [
      'settingsView.eyebrow',
      'settingsView.title',
      'settingsView.description',
      'settingsView.tabs.profile',
      'settingsView.tabs.integrations',
      'settingsView.accent.gold',
      'settingsView.connected',
      'settingsView.connectTitle',
      'settingsView.disconnectConfirm',
      'settingsView.verificationFailed',
    ];

    for (const language of ['es', 'en'] as const) {
      const paths = keyPaths(translations[language]);
      for (const key of required) {
        expect(paths, `${language} is missing ${key}`).toContain(key);
      }
      expect(leafStrings(translations[language].settingsView).length).toBeGreaterThan(40);
    }
  });
});
