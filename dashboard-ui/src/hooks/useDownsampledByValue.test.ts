import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { downsampleByValue } from '@/lib/downsample';
import { useDownsampledByValue } from './useDownsampledByValue';

function series(n: number) {
  return Array.from({ length: n }, (_, i) => ({ x: i, score: (i * 37) % 101 }));
}

describe('useDownsampledByValue (FE-08)', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('falls back synchronously when Workers are unavailable', () => {
    vi.stubGlobal('Worker', undefined);
    const rows = series(5000);

    const { result } = renderHook(() => useDownsampledByValue(rows, 'score', 200));

    expect(result.current).toEqual(downsampleByValue(rows, 'score', 200));
    expect(result.current.length).toBe(200);
  });

  it('uses the worker result when it answers', async () => {
    const listeners: Record<string, ((e: unknown) => void)[]> = {};
    class FakeWorker {
      postMessage = vi.fn((msg: { id: number; rows: unknown[]; valueKey: string; maxPoints: number }) => {
        const picked = downsampleByValue(msg.rows as never[], msg.valueKey, msg.maxPoints);
        queueMicrotask(() =>
          (listeners['message'] ?? []).forEach((fn) => fn({ data: { id: msg.id, rows: picked } })),
        );
      });
      addEventListener = (type: string, fn: (e: unknown) => void) => {
        (listeners[type] ??= []).push(fn);
      };
      removeEventListener = (type: string, fn: (e: unknown) => void) => {
        listeners[type] = (listeners[type] ?? []).filter((candidate) => candidate !== fn);
      };
      terminate = vi.fn();
    }
    vi.stubGlobal('Worker', FakeWorker);

    const rows = series(1000);
    const { result } = renderHook(() => useDownsampledByValue(rows, 'score', 100));

    // Synchronous fallback renders immediately...
    expect(result.current.length).toBe(100);
    // ...and the worker answer (identical selection) replaces it.
    await waitFor(() => expect(result.current.length).toBe(100));
    expect(result.current).toEqual(downsampleByValue(rows, 'score', 100));
  });
});
