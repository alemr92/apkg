/**
 * FE-08: LTTB downsampling off the UI thread.
 *
 * Protocol (structured-clone messages):
 *   in:  { id, rows, valueKey, maxPoints }
 *   out: { id, rows }  — the same row objects, subsetted by the very same
 *        algorithm as lib/downsample (imported, not reimplemented).
 *
 * The worker never invents points: it returns a subsequence of the input
 * rows using the shared `downsampleByValue` implementation.
 */
import { downsampleByValue } from '../lib/downsample';

interface DownsampleRequest {
  id: number;
  rows: unknown[];
  valueKey: string;
  maxPoints: number;
}

self.onmessage = (event: MessageEvent<DownsampleRequest>) => {
  const { id, rows, valueKey, maxPoints } = event.data;
  const picked = downsampleByValue(rows as Record<string, unknown>[], valueKey, maxPoints);
  (self as unknown as Worker).postMessage({ id, rows: picked });
};

export {};
