import { useEffect, useMemo, useState } from 'react';

export interface PaginationState<T> {
  page: number;
  pageCount: number;
  pageItems: T[];
  startIndex: number;
  endIndex: number;
  total: number;
  setPage: (page: number) => void;
}

/**
 * Client-side pagination for tables and long lists.
 *
 * The page resets to the first one whenever the item count or page size
 * changes, so filtering never leaves the user on an empty page.
 */
export function usePagination<T>(items: T[], pageSize = 20): PaginationState<T> {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));

  useEffect(() => {
    setPage(1);
  }, [items.length, pageSize]);

  const safePage = Math.min(page, pageCount);
  const startIndex = (safePage - 1) * pageSize;

  const pageItems = useMemo(
    () => items.slice(startIndex, startIndex + pageSize),
    [items, startIndex, pageSize],
  );

  return {
    page: safePage,
    pageCount,
    pageItems,
    startIndex,
    endIndex: Math.min(startIndex + pageSize, items.length),
    total: items.length,
    setPage,
  };
}
