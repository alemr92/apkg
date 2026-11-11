import { useState, useEffect, useMemo } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Info,
  MessageSquare,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import type { AnalysisModel } from '@/types';
import { Badge } from '../ui/badge.tsx';
import { useParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { useTranslation } from '@/hooks/useTranslation';
import { EmptyState, PageHeader, PremiumCard } from '@/components/premium';

interface AIInsightsViewProps {
  model: AnalysisModel;
  onRunAnalysis?: () => void;
  analysisStatus?: string;
}

const CATEGORY_CONFIG: Record<string, { color: string; badge: 'critical' | 'warning' | 'success' | 'info' | 'error' }> = {
  architecture: { color: 'var(--gold)', badge: 'info' },
  security: { color: 'var(--coral)', badge: 'critical' },
  performance: { color: 'var(--rose)', badge: 'warning' },
  refactor: { color: 'var(--sky)', badge: 'info' },
  compliance: { color: 'var(--emerald)', badge: 'success' },
  risk: { color: 'var(--coral)', badge: 'critical' },
  observation: { color: 'var(--sky)', badge: 'info' },
  strength: { color: 'var(--emerald)', badge: 'success' },
};

const CATEGORY_LABELS_ES: Record<string, string> = {
  architecture: 'Arquitectura',
  security: 'Seguridad',
  performance: 'Rendimiento',
  refactor: 'Refactorización',
  compliance: 'Cumplimiento',
  risk: 'Riesgo',
  observation: 'Observación',
  strength: 'Fortaleza',
};

const CATEGORY_LABELS_EN: Record<string, string> = {
  architecture: 'Architecture',
  security: 'Security',
  performance: 'Performance',
  refactor: 'Refactor',
  compliance: 'Compliance',
  risk: 'Risk',
  observation: 'Observation',
  strength: 'Strength',
};

const IMPACT_COLORS: Record<string, string> = {
  high: 'var(--coral)',
  medium: 'var(--gold)',
  low: 'var(--emerald)',
};

const EFFORT_LABELS_ES: Record<string, string> = {
  quick: 'Rápido',
  medium: 'Medio',
  large: 'Grande',
};

const EFFORT_LABELS_EN: Record<string, string> = {
  quick: 'Quick',
  medium: 'Medium',
  large: 'Large',
};

function categoryLabel(category: string, isEs: boolean): string {
  const labels = isEs ? CATEGORY_LABELS_ES : CATEGORY_LABELS_EN;
  return labels[category] || category.charAt(0).toUpperCase() + category.slice(1);
}

function categoryBadge(category: string): 'critical' | 'warning' | 'success' | 'info' | 'error' {
  return CATEGORY_CONFIG[category]?.badge || 'info';
}

function categoryColor(category: string): string {
  return CATEGORY_CONFIG[category]?.color || 'var(--sky)';
}

export function AIInsightsView({ model, onRunAnalysis, analysisStatus }: AIInsightsViewProps) {
  const { projectId } = useParams();
  const [analyzing, setAnalyzing] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const { t, locale } = useTranslation();

  const isEs = locale === 'es';

  const modelInsights = useMemo(() => {
    const archInsights = model?.architecture_analysis?.insights;
    const summaryInsights = model?.summary?.insights;

    let safeArch: any[] = [];
    if (archInsights) {
      if (Array.isArray(archInsights)) {
        safeArch = archInsights;
      } else if (Array.isArray((archInsights as any).all)) {
        safeArch = (archInsights as any).all;
      } else if (Array.isArray((archInsights as any).top_insights)) {
        safeArch = (archInsights as any).top_insights;
      }
    }
    const safeSummary = Array.isArray(summaryInsights) ? summaryInsights : [];
    const combined = [...safeArch, ...safeSummary];
    if (combined.length > 0) return combined;

    const summaryRisks = model?.summary?.risks;
    if (Array.isArray(summaryRisks) && summaryRisks.length > 0) {
      return summaryRisks.map((r: any, i: number) => ({
        id: `risk-derived-${i}`,
        type: r.type || 'risk',
        category: r.type?.toLowerCase?.().includes('security')
          ? 'security'
          : r.type?.toLowerCase?.().includes('circular')
            ? 'architecture'
            : r.severity === 'critical' || r.severity === 'high'
              ? 'performance'
              : 'architecture',
        title: r.type || (isEs ? 'Riesgo' : 'Risk'),
        description: r.description || '',
        impact:
          r.severity === 'critical'
            ? 'high'
            : r.severity === 'high'
              ? 'high'
              : r.severity === 'medium'
                ? 'medium'
                : 'low',
        effort: r.severity === 'critical' ? 'large' : r.severity === 'high' ? 'medium' : 'quick',
        reasoning: r.recommendation || '',
        affected_entities: r.component ? [r.component] : [],
      }));
    }
    return [];
  }, [model, isEs]);

  const recommendationsList = useMemo(() => {
    return modelInsights.slice(0, 12).map((ins: any, i: number) => ({
      id: ins.id || `insight_${i}`,
      type: ins.type || 'risk',
      category: ins.type || ins.category || 'architecture',
      title: ins.title || ins.message || ins.description || (isEs ? 'Hallazgo' : 'Insight'),
      description: ins.description || ins.message || ins.title || '',
      impact:
        ins.priority === 'critical' || ins.severity === 'critical'
          ? 'high'
          : ins.priority === 'high' || ins.severity === 'high'
            ? 'high'
            : ins.priority === 'medium'
              ? 'medium'
              : 'low',
      effort: ins.effort || (ins.priority === 'critical' ? 'large' : ins.priority === 'high' ? 'medium' : 'quick'),
      reasoning:
        ins.recommendation ||
        ins.reasoning ||
        (isEs ? 'Derivada del análisis de arquitectura.' : 'Derived from architecture analysis.'),
      affected_entities: Array.isArray(ins.affected_entities) ? ins.affected_entities : [],
    }));
  }, [modelInsights, isEs]);

  const effortLabels = isEs ? EFFORT_LABELS_ES : EFFORT_LABELS_EN;

  const [chatMessages, setChatMessages] = useState<{ role: string; text: string }[]>([]);
  const [applied, setAppliedState] = useState<string[]>(() => {
    try {
      const saved = sessionStorage.getItem(`applied_recs_${projectId || 'default'}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const setApplied = (val: string[] | ((prev: string[]) => string[])) => {
    setAppliedState((prev) => {
      const next = typeof val === 'function' ? val(prev) : val;
      sessionStorage.setItem(`applied_recs_${projectId || 'default'}`, JSON.stringify(next));
      return next;
    });
  };

  const [dismissed, setDismissedState] = useState<string[]>(() => {
    try {
      const saved = sessionStorage.getItem(`dismissed_recs_${projectId || 'default'}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const setDismissed = (val: string[] | ((prev: string[]) => string[])) => {
    setDismissedState((prev) => {
      const next = typeof val === 'function' ? val(prev) : val;
      sessionStorage.setItem(`dismissed_recs_${projectId || 'default'}`, JSON.stringify(next));
      return next;
    });
  };

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'warning' } | null>(null);

  useEffect(() => {
    setChatMessages([
      {
        role: 'assistant',
        text: t.get(
          'aiInsights.assistantWelcome',
          isEs
            ? 'Hola. Soy el asistente de arquitectura. Pregúntame lo que quieras sobre los resultados del análisis, dependencias circulares o puntos calientes de seguridad.'
            : 'Hello. I am the architecture assistant. Ask me anything about the analysis results, circular dependencies, or security hotspots.',
        ),
      },
    ]);
  }, [locale, isEs]);

  const [refactoringIds, setRefactoringIds] = useState<string[]>([]);
  const [pendingPreview, setPendingPreview] = useState<{
    recId: string;
    file: string;
    diff: string;
    backup: string | null;
  } | null>(null);

  const handlePreviewRecommendation = async (rec: any) => {
    if (applied.includes(rec.id)) {
      setToast({
        message: isEs
          ? 'Esta recomendación ya tiene una anotación de revisión en el código.'
          : 'This recommendation already has a review annotation in the source.',
        type: 'info',
      });
      setTimeout(() => setToast(null), 5000);
      return;
    }

    if (!projectId || projectId === 'static-project') {
      setToast({
        message: isEs
          ? 'La demo estática no puede modificar código. Registra un proyecto real para revisar una recomendación.'
          : 'The static demo cannot modify source code. Register a real project to review a recommendation.',
        type: 'warning',
      });
      setTimeout(() => setToast(null), 6000);
      return;
    }

    setRefactoringIds((prev) => [...prev, rec.id]);
    setToast({
      message: isEs ? 'Generando una vista previa del cambio…' : 'Generating a change preview…',
      type: 'info',
    });

    try {
      const res = await api.refactorProject(
        projectId,
        rec.id,
        rec.category,
        rec.title,
        rec.affected_entities || [],
        true,
        false,
      );
      if (!res.changed && !res.requires_confirmation) {
        setApplied((prev) => [...prev, rec.id]);
        setToast({ message: res.description, type: 'info' });
      } else {
        setPendingPreview({
          recId: rec.id,
          file: res.file_modified,
          diff: res.diff,
          backup: res.backup,
        });
        setToast({
          message: isEs
            ? 'Vista previa lista. Revisa el diff antes de escribir en el código.'
            : 'Preview ready. Review the diff before writing to source.',
          type: 'info',
        });
      }
      setTimeout(() => setToast(null), 6000);
    } catch (err: any) {
      setToast({
        message: (isEs ? 'No se pudo preparar el cambio: ' : 'Could not prepare the change: ') + (err?.message || err),
        type: 'warning',
      });
      setTimeout(() => setToast(null), 7000);
    } finally {
      setRefactoringIds((prev) => prev.filter((id) => id !== rec.id));
    }
  };

  const handleConfirmRecommendation = async () => {
    if (!pendingPreview || !projectId) return;
    const rec = recommendationsList.find((item: any) => item.id === pendingPreview.recId);
    if (!rec) return;

    setRefactoringIds((prev) => [...prev, rec.id]);
    try {
      const res = await api.refactorProject(
        projectId,
        rec.id,
        rec.category,
        rec.title,
        rec.affected_entities || [],
        false,
        true,
      );
      if (!res.applied) {
        throw new Error(res.description || 'The backend did not apply the change.');
      }
      setApplied((prev) => [...prev, rec.id]);
      setPendingPreview(null);
      setToast({
        message: isEs
          ? `Anotación de revisión escrita en ${res.file_modified}. Copia de seguridad: ${res.backup || 'N/D'}.`
          : `Review annotation written to ${res.file_modified}. Backup: ${res.backup || 'N/A'}.`,
        type: 'success',
      });
      setTimeout(() => setToast(null), 7000);
    } catch (err: any) {
      setToast({
        message: (isEs ? 'No se pudo aplicar el cambio: ' : 'Could not apply the change: ') + (err?.message || err),
        type: 'warning',
      });
      setTimeout(() => setToast(null), 7000);
    } finally {
      setRefactoringIds((prev) => prev.filter((id) => id !== rec.id));
    }
  };

  const recommendations = (filter ? recommendationsList.filter((r) => r.category === filter) : recommendationsList).filter(
    (r) => !dismissed.includes(r.id) && !applied.includes(r.id),
  );

  const handleRunAnalysis = async () => {
    if (onRunAnalysis) {
      onRunAnalysis();
      return;
    }
    if (!projectId || projectId === 'static-project') {
      setToast({
        message: isEs
          ? 'La demo estática no ejecuta análisis. Abre un proyecto registrado para iniciar uno real.'
          : 'The static demo does not run analysis. Open a registered project to start a real run.',
        type: 'warning',
      });
      setTimeout(() => setToast(null), 5000);
      return;
    }
    setAnalyzing(true);
    setToast({
      message: isEs ? 'Iniciando nuevo análisis…' : 'Starting new analysis…',
      type: 'info',
    });
    try {
      await api.startAnalysis(projectId);
      setToast({
        message: isEs
          ? 'Análisis iniciado. Espera a que finalice para ver los resultados.'
          : 'Analysis started. Wait for it to finish to see the results.',
        type: 'success',
      });
      setTimeout(() => setToast(null), 5000);
    } catch (err: any) {
      console.error(err);
      setToast({
        message: (isEs ? 'Error al iniciar el análisis: ' : 'Error starting analysis: ') + err.message,
        type: 'warning',
      });
      setTimeout(() => setToast(null), 5000);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleChatSend = async (customMsg?: string) => {
    const textToSend = customMsg || chatInput.trim();
    if (!textToSend.trim()) return;

    setChatMessages((prev) => [...prev, { role: 'user', text: textToSend }]);
    if (!customMsg) setChatInput('');

    if (!projectId) return;

    try {
      const response = await api.chatAssistant(projectId, textToSend);
      setChatMessages((prev) => [...prev, { role: 'assistant', text: response.answer }]);
    } catch (err: any) {
      console.error(err);
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `${isEs ? 'No se pudo contactar con el asistente' : 'Could not reach the assistant'}: ${err.message || ''}`,
        },
      ]);
    }
  };

  const filterCategories = Object.keys(CATEGORY_CONFIG);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Calidad"
        title="Recomendaciones del análisis"
        description="Hallazgos priorizados a partir del modelo de análisis y del asistente de arquitectura. Cada recomendación se puede revisar antes de anotar el código."
        meta={
          <span className="text-xs text-[var(--muted-foreground)]">
            {recommendationsList.length} recomendaciones · {model?.project_name || 'proyecto'}
          </span>
        }
        actions={
          <button
            type="button"
            onClick={handleRunAnalysis}
            disabled={analysisStatus === 'running' || analyzing}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--gold)] px-3 py-2 text-xs font-semibold text-[#07110f] transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            <Sparkles size={14} aria-hidden="true" />
            {analysisStatus === 'running' || analyzing
              ? t.get('aiInsights.analyzing', isEs ? 'Analizando…' : 'Analyzing…')
              : t.get('aiInsights.runAnalysis', isEs ? 'Ejecutar nuevo análisis' : 'Run new analysis')}
          </button>
        }
      />

      <PremiumCard className="flex items-start gap-3 p-4">
        <Info size={18} className="mt-0.5 flex-shrink-0 text-[var(--gold)]" aria-hidden="true" />
        <div className="text-xs leading-relaxed text-[var(--muted-foreground)]">
          <p className="font-semibold text-[var(--foreground)]">
            {isEs ? 'Requisitos para anotar código' : 'Requirements to annotate source'}
          </p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            <li>
              {isEs
                ? 'El proyecto debe ser real (no una demostración estática) y estar registrado con su ruta local.'
                : 'The project must be real (not a static demo) and registered with its local path.'}
            </li>
            <li>
              {isEs
                ? 'El código fuente debe contener los archivos del componente (por ejemplo, PaymentService.java).'
                : 'The source code must contain the component files (for example, PaymentService.java).'}
            </li>
            <li>
              {isEs
                ? 'Solo se inserta una anotación de revisión. Se crea una copia de seguridad antes de escribir.'
                : 'Only a review annotation is inserted. A backup is created before writing.'}
            </li>
          </ul>
        </div>
      </PremiumCard>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label={isEs ? 'Filtrar por categoría' : 'Filter by category'}>
        <button
          type="button"
          onClick={() => setFilter(null)}
          aria-pressed={!filter}
          className="rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
          style={{
            borderColor: !filter ? 'var(--gold)' : 'var(--border)',
            background: !filter ? 'color-mix(in oklch, var(--gold) 12%, transparent)' : 'var(--surface-muted)',
            color: !filter ? 'var(--gold)' : 'var(--muted-foreground)',
          }}
        >
          {t.get('aiInsights.all', isEs ? 'Todas' : 'All')}
        </button>
        {filterCategories.map((category) => {
          const color = categoryColor(category);
          const active = filter === category;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setFilter(category)}
              aria-pressed={active}
              className="rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                borderColor: active ? color : 'var(--border)',
                background: active ? `color-mix(in oklch, ${color} 12%, transparent)` : 'var(--surface-muted)',
                color: active ? color : 'var(--muted-foreground)',
              }}
            >
              {categoryLabel(category, isEs)}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-12 items-start gap-4">
        <div className="col-span-12 lg:col-span-8">
          {recommendations.length === 0 ? (
            <EmptyState
              title={isEs ? 'Sin recomendaciones' : 'No recommendations'}
              description={
                isEs
                  ? 'Ejecuta un análisis o cambia el filtro para ver recomendaciones derivadas del modelo.'
                  : 'Run an analysis or change the filter to see recommendations derived from the model.'
              }
              icon={<MessageSquare size={20} aria-hidden="true" />}
            />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {recommendations.map((rec) => {
                const color = categoryColor(rec.category);
                const impactColor = IMPACT_COLORS[rec.impact] || 'var(--muted-foreground)';
                return (
                  <PremiumCard key={rec.id} className="flex flex-col gap-3 p-5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge severity={categoryBadge(rec.category)}>{categoryLabel(rec.category, isEs)}</Badge>
                      {applied.includes(rec.id) && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--emerald)]">
                          <Check size={11} aria-hidden="true" />
                          {t.get('aiInsights.applied', isEs ? 'Aplicado' : 'Applied')}
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-semibold text-[var(--foreground)]">
                      {isEs ? rec.title.replace(/\bScore:/g, 'Puntuación:') : rec.title}
                    </h3>

                    <p className="flex-1 text-xs leading-relaxed text-[var(--muted-foreground)]">{rec.description}</p>

                    <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
                      <span
                        className="flex-shrink-0 rounded border px-2 py-0.5 text-[10px] font-semibold uppercase"
                        style={{
                          borderColor: impactColor,
                          background: `color-mix(in oklch, ${impactColor} 8%, transparent)`,
                          color: impactColor,
                        }}
                      >
                        {t.replace(t.get('aiInsights.impact', isEs ? 'Impacto: {impact}' : 'Impact: {impact}'), {
                          impact: isEs
                            ? { high: 'Alto', medium: 'Medio', low: 'Bajo' }[rec.impact] || rec.impact
                            : rec.impact,
                        })}
                      </span>
                      <span className="flex-shrink-0 rounded border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[var(--muted-foreground)]">
                        {effortLabels[rec.effort] || rec.effort}
                      </span>
                    </div>

                    <div className="border-t border-[var(--border)] pt-3">
                      <button
                        type="button"
                        onClick={() => setExpanded(expanded === rec.id ? null : rec.id)}
                        aria-expanded={expanded === rec.id}
                        className="flex items-center gap-1 text-xs font-semibold text-[var(--gold)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)]"
                      >
                        {expanded === rec.id ? (
                          <ChevronDown size={13} aria-hidden="true" />
                        ) : (
                          <ChevronRight size={13} aria-hidden="true" />
                        )}
                        {t.get('aiInsights.why', isEs ? '¿Por qué?' : 'Why?')}
                      </button>
                      {expanded === rec.id && (
                        <p className="mt-2 rounded bg-[var(--surface-muted)] p-2.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
                          {rec.reasoning}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="flex gap-1.5">
                        {rec.type !== 'strength' && rec.type !== 'observation' && (
                          applied.includes(rec.id) ? (
                            <span className="rounded-lg border border-[color-mix(in_oklch,var(--emerald)_30%,var(--border))] bg-[color-mix(in_oklch,var(--emerald)_10%,transparent)] px-3 py-1.5 text-xs font-semibold text-[var(--emerald)]">
                              {isEs ? 'Revisión anotada' : 'Review annotated'}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handlePreviewRecommendation(rec)}
                              disabled={refactoringIds.includes(rec.id)}
                              className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)] disabled:opacity-50"
                            >
                              {refactoringIds.includes(rec.id)
                                ? isEs
                                  ? 'Preparando…'
                                  : 'Preparing…'
                                : isEs
                                  ? 'Previsualizar cambio'
                                  : 'Preview change'}
                            </button>
                          )
                        )}
                        <button
                          type="button"
                          onClick={() => setDismissed((prev) => [...prev, rec.id])}
                          className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
                        >
                          {t.get('aiInsights.dismiss', isEs ? 'Descartar' : 'Dismiss')}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleChatSend(isEs ? `Explicar: "${rec.title}"` : `Explain: "${rec.title}"`)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--gold)] hover:underline"
                      >
                        {t.get('aiInsights.discuss', isEs ? 'Consultar' : 'Discuss')}
                        <ChevronRight size={12} aria-hidden="true" />
                      </button>
                    </div>

                    {pendingPreview?.recId === rec.id && (
                      <div className="mt-3 space-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-[var(--foreground)]">
                            {isEs ? 'Vista previa del cambio' : 'Change preview'}
                          </p>
                          <code className="text-[10px] text-[var(--muted-foreground)]">{pendingPreview.file}</code>
                        </div>
                        <pre className="max-h-48 overflow-auto rounded bg-[#07110f] p-2 text-[10px] leading-relaxed text-[#d1fae5]">
                          {pendingPreview.diff || (isEs ? 'Sin cambios.' : 'No changes.')}
                        </pre>
                        <p className="text-[10px] text-[var(--muted-foreground)]">
                          {isEs
                            ? 'Solo se insertará una anotación de revisión. Se creará una copia de seguridad antes de escribir.'
                            : 'Only a review annotation will be inserted. A backup is created before writing.'}
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleConfirmRecommendation}
                            disabled={refactoringIds.includes(rec.id)}
                            className="rounded-lg bg-[var(--gold)] px-3 py-1.5 text-xs font-semibold text-[#07110f] disabled:opacity-50"
                          >
                            {refactoringIds.includes(rec.id)
                              ? isEs
                                ? 'Escribiendo…'
                                : 'Writing…'
                              : isEs
                                ? 'Confirmar y escribir'
                                : 'Confirm and write'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingPreview(null)}
                            className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)]"
                          >
                            {isEs ? 'Cancelar' : 'Cancel'}
                          </button>
                        </div>
                      </div>
                    )}
                  </PremiumCard>
                );
              })}
            </div>
          )}
        </div>

        <div className="col-span-12 lg:col-span-4">
          <PremiumCard className="sticky top-20 flex h-[520px] flex-col overflow-hidden p-0">
            <div className="flex items-center gap-2 border-b border-[var(--border)] px-4 py-3">
              <Sparkles size={15} className="text-[var(--gold)]" aria-hidden="true" />
              <span className="text-sm font-semibold text-[var(--foreground)]">
                {t.get('aiInsights.chatTitle', isEs ? 'Asistente de arquitectura' : 'Architecture assistant')}
              </span>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-3">
              {chatMessages.map((msg, i) => {
                const isAssistant = msg.role === 'assistant';
                return (
                  <div key={i} className={`flex ${isAssistant ? 'justify-start' : 'justify-end'}`}>
                    {isAssistant ? (
                      <div className="max-w-[95%] space-y-2 text-xs leading-relaxed text-[var(--muted-foreground)]">
                        {msg.text.split('\n\n').map((paragraph, pIdx) => {
                          if (paragraph.startsWith('### ')) {
                            return (
                              <h4 key={pIdx} className="mt-2 text-xs font-semibold text-[var(--foreground)]">
                                {paragraph.replace('### ', '')}
                              </h4>
                            );
                          }
                          if (paragraph.startsWith('```')) {
                            const lines = paragraph.split('\n').filter((l) => !l.startsWith('```'));
                            return (
                              <pre
                                key={pIdx}
                                className="overflow-x-auto rounded border border-[var(--border)] bg-[var(--surface-muted)] p-2.5 font-mono text-[10px] text-[var(--foreground)]"
                              >
                                <code>{lines.join('\n')}</code>
                              </pre>
                            );
                          }
                          if (paragraph.startsWith('- ')) {
                            return (
                              <ul key={pIdx} className="list-disc space-y-1 pl-4">
                                {paragraph.split('\n').map((li, liIdx) => (
                                  <li key={liIdx}>{li.replace('- ', '')}</li>
                                ))}
                              </ul>
                            );
                          }
                          return <p key={pIdx}>{paragraph}</p>;
                        })}
                      </div>
                    ) : (
                      <div className="max-w-[85%] rounded-xl border border-[color-mix(in_oklch,var(--gold)_25%,var(--border))] bg-[color-mix(in_oklch,var(--gold)_10%,transparent)] px-3 py-2 text-xs font-medium text-[var(--foreground)]">
                        {msg.text}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex items-center gap-2 border-t border-[var(--border)] px-4 py-3">
              <input
                type="text"
                aria-label={isEs ? 'Preguntar al asistente sobre la arquitectura' : 'Ask the assistant about the architecture'}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleChatSend()}
                placeholder={t.get(
                  'aiInsights.chatPlaceholder',
                  isEs ? 'Pregunta sobre acoplamiento, ciclos, cumplimiento…' : 'Ask about coupling, cycles, compliance…',
                )}
                className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
              />
              <button
                type="button"
                aria-label={isEs ? 'Enviar mensaje' : 'Send message'}
                onClick={() => handleChatSend()}
                className="rounded-lg bg-[var(--gold)] p-2 text-[#07110f] transition-opacity hover:opacity-90"
              >
                <Send aria-hidden="true" size={14} />
              </button>
            </div>
          </PremiumCard>
        </div>
      </div>

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 shadow-xl"
          style={{
            background: 'var(--surface)',
            borderColor:
              toast.type === 'success'
                ? 'var(--emerald)'
                : toast.type === 'warning'
                  ? 'var(--coral)'
                  : 'var(--border)',
            color: 'var(--foreground)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <span
            className="h-2 w-2 rounded-full"
            style={{
              background:
                toast.type === 'success'
                  ? 'var(--emerald)'
                  : toast.type === 'warning'
                    ? 'var(--coral)'
                    : 'var(--gold)',
            }}
            aria-hidden="true"
          />
          <span className="text-xs font-semibold">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label={isEs ? 'Cerrar aviso' : 'Dismiss notice'}
            className="ml-2 text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
          >
            <X size={13} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
