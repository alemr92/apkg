import { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Cell, LabelList, CartesianGrid } from 'recharts';
import type { AnalysisModel } from '@/types';



interface ComplianceBarsProps {
  model?: AnalysisModel;
}

export function ComplianceBars({ model }: ComplianceBarsProps) {
  const data = useMemo(() => {
    const dims = model?.architecture_analysis?.score?.dimensions;
    if (!dims) return [];
    const extract = (d: any) => Math.round(typeof d === 'number' ? d : d?.score || 0);
    return [
      { name: 'Complexity', score: extract(dims.complexity), color: 'var(--violet)' },
      { name: 'Coupling', score: extract(dims.coupling), color: 'var(--sky)' },
      { name: 'Maintain', score: extract(dims.maintainability), color: 'var(--teal)' },
      { name: 'Cohesion', score: extract(dims.cohesion || dims.modularity), color: 'var(--emerald)' },
      { name: 'Layering', score: extract(dims.layering), color: 'var(--amber)' },
    ].filter(d => d.score > 0);
  }, [model]);

  if (!data.length) return null;

  return (
    <div className="flex flex-col rounded-xl p-4 h-full" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] mb-3" style={{ color: 'var(--muted-foreground)' }}>
        Architecture Dimensions
      </span>
      <div className="flex-1" style={{ minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 16, right: 4, bottom: 4, left: 4 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" opacity={0.5} />
            <XAxis dataKey="name" stroke="var(--muted-foreground)" style={{ fontSize: '9px', fontWeight: 600 }} tickLine={false} axisLine={false} />
            <YAxis domain={[0, 100]} stroke="var(--muted-foreground)" style={{ fontSize: '8px', fontWeight: 600 }} tickLine={false} axisLine={false} tickFormatter={(v) => `${v}%`} width={30} />
            <Bar dataKey="score" radius={[4, 4, 0, 0]} barSize={16} isAnimationActive={false}>
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
              <LabelList dataKey="score" position="top" style={{ fontSize: '9px', fontWeight: 700, fill: 'var(--foreground)' }} formatter={(v: number) => `${v}%`} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
