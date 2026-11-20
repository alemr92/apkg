import { useRef, useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, GitCompare, Clock } from 'lucide-react';
import type { AnalysisModel, TimelineEntry } from '@/types';
import { useDashboardStore } from '@/state/dashboardStore';
import { EmptyState } from '@/components/premium';
import { useTranslation } from '@/hooks/useTranslation';

interface AnalysisTimelineProps {
  model?: AnalysisModel;
  timeline?: TimelineEntry[];
}

export function AnalysisTimeline({ model, timeline }: AnalysisTimelineProps) {
  const { t } = useTranslation();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(true);
  const setActiveSection = useDashboardStore((s) => s.setActiveSection);

  const versions = useMemo(() => {
    if (timeline && timeline.length > 0) {
      const daily = new Map<string, TimelineEntry>();
      timeline.forEach((entry) => {
        daily.set(new Date(entry.analyzed_at).toLocaleDateString(), entry);
      });

      return Array.from(daily.values()).map((entry, index) => {
        const score = Math.round(entry.score || 0);
        return {
          version: `v${index + 1}`,
          score,
          date: new Date(entry.analyzed_at).toLocaleDateString(),
          color:
            score >= 80 ? 'var(--emerald)' : score >= 60 ? 'var(--gold)' : 'var(--coral)',
        };
      });
    }

    const score = (model as any)?.architecture_analysis?.score?.overall;
    if (typeof score !== 'number') return [];
    return [
      {
        version: 'v1',
        score: Math.round(score),
        date: new Date().toLocaleDateString(),
        color: score >= 80 ? 'var(--emerald)' : score >= 60 ? 'var(--gold)' : 'var(--coral)',
      },
    ];
  }, [model, timeline]);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setShowLeft(scrollLeft > 4);
    setShowRight(scrollLeft < scrollWidth - clientWidth - 4);
  };

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction === 'left' ? -280 : 280,
      behavior: 'smooth',
    });
  };

  return (
    <div className="premium-card flex h-full flex-col">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow">{t.get('analysisTimeline.eyebrow')}</p>
        <button
          type="button"
          onClick={() => setActiveSection('compare')}
          className="flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1 text-[10px] font-semibold text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
        >
          <GitCompare size={12} aria-hidden="true" />
          {t.get('analysisTimeline.compare')}
        </button>
      </div>

      <div className="relative mt-4 flex flex-1 items-center">
        {versions.length === 0 ? (
          <EmptyState
            title={t.get('analysisTimeline.emptyTitle')}
            description={t.get('analysisTimeline.emptyDesc')}
            icon={<Clock size={18} aria-hidden="true" />}
          />
        ) : (
          <>
            {showLeft && (
              <button
                type="button"
                aria-label={t.get('analysisTimeline.scrollLeft')}
                onClick={() => scroll('left')}
                className="absolute left-0 top-1/2 z-10 -translate-y-1/2 rounded-full border border-[var(--border)] bg-[var(--surface)] p-1"
              >
                <ChevronLeft size={14} className="text-[var(--foreground)]" aria-hidden="true" />
              </button>
            )}
            {showRight && versions.length > 3 && (
              <button
                type="button"
                aria-label={t.get('analysisTimeline.scrollRight')}
                onClick={() => scroll('right')}
                className="absolute right-0 top-1/2 z-10 -translate-y-1/2 rounded-full border border-[var(--border)] bg-[var(--surface)] p-1"
              >
                <ChevronRight size={14} className="text-[var(--foreground)]" aria-hidden="true" />
              </button>
            )}

            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className="flex w-full gap-6 overflow-x-auto px-1 py-2 scrollbar-hide"
            >
              {versions.map((version, index) => {
                const isCurrent = index === versions.length - 1;
                return (
                  <div
                    key={`${version.version}-${version.date}`}
                    className="flex flex-shrink-0 flex-col items-center gap-2"
                    style={{ width: 'clamp(72px, 10vw, 112px)' }}
                  >
                    <div className="relative flex h-12 w-12 items-center justify-center">
                      <svg width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">
                        <circle cx="24" cy="24" r="21" fill="none" stroke="var(--border)" strokeWidth="3" />
                        <circle
                          cx="24"
                          cy="24"
                          r="21"
                          fill="none"
                          stroke={version.color}
                          strokeWidth="3"
                          strokeDasharray={`${(version.score / 100) * 132} 132`}
                          strokeLinecap="round"
                          transform="rotate(-90 24 24)"
                        />
                      </svg>
                      <span
                        className="absolute text-[10px] font-semibold"
                        style={{ color: isCurrent ? 'var(--foreground)' : 'var(--muted-foreground)' }}
                      >
                        {version.version}
                      </span>
                    </div>
                    <div className="flex flex-col items-center text-center">
                      <span className="text-[10px] text-[var(--muted-foreground)]">{version.date}</span>
                      <span className="mt-0.5 text-xs font-semibold tabular-nums" style={{ color: version.color }}>
                        {version.score}
                      </span>
                      <span className="text-[9px] text-[var(--faint-foreground)]">
                        {t.get('analysisTimeline.score')}
                      </span>
                    </div>
                  </div>
                );
              })}
              {versions.length === 1 && (
                <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 border-l border-[var(--border)] pl-5">
                  <p className="text-xs font-semibold text-[var(--foreground)]">
                    {t.get('analysisTimeline.baseline')}
                  </p>
                  <p className="text-[11px] leading-relaxed text-[var(--muted-foreground)]">
                    {t.get('analysisTimeline.baselineDesc')}
                  </p>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
