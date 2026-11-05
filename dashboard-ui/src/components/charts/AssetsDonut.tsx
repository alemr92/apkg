import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import type { AnalysisModel } from '@/types';
import { EmptyState } from '@/components/premium';
import { Boxes } from 'lucide-react';

interface AssetsDonutProps {
  model?: AnalysisModel;
}

export function AssetsDonut({ model }: AssetsDonutProps) {
  const data = useMemo(() => {
    if (!model?.entities) return [];
    const e = model.entities as any;
    return [
      { name: 'Controllers', value: e.controllers?.length || 0, color: 'var(--gold)' },
      { name: 'Services', value: e.services?.length || 0, color: 'var(--teal)' },
      { name: 'Repositories', value: e.repositories?.length || 0, color: 'var(--rose)' },
      { name: 'DTOs', value: e.dtos?.length || 0, color: 'var(--sky)' },
      { name: 'Configs', value: e.configs?.length || 0, color: 'var(--emerald)' },
      {
        name: 'Otros',
        value: (e.mappers?.length || 0) + (e.entities?.length || 0),
        color: 'var(--coral)',
      },
    ].filter((d) => d.value > 0);
  }, [model]);

  const total = useMemo(() => data.reduce((sum, d) => sum + d.value, 0), [data]);

  if (total === 0) {
    return (
      <div className="premium-card flex h-full items-center justify-center">
        <EmptyState
          title="Sin entidades clasificadas"
          description="El modelo no contiene controllers, services, repositories ni DTOs."
          icon={<Boxes size={18} aria-hidden="true" />}
        />
      </div>
    );
  }

  return (
    <div className="premium-card flex h-full flex-col">
      <div className="flex items-baseline justify-between gap-2">
        <p className="eyebrow">Composición del sistema</p>
        <span className="text-xs font-semibold tabular-nums text-[var(--foreground)]">
          {total} entidades
        </span>
      </div>

      <div className="mt-4 flex flex-1 items-center justify-between gap-4">
        <div className="relative h-32 w-32 flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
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
            <span className="mt-1 text-[10px] text-[var(--muted-foreground)]">Total</span>
          </div>
        </div>

        <ul className="flex min-w-0 flex-1 flex-col gap-1.5">
          {data.map((item) => {
            const pct = Math.round((item.value / total) * 100);
            return (
              <li key={item.name} className="flex items-center justify-between gap-2 text-[11px]">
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
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
