/**
 * Windowed row rendering for large tables.
 *
 * Only the rows inside the viewport (plus a small overscan) are rendered; the
 * remaining height is preserved with spacer rows so the scrollbar keeps the
 * real size of the dataset.
 */

export interface VirtualWindowInput {
  count: number;
  rowHeight: number;
  viewportHeight: number;
  scrollTop: number;
  overscan?: number;
}

export interface VirtualWindow {
  start: number;
  end: number;
  visibleCount: number;
  topPadding: number;
  bottomPadding: number;
}

export function computeVirtualWindow({
  count,
  rowHeight,
  viewportHeight,
  scrollTop,
  overscan = 4,
}: VirtualWindowInput): VirtualWindow {
  const total = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0;
  const height = Number.isFinite(rowHeight) && rowHeight > 0 ? rowHeight : 1;
  const viewport = Number.isFinite(viewportHeight) ? Math.max(0, viewportHeight) : 0;
  const scroll = Number.isFinite(scrollTop) ? Math.max(0, scrollTop) : 0;
  const margin = Number.isFinite(overscan) ? Math.max(0, Math.floor(overscan)) : 0;

  if (total === 0) {
    return { start: 0, end: 0, visibleCount: 0, topPadding: 0, bottomPadding: 0 };
  }

  const visibleRows = Math.max(1, Math.ceil(viewport / height));
  const firstVisible = Math.min(
    Math.max(0, Math.floor(scroll / height)),
    Math.max(0, total - 1),
  );
  const start = Math.max(0, firstVisible - margin);
  const end = Math.min(total, firstVisible + visibleRows + margin);

  return {
    start,
    end,
    visibleCount: end - start,
    topPadding: start * height,
    bottomPadding: Math.max(0, (total - end) * height),
  };
}
