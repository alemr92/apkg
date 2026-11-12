import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { usePagination } from './usePagination';

function items(count: number): number[] {
  return Array.from({ length: count }, (_, index) => index + 1);
}

describe('usePagination', () => {
  it('returns the first page and its bounds', () => {
    const { result } = renderHook(() => usePagination(items(45), 20));

    expect(result.current.page).toBe(1);
    expect(result.current.pageCount).toBe(3);
    expect(result.current.pageItems).toEqual(items(20));
    expect(result.current.startIndex).toBe(0);
    expect(result.current.endIndex).toBe(20);
    expect(result.current.total).toBe(45);
  });

  it('moves between pages and clamps the last page', () => {
    const { result } = renderHook(() => usePagination(items(45), 20));

    act(() => result.current.setPage(3));

    expect(result.current.page).toBe(3);
    expect(result.current.pageItems).toEqual([41, 42, 43, 44, 45]);
    expect(result.current.endIndex).toBe(45);

    act(() => result.current.setPage(99));

    expect(result.current.page).toBe(3);
  });

  it('resets to the first page when the item count changes', () => {
    const { result, rerender } = renderHook(
      ({ count }: { count: number }) => usePagination(items(count), 10),
      { initialProps: { count: 30 } },
    );

    act(() => result.current.setPage(3));
    expect(result.current.page).toBe(3);

    rerender({ count: 5 });

    expect(result.current.page).toBe(1);
    expect(result.current.pageCount).toBe(1);
    expect(result.current.pageItems).toEqual([1, 2, 3, 4, 5]);
  });

  it('handles an empty collection', () => {
    const { result } = renderHook(() => usePagination([], 20));

    expect(result.current.page).toBe(1);
    expect(result.current.pageCount).toBe(1);
    expect(result.current.pageItems).toEqual([]);
    expect(result.current.startIndex).toBe(0);
    expect(result.current.endIndex).toBe(0);
    expect(result.current.total).toBe(0);
  });
});
