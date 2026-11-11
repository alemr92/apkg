import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Download, Info, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { AnalysisModel } from '@/types';
import { api } from '@/lib/api';
import { PageHeader, PremiumCard, SectionHeader, StatusPill } from '@/components/premium';

interface ComplianceViewProps {
  model: AnalysisModel;
}

const DIMENSION_META: Record<string, { label: string; description: string; color: string }> = {
  maintainability: {
    label: 'Mantenibilidad',
    description: 'Facilidad para modificar y extender el código sin introducir regresiones.',
    color: 'var(--teal)',
  },
  modularity: {
    label: 'Modularidad',
    description: 'Separación de responsabilidades entre módulos y paquetes.',
    color: 'var(--gold)',
  },
  cohesion: {
    label: 'Cohesión',
    description: 'Grado en que cada componente agrupa responsabilidades relacionadas.',
    color: 'var(--sky)',
  },
  complexity: {
    label: 'Complejidad',
    description: 'Control de la complejidad ciclomática y del tamaño de los métodos.',
    color: 'var(--rose)',
  },
  layering: {
    label: 'Capas',
    description: 'Respeto de las dependencias permitidas entre capas arquitectónicas.',
    color: 'var(--coral)',
  },
  coupling: {
    label: 'Acoplamiento',
    description: 'Dependencias entrantes y salientes entre entidades del sistema.',
    color: 'var(--emerald)',
  },
};

function toNumber(value: unknown): number {
  if (typeof value === 'number') return value;
  if (value && typeof value === 'object' && 'score' in (value as any)) {
    return Number((value as any).score) || 0;
  }
  return Number(value) || 0;
}

function statusFor(score: number): 'pass' | 'partial' | 'fail' {
  if (score >= 70) return 'pass';
  if (score >= 50) return 'partial';
  return 'fail';
}

const STATUS_LABEL: Record<'pass' | 'partial' | 'fail', string> = {
  pass: 'Adecuado',
  partial: 'Parcial',
  fail: 'Requiere atención',
};

const STATUS_TONE = {
  pass: 'emerald',
  partial: 'gold',
  fail: 'coral',
} as const;

export function ComplianceView({ model }: ComplianceViewProps) {
  const { projectId } = useParams<{ projectId: string }>();
  const [generating, setGenerating] = useState(false);
  const [pdfError, setPdfError] = useState('');

  const dimensions = useMemo(() => {
    const raw = (model as any)?.architecture_analysis?.score?.dimensions || {};
    return Object.entries(DIMENSION_META)
      .map(([key, meta]) => {
        const score = Math.round(toNumber(raw[key]));
        return {
          key,
          ...meta,
          score,
          status: statusFor(score),
        };
      })
      .sort((a, b) => a.score - b.score);
  }, [model]);

  const smells = useMemo(() => {
    const list = (model as any)?.smell_analysis?.smells;
    return Array.isArray(list) ? list : [];
  }, [model]);

  const criticalCount = useMemo(
    () => smells.filter((smell: any) => smell.severity === 'critical').length,
    [smells],
  );

  const graph = (model as any)?.architecture_analysis?.graph || {};
  const classes = (model as any)?.universal?.classes?.length || 0;
  const endpoints =
    (Array.isArray((model as any)?.endpoints) ? (model as any).endpoints.length : 0) ||
    (model as any)?.summary?.endpointCount ||
    (model as any)?.entities?.controllers?.reduce(
      (total: number, controller: any) => total + (controller.endpoints?.length || 0),
      0,
    ) ||
    0;

  const readiness = dimensions.length
    ? Math.round(dimensions.reduce((total, dimension) => total + dimension.score, 0) / dimensions.length)
    : 0;

  const gaps = dimensions.filter((dimension) => dimension.status !== 'pass');

  const handleGenerateReport = async () => {
    if (!projectId || generating) return;
    setGenerating(true);
    setPdfError('');
    try {
      const blob = await api.exportPDF(projectId, 'audit');
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${projectId}-resumen.pdf`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setPdfError(err?.message || 'No se pudo generar el PDF. Ejecuta un análisis primero.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Calidad"
        title="Salud y preparación técnica"
        description="Evaluación de las dimensiones estructurales del análisis. No es una certificación de cumplimiento normativo."
        meta={
          <span className="text-xs text-[var(--muted-foreground)]">
            Preparación global: {readiness}/100
          </span>
        }
        actions={
          <StatusPill tone={readiness >= 70 ? 'emerald' : readiness >= 50 ? 'gold' : 'coral'}>
            {readiness >= 70 ? 'Base sólida' : readiness >= 50 ? 'Mejorable' : 'Frágil'}
          </StatusPill>
        }
      />

      <div className="flex items-start gap-3 rounded-xl border border-[color-mix(in_oklch,var(--gold)_28%,var(--border))] bg-[color-mix(in_oklch,var(--gold)_7%,var(--surface))] p-4">
        <Info size={18} className="mt-0.5 flex-shrink-0 text-[var(--gold)]" aria-hidden="true" />
        <div className="text-xs leading-relaxed text-[var(--muted-foreground)]">
          <p className="font-semibold text-[var(--foreground)]">Alcance de esta vista</p>
          <p className="mt-1">
            APKG analiza el código de forma determinista. Las puntuaciones reflejan estructura, capas, cohesión y
            acoplamiento reales. No emiten certificaciones SOC 2, ISO 27001, NIST, PCI DSS ni HIPAA.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {dimensions.map((dimension) => (
          <PremiumCard key={dimension.key} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[var(--foreground)]">{dimension.label}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
                  {dimension.description}
                </p>
              </div>
              <span
                className="text-2xl font-semibold tabular-nums"
                style={{ color: dimension.color }}
              >
                {dimension.score}
              </span>
            </div>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
              <div
                className="h-full rounded-full"
                style={{ width: `${Math.min(100, Math.max(0, dimension.score))}%`, background: dimension.color }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-[11px] text-[var(--muted-foreground)]">Escala 0–100</span>
              <StatusPill tone={STATUS_TONE[dimension.status]}>{STATUS_LABEL[dimension.status]}</StatusPill>
            </div>
          </PremiumCard>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-4">
        <PremiumCard className="col-span-12 p-5 lg:col-span-7">
          <SectionHeader
            title="Brechas prioritarias"
            description="Dimensiones por debajo del umbral de 70. Ordenadas de menor a mayor puntuación."
          />
          <div className="mt-4 space-y-2">
            {gaps.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-xs text-[var(--emerald)]">
                <CheckCircle2 size={16} aria-hidden="true" />
                Todas las dimensiones evaluadas superan el umbral de 70.
              </div>
            ) : (
              gaps.map((gap) => (
                <div
                  key={gap.key}
                  className="flex items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3"
                  style={{ borderLeft: `3px solid ${gap.color}` }}
                >
                  <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg" style={{ color: gap.color, background: `color-mix(in oklch, ${gap.color} 14%, transparent)` }}>
                    <ShieldAlert size={16} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[var(--foreground)]">{gap.label}</p>
                    <p className="text-[11px] text-[var(--muted-foreground)]">{gap.description}</p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums" style={{ color: gap.color }}>
                    {gap.score}
                  </span>
                </div>
              ))
            )}
          </div>
        </PremiumCard>

        <PremiumCard className="col-span-12 p-5 lg:col-span-5">
          <SectionHeader
            title="Indicadores verificables"
            description="Datos contados directamente sobre el modelo de análisis."
          />
          <div className="mt-4 space-y-2">
            {[
              { label: 'Clases analizadas', value: classes },
              { label: 'Endpoints detectados', value: endpoints },
              { label: 'Hallazgos estáticos', value: smells.length },
              { label: 'Hallazgos críticos', value: criticalCount, danger: criticalCount > 0 },
              { label: 'Nodos del grafo', value: graph.num_nodes ?? 0 },
              { label: 'Aristas del grafo', value: graph.num_edges ?? 0 },
              { label: 'Ciclos detectados', value: graph.num_cycles ?? 0, danger: (graph.num_cycles ?? 0) > 0 },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2"
              >
                <span className="text-xs text-[var(--muted-foreground)]">{item.label}</span>
                <span
                  className="text-sm font-semibold tabular-nums"
                  style={{ color: item.danger ? 'var(--coral)' : 'var(--foreground)' }}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </PremiumCard>
      </div>

      <div className="flex flex-col items-end gap-2 border-t border-[var(--border)] pt-4">
        {pdfError && <p className="text-[11px] font-semibold text-[var(--coral)]">{pdfError}</p>}
        <button
          type="button"
          onClick={handleGenerateReport}
          disabled={generating}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--gold)] px-4 py-2 text-sm font-semibold text-[#07110f] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {generating ? (
            <ShieldCheck size={15} aria-hidden="true" />
          ) : (
            <Download size={15} aria-hidden="true" />
          )}
          {generating ? 'Generando…' : 'Exportar resumen del proyecto'}
        </button>
      </div>
    </div>
  );
}
