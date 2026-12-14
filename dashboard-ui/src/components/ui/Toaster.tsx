import { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, Info, Loader2, X } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { useToastStore, type ToastItem } from '@/state/toastStore';

const TONE_STYLES: Record<
  ToastItem['tone'],
  { color: string; icon: typeof CheckCircle2; labelKey: string; spin?: boolean }
> = {
  success: {
    color: 'var(--emerald)',
    icon: CheckCircle2,
    labelKey: 'toast.successLabel',
  },
  error: {
    color: 'var(--coral)',
    icon: AlertTriangle,
    labelKey: 'toast.errorLabel',
  },
  info: {
    color: 'var(--sky)',
    icon: Info,
    labelKey: 'toast.infoLabel',
  },
  loading: {
    color: 'var(--muted-foreground)',
    icon: Loader2,
    labelKey: 'toast.loadingLabel',
    spin: true,
  },
};

export function ToastCard({ item }: { item: ToastItem }) {
  const dismiss = useToastStore((state) => state.dismiss);
  const { t } = useTranslation();
  const tone = TONE_STYLES[item.tone] ?? TONE_STYLES.info;
  const Icon = tone.icon;

  useEffect(() => {
    if (item.duration <= 0) return;
    const timer = window.setTimeout(() => dismiss(item.id), item.duration);
    return () => window.clearTimeout(timer);
  }, [dismiss, item.duration, item.id]);

  return (
    <div
      role={item.tone === 'error' ? 'alert' : 'status'}
      className="toast-card pointer-events-auto flex w-full items-start gap-3 rounded-2xl border border-[var(--border)] px-4 py-3 shadow-xl"
      style={{ background: 'var(--surface)', color: 'var(--foreground)' }}
    >
      <span
        className="mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full"
        style={{ background: `color-mix(in oklch, ${tone.color} 14%, transparent)`, color: tone.color }}
        aria-hidden="true"
      >
        <Icon size={15} className={tone.spin ? 'animate-spin' : undefined} />
      </span>
      <div className="min-w-0 flex-1">
        {/* The icon color is decorative; the tone is announced in text. */}
        <span className="sr-only">{t.get(tone.labelKey)}: </span>
        <p className="text-xs font-semibold leading-snug">{item.title}</p>
        {item.description && (
          <p className="mt-0.5 text-[11px] leading-snug text-[var(--muted-foreground)]">
            {item.description}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => dismiss(item.id)}
        aria-label={t.get('toast.dismiss')}
        className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
      >
        <X size={13} aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * Global toast viewport. Mount once near the application root.
 */
export function Toaster() {
  const toasts = useToastStore((state) => state.toasts);
  const { t } = useTranslation();

  return (
    <div
      role="region"
      aria-label={t.get('toast.regionLabel')}
      className="pointer-events-none fixed bottom-4 right-4 z-[10000] flex w-[min(92vw,380px)] flex-col gap-2"
    >
      {toasts.map((item) => (
        <ToastCard key={item.id} item={item} />
      ))}
    </div>
  );
}
