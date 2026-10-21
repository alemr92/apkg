import { useMemo } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import type { AnalysisModel, TimelineEntry } from '@/types';



interface TrendsChartProps {
  model?: AnalysisModel;
  timeline?: TimelineEntry[];
}

export function TrendsChart({ model, timeline }: TrendsChartProps) {
  const data = useMemo(() => {
    if (timeline && timeline.length > 0) {
      // Filter to keep only the latest snapshot per calendar day
      const dailyMap = new Map<string, typeof timeline[0]>();
      timeline.forEach((t) => {
        const dateKey = new Date(t.analyzed_at).toLocaleDateString();
        dailyMap.set(dateKey, t);
      });
      const filteredTimeline = Array.from(dailyMap.values());

      return filteredTimeline.map((t) => ({
        date: new Date(t.analyzed_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        Complexity: Math.round(t.complexity_score || 0),
        Dependencies: Math.round(t.coupling_score || 0),
        Risks: t.smells_count || 0
      }));
    }
    if (!model?.architecture_analysis?.score) return [];
    const sc = model.architecture_analysis.score;
    const dims = sc.dimensions;
    const extract = (d: any) => typeof d === 'number' ? d : d?.score || 0;
    return [
      { 
        date: 'Current', 
        Complexity: extract(dims.complexity) || 70, 
        Dependencies: extract(dims.coupling) || 65, 
        Risks: dims.criticalRisks || 0 
      },
    ];
  }, [model, timeline]);

  const lines = [
    { key: 'Complexity', color: 'var(--violet)' },
    { key: 'Dependencies', color: 'var(--teal)' },
    { key: 'Risks', color: 'var(--coral)' },
  ];

  if (!data.length) return null;

  return (
    <div className="flex flex-col rounded-xl p-4 h-full" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] mb-3" style={{ color: 'var(--muted-foreground)' }}>
        Trends Over Time
      </span>
      <div className="flex-1" style={{ minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -16 }}>
            <defs>
              {lines.map(({ key, color }) => (
                <linearGradient key={key} id={`trendGrad${key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={color} stopOpacity={0.18} />
                  <stop offset="95%" stopColor={color} stopOpacity={0.02} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis dataKey="date" stroke="var(--muted-foreground)" style={{ fontSize: '10px' }} tickLine={false} axisLine={false} />
            <YAxis domain={[0, 100]} stroke="var(--muted-foreground)" style={{ fontSize: '10px' }} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }} />
            {lines.map(({ key, color }) => (
              <Area key={key} type="monotone" dataKey={key} stroke={color} strokeWidth={2} fill={`url(#trendGrad${key})`} dot={false} activeDot={{ r: 4, fill: color, stroke: 'var(--surface)', strokeWidth: 2 }} />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="flex items-center gap-4 mt-2">
        {lines.map(({ key, color }) => (
          <div key={key} className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full" style={{ background: color }} />
            <span className="text-[10px]" style={{ color: 'var(--muted-foreground)' }}>{key}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
