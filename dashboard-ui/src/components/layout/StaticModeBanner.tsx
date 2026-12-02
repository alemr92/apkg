import { Info } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

export function StaticModeBanner({ active }: { active: boolean }) {
  const { t } = useTranslation();

  if (!active) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="static-mode-banner"
      className="sticky top-0 z-50 flex flex-wrap items-center justify-center gap-2 border-b px-4 py-1.5 text-xs font-medium"
      style={{
        background: 'var(--amber-soft, rgba(245, 158, 11, 0.14))',
        borderColor: 'var(--amber, #f59e0b)',
        color: 'var(--foreground)',
      }}
    >
      <span
        className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide"
        style={{
          background: 'var(--amber, #f59e0b)',
          color: '#111827',
        }}
      >
        <Info size={12} aria-hidden="true" />
        {t.get('workspace.staticBannerBadge')}
      </span>
      <span>{t.get('workspace.staticBanner')}</span>
    </div>
  );
}
