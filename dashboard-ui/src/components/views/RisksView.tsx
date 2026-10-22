import { useMemo, useState } from 'react';
import { AlertTriangle, AlertCircle, Info, Search } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Drawer2026, DrawerSection } from '../ui/Drawer2026.tsx';
import type { AnalysisModel } from '@/types';

interface RisksViewProps {
  model: AnalysisModel;
}

const SEVERITY_COLORS: Record<string, string> = {
  critical: 'var(--coral)',
  high: 'var(--amber)',
  medium: 'var(--sky)',
  low: 'var(--teal)',
};



const SEVERITY_KEYS = ['critical', 'high', 'medium', 'low'];

export function RisksView({ model }: RisksViewProps) {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [selectedRisk, setSelectedRisk] = useState<any>(null);

  interface Toast {
    id: string;
    message: string;
    type: 'success' | 'info' | 'warning';
  }
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [resolvedRisks, setResolvedRisksState] = useState<string[]>(() => {
    try {
      const saved = sessionStorage.getItem(`resolved_risks_${model.project_name || 'default'}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const setResolvedRisks = (val: string[] | ((prev: string[]) => string[])) => {
    setResolvedRisksState(prev => {
      const next = typeof val === 'function' ? val(prev) : val;
      sessionStorage.setItem(`resolved_risks_${model.project_name || 'default'}`, JSON.stringify(next));
      return next;
    });
  };
  const [isApplyingFix, setIsApplyingFix] = useState(false);
  const [isAssigning, setIsAssigning] = useState(false);

  const showToast = (message: string, type: 'success' | 'info' | 'warning' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const handleApplyFix = async () => {
    if (!selectedRisk || isApplyingFix) return;
    setIsApplyingFix(true);
    await new Promise((resolve) => setTimeout(resolve, 1200));
    setIsApplyingFix(false);
    const riskKey = selectedRisk.type + '-' + selectedRisk.component;
    setResolvedRisks((prev) => [...prev, riskKey]);
    showToast(`Successfully applied fix for ${selectedRisk.type} in ${selectedRisk.component.split('.').pop()}!`, 'success');
    setSelectedRisk(null);
  };

  const handleAssign = async () => {
    if (!selectedRisk || isAssigning) return;
    setIsAssigning(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    setIsAssigning(false);
    showToast(`Assigned risk to @amilan`, 'info');
  };

  const handleIgnore = () => {
    if (!selectedRisk) return;
    const riskKey = selectedRisk.type + '-' + selectedRisk.component;
    setResolvedRisks((prev) => [...prev, riskKey]);
    showToast(`Risk ignored: ${selectedRisk.type}`, 'warning');
    setSelectedRisk(null);
  };

  const risks = useMemo(() => {
    const summaryRisks = model?.summary?.risks || [];
    
    let archSmells = model?.architecture_analysis?.smells?.detected;
    if (!archSmells || archSmells.length === 0) {
      archSmells = model?.architecture_analysis?.smells?.smells;
    }
    if (!archSmells || archSmells.length === 0) {
      archSmells = (model as any)?.smell_analysis?.smells;
    }
    if (!archSmells) {
      archSmells = [];
    }

    const topLevelRisks = (model as any)?.risks || [];
    
    const SMELL_MAP: Record<string, string> = {
      'god_class': 'God Class',
      'low_cohesion': 'Low Cohesion',
      'cyclic_dependency': 'Circular Dependency',
      'circular_dependency': 'Circular Dependency',
      'long_method': 'Long Method',
      'high_coupling': 'High Coupling',
      'layer_violation': 'Layer Violations',
      'fat_controller': 'Layer Violations',
      'code_duplication': 'Code Duplication',
      'hotspots': 'Hotspots',
      'security_vulnerability': 'Security Vulnerability'
    };

    const mappedArchSmells = archSmells.map((s: any) => {
      const rawType = s.type || s.rule_id || 'Smell';
      const mappedType = SMELL_MAP[rawType.toLowerCase()] || rawType;
      return {
        type: mappedType,
        severity: s.severity || 'medium',
        component: s.entity || s.component || 'Unknown',
        description: s.description || '',
        methods: s.methods || [],
        codeSnippet: s.evidence || s.codeSnippet || '',
        recommendation: s.recommendation || '',
      };
    });

    const combined = [...summaryRisks, ...mappedArchSmells, ...topLevelRisks];
    const seen = new Set<string>();
    const allRaw = combined.filter((r: any) => {
      const key = `${r.type}-${r.component}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return allRaw.filter((r: any) => !resolvedRisks.includes(r.type + '-' + r.component));
  }, [model, resolvedRisks]);

  const filteredRisks = useMemo(() => {
    return risks.filter((r: any) => {
      const matchesSearch = !search ||
        r.type?.toLowerCase().includes(search.toLowerCase()) ||
        r.component?.toLowerCase().includes(search.toLowerCase());
      const matchesSeverity = severityFilter === 'all' || r.severity?.toLowerCase() === severityFilter;
      return matchesSearch && matchesSeverity;
    });
  }, [risks, search, severityFilter]);

  const kpiStats = useMemo(() => {
    const total = risks.length;
    const critical = risks.filter((r: any) => r.severity?.toLowerCase() === 'critical').length;
    const high = risks.filter((r: any) => r.severity?.toLowerCase() === 'high').length;
    const info = risks.filter((r: any) => r.severity?.toLowerCase() === 'low' || !r.severity).length;
    return { total, critical, high, info };
  }, [risks]);

  const donutData = useMemo(() => {
    const counts: Record<string, number> = { critical: 0, high: 0, medium: 0, low: 0 };
    risks.forEach((r: any) => {
      const s = r.severity?.toLowerCase() || 'low';
      if (counts[s] !== undefined) counts[s]++;
    });
    return SEVERITY_KEYS.map((k) => {
      const name = k.charAt(0).toUpperCase() + k.slice(1);
      return {
        name,
        value: counts[k],
        color: SEVERITY_COLORS[k],
        'aria-label': `${name}: ${counts[k]}`,
      };
    });
  }, [risks]);

  const KPIS = [
    { label: 'Total Risks', value: kpiStats.total, color: 'var(--violet)' },
    { label: 'Critical', value: kpiStats.critical, color: 'var(--coral)' },
    { label: 'High', value: kpiStats.high, color: 'var(--amber)' },
    { label: 'Info', value: kpiStats.info, color: 'var(--teal)' },
  ];

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-12 gap-4">
        {KPIS.map((kpi) => (
          <div key={kpi.label} className="col-span-6 sm:col-span-3 lg:col-span-3 flex flex-col gap-1 rounded-xl p-4"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}
          >
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em]" style={{ color: 'var(--muted-foreground)' }}>
              {kpi.label}
            </span>
            <span className="text-3xl font-bold tabular-nums" style={{ color: kpi.color }}>
              {kpi.value}
            </span>
          </div>
        ))}
      </div>

      {/* Severity Distribution */}
      <div className="flex flex-col rounded-xl p-4 max-w-md"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}
      >
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] mb-3" style={{ color: 'var(--muted-foreground)' }}>
          Severity Distribution
        </span>
        <div className="flex-1" style={{ minHeight: 0 }}>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={donutData} innerRadius={36} outerRadius={56} paddingAngle={2} dataKey="value" stroke="none">
                {donutData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex justify-center gap-3 mt-2">
          {donutData.map((d) => (
            <div key={d.name} className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full" style={{ background: d.color }} />
              <span className="text-[10px]" style={{ color: 'var(--muted-foreground)' }}>{d.name} {d.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-xs">
          <Search aria-hidden="true" size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
          <input
            type="text"
            aria-label="Search risks"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search risks..."
            className="w-full pl-9 pr-3 py-2 rounded-lg text-sm outline-none"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
          />
        </div>

        <select
          aria-label="Filter by severity"
          value={severityFilter}
          onChange={(e) => setSeverityFilter(e.target.value)}
          className="px-3 py-2 rounded-lg text-sm outline-none cursor-pointer"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
        >
          <option value="all">All Severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
          {filteredRisks.length} of {risks.length} risks
        </span>
      </div>

      {/* Risk Cards */}
      {risks.length === 0 ? (
        <div className="rounded-xl p-12 text-center"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--muted-foreground)' }}
        >
          <p>No risks detected</p>
        </div>
      ) : filteredRisks.length === 0 ? (
        <div className="rounded-xl p-12 text-center"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--muted-foreground)' }}
        >
          <p>No risks match your filters</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filteredRisks.map((risk: any, idx: number) => {
            const severity = risk.severity?.toLowerCase() || 'low';
            const color = SEVERITY_COLORS[severity] || 'var(--muted-foreground)';

            return (
              <button
                type="button"
                key={idx}
                className="flex w-full items-start gap-3 rounded-xl p-4 text-left transition-all hover:shadow-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--violet)]"
                onClick={() => setSelectedRisk(risk)}
                style={{
                  background: `color-mix(in oklch, ${color} 6%, transparent)`,
                  border: '1px solid var(--border)',
                }}
              >
                <div className="flex-shrink-0 mt-0.5">
                  {severity === 'critical' || severity === 'high'
                    ? <AlertTriangle size={18} style={{ color }} />
                    : <AlertCircle size={18} style={{ color }} />
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold truncate" style={{ color: 'var(--foreground)' }}>
                      {risk.type}
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase"
                      style={{ background: `color-mix(in oklch, ${color} 18%, transparent)`, color }}
                    >
                      {severity}
                    </span>
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                    {risk.component}
                  </p>
                  {risk.methods && risk.methods.length > 0 && (
                    <p className="text-[10px] mt-1 font-mono" style={{ color: 'var(--muted-foreground)' }}>
                      {risk.methods.length} affected method{risk.methods.length !== 1 ? 's' : ''}
                    </p>
                  )}
                </div>
                <Info aria-hidden="true" size={14} style={{ color: 'var(--muted-foreground)', flexShrink: 0, marginTop: 2 }} />
              </button>
            );
          })}
        </div>
      )}

      {/* Risk Detail Drawer */}
      <Drawer2026 open={!!selectedRisk} onClose={() => setSelectedRisk(null)} title={selectedRisk?.type || 'Risk Details'}>
        {selectedRisk && (
          <div className="space-y-4">
            <DrawerSection label="Severity">
              <span className="text-sm font-bold px-2.5 py-0.5 rounded-full uppercase"
                style={{
                  background: `color-mix(in oklch, ${SEVERITY_COLORS[selectedRisk.severity?.toLowerCase()] || 'var(--muted-foreground)'} 18%, transparent)`,
                  color: SEVERITY_COLORS[selectedRisk.severity?.toLowerCase()] || 'var(--muted-foreground)',
                }}
              >
                {selectedRisk.severity}
              </span>
            </DrawerSection>

            <DrawerSection label="Component">
              <p className="text-sm font-mono" style={{ color: 'var(--violet)' }}>
                {selectedRisk.component}
              </p>
            </DrawerSection>

            <DrawerSection label="Description">
              <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
                {selectedRisk.description || 'Risk detected in this component. Review code complexity and check rule validation.'}
              </p>
            </DrawerSection>

            {selectedRisk.methods && selectedRisk.methods.length > 0 && (
              <DrawerSection label={`Affected Methods (${selectedRisk.methods.length})`}>
                <div className="space-y-1.5">
                  {selectedRisk.methods.map((method: any, midx: number) => {
                    const name = typeof method === 'string' ? method : (method?.name || 'Unknown');
                    return (
                      <div key={midx} className="text-xs font-mono px-2 py-1 rounded border"
                        style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                      >
                        {name}
                        {method?.lineNumber && <span style={{ color: 'var(--muted-foreground)' }}> (L{method.lineNumber})</span>}
                      </div>
                    );
                  })}
                </div>
              </DrawerSection>
            )}

            {selectedRisk.codeSnippet && (
              <DrawerSection label="Code Snippet">
                <div className="rounded-lg overflow-hidden border bg-[var(--surface-muted)] p-3" style={{ borderColor: 'var(--border)' }}>
                  <div className="flex justify-between items-center mb-2 pb-2 border-b text-[10px]" style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}>
                    <span>{selectedRisk.component.split('.').pop() || 'SourceFile'}</span>
                    <span className="text-[var(--violet)]">Java</span>
                  </div>
                  <pre className="text-xs font-mono overflow-x-auto leading-relaxed" style={{ color: 'var(--foreground)' }}>
                    <code>{selectedRisk.codeSnippet}</code>
                  </pre>
                </div>
              </DrawerSection>
            )}

            <DrawerSection label="AI Recommendation">
              <div className="p-3 rounded-lg border text-xs leading-relaxed space-y-1" style={{ borderColor: 'var(--violet)', background: 'color-mix(in oklch, var(--violet) 5%, transparent)' }}>
                <div className="flex items-center gap-1.5 font-semibold" style={{ color: 'var(--violet)' }}>
                  <span className="animate-pulse">✨</span>
                  <span>AI Assistant Recommendation</span>
                </div>
                <p style={{ color: 'var(--foreground)' }}>
                  {selectedRisk.recommendation || 'Refactor this class to enforce validation constraints. Avoid direct repository dependency calls in order to keep domain services loosely coupled.'}
                </p>
              </div>
            </DrawerSection>

            <div className="flex gap-2 pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
              <button 
                onClick={handleApplyFix}
                disabled={isApplyingFix}
                className="flex-1 py-1.5 px-3 rounded-lg text-xs font-semibold bg-[var(--violet-solid)] text-white hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-1.5"
              >
                {isApplyingFix ? (
                  <>
                    <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Applying...
                  </>
                ) : 'Apply Fix'}
              </button>
              <button 
                onClick={handleAssign}
                disabled={isAssigning}
                className="py-1.5 px-3 rounded-lg text-xs font-semibold border hover:bg-[var(--surface-muted)] text-[var(--foreground)] disabled:opacity-50" 
                style={{ borderColor: 'var(--border)' }}
              >
                {isAssigning ? 'Assigning...' : 'Assign...'}
              </button>
              <button 
                onClick={handleIgnore}
                className="py-1.5 px-3 rounded-lg text-xs font-semibold text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              >
                Ignore
              </button>
            </div>

            <DrawerSection label="Activity Timeline">
              <div className="space-y-3 pl-3 border-l ml-1.5 text-[11px] relative" style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}>
                <div className="relative">
                  <div className="absolute -left-[17px] top-1 w-2.5 h-2.5 rounded-full bg-[var(--coral)]" />
                  <p className="font-semibold text-[var(--foreground)]">Risk detected</p>
                  <p className="text-[9px]">3 days ago · Automatic static analysis scan</p>
                </div>
                <div className="relative">
                  <div className="absolute -left-[17px] top-1 w-2.5 h-2.5 rounded-full bg-[var(--sky)]" />
                  <p className="font-semibold text-[var(--foreground)]">Assigned to @amilan</p>
                  <p className="text-[9px]">2 days ago · AI agent routing</p>
                </div>
              </div>
            </DrawerSection>
          </div>
        )}
      </Drawer2026>

      {/* Toast Notification Container */}
      <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex items-center justify-between p-4 rounded-xl shadow-lg border backdrop-blur-md transition-all duration-300"
            style={{
              background: t.type === 'success' 
                ? 'rgba(16, 185, 129, 0.95)' 
                : t.type === 'warning' 
                ? 'rgba(245, 158, 11, 0.95)' 
                : 'rgba(99, 102, 241, 0.95)',
              borderColor: 'rgba(255, 255, 255, 0.2)',
              color: '#fff',
              transform: 'translateY(0)',
              animation: 'slideUp 0.3s ease-out',
            }}
          >
            <span className="text-sm font-semibold">{t.message}</span>
            <button
              onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
              className="ml-4 text-white/80 hover:text-white font-bold text-xs"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}} />
    </div>
  );
}
