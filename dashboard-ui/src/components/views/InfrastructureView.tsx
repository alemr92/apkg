import { Boxes, Database, Info, Server } from 'lucide-react';
import type { AnalysisModel } from '@/types';
import { EmptyState, PageHeader, PremiumCard } from '@/components/premium';
import { useTranslation } from '@/hooks/useTranslation';

interface InfrastructureViewProps {
  model?: AnalysisModel;
}

export function InfrastructureView({ model }: InfrastructureViewProps) {
  const { t } = useTranslation();
  const stack = (model as any)?.technology_stack || {};

  const groups = [
    {
      label: t.get('infrastructureView.platforms'),
      values: stack.platforms || [],
      icon: Server,
      color: 'var(--sky)',
    },
    {
      label: t.get('infrastructureView.frameworks'),
      values: stack.frameworks || [],
      icon: Boxes,
      color: 'var(--gold)',
    },
    {
      label: t.get('infrastructureView.libraries'),
      values: stack.libraries || [],
      icon: Database,
      color: 'var(--teal)',
    },
    {
      label: t.get('infrastructureView.patterns'),
      values: stack.patterns || [],
      icon: Boxes,
      color: 'var(--rose)',
    },
  ].filter((group) => group.values.length > 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.get('infrastructureView.eyebrow')}
        title={t.get('infrastructureView.title')}
        description={t.get('infrastructureView.subtitle')}
      />

      <div className="flex items-start gap-3 rounded-xl border border-[color-mix(in_oklch,var(--gold)_28%,var(--border))] bg-[color-mix(in_oklch,var(--gold)_7%,var(--surface))] p-4">
        <Info size={18} className="mt-0.5 flex-shrink-0 text-[var(--gold)]" aria-hidden="true" />
        <div className="text-xs leading-relaxed text-[var(--muted-foreground)]">
          <p className="font-semibold text-[var(--foreground)]">
            {t.get('infrastructureView.noTelemetryTitle')}
          </p>
          <p className="mt-1">{t.get('infrastructureView.noTelemetryBody')}</p>
        </div>
      </div>

      {groups.length === 0 ? (
        <EmptyState
          title={t.get('infrastructureView.emptyTitle')}
          description={t.get('infrastructureView.emptyDescription')}
          icon={<Server size={20} aria-hidden="true" />}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {groups.map((group) => {
            const Icon = group.icon;
            return (
              <PremiumCard key={group.label} className="p-5">
                <div className="mb-3 flex items-center gap-2">
                  <Icon size={15} style={{ color: group.color }} aria-hidden="true" />
                  <h3 className="text-sm font-semibold text-[var(--foreground)]">{group.label}</h3>
                  <span className="ml-auto text-xs tabular-nums text-[var(--faint-foreground)]">
                    {group.values.length}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {group.values.map((value: string) => (
                    <span
                      key={value}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-medium text-[var(--foreground)]"
                    >
                      {value}
                    </span>
                  ))}
                </div>
              </PremiumCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
