import { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { TimelineEntry } from '@/types';
import type { Summary } from '@/types';
import { downsampleNote } from '@/lib/downsample';
import { useDownsampledByValue } from '@/hooks/useDownsampledByValue';

const MAX_CHART_POINTS = 200;

interface ArchitectureEvolutionChartProps {
  timeline: TimelineEntry[];
  summary?: Summary;
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
}

export function ArchitectureEvolutionChart({ timeline, summary }: ArchitectureEvolutionChartProps) {
  const allPoints = useMemo(() => {
    if (timeline && timeline.length > 0) {
      return timeline.map((entry) => ({
        date: formatDate(entry.analyzed_at),
        score: Math.round(entry.score ?? 0),
        fullDate: entry.analyzed_at,
      }));
    }

    // Never synthesize a history. Without snapshots there is no evolution to
    // plot and the empty state is the honest answer.
    return [];
  }, [timeline]);

  // PERF-05/FE-08: keep rendering bounded off-thread (points are real).
  const chartData = useDownsampledByValue(allPoints, 'score', MAX_CHART_POINTS);
  const downsampledNote = downsampleNote(allPoints.length, chartData.length);

  const stats = useMemo(() => {
    if (chartData.length < 2) return { change: 0, trend: 'neutral', direction: '' };
    const first = chartData[0];
    const last = chartData[chartData.length - 1];
    if (!first || !last) return { change: 0, trend: 'neutral', direction: '' };
    const change = last.score - first.score;
    return {
      change: Math.abs(change),
      trend: change > 0 ? 'improvement' : change < 0 ? 'degradation' : 'neutral',
      direction: change > 0 ? '+' : change < 0 ? '-' : '',
    };
  }, [chartData]);

  if (chartData.length === 0) {
    return (
      <div className="glass-card p-6">
        <h2 className="text-xl font-bold text-[var(--theme-text)]">Architecture Evolution</h2>
        <p className="text-sm mt-2 text-[var(--theme-text-tertiary)]">
          No snapshot history is available. Run another analysis to start an evolution timeline.
        </p>
      </div>
    );
  }

  const trendColor = stats.trend === 'improvement' ? 'var(--color-success)' : stats.trend === 'degradation' ? 'var(--color-danger)' : 'var(--color-brand-primary)';
  const trendBg = stats.trend === 'improvement' ? 'rgba(16,185,129,0.1)' : stats.trend === 'degradation' ? 'rgba(239,68,68,0.1)' : 'rgba(79,70,229,0.1)';

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const { date, score } = payload[0].payload;
      return (
        <div className="glass-panel px-3 py-2 text-sm rounded-xl">
          <p className="font-semibold text-[var(--theme-text)]">{date}</p>
          <p style={{ color: 'var(--color-brand-primary)' }}>Score: {score}/100</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[var(--theme-text)]">Architecture Evolution</h2>
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium" style={{ backgroundColor: trendBg, color: trendColor }}>
          <svg className="h-4 w-4" viewBox="0 0 12 12" fill="none">
            {stats.trend === 'improvement' && <path d="M2 8L6 2L10 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />}
            {stats.trend === 'degradation' && <path d="M2 2L6 8L10 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />}
            {stats.trend === 'neutral' && <line x1="2" y1="6" x2="10" y2="6" stroke="currentColor" strokeWidth="1.5" />}
          </svg>
          <span>{stats.direction}{stats.change}{stats.trend === 'improvement' ? ' improving' : stats.trend === 'degradation' ? ' degrading' : ' stable'}</span>
        </div>
      </div>

      <div className="glass-card p-5" role="region" aria-label="Architecture evolution chart">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }} accessibilityLayer>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--theme-border)" vertical={false} />
            <XAxis dataKey="date" stroke="var(--theme-text-tertiary)" style={{ fontSize: '12px' }} tickLine={false} />
            <YAxis domain={[40, 100]} stroke="var(--theme-text-tertiary)" style={{ fontSize: '12px' }} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Line type="monotone" dataKey="score" stroke="var(--color-brand-primary)" strokeWidth={2.5} dot={{ fill: 'var(--color-brand-primary)', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, strokeWidth: 0 }} isAnimationActive />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <p className="text-sm text-[var(--theme-text-tertiary)]">
        Based on {allPoints.length} recent analysis{allPoints.length !== 1 ? 'es' : ''}
        {downsampledNote ? ` (showing ${downsampledNote} points)` : ''}, your architecture score shows a{' '}
        <span className="font-medium" style={{ color: trendColor }}>
          {stats.trend === 'improvement' ? 'positive trend' : stats.trend === 'degradation' ? 'negative trend' : 'stable pattern'}
        </span>.
      </p>
    </div>
  );
}
