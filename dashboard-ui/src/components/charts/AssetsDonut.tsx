import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import type { AnalysisModel } from '@/types';
import { EmptyState } from '@/components/premium';
import { Boxes } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { useDashboardStore } from '@/state/dashboardStore';

interface AssetsDonutProps {
  model?: AnalysisModel;
}

export function AssetsDonut({ model }: AssetsDonutProps) {
  const { t } = useTranslation();
  const setFilters = useDashboardStore((s) => s.setFilters);
  const setActiveSection = useDashboardStore((s) => s.setActiveSection);

  const handleSelectType = (typeKey: string) => {
    setFilters({ componentType: typeKey });
    setActiveSection('classes');
  };

  const data = useMemo(() => {
    if (!model?.entities) return [];
    const e = model.entities as any;
    return [
      { key: 'controller', name: t.get('assetsDonut.controllers'), value: e.controllers?.length || 0, color: 'var(--gold)' },
      { key: 'service', name: t.get('assetsDonut.services'), value: e.services?.length || 0, color: 'var(--teal)' },
      { key: 'repository', name: t.get('assetsDonut.repositories'), value: e.repositories?.length || 0, color: 'var(--rose)' },
      { key: 'dto', name: t.get('assetsDonut.dtos'), value: e.dtos?.length || 0, color: 'var(--sky)' },
      { key: 'config', name: t.get('assetsDonut.configs'), value: e.configs?.length || 0, color: 'var(--emerald)' },
      {
        key: 'other',
        name: t.get('assetsDonut.other'),
        value: (e.mappers?.length || 0) + (e.entities?.length || 0),
        color: 'var(--coral)',
      },
    ].filter((d) => d.value > 0);
  }, [model, t]);

  const total = useMemo(() => data.reduce((sum, d) => sum + d.value, 0), [data]);

  if (total === 0) {
    return (
      <div className="premium-card flex h-full items-center justify-center">
        <EmptyState
          title={t.get('assetsDonut.emptyTitle')}
          description={t.get('assetsDonut.emptyDesc')}
          icon={<Boxes size={18} aria-hidden="true" />}
        />
      </div>
    );
  }

  return (
    <div
      className="premium-card flex h-full flex-col"
      role="region"
      aria-label={t.get('assetsDonut.eyebrow')}
    >
      <div className="flex items-baseline justify-between gap-2">
        <p className="eyebrow">{t.get('assetsDonut.eyebrow')}</p>
        <span className="text-xs font-semibold tabular-nums text-[var(--foreground)]">
          {t.replace(t.get('assetsDonut.totalEntities'), { count: total })}
        </span>
      </div>

      <div className="mt-4 flex flex-1 items-center justify-between gap-4">
        <div className="relative h-32 w-32 flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart accessibilityLayer>
              <Pie
                data={data}
                innerRadius={38}
                outerRadius={58}
                paddingAngle={2}
                dataKey="value"
                stroke="none"
                cx="50%"
                cy="50%"
              >
                {data.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-semibold leading-none tabular-nums text-[var(--foreground)]">
              {total}
            </span>
            <span className="mt-1 text-[10px] text-[var(--muted-foreground)]">{t.get('assetsDonut.total')}</span>
          </div>
        </div>

        <ul className="flex min-w-0 flex-1 flex-col gap-1">
          {data.map((item) => {
            const pct = Math.round((item.value / total) * 100);
            return (
              <li key={item.name}>
                <button
                  type="button"
                  onClick={() => handleSelectType(item.key)}
                  className="flex w-full items-center justify-between gap-2 rounded-md px-1.5 py-0.5 text-[11px] transition-colors hover:bg-[var(--surface-muted)]"
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span
                      className="h-1.5 w-1.5 flex-shrink-0 rounded-full"
                      style={{ background: item.color }}
                      aria-hidden="true"
                    />
                    <span className="truncate text-[var(--muted-foreground)]">{item.name}</span>
                  </span>
                  <span className="flex-shrink-0 tabular-nums text-[var(--foreground)]">
                    {item.value}
                    <span className="ml-1 text-[10px] text-[var(--faint-foreground)]">{pct}%</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
