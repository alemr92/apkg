import { ModalPortal } from '@/components/ui/ModalPortal';

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  resourceName: string;
  consequence: string;
  confirmLabel: string;
  cancelLabel: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Homogeneous destructive confirmation dialog (UX-18).
 */
export function ConfirmDialog({
  open,
  title,
  resourceName,
  consequence,
  confirmLabel,
  cancelLabel,
  busy = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <ModalPortal isOpen={open} onClose={onCancel}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="w-full max-w-md rounded-[var(--radius-xl)] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl"
      >
        <h2 className="text-base font-semibold text-[var(--foreground)]">{title}</h2>
        <p className="mt-2 text-xs text-[var(--muted-foreground)]">
          <strong className="font-mono text-[var(--foreground)]">{resourceName}</strong> — {consequence}
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="rounded-lg bg-[var(--danger)] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </ModalPortal>
  );
}
