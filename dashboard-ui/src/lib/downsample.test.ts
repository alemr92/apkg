import { describe, expect, it } from 'vitest';
import { downsampleByValue, downsampleLTTB, downsampleNote } from './downsample';

const series = (values: number[]) =>
  values.map((y, x) => ({ x, y }));

describe('downsampleLTTB (PERF-05)', () => {
  it('returns input untouched below the threshold', () => {
    const points = series([1, 2, 3]);
    expect(downsampleLTTB(points, 10)).toEqual(points);
    expect(downsampleLTTB(points, 3)).toEqual(points);
  });

  it('keeps first/last and preserves a sharp peak', () => {
    const values = Array.from({ length: 1000 }, (_, i) => (i === 500 ? 100 : 1));
    const points = series(values);
    const picked = downsampleLTTB(points, 50);

    expect(picked.length).toBe(50);
    expect(picked[0]).toEqual(points[0]);
    expect(picked[picked.length - 1]).toEqual(points[points.length - 1]);
    expect(picked.some((p) => p.y === 100)).toBe(true);
  });

  it('only returns real input points in order', () => {
    const points = series(Array.from({ length: 500 }, (_, i) => Math.sin(i / 9) * 10 + i / 50));
    const picked = downsampleLTTB(points, 40);
    const indexes = picked.map((p) => p.x);
    expect([...indexes].sort((a, b) => a - b)).toEqual(indexes);
    for (const point of picked) {
      expect(points[point.x]).toBe(point);
    }
  });

  it('handles tiny inputs and degenerate budgets', () => {
    expect(downsampleLTTB([], 10)).toEqual([]);
    expect(downsampleLTTB(series([1]), 5)).toEqual(series([1]));
    expect(downsampleLTTB(series([1, 2, 3, 4]), 2).length).toBeGreaterThanOrEqual(2);
  });
});

describe('downsampleByValue', () => {
  it('selects real rows by a numeric key', () => {
    const rows = Array.from({ length: 2000 }, (_, i) => ({
      label: `d${i}`,
      score: i === 1234 ? 999 : i % 97,
    }));
    const picked = downsampleByValue(rows, 'score', 80);
    expect(picked.length).toBe(80);
    expect(picked.some((r) => r.score === 999)).toBe(true);
    for (const row of picked) {
      expect(rows).toContain(row);
    }
  });

  it('is a no-op for short series', () => {
    const rows = [{ score: 1 }, { score: 2 }];
    expect(downsampleByValue(rows, 'score', 100)).toEqual(rows);
  });
});

describe('downsampleNote', () => {
  it('only reports when points were dropped', () => {
    expect(downsampleNote(10, 10)).toBeNull();
    expect(downsampleNote(10, 20)).toBeNull();
    expect(downsampleNote(5000, 120)).toBe('120 / 5,000');
  });
});
