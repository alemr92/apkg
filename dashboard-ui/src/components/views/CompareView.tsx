import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Plus, Trash2, Edit, ArrowLeft, ShieldAlert, CheckSquare, GitCompare, GitBranch, ArrowRight, AlertTriangle, AlertCircle, RefreshCw } from 'lucide-react';
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useDashboardStore } from '@/state/dashboardStore';
import { api } from '@/lib/api';

interface CompareViewProps {
  versionA?: string;
  versionB?: string;
  model: any;
}

const COMPARISON_TABS = [
  { id: 'summary', label: 'Summary' },
  { id: 'assets', label: 'Assets Diff' },
  { id: 'dependencies', label: 'Dependencies Diff' },
  { id: 'risks', label: 'Risks Diff' },
  { id: 'compliance', label: 'Compliance Diff' },
];

export function CompareView({ versionA = 'v7', versionB = 'v6', model }: CompareViewProps) {
  const { projectId } = useParams<{ projectId: string }>();
  const [compareMode, setCompareMode] = useState<'snapshots' | 'branches'>('snapshots');
  const [activeSubTab, setActiveSubTab] = useState('summary');
  const setActiveSection = useDashboardStore((s) => s.setActiveSection);

  // Git branches compare state
  const [branches, setBranches] = useState<string[]>([]);
  const [selectedBranch1, setSelectedBranch1] = useState('');
  const [selectedBranch2, setSelectedBranch2] = useState('');
  const [gitComparison, setGitComparison] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Divergent bar chart data for snapshot comparison
  const scoreDeltaData: { dimension: string; delta: number }[] = [];

  // Fetch branches on load
  useEffect(() => {
    const fetchBranches = async () => {
      if (!projectId) return;
      try {
        const project = await api.getProject(projectId);
        if (project?.path) {
          const res = await api.getBranches(project.path);
          setBranches(res.branches || []);
          if (res.branches && res.branches.length >= 2) {
            setSelectedBranch1(res.current_branch || res.branches[0] || '');
            setSelectedBranch2(res.branches[1] || '');
          } else if (res.branches && res.branches.length === 1) {
            setSelectedBranch1(res.branches[0] || '');
          }
        }
      } catch (err: any) {
        console.error('Failed to load branches:', err);
      }
    };
    fetchBranches();
  }, [projectId]);

  const handleGitCompare = async () => {
    if (!projectId || !selectedBranch1 || !selectedBranch2) return;
    setLoading(true);
    setError(null);
    try {
      const project = await api.getProject(projectId);
      const res = await api.compareBranches(project.path, selectedBranch1, selectedBranch2, project.language || 'java');
      if (res.error) {
        throw new Error(res.error);
      }
      setGitComparison(res);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Failed to compare branches');
    } finally {
      setLoading(false);
    }
  };

  // Build chart data from Git comparison if available
  const gitChartData = gitComparison?.comparison ? [
    { dimension: 'Score', delta: gitComparison.comparison.score?.diff || 0 },
    { dimension: 'Components', delta: gitComparison.comparison.components?.diff || 0 },
    { dimension: 'Classes', delta: gitComparison.comparison.total_classes?.diff || 0 },
    { dimension: 'Complexity', delta: -(gitComparison.comparison.avg_complexity?.diff || 0) }, // Negative complexity increase is bad, decrease is positive delta
    { dimension: 'Smells', delta: -(gitComparison.comparison.smells?.diff || 0) },
    { dimension: 'Endpoints', delta: gitComparison.comparison.endpoints?.diff || 0 },
  ] : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={() => setActiveSection('timeline')}
            className="p-2 rounded-xl border hover:bg-[var(--surface-muted)] transition-colors"
            style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold" style={{ color: 'var(--foreground)' }}>Architecture Comparison</h2>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-[var(--violet-solid)] text-white">
                {compareMode === 'snapshots' ? `${versionA} vs ${versionB}` : `${selectedBranch1 || '...'} vs ${selectedBranch2 || '...'}`}
              </span>
            </div>
            <p className="text-xs text-[var(--muted-foreground)]">
              Structural analysis delta summary for {model?.project_name || 'project'}
            </p>
          </div>
        </div>

        {/* Mode Selector */}
        <div className="flex p-1 rounded-xl border bg-[var(--surface)]" style={{ borderColor: 'var(--border)' }}>
          <button
            type="button"
            onClick={() => setCompareMode('snapshots')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{
              background: compareMode === 'snapshots' ? 'var(--surface-muted)' : 'transparent',
              color: compareMode === 'snapshots' ? 'var(--violet)' : 'var(--muted-foreground)'
            }}
          >
            Snapshots
          </button>
          <button
            type="button"
            onClick={() => setCompareMode('branches')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{
              background: compareMode === 'branches' ? 'var(--surface-muted)' : 'transparent',
              color: compareMode === 'branches' ? 'var(--violet)' : 'var(--muted-foreground)'
            }}
          >
            Git Branches
          </button>
        </div>
      </div>

      {/* ─── SNAPSHOT COMPARE MODE ─── */}
      {compareMode === 'snapshots' && (
        <>
          {/* Compare Tabs */}
          <div className="flex gap-1 border-b" style={{ borderColor: 'var(--border)' }}>
            {COMPARISON_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveSubTab(tab.id)}
                className="px-4 py-2 text-xs font-semibold relative transition-colors focus:outline-none"
                style={{ color: activeSubTab === tab.id ? 'var(--violet)' : 'var(--muted-foreground)' }}
              >
                {tab.label}
                {activeSubTab === tab.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--violet-solid)]" />
                )}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeSubTab === 'summary' && (
            <div className="space-y-6">
              {/* Divergent Delta Chart */}
              <div className="rounded-xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
                <h4 className="text-xs font-semibold uppercase tracking-[0.1em] mb-4" style={{ color: 'var(--muted-foreground)' }}>
                  Score Differences (Divergent Bar Chart)
                </h4>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={scoreDeltaData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="dimension" stroke="var(--muted-foreground)" style={{ fontSize: '10px' }} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--muted-foreground)" style={{ fontSize: '10px' }} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '11px' }}
                      labelStyle={{ color: 'var(--foreground)', fontWeight: 'bold' }}
                    />
                    <Bar 
                      dataKey="delta" 
                      radius={[4, 4, 0, 0]}
                    >
                      {scoreDeltaData.map((entry, index) => {
                        const isPositive = entry.delta >= 0;
                        return (
                          <Cell key={`cell-${index}`} fill={isPositive ? 'var(--emerald)' : 'var(--coral)'} />
                        );
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Quick Metrics grid */}
              <div className="grid grid-cols-3 gap-4">
                <div className="p-4 rounded-xl border text-center" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                  <Plus className="mx-auto mb-1 text-[var(--emerald)]" size={18} />
                  <p className="text-2xl font-bold text-[var(--emerald)]">14</p>
                  <p className="text-[10px] uppercase font-semibold text-[var(--muted-foreground)]">Classes Added</p>
                </div>
                <div className="p-4 rounded-xl border text-center" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                  <Trash2 className="mx-auto mb-1 text-[var(--coral)]" size={18} />
                  <p className="text-2xl font-bold text-[var(--coral)]">2</p>
                  <p className="text-[10px] uppercase font-semibold text-[var(--muted-foreground)]">Classes Deleted</p>
                </div>
                <div className="p-4 rounded-xl border text-center" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                  <Edit className="mx-auto mb-1 text-[var(--amber)]" size={18} />
                  <p className="text-2xl font-bold text-[var(--amber)]">31</p>
                  <p className="text-[10px] uppercase font-semibold text-[var(--muted-foreground)]">Classes Modified</p>
                </div>
              </div>
            </div>
          )}

          {activeSubTab === 'assets' && (
            <div className="space-y-3">
              <div className="rounded-xl border p-4 flex items-center justify-between" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div>
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 text-[var(--emerald)] mr-2 border border-emerald-500/20">ADDED</span>
                  <span className="text-xs font-mono font-bold text-[var(--foreground)]">src/controllers/PaymentWebHookController.java</span>
                </div>
                <span className="text-[10px] text-[var(--muted-foreground)]">84 LOC · 2 methods</span>
              </div>

              <div className="rounded-xl border p-4 flex items-center justify-between" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div>
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/10 text-[var(--amber)] mr-2 border border-amber-500/20">MODIFIED</span>
                  <span className="text-xs font-mono font-bold text-[var(--foreground)]">src/services/PaymentService.java</span>
                </div>
                <span className="text-[10px] text-[var(--muted-foreground)]">+142 LOC · complexity +4</span>
              </div>

              <div className="rounded-xl border p-4 flex items-center justify-between" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                <div>
                  <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-red-500/10 text-[var(--coral)] mr-2 border border-red-500/20">DELETED</span>
                  <span className="text-xs font-mono font-bold text-[var(--foreground)]">src/utils/LegacyCryptoProvider.java</span>
                </div>
                <span className="text-[10px] text-[var(--muted-foreground)]">-234 LOC</span>
              </div>
            </div>
          )}

          {activeSubTab === 'dependencies' && (
            <div className="rounded-xl p-5 space-y-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <h4 className="text-xs font-semibold uppercase tracking-[0.1em]" style={{ color: 'var(--foreground)' }}>Dependency Differences</h4>
              <p className="text-xs text-[var(--muted-foreground)]">Dependencies introduced or removed in this iteration.</p>
              <div className="space-y-2">
                <div className="p-3 rounded-lg border text-xs" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                  <span className="text-[var(--emerald)] font-bold mr-1.5">[+] Introduced:</span>
                  <code className="text-[var(--foreground)]">PaymentService → PaymentWebHookController</code> (Presentation-Infrastructure violation warning)
                </div>
                <div className="p-3 rounded-lg border text-xs" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                  <span className="text-[var(--coral)] font-bold mr-1.5">[-] Removed:</span>
                  <code className="text-[var(--foreground)]">AuthService → LegacyCryptoProvider</code> (Clean decoupled refactoring)
                </div>
              </div>
            </div>
          )}

          {activeSubTab === 'risks' && (
            <div className="space-y-3">
              <div className="rounded-xl border p-4 flex gap-3 items-start" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                <ShieldAlert className="text-[var(--coral)] flex-shrink-0 mt-0.5" size={16} />
                <div>
                  <p className="text-xs font-bold text-[var(--foreground)]">[+] New Critical: Exposed Admin Endpoint</p>
                  <p className="text-[10px] text-[var(--muted-foreground)]">Publicly accessible export API without authorization validation in OrderController.</p>
                </div>
              </div>
              <div className="rounded-xl border p-4 flex gap-3 items-start" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                <ShieldAlert className="text-[var(--emerald)] flex-shrink-0 mt-0.5" size={16} />
                <div>
                  <p className="text-xs font-bold text-[var(--foreground)]">[-] Resolved High: Circular Dependency</p>
                  <p className="text-[10px] text-[var(--muted-foreground)]">Decoupled OrderService to NotificationService dependency cycle by introducing event pub-sub.</p>
                </div>
              </div>
            </div>
          )}

          {activeSubTab === 'compliance' && (
            <div className="rounded-xl p-5 space-y-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <h4 className="text-xs font-semibold uppercase tracking-[0.1em]" style={{ color: 'var(--foreground)' }}>Compliance Changes</h4>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-xs">
                  <CheckSquare className="text-[var(--emerald)]" size={16} />
                  <span style={{ color: 'var(--foreground)' }}>SOC2 Framework validation rate increased by **4%**</span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <CheckSquare className="text-[var(--emerald)]" size={16} />
                  <span style={{ color: 'var(--foreground)' }}>Evidence checklist updated: 14 checks passed (+2 since last snapshot)</span>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ─── GIT BRANCHES COMPARE MODE ─── */}
      {compareMode === 'branches' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Dropdowns & Trigger */}
          <div className="rounded-xl border p-5 flex flex-col md:flex-row md:items-end gap-4" style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-card)' }}>
            <div className="flex-1 space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)]">Base Branch</label>
              <select
                value={selectedBranch1}
                onChange={(e) => setSelectedBranch1(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-xs font-semibold outline-none cursor-pointer border"
                style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
              >
                <option value="">Select Base...</option>
                {branches.map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
            
            <div className="flex items-center justify-center p-2 text-[var(--muted-foreground)] hidden md:block">
              <ArrowRight size={18} />
            </div>

            <div className="flex-1 space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)]">Compare Branch</label>
              <select
                value={selectedBranch2}
                onChange={(e) => setSelectedBranch2(e.target.value)}
                className="w-full px-3 py-2 rounded-lg text-xs font-semibold outline-none cursor-pointer border"
                style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
              >
                <option value="">Select Compare...</option>
                {branches.map(b => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleGitCompare}
              disabled={loading || !selectedBranch1 || !selectedBranch2}
              className="flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-semibold text-white transition-all bg-[var(--violet-solid)] hover:brightness-110 disabled:opacity-50"
            >
              {loading ? <RefreshCw className="animate-spin" size={13} /> : <GitCompare size={13} />}
              Compare Branches
            </button>
          </div>

          {error && (
            <div className="rounded-xl border p-4 flex gap-3 items-center text-xs" style={{ background: 'color-mix(in oklch, var(--coral) 8%, transparent)', borderColor: 'color-mix(in oklch, var(--coral) 20%, transparent)', color: 'var(--coral)' }}>
              <AlertCircle size={16} />
              <span>{error}</span>
            </div>
          )}

          {/* Results Summary */}
          {gitComparison ? (
            <div className="grid grid-cols-12 gap-6 animate-in fade-in duration-200">
              {/* Divergent Chart */}
              <div className="col-span-12 lg:col-span-8 rounded-xl p-5 border" style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-card)' }}>
                <h4 className="text-xs font-semibold uppercase tracking-[0.1em] mb-4" style={{ color: 'var(--muted-foreground)' }}>
                  Architecture Delta Metrics
                </h4>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={gitChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="dimension" stroke="var(--muted-foreground)" style={{ fontSize: '10px' }} tickLine={false} axisLine={false} />
                    <YAxis stroke="var(--muted-foreground)" style={{ fontSize: '10px' }} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '11px' }}
                      labelStyle={{ color: 'var(--foreground)', fontWeight: 'bold' }}
                    />
                    <Bar 
                      dataKey="delta" 
                      radius={[4, 4, 0, 0]}
                    >
                      {gitChartData.map((entry, index) => {
                        const isPositive = entry.delta >= 0;
                        return (
                          <Cell key={`cell-${index}`} fill={isPositive ? 'var(--emerald)' : 'var(--coral)'} />
                        );
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Side Stats */}
              <div className="col-span-12 lg:col-span-4 space-y-4">
                <div className="rounded-xl border p-5 space-y-3" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">Remediation & Summary</h4>
                  <div className="space-y-2 text-xs leading-relaxed">
                    <div className="flex justify-between border-b pb-1.5" style={{ borderColor: 'var(--border)' }}>
                      <span style={{ color: 'var(--muted-foreground)' }}>Score Delta:</span>
                      <span className="font-bold" style={{ color: (gitComparison.comparison?.score?.diff || 0) >= 0 ? 'var(--emerald)' : 'var(--coral)' }}>
                        {gitComparison.comparison?.score?.diff || 0} pts
                      </span>
                    </div>
                    <div className="flex justify-between border-b pb-1.5" style={{ borderColor: 'var(--border)' }}>
                      <span style={{ color: 'var(--muted-foreground)' }}>Smells Delta:</span>
                      <span className="font-bold" style={{ color: (gitComparison.comparison?.smells?.diff || 0) <= 0 ? 'var(--emerald)' : 'var(--coral)' }}>
                        {gitComparison.comparison?.smells?.diff || 0} smells
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span style={{ color: 'var(--muted-foreground)' }}>Complexity Change:</span>
                      <span className="font-bold" style={{ color: (gitComparison.comparison?.avg_complexity?.diff || 0) <= 0 ? 'var(--emerald)' : 'var(--coral)' }}>
                        {gitComparison.comparison?.avg_complexity?.diff || 0} CC
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border p-5 flex flex-col gap-2" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-500">
                    <AlertTriangle size={15} />
                    <span>Merge Recommendation</span>
                  </div>
                  <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                    {gitComparison.comparison?.smells?.diff > 0 
                      ? "Caution: Merge will introduce new architectural smells. Refactoring critical hotspots before proceeding is advised."
                      : "Approved: Architecture metrics remain stable or improved in this branch merge request."}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            !loading && (
              <div className="rounded-xl border p-12 text-center" style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}>
                <GitBranch className="mx-auto mb-3 opacity-60" size={32} />
                <p className="text-sm font-semibold">Select branches to compare</p>
                <p className="text-xs mt-1">Select your base and feature branches to trigger comparison analysis.</p>
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}
