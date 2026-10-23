import { afterEach, describe, expect, it, vi } from 'vitest';

// Unit tests exercise API detection. Artifact builds embed a model and bypass
// this path entirely, so keep the generated module empty here.
vi.mock('@/generated/apkg-model', () => ({ apkgModel: null }));

import { isStaticMode } from './staticMode';

describe('isStaticMode', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('treats a JSON ok health response as a live API', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ status: 'ok', version: '2.6.0' }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    )));

    await expect(isStaticMode()).resolves.toBe(false);
  });

  it('treats a 200 HTML SPA fallback as static mode', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(
      '<!doctype html><html></html>',
      { status: 200, headers: { 'content-type': 'text/html' } },
    )));

    await expect(isStaticMode()).resolves.toBe(true);
  });

  it('treats a failed health request as static mode', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));

    await expect(isStaticMode()).resolves.toBe(true);
  });
});
