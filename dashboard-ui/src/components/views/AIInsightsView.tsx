import { useState, useEffect, useMemo } from 'react';
import { Sparkles, Send } from 'lucide-react';
import type { AnalysisModel } from '@/types';
import { Badge } from '../ui/badge.tsx';
import { useParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { useTranslation } from '@/hooks/useTranslation';

interface AIInsightsViewProps {
  model: AnalysisModel;
  onRunAnalysis?: () => void;
  analysisStatus?: string;
}

const CATEGORY_CONFIG: Record<string, { color: string; badge: 'critical' | 'warning' | 'success' | 'info' | 'error' }> = {
  architecture: { color: 'var(--violet)', badge: 'info' },
  security: { color: 'var(--coral)', badge: 'critical' },
  performance: { color: 'var(--amber)', badge: 'warning' },
  refactor: { color: 'var(--sky)', badge: 'info' },
  compliance: { color: 'var(--emerald)', badge: 'success' },
};

const IMPACT_COLORS: Record<string, string> = {
  high: 'var(--coral)',
  medium: 'var(--amber)',
  low: 'var(--emerald)',
};

const EFFORT_LABELS: Record<string, string> = {
  quick: '⚡ Quick',
  medium: '📐 Medium',
  large: '🏗️ Large',
};

const EFFORT_LABELS_ES: Record<string, string> = {
  quick: '⚡ Rápido',
  medium: '📐 Medio',
  large: '🏗️ Grande',
};

export function AIInsightsView({ model, onRunAnalysis, analysisStatus }: AIInsightsViewProps) {
  const { projectId } = useParams();
  const [analyzing, setAnalyzing] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const { t, locale } = useTranslation();

  const isEs = locale === 'es';
  // Use real model insights if available, fall back to other sources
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
    // If we have insights, use them. Otherwise derive from risks if available.
    if (combined.length > 0) return combined;
    const summaryRisks = model?.summary?.risks;
    if (Array.isArray(summaryRisks) && summaryRisks.length > 0) {
      return summaryRisks.map((r: any, i: number) => ({
        id: `risk-derived-${i}`,
        type: r.type || 'risk',
        category: r.type?.toLowerCase?.().includes('security') ? 'security'
          : r.type?.toLowerCase?.().includes('circular') ? 'architecture'
          : r.severity === 'critical' || r.severity === 'high' ? 'performance'
          : 'architecture',
        title: r.type || 'Risk',
        description: r.description || '',
        impact: r.severity === 'critical' ? 'high' : r.severity === 'high' ? 'high' : r.severity === 'medium' ? 'medium' : 'low',
        effort: r.severity === 'critical' ? 'large' : r.severity === 'high' ? 'medium' : 'quick',
        reasoning: r.recommendation || '',
        affected_entities: r.component ? [r.component] : [],
      }));
    }
    return [];
  }, [model]);
  const recommendationsList = useMemo(() => {
    return modelInsights.slice(0, 12).map((ins: any, i: number) => ({
      id: ins.id || `insight_${i}`,
      type: ins.type || 'risk',
      category: ins.type || ins.category || 'architecture',
      title: ins.title || ins.message || ins.description || 'Insight',
      description: ins.description || ins.message || ins.title || '',
      impact: ins.priority === 'critical' || ins.severity === 'critical' ? 'high' : ins.priority === 'high' || ins.severity === 'high' ? 'high' : ins.priority === 'medium' ? 'medium' : 'low',
      effort: ins.effort || (ins.priority === 'critical' ? 'large' : ins.priority === 'high' ? 'medium' : 'quick'),
      reasoning: ins.recommendation || ins.reasoning || (isEs ? 'Derivada del análisis de arquitectura.' : 'Derived from architecture analysis.'),
      affected_entities: Array.isArray(ins.affected_entities) ? ins.affected_entities : [],
    }));
  }, [modelInsights, isEs]);
  const effortLabels = isEs ? EFFORT_LABELS_ES : EFFORT_LABELS;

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
    setAppliedState(prev => {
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
    setDismissedState(prev => {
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
          "Hello! I'm your **Architecture Assistant**. Ask me anything about the analysis results, circular dependencies, or security hotspots."
        ) 
      },
    ]);
  }, [locale]);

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

    setRefactoringIds(prev => [...prev, rec.id]);
    setToast({
      message: isEs ? 'Generando una vista previa del cambio...' : 'Generating a change preview...',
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
        setApplied(prev => [...prev, rec.id]);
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
      // Never simulate success. The endpoint is disabled by default and the
      // operator must opt in explicitly.
      setToast({
        message: (isEs ? 'No se pudo preparar el cambio: ' : 'Could not prepare the change: ') + (err?.message || err),
        type: 'warning',
      });
      setTimeout(() => setToast(null), 7000);
    } finally {
      setRefactoringIds(prev => prev.filter(id => id !== rec.id));
    }
  };

  const handleConfirmRecommendation = async () => {
    if (!pendingPreview || !projectId) return;
    const rec = recommendationsList.find((item: any) => item.id === pendingPreview.recId);
    if (!rec) return;

    setRefactoringIds(prev => [...prev, rec.id]);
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
      setApplied(prev => [...prev, rec.id]);
      setPendingPreview(null);
      setToast({
        message: isEs
          ? `Anotación de revisión escrita en ${res.file_modified}. Backup: ${res.backup || 'N/A'}.`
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
      setRefactoringIds(prev => prev.filter(id => id !== rec.id));
    }
  };

  const recommendations = (
    filter
      ? recommendationsList.filter(r => r.category === filter)
      : recommendationsList
  ).filter(r => !dismissed.includes(r.id) && !applied.includes(r.id));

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
        type: 'warning'
      });
      setTimeout(() => setToast(null), 5000);
      return;
    }
    setAnalyzing(true);
    setToast({
      message: isEs ? 'Iniciando nuevo análisis...' : 'Starting new analysis...',
      type: 'info'
    });
    try {
      await api.startAnalysis(projectId);
      setToast({
        message: isEs ? 'Análisis iniciado con éxito. Por favor espera a que finalice.' : 'Analysis started successfully. Please wait for it to complete.',
        type: 'success'
      });
      setTimeout(() => setToast(null), 5000);
    } catch (err: any) {
      console.error(err);
      setToast({
        message: (isEs ? 'Error al iniciar el análisis: ' : 'Error starting analysis: ') + err.message,
        type: 'warning'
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
      setChatMessages((prev) => [...prev, { role: 'assistant', text: `⚠️ Error: ${err.message || 'Could not reach Assistant API'}` }]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="rounded-xl p-6 flex items-center gap-5" style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-card)',
        ...(document.documentElement.classList.contains('dark')
          ? { background: `linear-gradient(180deg, color-mix(in oklch, var(--violet) 8%, var(--surface)), var(--surface))` }
          : {}),
      }}>
        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl"
          style={{ background: `color-mix(in oklch, var(--violet) 12%, transparent)`, color: 'var(--violet)' }}>
          ✦
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-semibold" style={{ color: 'var(--foreground)' }}>
            {t.replace(t.get('aiInsights.title', '{count} AI Recommendations'), { count: recommendationsList.length })}
          </h2>
          <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
            {t.replace(t.get('aiInsights.lastAnalysis', 'Last analysis: {date}'), { date: new Date().toLocaleDateString() })}
          </p>
        </div>
        <button 
          onClick={handleRunAnalysis} 
          disabled={analysisStatus === 'running' || analyzing} 
          className="btn-primary flex items-center gap-1.5"
        >
          {analysisStatus === 'running' || analyzing ? t.get('aiInsights.analyzing', 'Analyzing...') : t.get('aiInsights.runAnalysis', 'Run new analysis')}
        </button>
      </div>

      {/* Requirements Legend / Banner */}
      <div className="rounded-xl p-4 border flex items-start gap-3 text-xs leading-relaxed"
        style={{
          background: 'color-mix(in oklch, var(--violet) 5%, var(--surface))',
          borderColor: 'color-mix(in oklch, var(--violet) 20%, var(--border))',
          color: 'var(--foreground)'
        }}
      >
        <div className="text-base mt-0.5">ℹ️</div>
        <div>
          <p className="font-bold mb-1" style={{ color: 'var(--violet)' }}>
            {isEs ? 'Requisitos para Aplicar Refactorizaciones' : 'Requirements to Apply Refactorings'}
          </p>
          <ul className="list-disc pl-4 space-y-0.5" style={{ color: 'var(--muted-foreground)' }}>
            <li>{isEs ? 'El proyecto debe ser real (no una demostración estática) y estar registrado con su ruta local.' : 'The project must be real (not a static demo) and registered with its local path.'}</li>
            <li>{isEs ? 'El código fuente debe contener los archivos del componente (ej. PaymentService.java).' : 'The source code must contain the component files (e.g. PaymentService.java).'}</li>
            <li>{isEs ? 'Los cambios se escribirán directamente en tu disco y podrás verlos en Git.' : 'Changes will be written directly to your disk and you can see them in Git.'}</li>
          </ul>
        </div>
      </div>

      {/* Category filter chips */}
      <div className="flex gap-2 flex-wrap">
        <button
          onClick={() => setFilter(null)}
          className="tab-pill"
          style={!filter ? { background: 'var(--violet-solid)', color: 'white' } : {}}
        >
          {t.get('aiInsights.all', 'All')}
        </button>
        {Object.keys(CATEGORY_CONFIG).map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className="tab-pill"
            style={filter === cat ? { ...CATEGORY_CONFIG[cat], color: 'white' } : {}}
          >
            {isEs ? {
              architecture: 'Arquitectura',
              security: 'Seguridad',
              performance: 'Rendimiento',
              refactor: 'Refactorización',
              compliance: 'Cumplimiento'
            }[cat] || cat : cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-4 items-start">
        {/* Recommendations Grid */}
        <div className="col-span-12 lg:col-span-8">
          {recommendations.length === 0 ? (
            <div className="rounded-xl p-12 text-center"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--muted-foreground)' }}
            >
              <p>No AI insights available. Run an analysis to generate recommendations.</p>
            </div>
          ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.map((rec) => {
              const cfg = CATEGORY_CONFIG[rec.category] || { color: 'var(--sky)', badge: 'info' as const };
              return (
                <div
                  key={rec.id}
                  className="rounded-xl p-5 flex flex-col gap-3"
                  style={{
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div className="flex items-center justify-between">
                    <Badge severity={cfg!.badge}>{isEs ? ({
                      architecture: 'arquitectura',
                      security: 'seguridad',
                      performance: 'rendimiento',
                      refactor: 'refactor',
                      compliance: 'cumplimiento'
                    } as Record<string, string>)[rec.category] || rec.category : rec.category}</Badge>
                    {applied.includes(rec.id) && (
                      <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                        ✓ {t.get('aiInsights.applied', 'Applied')}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-semibold" style={{ color: 'var(--foreground)' }}>
                    {rec.title}
                  </h3>

                  <p className="text-xs leading-relaxed flex-1" style={{ color: 'var(--muted-foreground)' }}>
                    {rec.description}
                  </p>

                  <div className="flex gap-2 flex-wrap items-center mt-auto pt-2">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded border flex-shrink-0"
                      style={{
                        borderColor: IMPACT_COLORS[rec.impact],
                        background: `color-mix(in oklch, ${IMPACT_COLORS[rec.impact]} 8%, transparent)`,
                        color: `color-mix(in oklch, ${IMPACT_COLORS[rec.impact]} 82%, var(--foreground))`
                      }}>
                      {t.replace(t.get('aiInsights.impact', 'Impact: {impact}'), { 
                        impact: isEs ? { high: 'Alto', medium: 'Medio', low: 'Bajo' }[rec.impact] || rec.impact : rec.impact 
                      })}
                    </span>
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded border flex-shrink-0"
                      style={{
                        borderColor: 'var(--border)',
                        background: 'var(--surface-muted)',
                        color: 'var(--muted-foreground)'
                      }}>
                      {effortLabels[rec.effort]}
                    </span>
                  </div>

                  <div className="border-t pt-3" style={{ borderColor: 'var(--border)' }}>
                    <button
                      onClick={() => setExpanded(expanded === rec.id ? null : rec.id)}
                      className="text-xs font-semibold flex items-center gap-1 focus:outline-none"
                      style={{ color: 'var(--violet)' }}
                    >
                      {expanded === rec.id ? '▾' : '▸'} {t.get('aiInsights.why', 'Why? (AI reasoning)')}
                    </button>
                    {expanded === rec.id && (
                      <p className="text-xs mt-2 leading-relaxed p-2.5 rounded bg-[var(--surface-muted)]" style={{ color: 'var(--muted-foreground)' }}>
                        {rec.reasoning}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <div className="flex gap-1.5">
                      {rec.type !== 'strength' && rec.type !== 'observation' && (
                        applied.includes(rec.id) ? (
                          <span className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-emerald-500/30 bg-emerald-500/10 text-emerald-600">
                            {isEs ? 'Revisión anotada' : 'Review annotated'}
                          </span>
                        ) : (
                          <button 
                            onClick={() => handlePreviewRecommendation(rec)}
                            disabled={refactoringIds.includes(rec.id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--violet-solid)] text-white hover:opacity-95 disabled:opacity-50"
                          >
                            {refactoringIds.includes(rec.id) 
                              ? (isEs ? 'Preparando...' : 'Preparing...')
                              : (isEs ? 'Previsualizar cambio' : 'Preview change')}
                          </button>
                        )
                      )}
                      <button 
                        onClick={() => setDismissed(prev => [...prev, rec.id])}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold border hover:bg-[var(--surface-muted)] text-[var(--foreground)]" 
                        style={{ borderColor: 'var(--border)' }}
                      >
                        {t.get('aiInsights.dismiss', 'Dismiss')}
                      </button>
                    </div>
                    <button
                      onClick={() => handleChatSend(isEs ? `Explicar: "${rec.title}"` : `Explain: "${rec.title}"`)}
                      className="text-xs font-semibold hover:underline text-[var(--violet)]"
                    >
                      {t.get('aiInsights.discuss', 'Discuss →')}
                    </button>
                  </div>

                  {pendingPreview?.recId === rec.id && (
                    <div
                      className="mt-3 rounded-lg border p-3 space-y-2"
                      style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold" style={{ color: 'var(--foreground)' }}>
                          {isEs ? 'Vista previa del cambio' : 'Change preview'}
                        </p>
                        <code className="text-[10px]" style={{ color: 'var(--muted-foreground)' }}>
                          {pendingPreview.file}
                        </code>
                      </div>
                      <pre className="max-h-48 overflow-auto rounded bg-black/40 p-2 text-[10px] leading-relaxed text-emerald-200">
                        {pendingPreview.diff || (isEs ? 'Sin cambios.' : 'No changes.')}
                      </pre>
                      <p className="text-[10px]" style={{ color: 'var(--muted-foreground)' }}>
                        {isEs
                          ? 'Solo se insertará una anotación de revisión. Se creará un backup antes de escribir.'
                          : 'Only a review annotation will be inserted. A backup is created before writing.'}
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={handleConfirmRecommendation}
                          disabled={refactoringIds.includes(rec.id)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[var(--violet-solid)] text-white disabled:opacity-50"
                        >
                          {refactoringIds.includes(rec.id)
                            ? (isEs ? 'Escribiendo...' : 'Writing...')
                            : (isEs ? 'Confirmar y escribir' : 'Confirm and write')}
                        </button>
                        <button
                          onClick={() => setPendingPreview(null)}
                          className="px-3 py-1.5 rounded-lg text-xs font-semibold border"
                          style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}
                        >
                          {isEs ? 'Cancelar' : 'Cancel'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          )}
        </div>

        {/* Architecture Assistant Chat - Sticky Panel */}
        <div className="col-span-12 lg:col-span-4 flex flex-col rounded-xl sticky top-20"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)', height: '520px' }}>
          <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
            <Sparkles size={15} style={{ color: 'var(--violet)' }} />
            <span className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>{t.get('aiInsights.chatTitle', 'Architecture Assistant')}</span>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
            {chatMessages.map((msg, i) => {
              const isAssistant = msg.role === 'assistant';
              return (
                <div key={i} className={`flex ${isAssistant ? 'justify-start' : 'justify-end'}`}>
                  {isAssistant ? (
                    <div className="text-xs leading-relaxed max-w-[95%] space-y-2 prose prose-invert" style={{ color: 'var(--muted-foreground)' }}>
                      {/* Quick rendering of simple markdown lists / blocks */}
                      {msg.text.split('\n\n').map((paragraph, pIdx) => {
                        if (paragraph.startsWith('### ')) {
                          return <h4 key={pIdx} className="font-bold text-[var(--foreground)] mt-2 text-xs">{paragraph.replace('### ', '')}</h4>;
                        }
                        if (paragraph.startsWith('```')) {
                          const lines = paragraph.split('\n').filter(l => !l.startsWith('```'));
                          return (
                            <pre key={pIdx} className="p-2.5 rounded bg-[var(--surface-muted)] border font-mono text-[10px] overflow-x-auto text-[var(--foreground)]" style={{ borderColor: 'var(--border)' }}>
                              <code>{lines.join('\n')}</code>
                            </pre>
                          );
                        }
                        if (paragraph.startsWith('- ')) {
                          return (
                            <ul key={pIdx} className="list-disc pl-4 space-y-1">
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
                    <div className="text-xs px-3 py-2 rounded-xl max-w-[85%] font-medium" style={{
                      background: `color-mix(in oklch, var(--violet) 15%, transparent)`,
                      color: 'var(--violet)',
                      boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
                    }}>
                      {msg.text}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-2 px-4 py-3 border-t" style={{ borderColor: 'var(--border)' }}>
            <input
              type="text"
              aria-label="Ask AI about the architecture"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleChatSend()}
              placeholder={t.get('aiInsights.chatPlaceholder', 'Ask about coupling, cycles, compliance...')}
              className="flex-1 text-xs px-3 py-2 rounded-lg outline-none border bg-[var(--surface-muted)]"
              style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}
            />
            <button type="button" aria-label="Send message" onClick={() => handleChatSend()}
              className="p-2 rounded-lg transition-colors focus:outline-none"
              style={{ background: `color-mix(in oklch, var(--violet) 12%, transparent)`, color: 'var(--violet)' }}>
              <Send aria-hidden="true" size={14} />
            </button>
          </div>
        </div>
      </div>

      {toast && (
        <div 
          className="fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl border shadow-xl flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-5 duration-300"
          style={{
            background: 'var(--surface)',
            borderColor: toast.type === 'success' ? 'var(--emerald)' : toast.type === 'warning' ? 'var(--coral)' : 'var(--border)',
            color: 'var(--foreground)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="w-2 h-2 rounded-full animate-pulse" 
            style={{ background: toast.type === 'success' ? 'color-mix(in oklch, var(--emerald) 45%, black)' : toast.type === 'warning' ? 'color-mix(in oklch, var(--coral) 55%, black)' : 'var(--violet-solid)' }}
          />
          <span className="text-xs font-semibold">{toast.message}</span>
          <button onClick={() => setToast(null)} className="text-[10px] font-bold ml-2 opacity-60 hover:opacity-100">✕</button>
        </div>
      )}
    </div>
  );
}
