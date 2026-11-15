import { describe, expect, it } from 'vitest';
import { computeVirtualWindow } from './virtualRows';

describe('computeVirtualWindow', () => {
  it('renders the first viewport plus overscan', () => {
    expect(
      computeVirtualWindow({ count: 100, rowHeight: 40, viewportHeight: 400, scrollTop: 0, overscan: 2 }),
    ).toEqual({
      start: 0,
      end: 12,
      visibleCount: 12,
      topPadding: 0,
      bottomPadding: 3520,
    });
  });

  it('keeps the window aligned with the scroll position', () => {
    expect(
      computeVirtualWindow({ count: 100, rowHeight: 40, viewportHeight: 400, scrollTop: 400, overscan: 2 }),
    ).toEqual({
      start: 8,
      end: 22,
      visibleCount: 14,
      topPadding: 320,
      bottomPadding: 3120,
    });
  });

  it('does not render past the end of the dataset', () => {
    expect(
      computeVirtualWindow({ count: 100, rowHeight: 40, viewportHeight: 400, scrollTop: 3800, overscan: 2 }),
    ).toEqual({
      start: 93,
      end: 100,
      visibleCount: 7,
      topPadding: 3720,
      bottomPadding: 0,
    });
  });

  it('handles empty and invalid input', () => {
    expect(
      computeVirtualWindow({ count: 0, rowHeight: 40, viewportHeight: 400, scrollTop: 0 }),
    ).toEqual({ start: 0, end: 0, visibleCount: 0, topPadding: 0, bottomPadding: 0 });

    expect(
      computeVirtualWindow({ count: 5, rowHeight: 0, viewportHeight: -10, scrollTop: -50, overscan: -2 }),
    ).toEqual({ start: 0, end: 1, visibleCount: 1, topPadding: 0, bottomPadding: 4 });
  });

  it('always keeps at least one row visible for a tiny viewport', () => {
    const window = computeVirtualWindow({
      count: 10,
      rowHeight: 40,
      viewportHeight: 1,
      scrollTop: 0,
    });

    expect(window.start).toBe(0);
    expect(window.end).toBe(5);
    expect(window.visibleCount).toBe(5);
  });
});
