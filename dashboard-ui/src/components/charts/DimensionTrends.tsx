import { useMemo } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { TrendingDown, TrendingUp } from 'lucide-react';
import type { TimelineEntry } from '@/types';
import { PremiumCard, SectionHeader } from '@/components/premium';
import { useTranslation } from '@/hooks/useTranslation';
import { buildDimensionTrends, buildLayerTrends, layerDelta } from '@/lib/trends';
import { downsampleNote } from '@/lib/downsample';
import { useDownsampledByValue } from '@/hooks/useDownsampledByValue';

const MAX_CHART_POINTS = 200;

interface DimensionTrendsProps {
  timeline?: TimelineEntry[];
}

const DIMENSIONS = [
  { key: 'complexity', color: 'var(--gold)' },
  { key: 'coupling', color: 'var(--teal)' },
  { key: 'maintainability', color: 'var(--sky)' },
  { key: 'cohesion', color: 'var(--rose)' },
] as const;

function shortDate(value: string, locale: string): string {
  return new Date(value).toLocaleDateString(locale === 'en' ? 'en-US' : 'es-ES', {
    month: 'short',
    day: 'numeric',
  });
}

function Delta({ value }: { value: number }) {
  if (value === 0) {
    return <span className="text-[var(--muted-foreground)]">0</span>;
  }
  const positive = value > 0;
  const Icon = positive ? TrendingUp : TrendingDown;
  return (
    <span
      className="inline-flex items-center gap-0.5 font-semibold tabular-nums"
      style={{ color: positive ? 'var(--coral)' : 'var(--emerald)' }}
    >
      <Icon size={11} aria-hidden="true" />
      {positive ? `+${value}` : value}
    </span>
  );
}

export function DimensionTrends({ timeline = [] }: DimensionTrendsProps) {
  const { t, locale } = useTranslation();

  const dimensionPoints = useMemo(() => buildDimensionTrends(timeline), [timeline]);
  const layerTrends = useMemo(() => buildLayerTrends(timeline), [timeline]);
  const comparableLayers = layerTrends.filter((trend) => trend.points.length >= 2);

  const allChartData = dimensionPoints.map((point) => ({
    date: shortDate(point.analyzedAt, locale),
    complexity: point.complexity,
    coupling: point.coupling,
    maintainability: point.maintainability,
    cohesion: point.cohesion,
  }));
  // PERF-05/FE-08: bound rendered points off-thread (real points only).
  const chartData = useDownsampledByValue(allChartData, 'complexity', MAX_CHART_POINTS);
  const downsampledNote = downsampleNote(allChartData.length, chartData.length);

  return (
    <div className="grid grid-cols-12 gap-4">
      <PremiumCard className="col-span-12 p-5 lg:col-span-7">
        <div role="region" aria-label={t.get('trends.dimensionsTitle')}>
        <SectionHeader
          title={t.get('trends.dimensionsTitle')}
          description={t.get('trends.dimensionsDescription')}
        />
        <p className="sr-only">
          {`${t.get('trends.dimensionsTitle')}: ${chartData.length}`}
        </p>
        {downsampledNote && (
          <p className="mt-1 text-[10px] text-[var(--faint-foreground)]">
            {downsampledNote} points
          </p>
        )}
        {chartData.length < 2 ? (
          <p className="mt-4 rounded-lg border border-dashed border-[var(--border)] p-4 text-xs leading-relaxed text-[var(--muted-foreground)]">
            {t.get('trends.dimensionEmpty')}
          </p>
        ) : (
          <div className="mt-3">
            <ResponsiveContainer width="100%" height={230}>
              <LineChart data={chartData} margin={{ top: 4, right: 8, bottom: 0, left: -18 }} accessibilityLayer>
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
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: '8px',
                    fontSize: '11px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '10px' }} />
                {DIMENSIONS.map(({ key, color }) => (
                  <Line
                    key={key}
                    type="monotone"
                    dataKey={key}
                    name={t.get(`trends.dimensions.${key}`, key)}
                    stroke={color}
                    strokeWidth={2}
                    dot={{ r: 2, fill: color }}
                    connectNulls
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
        </div>
      </PremiumCard>

      <PremiumCard className="col-span-12 p-5 lg:col-span-5">
        <SectionHeader
          title={t.get('trends.layersTitle')}
          description={t.get('trends.layersDescription')}
        />
        {comparableLayers.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-[var(--border)] p-4 text-xs leading-relaxed text-[var(--muted-foreground)]">
            {t.get('trends.layerEmpty')}
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] text-[10px] uppercase text-[var(--muted-foreground)]">
                  <th className="px-2 py-2 text-left">{t.get('trends.layer')}</th>
                  <th className="px-2 py-2 text-right">{t.get('trends.entities')}</th>
                  <th className="px-2 py-2 text-right" title={t.get('trends.archSmellsHint')}>
                    {t.get('trends.archSmells')}
                  </th>
                  <th className="px-2 py-2 text-right">{t.get('trends.codeSmells')}</th>
                  <th className="px-2 py-2 text-right">{t.get('trends.critical')}</th>
                </tr>
              </thead>
              <tbody>
                {comparableLayers.map((trend) => {
                  const last = trend.points[trend.points.length - 1]!;
                  const delta = layerDelta(trend);
                  return (
                    <tr key={trend.layer} className="border-b border-[var(--border)] last:border-0">
                      <td className="px-2 py-2 font-medium text-[var(--foreground)]">
                        {t.get(`trends.layers.${trend.layer}`, trend.layer)}
                      </td>
                      <td className="px-2 py-2 text-right tabular-nums text-[var(--muted-foreground)]">
                        {last.entities}
                        {delta && delta.entities !== 0 && (
                          <span className="ml-1">
                            <Delta value={delta.entities} />
                          </span>
                        )}
                      </td>
                      <td className="px-2 py-2 text-right tabular-nums text-[var(--muted-foreground)]">
                        {last.smells}
                        {delta && delta.smells !== 0 && (
                          <span className="ml-1">
                            <Delta value={delta.smells} />
                          </span>
                        )}
                      </td>
                      <td className="px-2 py-2 text-right tabular-nums text-[var(--muted-foreground)]">
                        {last.code_smells ?? 0}
                        {delta && delta.codeSmells !== 0 && (
                          <span className="ml-1">
                            <Delta value={delta.codeSmells} />
                          </span>
                        )}
                      </td>
                      <td className="px-2 py-2 text-right tabular-nums text-[var(--muted-foreground)]">
                        {last.critical}
                        {delta && delta.critical !== 0 && (
                          <span className="ml-1">
                            <Delta value={delta.critical} />
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </PremiumCard>
    </div>
  );
}
