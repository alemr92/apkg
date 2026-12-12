import { useEffect } from 'react';
import { CheckCircle2, Circle, FolderPlus, Play, Sparkles } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

export interface OnboardingGuideProps {
  hasProject: boolean;
  hasSnapshot: boolean;
  isAnalyzing?: boolean;
  onAddProject: () => void;
  onRunAnalysis?: () => void;
  onOpenSnapshot?: () => void;
  /**
   * Fired once per mount when all three steps are complete (PROD-02).
   * The caller persists it locally (timestamp in localStorage); APKG sends
   * no telemetry, so completion is measured on-device only.
   */
  onCompleted?: () => void;
}

export function OnboardingGuide({
  hasProject,
  hasSnapshot,
  isAnalyzing = false,
  onAddProject,
  onRunAnalysis,
  onOpenSnapshot,
  onCompleted,
}: OnboardingGuideProps) {
  const { t } = useTranslation();

  // PROD-02: completion = project + snapshot + user explicitly opening the
  // snapshot (step 3 done is derived from hasSnapshot once opened). Notify
  // the caller exactly once per mount when the flow finishes.
  useEffect(() => {
    if (hasProject && hasSnapshot) {
      onCompleted?.();
    }
    // Intentionally mount/step-scoped: re-firing on every render would spam
    // the caller's persistence.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasProject, hasSnapshot]);

  const steps = [
    {
      id: 'add',
      done: hasProject,
      title: t.get('onboarding.step1Title'),
      desc: t.get('onboarding.step1Desc'),
      actionLabel: t.get('onboarding.step1Action'),
      onAction: onAddProject,
      disabled: false,
      icon: FolderPlus,
    },
    {
      id: 'analyze',
      done: hasSnapshot,
      title: t.get('onboarding.step2Title'),
      desc: t.get('onboarding.step2Desc'),
      actionLabel: isAnalyzing ? t.get('topbar.analyzing') : t.get('onboarding.step2Action'),
      onAction: onRunAnalysis,
      disabled: !hasProject || isAnalyzing || !onRunAnalysis,
      icon: Play,
    },
    {
      id: 'open',
      done: hasSnapshot,
      title: t.get('onboarding.step3Title'),
      desc: t.get('onboarding.step3Desc'),
      actionLabel: t.get('onboarding.step3Action'),
      onAction: onOpenSnapshot,
      disabled: !hasSnapshot || !onOpenSnapshot,
      icon: Sparkles,
    },
  ];

  return (
    <section
      aria-label={t.get('onboarding.title')}
      data-testid="onboarding-guide"
      className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-card)]"
    >
      <div className="mb-4">
        <p className="eyebrow">{t.get('onboarding.eyebrow')}</p>
        <h2 className="mt-1 text-lg font-semibold text-[var(--foreground)]">
          {t.get('onboarding.title')}
        </h2>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          {t.get('onboarding.subtitle')}
        </p>
      </div>

      <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <li
              key={step.id}
              className="flex flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                    <Icon size={13} aria-hidden="true" className="text-[var(--primary)]" />
                    {index + 1}/3
                  </span>
                  {step.done ? (
                    <CheckCircle2 size={16} aria-label="done" className="text-[var(--emerald)]" />
                  ) : (
                    <Circle size={16} aria-hidden="true" className="text-[var(--faint-foreground)]" />
                  )}
                </div>
                <h3 className="mt-2 text-sm font-semibold text-[var(--foreground)]">{step.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">{step.desc}</p>
              </div>
              <button
                type="button"
                disabled={step.disabled}
                onClick={step.onAction}
                className="btn-primary mt-4 w-full justify-center py-2 text-xs disabled:opacity-40"
              >
                {step.actionLabel}
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
