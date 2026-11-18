import { useMemo } from 'react';
import { Flame, RefreshCw, Network, Database, ArrowRight, AlertTriangle, Info } from 'lucide-react';
import type { AnalysisModel } from '@/types';
import { useDashboardStore } from '@/state/dashboardStore';

interface QuickInsightsProps {
  model?: AnalysisModel;
}

function IconWrap({ Icon, size, color }: { Icon: any; size: number; color: string }) {
  return <Icon size={size} style={{ color }} />;
}



export function QuickInsights({ model }: QuickInsightsProps) {
  const insights = useMemo(() => {
    const archInsightsObj = model?.architecture_analysis?.insights as any;
    const archInsights = archInsightsObj 
      ? (Array.isArray(archInsightsObj) ? archInsightsObj : (archInsightsObj.top_insights || archInsightsObj.all || null)) 
      : null;
    const summaryInsights = model?.summary?.insights;
    const all = archInsights || summaryInsights;
    if (all && Array.isArray(all) && all.length > 0) {
      const icons = [Flame, RefreshCw, Network, Database, AlertTriangle, Info];
      return all.slice(0, 4).map((ins: any, i: number) => ({
        icon: icons[i % icons.length],
        title: ins.title || ins.message || ins.description || 'Insight',
        color: ins.priority === 'critical' ? 'var(--coral)' : ins.priority === 'high' ? 'var(--amber)' : 'var(--sky)',
      }));
    }
    return [];
  }, [model]);

  return (
    <div className="flex flex-col rounded-xl p-4 h-full justify-between" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] mb-3 block" style={{ color: 'var(--muted-foreground)' }}>Quick Insights</span>
        <div className="flex flex-col gap-2">
          {insights.map(({ icon: Icon, title, color }: { icon: any; title: string; color: string }) => (
            <div key={title} className="flex items-center gap-3 p-2 rounded-lg transition-colors cursor-pointer hover:bg-[var(--surface-muted)]" style={{ background: `color-mix(in oklch, ${color} 6%, transparent)` }}>
              <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: `color-mix(in oklch, ${color} 15%, transparent)` }}>
                <IconWrap Icon={Icon} size={14} color={color} />
              </div>
              <span className="text-xs font-semibold" style={{ color: 'var(--foreground)' }}>{title}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4 pt-2 border-t border-[var(--border)] flex justify-center">
        <button onClick={() => useDashboardStore.getState().setActiveSection('architecture')} className="flex items-center gap-1 text-[11px] font-bold text-[var(--violet)] hover:underline">
          View all insights<ArrowRight size={12} />
        </button>
      </div>
    </div>
  );
}
