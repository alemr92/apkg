import { useState, useMemo, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { GitCommit, TrendingUp, TrendingDown, BarChart3, GitCompare, GitBranch, ArrowRight, AlertCircle, AlertTriangle, RefreshCw } from 'lucide-react';
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { AnalysisModel } from '@/types';
import { api } from '@/lib/api';

interface TimelineViewProps {
  model: AnalysisModel;
}

const VERSION_COLORS = ['var(--violet)', 'var(--sky)', 'var(--teal)', 'var(--emerald)', 'var(--amber)', 'var(--coral)', '#e879f9'];

interface VersionData { version: string; score: number; date: string; author: string; commit: string; prevScore: number; changes: string[]; }

function VersionNode({ v, idx, isCompareTarget, versionsLength }: { v: VersionData; idx: number; isCompareTarget: boolean; versionsLength: number }) {
  const color = VERSION_COLORS[idx % VERSION_COLORS.length];
  const delta = v.score - v.prevScore;
  return (
    <div className="flex items-start gap-4 pb-8 relative">
      {idx < versionsLength - 1 && (
        <div className="absolute left-[17px] top-8 bottom-0 w-px" style={{ background: 'var(--border)' }} />
      )}
      <div className="flex-shrink-0 mt-0.5">
        <div className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: `color-mix(in oklch, ${color} 15%, transparent)`, border: `2px solid ${color}` }}>
          <GitCommit size={14} style={{ color }} />
        </div>
      </div>
      <div className={`flex-1 min-w-0 ${isCompareTarget ? 'rounded-xl p-4' : ''}`}
        style={isCompareTarget ? { background: `color-mix(in oklch, var(--violet) 6%, transparent)`, border: '1px solid var(--border)' } : {}}>
        <div className="flex items-center gap-3 mb-1">
          <span className="text-xs font-mono" style={{ color: 'var(--muted-foreground)' }}>{v.date}</span>
          <span className="text-[10px] font-mono" style={{ color: 'var(--muted-foreground)' }}>{v.author}/{v.commit}</span>
          {isCompareTarget && (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded uppercase"
              style={{ background: `color-mix(in oklch, var(--violet) 15%, transparent)`, color: 'var(--violet)' }}>
              Selected
            </span>
          )}
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-bold tabular-nums" style={{ color }}>{v.version}</span>
          <span className="text-2xl font-bold tabular-nums" style={{ color }}>{v.score}</span>
          <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>/100</span>
          {delta > 0 && (
            <span className="text-xs font-semibold flex items-center gap-0.5" style={{ color: 'var(--emerald)' }}>
              <TrendingUp size={12} />+{delta}
            </span>
          )}
          {delta < 0 && (
            <span className="text-xs font-semibold flex items-center gap-0.5" style={{ color: 'var(--coral)' }}>
              <TrendingDown size={12} />{delta}
            </span>
          )}
        </div>
        <div className="flex gap-3 mt-1">
          {['Complexity', 'Coupling', 'Risk', 'Compliance'].map((dim) => (
            <div key={dim} className="flex items-center gap-1">
              <div className="w-1 h-4 rounded-full" style={{ background: `color-mix(in oklch, ${color} 20%, transparent)` }}>
                <div className="w-1 rounded-full" style={{ height: `${Math.random() * 60 + 20}%`, background: color }} />
              </div>
              <span className="text-[8px]" style={{ color: 'var(--muted-foreground)' }}>{dim.slice(0, 4)}</span>
            </div>
          ))}
        </div>
        <div className="mt-1.5 space-y-0.5">
          {v.changes.slice(0, 3).map((c, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <div className="w-1 h-1 rounded-full" style={{ background: color }} />
              <span className="text-[10px]" style={{ color: 'var(--muted-foreground)' }}>{c}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import { useTimeline } from '../../hooks';

export function TimelineView({ model: _model }: TimelineViewProps) {
  const { projectId } = useParams<{ projectId: string }>();
  const [activeTab, setActiveTab] = useState<'versions' | 'branches'>('versions');

  const { timeline } = useTimeline(projectId || 'ecommerce-api');

  // Versions will be populated from model analysis history
  const versions = useMemo<VersionData[]>(() => {
    if (!timeline || timeline.length === 0) return [];
    
    // Filter to keep only the latest snapshot per calendar day
    const dailyMap = new Map<string, typeof timeline[0]>();
    timeline.forEach((t) => {
      const dateKey = new Date(t.analyzed_at).toLocaleDateString();
      dailyMap.set(dateKey, t);
    });
    const filteredTimeline = Array.from(dailyMap.values());

    return filteredTimeline.map((t, idx) => {
      const score = Math.round(t.score || 0);
      const prevScore = idx > 0 ? Math.round(filteredTimeline[idx - 1]?.score || 0) : score;
      return {
        version: `v${idx + 1}`,
        score,
        date: new Date(t.analyzed_at).toLocaleDateString(),
        author: 'Git Auditor',
        commit: `Snapshot ${idx + 1}`,
        prevScore,
        changes: [
          `Classes: ${t.classes_count}`,
          `Endpoints: ${t.endpoints_count}`,
          `Smells: ${t.smells_count}`
        ]
      };
    });
  }, [timeline]);

  // Snapshot compare state
  const [compareA, setCompareA] = useState('');
  const [compareB, setCompareB] = useState('');
  const [showCompare, setShowCompare] = useState(false);

  // Set default compare selection when versions load
  useEffect(() => {
    if (versions.length >= 2) {
      setCompareA(versions[versions.length - 1]?.version || '');
      setCompareB(versions[versions.length - 2]?.version || '');
    } else if (versions.length === 1) {
      setCompareA(versions[0]?.version || '');
    }
  }, [versions]);

  // Git branches compare state
  const [branches, setBranches] = useState<string[]>([]);
  const [selectedBranch1, setSelectedBranch1] = useState('');
  const [selectedBranch2, setSelectedBranch2] = useState('');
  const [gitComparison, setGitComparison] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const versionA = versions.find((v) => v.version === compareA);
  const versionB = versions.find((v) => v.version === compareB);

  const scoreHistory = useMemo(() => {
    return [...versions].reverse().map((v) => ({
      version: v.version,
      score: v.score,
    }));
  }, [versions]);

  const handleCompareClick = () => {
    setShowCompare(true);
  };

  // Fetch branches on load if branches tab is open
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
        console.error('Failed to load branches in Timeline:', err);
      }
    };
    if (activeTab === 'branches') {
      fetchBranches();
    }
  }, [projectId, activeTab]);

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

  const gitChartData = gitComparison?.comparison ? [
    { dimension: 'Score', delta: gitComparison.comparison.score?.diff || 0 },
    { dimension: 'Components', delta: gitComparison.comparison.components?.diff || 0 },
    { dimension: 'Classes', delta: gitComparison.comparison.total_classes?.diff || 0 },
    { dimension: 'Complexity', delta: -(gitComparison.comparison.avg_complexity?.diff || 0) },
    { dimension: 'Smells', delta: -(gitComparison.comparison.smells?.diff || 0) },
    { dimension: 'Endpoints', delta: gitComparison.comparison.endpoints?.diff || 0 },
  ] : [];

  return (
    <div className="space-y-6">
      {/* Header with Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--border)' }}>
        <div>
          <h2 className="text-lg font-bold" style={{ color: 'var(--foreground)' }}>Timeline & Branch Comparison</h2>
          <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Architecture evolution and branching comparisons</p>
        </div>

        {/* Tab Selector */}
        <div className="flex p-1 rounded-xl border bg-[var(--surface)]" style={{ borderColor: 'var(--border)' }}>
          <button
            type="button"
            onClick={() => setActiveTab('versions')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{
              background: activeTab === 'versions' ? 'var(--surface-muted)' : 'transparent',
              color: activeTab === 'versions' ? 'var(--violet)' : 'var(--muted-foreground)'
            }}
          >
            Version History
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('branches')}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{
              background: activeTab === 'branches' ? 'var(--surface-muted)' : 'transparent',
              color: activeTab === 'branches' ? 'var(--violet)' : 'var(--muted-foreground)'
            }}
          >
            <GitBranch size={13} />
            Compare Branches
          </button>
        </div>
      </div>

          {/* ─── TAB 1: VERSION HISTORY ─── */}
      {activeTab === 'versions' && (
        <div className="space-y-6">
          {versions.length === 0 ? (
            <div className="rounded-xl border p-12 text-center" style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}>
              <BarChart3 className="mx-auto mb-3 opacity-60" size={32} />
              <p className="text-sm font-semibold">Timeline data will appear after multiple analyses.</p>
              <p className="text-xs mt-1">Run an analysis to see version history and score evolution.</p>
            </div>
          ) : (
            <>
              {/* Version Comparer */}
              <div className="flex items-center gap-3 rounded-xl p-4"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
                <BarChart3 size={16} style={{ color: 'var(--violet)' }} />
                <span className="text-xs font-semibold" style={{ color: 'var(--muted-foreground)' }}>Compare Analyses</span>
                <select value={compareA} onChange={(e) => setCompareA(e.target.value)}
                  className="text-xs px-2 py-1 rounded-lg outline-none"
                  style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)', color: 'var(--foreground)' }}>
                  {versions.map((v) => <option key={v.version} value={v.version}>{v.version}</option>)}
                </select>
                <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>vs</span>
                <select value={compareB} onChange={(e) => setCompareB(e.target.value)}
                  className="text-xs px-2 py-1 rounded-lg outline-none"
                  style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)', color: 'var(--foreground)' }}>
                  {versions.filter((v) => v.version !== compareA).map((v) => <option key={v.version} value={v.version}>{v.version}</option>)}
                </select>
                <button onClick={handleCompareClick}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all hover:brightness-110"
                  style={{ background: 'var(--violet)' }}>
                  <GitCompare size={13} />
                  Compare
                </button>
              </div>

              {/* Compare View */}
              {showCompare && versionA && versionB && (
                <div className="grid grid-cols-12 gap-4 animate-in fade-in duration-200">
                  <div className="col-span-12 lg:col-span-6 rounded-xl p-5"
                    style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-sm font-bold" style={{ color: 'var(--violet)' }}>{versionA.version}</span>
                      <span className="text-2xl font-bold" style={{ color: 'var(--violet)' }}>{Math.round(versionA.score)}</span>
                    </div>
                    <div className="flex items-center justify-center h-[200px] text-xs" style={{ color: 'var(--muted-foreground)' }}>
                      Select two versions to compare
                    </div>
                  </div>
                  <div className="col-span-12 lg:col-span-6 rounded-xl p-5"
                    style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="text-sm font-bold" style={{ color: 'var(--sky)' }}>{versionB.version}</span>
                      <span className="text-2xl font-bold" style={{ color: 'var(--sky)' }}>{Math.round(versionB.score)}</span>
                    </div>
                    <div className="flex items-center justify-center h-[200px] text-xs" style={{ color: 'var(--muted-foreground)' }}>
                      Select two versions to compare
                    </div>
                  </div>
                </div>
              )}

              {/* Score History Chart */}
              <div className="rounded-xl p-5"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
                <h4 className="text-xs font-semibold uppercase tracking-[0.1em] mb-3" style={{ color: 'var(--muted-foreground)' }}>
                  Score History
                </h4>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={scoreHistory} margin={{ top: 4, right: 4, bottom: 0, left: -16 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                    <XAxis dataKey="version" stroke="var(--muted-foreground)" style={{ fontSize: '10px' }} tickLine={false} axisLine={false} />
                    <YAxis domain={[55, 90]} stroke="var(--muted-foreground)" style={{ fontSize: '10px' }} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '11px' }} />
                    <Bar dataKey="score" radius={[4, 4, 0, 0]} fill="var(--violet)" opacity={0.7} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Vertical Timeline */}
              <div className="rounded-xl p-5"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
                <h4 className="text-xs font-semibold uppercase tracking-[0.1em] mb-4" style={{ color: 'var(--muted-foreground)' }}>
                  Version Timeline
                </h4>
                <div className="max-w-2xl">
                  {versions.map((v, idx) => (
                    <VersionNode key={v.version} v={v} idx={idx} versionsLength={versions.length}
                      isCompareTarget={showCompare && (v.version === compareA || v.version === compareB)} />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* ─── TAB 2: BRANCH COMPARISON ─── */}
      {activeTab === 'branches' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Selector bar */}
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
              className="flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-lg text-xs font-semibold text-white transition-all bg-[var(--violet)] hover:brightness-110 disabled:opacity-50"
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

