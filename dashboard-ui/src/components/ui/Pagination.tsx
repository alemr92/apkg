import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  pageCount: number;
  total: number;
  startIndex: number;
  endIndex: number;
  onPageChange: (page: number) => void;
  label?: string;
}

export function Pagination({
  page,
  pageCount,
  total,
  startIndex,
  endIndex,
  onPageChange,
  label = 'Paginación',
}: PaginationProps) {
  const from = total === 0 ? 0 : startIndex + 1;

  return (
    <nav
      aria-label={label}
      className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] px-4 py-3"
    >
      <p className="text-[11px] text-[var(--muted-foreground)]">
        Mostrando {from}–{endIndex} de {total}
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Página anterior"
          className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1 text-[11px] font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft size={13} aria-hidden="true" />
          Anterior
        </button>
        <span className="px-1 text-[11px] tabular-nums text-[var(--muted-foreground)]">
          {page} / {pageCount}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
          aria-label="Página siguiente"
          className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1 text-[11px] font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)] disabled:cursor-not-allowed disabled:opacity-40"
        >
          Siguiente
          <ChevronRight size={13} aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
