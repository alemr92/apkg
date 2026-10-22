import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import type { AnalysisModel } from '@/types';



interface AssetsDonutProps {
  model?: AnalysisModel;
}

export function AssetsDonut({ model }: AssetsDonutProps) {
  const data = useMemo(() => {
    if (!model?.entities) return [];
    const e = model.entities;
    return [
      { name: 'Controllers', value: e.controllers?.length || 0, color: 'var(--violet)' },
      { name: 'Services', value: e.services?.length || 0, color: 'var(--sky)' },
      { name: 'Repositories', value: e.repositories?.length || 0, color: 'var(--teal)' },
      { name: 'DTOs', value: e.dtos?.length || 0, color: 'var(--emerald)' },
      { name: 'Configs', value: e.configs?.length || 0, color: 'var(--amber)' },
      { name: 'Others', value: (e.mappers?.length || 0) + (e.entities?.length || 0), color: 'var(--coral)' },
    ].filter(d => d.value > 0);
  }, [model]);

  const total = useMemo(() => data.reduce((s, d) => s + d.value, 0), [data]);
  const chartData = useMemo(
    () => data.map((entry) => ({ ...entry, 'aria-label': `${entry.name}: ${entry.value}` })),
    [data],
  );

  if (total === 0) {
    return (
      <div className="flex flex-col rounded-xl p-4 h-full items-center justify-center" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
        <span className="text-xs text-[var(--muted-foreground)]">No entity data available</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col rounded-xl p-4 h-full" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] mb-3" style={{ color: 'var(--muted-foreground)' }}>
        Assets by Type
      </span>
      <div className="flex items-center justify-between gap-4 flex-1 min-h-0 overflow-hidden">
        <div className="relative w-28 h-28 flex-shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={chartData} innerRadius={28} outerRadius={46} paddingAngle={2} dataKey="value" stroke="none" cx="50%" cy="50%">
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[13px] font-extrabold tabular-nums leading-none" style={{ color: 'var(--foreground)' }}>
              {total.toLocaleString()}
            </span>
            <span className="text-[8px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] mt-0.5">Total</span>
          </div>
        </div>
        <div className="flex-1 flex flex-col gap-1 min-w-0">
          {data.map((item) => {
            const pct = Math.round((item.value / total) * 100);
            return (
              <div key={item.name} className="flex items-center justify-between w-full text-[9px] font-semibold">
                <div className="flex items-center gap-1.5 min-w-0">
                  <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: item.color }} />
                  <span className="truncate" style={{ color: 'var(--muted-foreground)' }}>{item.name}</span>
                </div>
                <span className="tabular-nums ml-1 whitespace-nowrap" style={{ color: 'var(--foreground)' }}>
                  {item.value.toLocaleString()} <span className="text-[8px] text-[var(--muted-foreground)]">({pct}%)</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
