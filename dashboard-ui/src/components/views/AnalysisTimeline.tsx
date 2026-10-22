import { useRef, useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, GitCompare } from 'lucide-react';
import type { AnalysisModel, TimelineEntry } from '@/types';

interface AnalysisTimelineProps {
  model?: AnalysisModel;
  timeline?: TimelineEntry[];
}

export function AnalysisTimeline({ model, timeline }: AnalysisTimelineProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(true);

  const versions = useMemo(() => {
    if (timeline && timeline.length > 0) {
      // Filter to keep only the latest snapshot per calendar day
      const dailyMap = new Map<string, typeof timeline[0]>();
      timeline.forEach((t) => {
        const dateKey = new Date(t.analyzed_at).toLocaleDateString();
        dailyMap.set(dateKey, t);
      });
      const filteredTimeline = Array.from(dailyMap.values());

      return filteredTimeline.map((t, idx) => {
        const score = Math.round(t.score || 0);
        const color = score >= 80 ? 'var(--emerald)' : (score >= 60 ? 'var(--amber)' : 'var(--coral)');
        return {
          version: `v${idx + 1}`,
          label: `Snapshot ${idx + 1}`,
          score,
          date: new Date(t.analyzed_at).toLocaleDateString(),
          color
        };
      });
    }
    const score = model?.architecture_analysis?.score?.overall;
    if (!score) return [];
    return [{ version: 'v1', label: 'Current', score: Math.round(score), date: new Date().toLocaleDateString(), color: 'var(--violet)' }];
  }, [model, timeline]);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setShowLeft(scrollLeft > 4);
    setShowRight(scrollLeft < scrollWidth - clientWidth - 4);
  };

  const scroll = (dir: 'left' | 'right') => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({ left: dir === 'left' ? -280 : 280, behavior: 'smooth' });
  };

  return (
    <div className="flex flex-col rounded-xl p-4 h-full" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
      <div className="flex items-center justify-between mb-4">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--muted-foreground)' }}>Analysis Timeline</span>
        <button type="button" className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-semibold transition-all hover:scale-105" style={{ background: 'color-mix(in oklch, var(--violet) 10%, transparent)', color: 'var(--violet)' }}>
          <GitCompare size={12} />Compare Versions
        </button>
      </div>
      <div className="relative">
        {versions.length === 0 ? (
          <div className="flex items-center justify-center py-12 text-xs" style={{ color: 'var(--muted-foreground)' }}>
            Timeline data will appear after multiple analyses.
          </div>
        ) : (
          <>
            {showLeft && (
              <button type="button" aria-label="Scroll timeline left" onClick={() => scroll('left')} className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-1 rounded-full shadow-lg" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <ChevronLeft aria-hidden="true" size={14} style={{ color: 'var(--foreground)' }} />
              </button>
            )}
            {showRight && (
              <button type="button" aria-label="Scroll timeline right" onClick={() => scroll('right')} className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-1 rounded-full shadow-lg" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <ChevronRight aria-hidden="true" size={14} style={{ color: 'var(--foreground)' }} />
              </button>
            )}
            <div ref={scrollRef} onScroll={handleScroll} className="flex gap-6 overflow-x-auto scrollbar-hide py-2 px-1">
              {versions.map((v, i) => (
                <div key={v.version} className="relative flex flex-col items-center gap-2 flex-shrink-0" style={{ width: 'clamp(70px, 12vw, 120px)' }}>
                  <div className="relative flex items-center justify-center">
                    <svg width="48" height="48" viewBox="0 0 48 48">
                      <circle cx="24" cy="24" r="22" fill="none" stroke="var(--border)" strokeWidth="2" />
                      <circle cx="24" cy="24" r="22" fill="none" stroke={v.color} strokeWidth="2" strokeDasharray={`${(v.score / 100) * 138} 138`} strokeLinecap="round" transform="rotate(-90 24 24)" />
                      <circle cx="24" cy="24" r="17" fill={i === versions.length - 1 ? v.color : 'color-mix(in oklch, var(--surface) 90%, transparent)'} stroke={i === versions.length - 1 ? 'none' : v.color} strokeWidth={i === versions.length - 1 ? 0 : 1.5} opacity={i === versions.length - 1 ? 1 : 0.85} />
                    </svg>
                    <span className="absolute text-[10px] font-black" style={{ color: i === versions.length - 1 ? 'white' : v.color }}>{v.version}</span>
                  </div>
                  <div className="text-center flex flex-col items-center mt-1">
                    <span className="text-[9px] font-semibold" style={{ color: 'var(--muted-foreground)' }}>{v.date}</span>
                    <span className="text-xs font-bold mt-0.5" style={{ color: v.color }}>{Math.round(v.score)}</span>
                    <span className="text-[8px] font-medium" style={{ color: 'var(--muted-foreground)' }}>Score</span>
                  </div>
                  {i < versions.length - 1 && (
                    <div className="absolute h-px" style={{ background: `linear-gradient(90deg, ${v.color}, ${versions[i + 1]?.color || v.color})`, left: '74px', width: '76px', top: '24px', opacity: 0.6 }} />
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
