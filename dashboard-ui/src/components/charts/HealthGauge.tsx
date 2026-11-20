import { useMemo } from 'react';
import type { AnalysisModel } from '@/types';
import { useTranslation } from '@/hooks/useTranslation';

interface HealthGaugeProps {
  model?: AnalysisModel;
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function describeArc(cx: number, cy: number, r: number, start: number, end: number) {
  const s = polarToCartesian(cx, cy, r, start);
  const e = polarToCartesian(cx, cy, r, end);
  const large = end - start > 180 ? 1 : 0;
  return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
}

const ARC_RADIUS = 52;
const STROKE_WIDTH = 9;
const VIEWBOX = 120;
const CX = VIEWBOX / 2;
const CY = VIEWBOX / 2;
const ANGLE_START = 135;
const ANGLE_END = 405;
const TOTAL_ARC = ANGLE_END - ANGLE_START;

function GaugeArc({ value, color }: { value: number; color: string }) {
  const healthy = Math.max(0, Math.min(value, 100));
  const span = TOTAL_ARC * (healthy / 100);
  const path = describeArc(CX, CY, ARC_RADIUS, ANGLE_START, ANGLE_START + span);
  const bgPath = describeArc(CX, CY, ARC_RADIUS, ANGLE_START, ANGLE_END);
  return (
    <>
      <path d={bgPath} fill="none" stroke="var(--border)" strokeWidth={STROKE_WIDTH} strokeLinecap="round" />
      <path d={path} fill="none" stroke={color} strokeWidth={STROKE_WIDTH} strokeLinecap="round" />
    </>
  );
}

export function HealthGauge({ model }: HealthGaugeProps) {
  const { t } = useTranslation();
  const score = useMemo(() => {
    const raw = (model as any)?.architecture_analysis?.score?.overall;
    return typeof raw === 'number' && Number.isFinite(raw) ? Math.round(raw) : null;
  }, [model]);

  const grade = (model as any)?.architecture_analysis?.score?.grade;
  const healthColor =
    score === null
      ? 'var(--muted-foreground)'
      : score >= 80
        ? 'var(--emerald)'
        : score >= 50
          ? 'var(--gold)'
          : 'var(--coral)';
  const status =
    score === null
      ? t.get('healthGauge.noData')
      : score >= 80
        ? t.get('healthGauge.healthy')
        : score >= 50
          ? t.get('healthGauge.warning')
          : t.get('healthGauge.critical');

  return (
    <div className="premium-card flex flex-col gap-4">
      <p className="eyebrow">{t.get('healthGauge.eyebrow')}</p>

      <div className="flex items-center justify-between gap-4">
        <div className="flex w-1/2 items-center justify-center">
          <svg
            viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`}
            className="w-full max-w-[112px]"
            role="img"
            aria-label={
              score === null
                ? t.get('healthGauge.noScoreAria')
                : t.replace(t.get('healthGauge.scoreAria'), { score })
            }
          >
            <GaugeArc value={score ?? 0} color={healthColor} />
            <text
              x={CX}
              y={CY + 3}
              textAnchor="middle"
              fill="var(--foreground)"
              fontSize="20"
              fontWeight="600"
              fontFamily="var(--font-sans), system-ui, sans-serif"
              letterSpacing="-0.03em"
            >
              {score === null ? '—' : score}
            </text>
            <text
              x={CX}
              y={CY + 15}
              textAnchor="middle"
              fill="var(--muted-foreground)"
              fontSize="8"
              fontFamily="var(--font-sans), system-ui, sans-serif"
            >
              {t.get('healthGauge.outOf100')}
            </text>
          </svg>
        </div>

        <dl className="flex w-1/2 flex-col gap-2.5">
          {[
            { label: t.get('healthGauge.status'), value: status, color: healthColor },
            { label: t.get('healthGauge.grade'), value: grade || '—', color: healthColor },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between gap-2 text-[11px]">
              <dt className="text-[var(--muted-foreground)]">{item.label}</dt>
              <dd className="font-semibold tabular-nums" style={{ color: item.color }}>
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <p className="text-[11px] leading-relaxed text-[var(--muted-foreground)]">
        {score === null
          ? t.get('healthGauge.noScoreBody')
          : t.get('healthGauge.body')}
      </p>
    </div>
  );
}
