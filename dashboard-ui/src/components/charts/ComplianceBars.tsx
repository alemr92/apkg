import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, LabelList, CartesianGrid } from 'recharts';
import type { AnalysisModel } from '@/types';
import { EmptyState } from '@/components/premium';
import { Gauge } from 'lucide-react';

interface ComplianceBarsProps {
  model?: AnalysisModel;
}

export function ComplianceBars({ model }: ComplianceBarsProps) {
  const data = useMemo(() => {
    const dims = (model as any)?.architecture_analysis?.score?.dimensions;
    if (!dims) return [];
    const extract = (d: any) => Math.round(typeof d === 'number' ? d : d?.score || 0);
    return [
      { name: 'Complejidad', score: extract(dims.complexity) },
      { name: 'Acoplamiento', score: extract(dims.coupling) },
      { name: 'Mantenibilidad', score: extract(dims.maintainability) },
      { name: 'Cohesión', score: extract(dims.cohesion || dims.modularity) },
      { name: 'Capas', score: extract(dims.layering) },
    ];
  }, [model]);

  if (!data.length) {
    return (
      <div className="premium-card flex h-full items-center justify-center">
        <EmptyState
          title="Sin dimensiones medidas"
          description="El análisis no devolvió puntuaciones por dimensión."
          icon={<Gauge size={18} aria-hidden="true" />}
        />
      </div>
    );
  }

  return (
    <div className="premium-card flex h-full flex-col">
      <div className="flex items-baseline justify-between gap-2">
        <p className="eyebrow">Dimensiones de arquitectura</p>
        <span className="text-[10px] text-[var(--faint-foreground)]">0–100</span>
      </div>

      <div className="mt-4 flex-1" style={{ minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 18, right: 4, bottom: 4, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
            <XAxis
              dataKey="name"
              stroke="var(--muted-foreground)"
              style={{ fontSize: '9px' }}
              tickLine={false}
              axisLine={false}
              interval={0}
              angle={-22}
              textAnchor="end"
              height={46}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              stroke="var(--muted-foreground)"
              style={{ fontSize: '10px' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v}`}
              width={34}
            />
            <Bar dataKey="score" radius={[4, 4, 0, 0]} barSize={18} fill="var(--gold)" isAnimationActive={false}>
              <LabelList
                dataKey="score"
                position="top"
                style={{ fontSize: '9px', fontWeight: 600, fill: 'var(--foreground)' }}
                formatter={(v: number) => `${v}`}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
