import { useEffect, type ReactNode } from 'react';

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  width?: number;
}

export function Drawer2026({
  open,
  onClose,
  title,
  children,
  width = 480,
}: DrawerProps) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="absolute inset-0 transition-opacity duration-200"
        style={{ backgroundColor: 'rgb(0 0 0 / 0.3)' }}
        onClick={onClose}
      />

      {/* Panel */}
      <aside
        className="relative h-full flex flex-col shadow-2xl animate-slide-in-right w-full sm:w-auto"
        style={{
          width: '100%',
          maxWidth: `${width}px`,
          backgroundColor: 'var(--surface)',
          borderLeft: '1px solid var(--border)',
        }}
      >
        {/* Header */}
        {title && (
          <div
            className="flex items-center justify-between px-5 py-4 border-b flex-shrink-0"
            style={{ borderColor: 'var(--border)' }}
          >
            <h3 className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>
              {title}
            </h3>
            <button
              onClick={onClose}
              className="flex items-center justify-center w-8 h-8 rounded-lg transition-colors"
              style={{ color: 'var(--muted-foreground)' }}
              onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--surface-muted)'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
            >
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"
                strokeWidth={1.5} className="w-[18px] h-[18px]">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {children}
        </div>
      </aside>
    </div>
  );
}

interface DrawerSectionProps {
  label: string;
  children: ReactNode;
}

export function DrawerSection({ label, children }: DrawerSectionProps) {
  return (
    <div className="mb-6">
      <h4
        className="text-[11px] font-semibold uppercase tracking-[0.1em] mb-2"
        style={{ color: 'var(--muted-foreground)' }}
      >
        {label}
      </h4>
      {children}
    </div>
  );
}
