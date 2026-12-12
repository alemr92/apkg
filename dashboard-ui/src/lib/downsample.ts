/**
 * Deterministic chart downsampling (PERF-05).
 *
 * Largest-Triangle-Three-Buckets (LTTB) picks the subset of points that
 * best preserves the visual shape — including peaks and valleys — instead
 * of naive every-Nth decimation. Every returned point is a real input
 * point (never averaged or invented), order is preserved, and the first
 * and last points are always kept. Below the threshold the input is
 * returned untouched (same reference semantics via a shallow copy).
 */

export interface XYPoint {
  x: number;
  y: number;
  [key: string]: unknown;
}

/** Downsample numeric series to at most `maxPoints`, preserving shape. */
export function downsampleLTTB<T extends XYPoint>(points: T[], maxPoints: number): T[] {
  if (!points || points.length <= 2 || maxPoints < 3) return [...(points ?? [])];
  if (points.length <= maxPoints) return [...points];

  const sampled: T[] = [points[0]!];
  const every = (points.length - 2) / (maxPoints - 2);
  let a = 0; // index of the previously selected point

  for (let i = 0; i < maxPoints - 2; i++) {
    // Average of the *next* bucket (target area).
    const avgRangeStart = Math.floor((i + 1) * every) + 1;
    const avgRangeEnd = Math.min(Math.floor((i + 2) * every) + 1, points.length);
    let avgX = 0;
    let avgY = 0;
    const avgRangeLength = Math.max(1, avgRangeEnd - avgRangeStart);
    for (let j = avgRangeStart; j < avgRangeEnd; j++) {
      avgX += points[j]!.x;
      avgY += points[j]!.y;
    }
    avgX /= avgRangeLength;
    avgY /= avgRangeLength;

    const rangeStart = Math.floor(i * every) + 1;
    const rangeEnd = Math.floor((i + 1) * every) + 1;
    const pointA = points[a]!;

    let maxArea = -1;
    let nextA = rangeStart;
    for (let j = rangeStart; j < rangeEnd; j++) {
      const point = points[j]!;
      const area =
        Math.abs(
          (pointA.x - avgX) * (point.y - pointA.y) -
            (pointA.x - point.x) * (avgY - pointA.y),
        ) * 0.5;
      if (area > maxArea) {
        maxArea = area;
        nextA = j;
      }
    }
    sampled.push(points[nextA]!);
    a = nextA;
  }

  sampled.push(points[points.length - 1]!);
  return sampled;
}

/**
 * Downsample chart rows by a numeric key using LTTB over (index, value).
 * Rows without a finite numeric value are dropped from the *selection*
 * computation but never reordered; returns the chosen rows.
 */
export function downsampleByValue<T extends object>(
  rows: T[],
  valueKey: string,
  maxPoints: number,
): T[] {
  if (!rows || rows.length <= maxPoints) return [...(rows ?? [])];
  const indexed = rows
    .map((row, index) => ({ row, index, value: Number((row as Record<string, unknown>)[valueKey]) }))
    .filter((item) => Number.isFinite(item.value))
    .map((item) => ({ x: item.index, y: item.value, ref: item.row }));

  if (indexed.length <= maxPoints) return [...rows];
  const picked = downsampleLTTB(indexed, maxPoints);
  return picked.map((point) => (point as unknown as { ref: T }).ref);
}

/** Human note like "120 / 5,000" (locale-independent thousands separator). */
export function downsampleNote(total: number, shown: number): string | null {
  if (total <= shown) return null;
  const group = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${group(shown)} / ${group(total)}`;
}
