import { afterEach, describe, expect, it, vi } from 'vitest';
import { isBrowserOffline, registerServiceWorker } from './registerServiceWorker';

describe('FE-11 service worker registration', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('is a no-op outside production', () => {
    // import.meta.env.PROD is false under Vitest; registration must no-op.
    const register = vi.fn().mockResolvedValue({});
    vi.stubGlobal('navigator', { serviceWorker: { register }, onLine: true });

    expect(() => registerServiceWorker()).not.toThrow();
    expect(register).not.toHaveBeenCalled();
  });

  it('reports offline only when navigator.onLine is false', () => {
    vi.stubGlobal('navigator', { onLine: true });
    expect(isBrowserOffline()).toBe(false);
    vi.stubGlobal('navigator', { onLine: false });
    expect(isBrowserOffline()).toBe(true);
  });
});
