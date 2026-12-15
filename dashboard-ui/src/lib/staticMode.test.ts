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

  it('stays in live mode on failed health when nothing is embedded (QA 2026-12-15)', async () => {
    // Without an embedded model there is nothing honest to show as
    // "static": the app stays live and surfaces the real API error.
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));

    await expect(isStaticMode()).resolves.toBe(false);
  });

  it('prefers a live API even when an embedded model exists (QA 2026-12-15)', async () => {
    vi.resetModules();
    vi.doMock('@/generated/apkg-model', () => ({ apkgModel: { project_name: 'embedded' } }));
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(
      JSON.stringify({ status: 'ok', version: '2.6.0' }),
      { status: 200, headers: { 'content-type': 'application/json' } },
    )));

    const { isStaticMode: freshCheck } = await import('./staticMode');
    await expect(freshCheck()).resolves.toBe(false);
    vi.doUnmock('@/generated/apkg-model');
  });
});
