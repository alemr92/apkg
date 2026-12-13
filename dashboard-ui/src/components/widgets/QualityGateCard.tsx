import { useMemo } from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Clock } from 'lucide-react';
import type { AnalysisModel } from '@/types';
import { StatusPill } from '@/components/premium';

interface QualityGateCardProps {
  model?: AnalysisModel | null;
}

const DEBT_MINUTES: Record<string, number> = {
  critical: 60,
  high: 30,
  medium: 15,
  low: 5,
  info: 0,
};

function formatDebt(minutes: number): string {
  if (minutes <= 0) return '0 min';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins} min`;
  return mins === 0 ? `${hours} h` : `${hours} h ${mins} min`;
}

export function QualityGateCard({ model }: QualityGateCardProps) {
  const gate = useMemo(() => {
    const score = Number(
      model?.architecture_analysis?.score?.overall ?? model?.summary?.archScore?.overall ?? 0,
    );
    const archSmells = (
      model?.architecture_analysis as
        | { smells_new?: { detected?: Array<{ severity?: string }> } }
        | undefined
    )?.smells_new?.detected;
    const modelSmells = model?.smell_analysis?.smells as
      | Array<{ severity?: string }>
      | undefined;
    const smells: Array<{ severity?: string }> = Array.isArray(modelSmells)
      ? modelSmells
      : Array.isArray(archSmells)
        ? archSmells
        : [];
    const cycles = Number(
      model?.architecture_analysis?.graph?.num_cycles ??
        model?.summary?.graph?.cycleCount ??
        0,
    );
    const criticalSmells = smells.filter(
      (s) => String(s?.severity || '').toLowerCase() === 'critical',
    ).length;
    const debtMinutes = smells.reduce(
      (sum, s) => sum + (DEBT_MINUTES[String(s?.severity || 'medium').toLowerCase()] ?? 10),
      0,
    );

    const checks = [
      { id: 'score', label: 'Score >= 60', actual: Math.round(score), threshold: 60, passed: score >= 60 },
      { id: 'critical', label: 'Críticos <= 0', actual: criticalSmells, threshold: 0, passed: criticalSmells === 0 },
      { id: 'cycles', label: 'Ciclos <= 0', actual: cycles, threshold: 0, passed: cycles === 0 },
    ];
    const allPassed = checks.every((c) => c.passed);
    const hardFail = !checks[0].passed || !checks[1].passed;
    const status: 'PASS' | 'WARN' | 'FAIL' = allPassed ? 'PASS' : hardFail ? 'FAIL' : 'WARN';

    return { status, checks, debtMinutes };
  }, [model]);

  const tone = gate.status === 'PASS' ? 'emerald' : gate.status === 'WARN' ? 'gold' : 'coral';

  return (
    <div className="premium-card flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="eyebrow">Quality Gate</p>
        <StatusPill tone={tone} dot>
          {gate.status}
        </StatusPill>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs">
        <span className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
          <Clock size={13} aria-hidden="true" />
          Deuda técnica est.
        </span>
        <span className="font-semibold tabular-nums text-[var(--foreground)]">
          {formatDebt(gate.debtMinutes)}
        </span>
      </div>

      <ul className="space-y-1.5">
        {gate.checks.map((check) => {
          const Icon = check.passed
            ? CheckCircle2
            : gate.status === 'WARN'
              ? AlertTriangle
              : XCircle;
          return (
            <li
              key={check.id}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <span className="flex items-center gap-1.5 text-[var(--muted-foreground)]">
                <Icon
                  size={13}
                  style={{
                    color: check.passed
                      ? 'var(--emerald)'
                      : gate.status === 'WARN'
                        ? 'var(--gold)'
                        : 'var(--coral)',
                  }}
                  aria-hidden="true"
                />
                {check.label}
              </span>
              <span className="font-mono text-[11px] tabular-nums text-[var(--foreground)]">
                {check.actual} / {check.threshold}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
