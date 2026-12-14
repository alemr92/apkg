import { useEffect, useMemo, useRef, useState } from 'react';
import { downsampleByValue } from '@/lib/downsample';

/**
 * FE-08: downsample chart rows in a Web Worker when available.
 *
 * Contract: the returned rows are always a subsequence of the input,
 * produced by the exact same LTTB implementation as the synchronous
 * path. While the worker computes (or if Workers are unavailable —
 * tests, old browsers, single-file artifacts), the synchronous result
 * is returned immediately so charts never block or flash empty.
 */
export function useDownsampledByValue<T extends object>(
  rows: T[],
  valueKey: string,
  maxPoints: number,
): T[] {
  const syncResult = useMemo(
    () => downsampleByValue(rows, valueKey, maxPoints),
    [rows, valueKey, maxPoints],
  );
  const [workerResult, setWorkerResult] = useState<T[] | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const seqRef = useRef(0);

  useEffect(() => {
    setWorkerResult(null);
    if (typeof Worker === 'undefined') return;
    if (rows.length <= maxPoints) return;

    let worker = workerRef.current;
    try {
      worker ??= new Worker(new URL('../workers/downsample.worker.ts', import.meta.url), {
        type: 'module',
      });
      workerRef.current = worker;
    } catch {
      return; // fall back to the synchronous result
    }

    const id = ++seqRef.current;
    const onMessage = (event: MessageEvent<{ id: number; rows: T[] }>) => {
      if (event.data.id === id) setWorkerResult(event.data.rows);
    };
    const onError = () => setWorkerResult(null);
    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);
    worker.postMessage({ id, rows, valueKey, maxPoints });

    return () => {
      worker?.removeEventListener('message', onMessage);
      worker?.removeEventListener('error', onError);
    };
  }, [rows, valueKey, maxPoints]);

  useEffect(() => {
    const worker = workerRef.current;
    return () => {
      worker?.terminate();
      workerRef.current = null;
    };
  }, []);

  return workerResult ?? syncResult;
}
