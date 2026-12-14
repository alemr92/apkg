import { useMemo } from 'react';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Line, LineChart } from 'recharts';
import type { AnalysisModel, TimelineEntry } from '@/types';
import { useTranslation } from '@/hooks/useTranslation';
import { downsampleNote } from '@/lib/downsample';
import { useDownsampledByValue } from '@/hooks/useDownsampledByValue';

const MAX_CHART_POINTS = 200;

interface TrendsChartProps {
  model?: AnalysisModel;
  timeline?: TimelineEntry[];
}

const SERIES = [
  { key: 'complexity', color: 'var(--gold)' },
  { key: 'coupling', color: 'var(--teal)' },
  { key: 'findings', color: 'var(--rose)' },
] as const;

interface TrendPoint {
  date: string;
  complexity: number;
  coupling: number;
  findings: number;
}

export function TrendsChart({ model, timeline }: TrendsChartProps) {
  const { t } = useTranslation();
  const series = useMemo((): TrendPoint[] => {
    if (!timeline || timeline.length < 2) return [];

    // Keep only the latest snapshot per calendar day.
    const daily = new Map<string, TimelineEntry>();
    timeline.forEach((entry) => {
      daily.set(new Date(entry.analyzed_at).toLocaleDateString(), entry);
    });

    return Array.from(daily.values()).map((entry) => ({
      date: new Date(entry.analyzed_at).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      }),
      complexity: Math.round(entry.complexity_score || 0),
      coupling: Math.round(entry.coupling_score || 0),
      findings: entry.smells_count || 0,
    }));
  }, [timeline]);

  // PERF-05/FE-08: bound rendered points off-thread (real points only).
  const chartSeries = useDownsampledByValue(series, 'complexity', MAX_CHART_POINTS);
  const downsampledNote = downsampleNote(series.length, chartSeries.length);

  const current = useMemo(() => {
    const dims = model?.architecture_analysis?.score?.dimensions;
    const extract = (d: number | { score?: number } | undefined) =>
      Math.round(typeof d === 'number' ? d : d?.score || 0);
    const smells = model?.smell_analysis as { total_count?: unknown } | undefined;
    const total = typeof smells?.total_count === 'number' ? smells.total_count : 0;
    return [
      { label: t.get('trendsChart.complexity'), value: extract(dims?.complexity), color: 'var(--gold)' },
      { label: t.get('trendsChart.coupling'), value: extract(dims?.coupling), color: 'var(--teal)' },
      { label: t.get('trendsChart.findings'), value: total, color: 'var(--rose)' },
    ];
  }, [model, t]);

  if (series.length === 0) {
    return (
      <div className="premium-card flex h-full flex-col">
        <p className="eyebrow">{t.get('trendsChart.eyebrow')}</p>
        <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted-foreground)]">
          {t.get('trendsChart.emptyDesc')}
        </p>
        <dl className="mt-4 flex flex-1 flex-col justify-center gap-3">
          {current.map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-2 text-[11px] text-[var(--muted-foreground)]">
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ background: item.color }}
                  aria-hidden="true"
                />
                {item.label}
              </dt>
              <dd className="text-sm font-semibold tabular-nums text-[var(--foreground)]">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 border-t border-[var(--border)] pt-2 text-[10px] text-[var(--faint-foreground)]">
          {t.get('trendsChart.currentValues')}
        </p>
      </div>
    );
  }

  return (
    <div
      className="premium-card flex h-full flex-col"
      role="region"
      aria-label={t.get('trendsChart.eyebrow')}
    >
      <p className="eyebrow">{t.get('trendsChart.eyebrow')}</p>
      <p className="sr-only">
        {chartSeries.map((p: TrendPoint) => `${p.date}: ${p.complexity}/${p.coupling}/${p.findings}`).join('; ')}
      </p>
      {downsampledNote && (
        <p className="mt-1 text-[10px] text-[var(--faint-foreground)]">
          {downsampledNote} points
        </p>
      )}
      <div className="mt-3 flex-1" style={{ minHeight: 0 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartSeries} margin={{ top: 4, right: 4, bottom: 0, left: -20 }} accessibilityLayer>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
            <XAxis
              dataKey="date"
              stroke="var(--muted-foreground)"
              style={{ fontSize: '10px' }}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              domain={[0, 100]}
              stroke="var(--muted-foreground)"
              style={{ fontSize: '10px' }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--surface-elevated)',
                border: '1px solid var(--border)',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            {SERIES.map(({ key, color }) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke={color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 3, fill: color, stroke: 'var(--surface)', strokeWidth: 2 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-4">
        {SERIES.map(({ key, color }) => (
          <span key={key} className="flex items-center gap-1.5 text-[10px] text-[var(--muted-foreground)]">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} aria-hidden="true" />
            {t.get(`trendsChart.${key}`)}
          </span>
        ))}
      </div>
    </div>
  );
}
