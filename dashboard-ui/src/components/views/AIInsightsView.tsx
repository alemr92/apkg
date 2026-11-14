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

const IMPACT_COLORS: Record<string, string> = {
  high: 'var(--coral)',
  medium: 'var(--gold)',
  low: 'var(--emerald)',
};

type Translator = { get: (key: string, fallback?: string) => string };

function categoryLabel(category: string, t: Translator): string {
  const fallback = category.charAt(0).toUpperCase() + category.slice(1);
  return t.get(`aiInsights.categories.${category}`, fallback);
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
        title: r.type || t.get('aiInsights.fallbackRisk'),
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
  }, [model, t]);

  const recommendationsList = useMemo(() => {
    return modelInsights.slice(0, 12).map((ins: any, i: number) => ({
      id: ins.id || `insight_${i}`,
      type: ins.type || 'risk',
      category: ins.type || ins.category || 'architecture',
      title: ins.title || ins.message || ins.description || t.get('aiInsights.fallbackInsight'),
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
        ins.recommendation || ins.reasoning || t.get('aiInsights.derivedReasoning'),
      affected_entities: Array.isArray(ins.affected_entities) ? ins.affected_entities : [],
    }));
  }, [modelInsights, t]);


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
        text: t.get('aiInsights.assistantWelcome'),
      },
    ]);
  }, [t]);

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
        message: t.get('aiInsights.toastAlreadyAnnotated'),
        type: 'info',
      });
      setTimeout(() => setToast(null), 5000);
      return;
    }

    if (!projectId || projectId === 'static-project') {
      setToast({
        message: t.get('aiInsights.toastStaticNoModify'),
        type: 'warning',
      });
      setTimeout(() => setToast(null), 6000);
      return;
    }

    setRefactoringIds((prev) => [...prev, rec.id]);
    setToast({
      message: t.get('aiInsights.toastGeneratingPreview'),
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
          message: t.get('aiInsights.toastPreviewReady'),
          type: 'info',
        });
      }
      setTimeout(() => setToast(null), 6000);
    } catch (err: any) {
      setToast({
        message: t.get('aiInsights.toastPreviewError') + (err?.message || err),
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
        throw new Error(res.description || t.get('aiInsights.applyNotApplied'));
      }
      setApplied((prev) => [...prev, rec.id]);
      setPendingPreview(null);
      setToast({
        message: t.replace(t.get('aiInsights.toastAnnotationWritten'), {
          file: res.file_modified,
          backup: res.backup || t.get('aiInsights.backupFallback'),
        }),
        type: 'success',
      });
      setTimeout(() => setToast(null), 7000);
    } catch (err: any) {
      setToast({
        message: t.get('aiInsights.toastApplyError') + (err?.message || err),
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
        message: t.get('aiInsights.toastStaticNoAnalysis'),
        type: 'warning',
      });
      setTimeout(() => setToast(null), 5000);
      return;
    }
    setAnalyzing(true);
    setToast({
      message: t.get('aiInsights.toastStartingAnalysis'),
      type: 'info',
    });
    try {
      await api.startAnalysis(projectId);
      setToast({
        message: t.get('aiInsights.toastAnalysisStarted'),
        type: 'success',
      });
      setTimeout(() => setToast(null), 5000);
    } catch (err: any) {
      console.error(err);
      setToast({
        message: t.get('aiInsights.toastAnalysisError') + err.message,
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
          text: `${t.get('aiInsights.chatError')}: ${err.message || ''}`,
        },
      ]);
    }
  };

  const filterCategories = Object.keys(CATEGORY_CONFIG);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.get('aiInsights.eyebrow')}
        title={t.get('aiInsights.pageTitle')}
        description={t.get('aiInsights.pageDescription')}
        meta={
          <span className="text-xs text-[var(--muted-foreground)]">
            {t.replace(t.get('aiInsights.meta'), {
              count: recommendationsList.length,
              project: model?.project_name || t.get('aiInsights.projectFallback'),
            })}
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
              ? t.get('aiInsights.analyzing')
              : t.get('aiInsights.runAnalysis')}
          </button>
        }
      />

      <PremiumCard className="flex items-start gap-3 p-4">
        <Info size={18} className="mt-0.5 flex-shrink-0 text-[var(--gold)]" aria-hidden="true" />
        <div className="text-xs leading-relaxed text-[var(--muted-foreground)]">
          <p className="font-semibold text-[var(--foreground)]">
            {t.get('aiInsights.requirementsTitle')}
          </p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            <li>{t.get('aiInsights.requirementRealProject')}</li>
            <li>{t.get('aiInsights.requirementSourceFiles')}</li>
            <li>{t.get('aiInsights.requirementAnnotationOnly')}</li>
          </ul>
        </div>
      </PremiumCard>

      <div className="flex flex-wrap gap-1.5" role="group" aria-label={t.get('aiInsights.filterAria')}>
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
          {t.get('aiInsights.all')}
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
              {categoryLabel(category, t)}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-12 items-start gap-4">
        <div className="col-span-12 lg:col-span-8">
          {recommendations.length === 0 ? (
            <EmptyState
              title={t.get('aiInsights.emptyTitle')}
              description={t.get('aiInsights.emptyDescription')}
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
                      <Badge severity={categoryBadge(rec.category)}>{categoryLabel(rec.category, t)}</Badge>
                      {applied.includes(rec.id) && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--emerald)]">
                          <Check size={11} aria-hidden="true" />
                          {t.get('aiInsights.applied')}
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-semibold text-[var(--foreground)]">
                      {rec.title.replace(/\bScore:/g, t.get('aiInsights.scorePrefix'))}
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
                        {t.replace(t.get('aiInsights.impact'), {
                          impact: t.get(`aiInsights.impactLabels.${rec.impact}`, rec.impact),
                        })}
                      </span>
                      <span className="flex-shrink-0 rounded border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[var(--muted-foreground)]">
                        {t.get(`aiInsights.effort.${rec.effort}`, rec.effort)}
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
                        {t.get('aiInsights.why')}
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
                              {t.get('aiInsights.reviewAnnotated')}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handlePreviewRecommendation(rec)}
                              disabled={refactoringIds.includes(rec.id)}
                              className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)] disabled:opacity-50"
                            >
                              {refactoringIds.includes(rec.id)
                                ? t.get('aiInsights.preparing')
                                : t.get('aiInsights.previewChange')}
                            </button>
                          )
                        )}
                        <button
                          type="button"
                          onClick={() => setDismissed((prev) => [...prev, rec.id])}
                          className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
                        >
                          {t.get('aiInsights.dismiss')}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleChatSend(t.replace(t.get('aiInsights.explainPrompt'), { title: rec.title }))
                        }
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--gold)] hover:underline"
                      >
                        {t.get('aiInsights.discuss')}
                        <ChevronRight size={12} aria-hidden="true" />
                      </button>
                    </div>

                    {pendingPreview?.recId === rec.id && (
                      <div className="mt-3 space-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-[var(--foreground)]">
                            {t.get('aiInsights.changePreview')}
                          </p>
                          <code className="text-[10px] text-[var(--muted-foreground)]">{pendingPreview.file}</code>
                        </div>
                        <pre className="max-h-48 overflow-auto rounded bg-[#07110f] p-2 text-[10px] leading-relaxed text-[#d1fae5]">
                          {pendingPreview.diff || t.get('aiInsights.noChanges')}
                        </pre>
                        <p className="text-[10px] text-[var(--muted-foreground)]">
                          {t.get('aiInsights.previewNotice')}
                        </p>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleConfirmRecommendation}
                            disabled={refactoringIds.includes(rec.id)}
                            className="rounded-lg bg-[var(--gold)] px-3 py-1.5 text-xs font-semibold text-[#07110f] disabled:opacity-50"
                          >
                            {refactoringIds.includes(rec.id)
                              ? t.get('aiInsights.writing')
                              : t.get('aiInsights.confirmWrite')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingPreview(null)}
                            className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)]"
                          >
                            {t.get('aiInsights.cancel')}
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
                {t.get('aiInsights.chatTitle')}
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
                aria-label={t.get('aiInsights.chatInputAria')}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleChatSend()}
                placeholder={t.get('aiInsights.chatPlaceholder')}
                className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
              />
              <button
                type="button"
                aria-label={t.get('aiInsights.sendMessageAria')}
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
            aria-label={t.get('aiInsights.dismissNotice')}
            className="ml-2 text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
          >
            <X size={13} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
