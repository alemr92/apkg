import { useState, useEffect, useMemo } from 'react';
import { Info, MessageSquare, Sparkles, X } from 'lucide-react';
import type { AnalysisModel } from '@/types';
import { useParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { useTranslation } from '@/hooks/useTranslation';
import { EmptyState, PageHeader, PremiumCard } from '@/components/premium';
import {
  formatMetricKey,
  normalizeRecommendations,
  type NormalizedRecommendation,
} from '@/lib/recommendations';
import { CATEGORY_CONFIG, categoryColor, categoryLabel } from './ai-insights/config';
import { AIChatPanel } from './ai-insights/AIChatPanel';
import { RecommendationCard } from './ai-insights/RecommendationCard';

interface AIInsightsViewProps {
  model: AnalysisModel;
  onRunAnalysis?: () => void;
  analysisStatus?: string;
}

export function AIInsightsView({ model, onRunAnalysis, analysisStatus }: AIInsightsViewProps) {
  const { projectId } = useParams();
  const [analyzing, setAnalyzing] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [filter, setFilter] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const { t, locale } = useTranslation();

  const formatNumber = (value: number) =>
    new Intl.NumberFormat(locale === 'en' ? 'en-US' : 'es-ES', {
      maximumFractionDigits: 2,
    }).format(value);

  const metricLabel = (key: string) =>
    t.get(`aiInsights.metricLabels.${key}`, formatMetricKey(key));

  const recommendationsList = useMemo(() => normalizeRecommendations(model), [model]);


  const [chatMessages, setChatMessages] = useState<{ role: string; text: string; mode?: string; modeReason?: string }[]>([]);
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

  const handlePreviewRecommendation = async (rec: NormalizedRecommendation) => {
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
        rec.affectedEntities || [],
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
    } catch (err) {
      setToast({
        message:
          t.get('aiInsights.toastPreviewError') +
          (err instanceof Error ? err.message : String(err ?? '')),
        type: 'warning',
      });
      setTimeout(() => setToast(null), 7000);
    } finally {
      setRefactoringIds((prev) => prev.filter((id) => id !== rec.id));
    }
  };

  const handleConfirmRecommendation = async () => {
    if (!pendingPreview || !projectId) return;
    const rec = recommendationsList.find((item) => item.id === pendingPreview.recId);
    if (!rec) return;

    setRefactoringIds((prev) => [...prev, rec.id]);
    try {
      const res = await api.refactorProject(
        projectId,
        rec.id,
        rec.category,
        rec.title,
        rec.affectedEntities || [],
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
    } catch (err) {
      setToast({
        message:
          t.get('aiInsights.toastApplyError') +
          (err instanceof Error ? err.message : String(err ?? '')),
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
    } catch (err) {
      console.error(err);
      setToast({
        message:
          t.get('aiInsights.toastAnalysisError') +
          (err instanceof Error ? err.message : String(err ?? '')),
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
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: response.answer,
          mode: response.mode,
          modeReason: response.mode_reason,
        },
      ]);
    } catch (err) {
      console.error(err);
      setChatMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `${t.get('aiInsights.chatError')}: ${err instanceof Error ? err.message : ''}`,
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
              {recommendations.map((rec) => (
                <RecommendationCard
                  key={rec.id}
                  rec={rec}
                  t={t}
                  formatNumber={formatNumber}
                  metricLabel={metricLabel}
                  isApplied={applied.includes(rec.id)}
                  expanded={expanded === rec.id}
                  onToggleExpanded={() =>
                    setExpanded(expanded === rec.id ? null : rec.id)
                  }
                  onPreview={() => void handlePreviewRecommendation(rec)}
                  onDismiss={() => setDismissed((prev) => [...prev, rec.id])}
                  onDiscuss={() =>
                    void handleChatSend(
                      t.replace(t.get('aiInsights.explainPrompt'), { title: rec.title }),
                    )
                  }
                  isRefactoring={refactoringIds.includes(rec.id)}
                  pendingPreview={pendingPreview}
                  onConfirm={() => void handleConfirmRecommendation()}
                  onCancelPreview={() => setPendingPreview(null)}
                />
              ))}
            </div>
          )}
        </div>

        <div className="col-span-12 lg:col-span-4">
          <AIChatPanel
            messages={chatMessages}
            input={chatInput}
            onInputChange={setChatInput}
            onSend={() => void handleChatSend()}
            t={t}
          />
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
