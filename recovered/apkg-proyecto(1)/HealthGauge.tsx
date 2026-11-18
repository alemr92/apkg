import { useMemo } from 'react';
import type { AnalysisModel } from '@/types';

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
const STROKE_WIDTH = 10;
const VIEWBOX = 120;
const CX = VIEWBOX / 2;
const CY = VIEWBOX / 2;
const ANGLE_START = 135;
const ANGLE_END = 405;
const TOTAL_ARC = ANGLE_END - ANGLE_START;

function GaugeArc({ value }: { value: number }) {
  const healthy = Math.min(value, 100);
  const color = healthy >= 80 ? 'var(--emerald)' : healthy >= 50 ? 'var(--amber)' : 'var(--coral)';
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
  const value = useMemo(() => Math.round(model?.architecture_analysis?.score?.overall ?? 98.7), [model]);
  const healthColor = value >= 80 ? 'var(--emerald)' : value >= 50 ? 'var(--amber)' : 'var(--coral)';

  return (
    <div className="flex flex-col rounded-xl p-4 h-full justify-between" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
      <span className="text-[11px] font-semibold uppercase tracking-[0.12em] mb-3" style={{ color: 'var(--muted-foreground)' }}>
        Architecture Health
      </span>
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 flex-1">
        <div className="w-full sm:w-1/2 flex items-center justify-center">
          <svg viewBox={`0 0 ${VIEWBOX} ${VIEWBOX}`} className="w-full max-w-[100px]">
            <GaugeArc value={value} />
            <text x={CX} y={CY + 2} textAnchor="middle" fill="var(--foreground)" fontSize="17" fontWeight="800" fontFamily="var(--font-sans), system-ui, sans-serif" letterSpacing="-0.03em">{value}%</text>
            <text x={CX} y={CY + 13} textAnchor="middle" fill="var(--muted-foreground)" fontSize="8" fontWeight="600" fontFamily="var(--font-sans), system-ui, sans-serif">Score</text>
          </svg>
        </div>
        <div className="w-full sm:w-1/2 flex flex-col gap-2">
          {[
            { label: 'Overall', value: `${value}%`, color: healthColor },
            { label: 'Grade', value: value >= 90 ? 'A' : value >= 80 ? 'B' : value >= 70 ? 'C' : value >= 60 ? 'D' : 'F', color: healthColor },
            { label: 'Status', value: value >= 80 ? 'Healthy' : value >= 50 ? 'Warning' : 'Critical', color: healthColor },
          ].map((item) => (
            <div key={item.label} className="flex items-center justify-between w-full text-[11px]">
              <div className="flex items-center gap-1.5 min-w-0">
                <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: item.color }} />
                <span className="truncate" style={{ color: 'var(--muted-foreground)' }}>{item.label}</span>
              </div>
              <span className="font-semibold tabular-nums ml-1" style={{ color: 'var(--foreground)' }}>{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
