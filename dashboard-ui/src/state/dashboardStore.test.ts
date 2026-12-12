import { describe, expect, it, vi } from 'vitest';

async function loadLocale(): Promise<string> {
  vi.resetModules();
  const mod = await import('./dashboardStore');
  return mod.useDashboardStore.getState().locale;
}

function stubLanguages(languages: string[]) {
  Object.defineProperty(window.navigator, 'languages', {
    value: languages,
    configurable: true,
  });
}

describe('dashboardStore initial locale (I18N-10)', () => {
  it('defaults to English when the browser prefers English and nothing is saved', async () => {
    localStorage.clear();
    stubLanguages(['en-US', 'en']);
    await expect(loadLocale()).resolves.toBe('en');
  });

  it('defaults to Spanish when the browser prefers Spanish', async () => {
    localStorage.clear();
    stubLanguages(['es-ES', 'es']);
    await expect(loadLocale()).resolves.toBe('es');
  });

  it('a saved preference always wins over the browser language', async () => {
    localStorage.clear();
    localStorage.setItem('locale', 'es');
    stubLanguages(['en-US']);
    await expect(loadLocale()).resolves.toBe('es');
  });
});
