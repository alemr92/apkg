import { useMemo } from 'react';
import { AlertTriangle, AlertCircle, Info, ChevronRight, Clock } from 'lucide-react';
import { SeverityBadge } from '../ui/badge.tsx';
import type { AnalysisModel } from '@/types';

interface RiskAlertFeedProps {
  model?: AnalysisModel;
}

const SEVERITY_ICONS: Record<string, typeof Info> = { critical: AlertTriangle, high: AlertCircle, medium: Info, low: Info };

const SEVERITY_ORDER: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };

export function RiskAlertFeed({ model }: RiskAlertFeedProps) {
  const alerts = useMemo(() => {
    let risks = model?.architecture_analysis?.smells?.detected;
    if (!risks || risks.length === 0) {
      risks = model?.architecture_analysis?.smells?.smells;
    }
    if (!risks || risks.length === 0) {
      risks = (model as any)?.smell_analysis?.smells;
    }
    if (!risks || risks.length === 0) {
      risks = (model as any)?.risks;
    }
    if (!risks || risks.length === 0) {
      risks = model?.summary?.risks;
    }
    if (!risks || !Array.isArray(risks) || risks.length === 0) return [];
    return risks.slice(0, 10).map((r: any, i: number) => ({
      id: r.id || String(i),
      severity: ['critical', 'high', 'medium', 'low'].includes((r.severity || 'medium').toLowerCase()) ? (r.severity || 'medium').toLowerCase() as 'critical' | 'high' | 'medium' | 'low' : 'medium',
      title: r.title || r.description || r.message || 'Risk detected',
      component: r.component || r.affected_entity || r.entity || 'Unknown',
      time: r.detected_at ? `${Math.round((Date.now() - new Date(r.detected_at).getTime()) / 60000)}m ago` : 'recent',
    })).sort((a: any, b: any) => (SEVERITY_ORDER[a.severity as keyof typeof SEVERITY_ORDER] || 9) - (SEVERITY_ORDER[b.severity as keyof typeof SEVERITY_ORDER] || 9));
  }, [model]);

  return (
    <div className="flex flex-col rounded-xl overflow-hidden h-full" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2">
          <AlertTriangle size={14} style={{ color: 'var(--coral)' }} />
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--foreground)' }}>Risk Alerts</span>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: 'color-mix(in oklch, var(--coral) 15%, transparent)', color: 'var(--coral)' }}>
            {alerts.length}
          </span>
        </div>
        <span className="text-[10px] font-medium" style={{ color: 'var(--muted-foreground)' }}>Static model</span>
      </div>
      <div className="flex-1 divide-y overflow-y-auto" style={{ borderColor: 'var(--border)' }}>
        {alerts.map((alert) => {
          const Icon = SEVERITY_ICONS[alert.severity] || Info;
          const colors: Record<string, string> = { critical: 'var(--coral)', high: 'var(--amber)', medium: 'var(--sky)' };
          const color = colors[alert.severity] || 'var(--sky)';
          return (
            <div key={alert.id} className="flex items-start gap-3 px-4 py-2.5 transition-colors cursor-pointer hover:opacity-80" style={{ borderColor: 'var(--border)' }}>
              <Icon size={14} style={{ color, marginTop: 2, flexShrink: 0 }} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <SeverityBadge severity={alert.severity} />
                </div>
                <p className="text-sm font-medium truncate mt-0.5" style={{ color: 'var(--foreground)' }}>{alert.title}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[11px] font-mono" style={{ color: 'var(--violet)' }}>{alert.component}</span>
                  <span className="flex items-center gap-1 text-[10px]" style={{ color: 'var(--muted-foreground)' }}>
                    <Clock size={10} />{alert.time}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
        {alerts.length === 0 && (
          <div className="flex items-center justify-center h-full text-xs" style={{ color: 'var(--muted-foreground)' }}>
            No active risk alerts.
          </div>
        )}
      </div>
      <button className="flex items-center justify-center gap-1 px-4 py-2.5 text-xs font-semibold transition-colors hover:opacity-80" style={{ color: 'var(--violet)', borderTop: '1px solid var(--border)' }}>
        View All Alerts<ChevronRight size={14} />
      </button>
    </div>
  );
}
