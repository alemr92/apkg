import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '@/lib/api';
import {
  Shield, BugPlay, GitBranch, Network, Siren,
  AlertTriangle, CheckCircle, RefreshCw,
} from 'lucide-react';

interface AnalysisExtensionsViewProps {
  projectId: string;
}

export function AnalysisExtensionsView({ projectId }: AnalysisExtensionsViewProps) {
  const [activeTab, setActiveTab] = useState('sonar');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-[var(--foreground)]">Analysis Extensions</h2>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">
            Extended architecture intelligence modules
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {[
          { id: 'sonar', label: 'SonarQube', icon: Shield },
          { id: 'lizard', label: 'Complexity', icon: BugPlay },
          { id: 'communities', label: 'Contexts', icon: Network },
          { id: 'hotspots', label: 'Hotspots', icon: GitBranch },
          { id: 'vulns', label: 'Vulnerabilities', icon: Siren },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className="px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2"
              style={{
                background: activeTab === tab.id ? 'var(--violet-solid)' : 'var(--surface-muted)',
                color: activeTab === tab.id ? 'white' : 'var(--foreground)',
              }}>
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'sonar' && <SonarSection projectId={projectId} />}
      {activeTab === 'lizard' && <LizardSection projectId={projectId} />}
      {activeTab === 'communities' && <CommunitiesSection projectId={projectId} />}
      {activeTab === 'hotspots' && <HotspotsSection projectId={projectId} />}
      {activeTab === 'vulns' && <VulnSection projectId={projectId} />}
    </div>
  );
}

// ─── SonarQube ────────────────────────────────────────────────
function SonarSection({ projectId }: { projectId: string }) {
  const [config, setConfig] = useState({ host: 'http://localhost:9000', token: '', project_key: projectId });
  const mutation = useMutation({
    mutationFn: () => api.runSonarScan(projectId, config),
  });

  return (
    <div className="rounded-2xl border p-5" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      <div className="flex items-center gap-3 mb-4">
        <Shield size={18} className="text-[var(--violet)]" />
        <h3 className="font-bold text-sm">SonarQube Code Quality</h3>
      </div>
      <div className="grid grid-cols-3 gap-3 mb-4">
        <input placeholder="Host" value={config.host} onChange={e => setConfig(c => ({ ...c, host: e.target.value }))}
          className="input-field text-xs col-span-1" />
        <input placeholder="Token" type="password" value={config.token} onChange={e => setConfig(c => ({ ...c, token: e.target.value }))}
          className="input-field text-xs col-span-1" />
        <input placeholder="Project Key" value={config.project_key} onChange={e => setConfig(c => ({ ...c, project_key: e.target.value }))}
          className="input-field text-xs col-span-1" />
      </div>
      <button onClick={() => mutation.mutate()} disabled={mutation.isPending}
        className="btn-primary text-xs px-4 py-2">
        {mutation.isPending ? 'Scanning...' : 'Fetch from SonarQube'}
      </button>

      {mutation.data && (
        <div className="mt-4 space-y-3">
          {mutation.data.error ? (
            <div className="text-xs text-[var(--coral)] p-3 rounded-xl bg-[var(--coral)]/10">{mutation.data.error}</div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'Bugs', value: mutation.data.summary?.bugs, color: 'var(--coral)' },
                  { label: 'Vulnerabilities', value: mutation.data.summary?.vulnerabilities, color: 'var(--coral)' },
                  { label: 'Code Smells', value: mutation.data.summary?.code_smells, color: 'var(--amber)' },
                  { label: 'Coverage', value: mutation.data.summary?.coverage != null ? `${mutation.data.summary.coverage}%` : '—', color: 'var(--emerald)' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl p-3 border" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
                    <div className="text-lg font-bold" style={{ color: stat.color }}>{stat.value ?? '—'}</div>
                    <div className="text-[10px] uppercase tracking-wider text-[var(--muted-foreground)]">{stat.label}</div>
                  </div>
                ))}
              </div>
              <div className="text-xs text-[var(--muted-foreground)]">
                Duplication: {mutation.data.summary?.duplication ?? '—'}% · Lines: {mutation.data.summary?.lines_of_code ?? '—'} · Complexity: {mutation.data.summary?.complexity ?? '—'}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Lizard ────────────────────────────────────────────────────
function LizardSection({ projectId }: { projectId: string }) {
  const mutation = useMutation({
    mutationFn: () => api.runLizardAnalysis(projectId),
  });

  return (
    <div className="rounded-2xl border p-5" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      <div className="flex items-center gap-3 mb-4">
        <BugPlay size={18} className="text-[var(--violet)]" />
        <h3 className="font-bold text-sm">Lizard Complexity Analysis</h3>
      </div>
      <button onClick={() => mutation.mutate()} disabled={mutation.isPending}
        className="btn-primary text-xs px-4 py-2">
        {mutation.isPending ? 'Analyzing...' : 'Run Lizard'}
      </button>

      {mutation.data && (
        <div className="mt-4 space-y-3">
          {mutation.data.error ? (
            <div className="text-xs text-[var(--coral)] p-3 rounded-xl bg-[var(--coral)]/10">{mutation.data.error}</div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'Functions', value: mutation.data.totals?.function, color: 'var(--violet)' },
                  { label: 'Avg CCN', value: mutation.data.totals?.average_complexity ?? '—', color: 'var(--sky)' },
                  { label: 'Total NLOC', value: mutation.data.totals?.nloc ?? '—', color: 'var(--emerald)' },
                  { label: 'Files', value: mutation.data.functions?.length ?? '—', color: 'var(--amber)' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl p-3 border" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
                    <div className="text-lg font-bold" style={{ color: stat.color }}>{stat.value ?? '—'}</div>
                    <div className="text-[10px] uppercase tracking-wider text-[var(--muted-foreground)]">{stat.label}</div>
                  </div>
                ))}
              </div>
              {(mutation.data.top_complex?.length ?? 0) > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[var(--foreground)] mb-2">Most Complex Functions</h4>
                  <div className="space-y-1">
                    {(mutation.data.top_complex ?? []).slice(0, 10).map((f, i: number) => (
                      <div key={i} className="flex items-center justify-between text-xs px-3 py-2 rounded-lg"
                        style={{ background: 'var(--surface-muted)' }}>
                        <span className="text-[var(--foreground)] truncate mr-2">{f.name || f.function_name || '—'}</span>
                        <span className="font-bold" style={{ color: (f.complexity || 0) > 50 ? 'var(--coral)' : 'var(--amber)' }}>
                          CCN: {f.complexity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Bounded Contexts ──────────────────────────────────────────
function CommunitiesSection({ projectId }: { projectId: string }) {
  const { data, isLoading, refetch } = useQuery({
    queryKey: ['bounded-contexts', projectId],
    queryFn: () => api.getBoundedContexts(projectId),
  });

  return (
    <div className="rounded-2xl border p-5" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <Network size={18} className="text-[var(--violet)]" />
          <h3 className="font-bold text-sm">Bounded Contexts (Louvain)</h3>
        </div>
        <button onClick={() => refetch()} className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--muted-foreground)]">
          <RefreshCw size={14} />
        </button>
      </div>

      {isLoading && <div className="text-xs text-[var(--muted-foreground)]">Detecting communities...</div>}
      {data?.error && <div className="text-xs text-[var(--coral)] p-3 rounded-xl bg-[var(--coral)]/10">{data.error}</div>}

      {data?.communities && (
        <div className="space-y-3">
          <div className="text-xs text-[var(--muted-foreground)] mb-2">
            {data.total_communities} communities detected · Resolution: {data.resolution}
          </div>
          {data.communities.map((ctx) => (
            <div key={ctx.id} className="rounded-xl p-4 border" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-bold text-[var(--foreground)]">{ctx.name}</h4>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                  style={{ background: 'color-mix(in oklch, var(--violet) 12%, transparent)', color: 'var(--violet)' }}>
                  {ctx.primary_layer} · {ctx.size} entities
                </span>
              </div>
              <div className="flex gap-4 text-xs text-[var(--muted-foreground)] mb-2">
                <span>Cohesion: {((ctx.cohesion ?? 0) * 100).toFixed(0)}%</span>
                <span>Coupling: {((ctx.external_coupling ?? 0) * 100).toFixed(0)}%</span>
              </div>
              <div className="flex flex-wrap gap-1">
                {ctx.entities.slice(0, 8).map((e: string) => (
                  <span key={e} className="text-[10px] px-2 py-0.5 rounded-lg"
                    style={{ background: 'var(--surface)', color: 'var(--muted-foreground)' }}>{e}</span>
                ))}
                {ctx.entities.length > 8 && (
                  <span className="text-[10px] text-[var(--muted-foreground)]">+{ctx.entities.length - 8} more</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Git Hotspots ──────────────────────────────────────────────
function HotspotsSection({ projectId }: { projectId: string }) {
  const mutation = useMutation({
    mutationFn: () => api.runGitHotspots(projectId),
  });

  return (
    <div className="rounded-2xl border p-5" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      <div className="flex items-center gap-3 mb-4">
        <GitBranch size={18} className="text-[var(--violet)]" />
        <h3 className="font-bold text-sm">Git Hotspots (PyDriller)</h3>
      </div>
      <button onClick={() => mutation.mutate()} disabled={mutation.isPending}
        className="btn-primary text-xs px-4 py-2">
        {mutation.isPending ? 'Analyzing...' : 'Analyze Git History'}
      </button>

      {mutation.data && (
        <div className="mt-4 space-y-3">
          {mutation.data.error ? (
            <div className="text-xs text-[var(--coral)] p-3 rounded-xl bg-[var(--coral)]/10">{mutation.data.error}</div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { label: 'Commits', value: mutation.data.total_commits_analyzed, color: 'var(--violet)' },
                  { label: 'Authors', value: mutation.data.total_authors, color: 'var(--sky)' },
                  { label: 'Files Changed', value: mutation.data.total_files, color: 'var(--emerald)' },
                  { label: 'Bus Factor Risk', value: mutation.data.summary?.bus_factor_risk ?? '—', color: 'var(--coral)' },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl p-3 border" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
                    <div className="text-lg font-bold" style={{ color: stat.color }}>{stat.value ?? '—'}</div>
                    <div className="text-[10px] uppercase tracking-wider text-[var(--muted-foreground)]">{stat.label}</div>
                  </div>
                ))}
              </div>
              {(mutation.data.top_hotspots?.length ?? 0) > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[var(--foreground)] mb-2">Top Hotspots</h4>
                  <div className="space-y-1">
                    {(mutation.data.top_hotspots ?? []).slice(0, 10).map((h, i: number) => (
                      <div key={i} className="flex items-center justify-between text-xs px-3 py-2 rounded-lg"
                        style={{ background: 'var(--surface-muted)' }}>
                        <span className="text-[var(--foreground)] truncate mr-2 flex-1">{h.path}</span>
                        <div className="flex gap-3 flex-shrink-0">
                          <span className="text-[var(--muted-foreground)]">{h.commits} commits</span>
                          <span className="font-bold" style={{ color: (h.authors_count ?? 0) <= 2 ? 'var(--coral)' : 'var(--emerald)' }}>
                            {h.authors_count} authors
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Vulnerabilities ───────────────────────────────────────────
function VulnSection({ projectId }: { projectId: string }) {
  const [scanner, setScanner] = useState('auto');
  const mutation = useMutation({
    mutationFn: () => api.scanVulnerabilities(projectId, scanner),
  });

  const sevColor: Record<string, string> = {
    CRITICAL: 'var(--coral)', HIGH: 'var(--coral)', MEDIUM: 'var(--amber)', LOW: 'var(--emerald)', UNKNOWN: 'var(--muted-foreground)',
  };

  return (
    <div className="rounded-2xl border p-5" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
      <div className="flex items-center gap-3 mb-4">
        <Siren size={18} className="text-[var(--coral)]" />
        <h3 className="font-bold text-sm">Vulnerability Scanner</h3>
      </div>
      <div className="flex items-center gap-3 mb-4">
        <select value={scanner} onChange={e => setScanner(e.target.value)}
          className="input-field text-xs w-auto">
          <option value="auto">Auto-detect (Trivy → OSV)</option>
          <option value="trivy">Trivy</option>
          <option value="osv">OSV-Scanner</option>
        </select>
        <button onClick={() => mutation.mutate()} disabled={mutation.isPending}
          className="btn-primary text-xs px-4 py-2">
          {mutation.isPending ? 'Scanning...' : 'Scan'}
        </button>
      </div>

      {mutation.data && (
        <div className="mt-2 space-y-3">
          {mutation.data.error ? (
            <div className="text-xs text-[var(--coral)] p-3 rounded-xl bg-[var(--coral)]/10">{mutation.data.error}</div>
          ) : (
            <>
              <div className="flex items-center gap-4">
                {['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'].map((sev) => (
                  <div key={sev} className="flex items-center gap-1.5">
                    <span className="text-lg font-bold" style={{ color: sevColor[sev] }}>
                      {mutation.data.severity_summary?.[sev] ?? 0}
                    </span>
                    <span className="text-[10px] uppercase text-[var(--muted-foreground)]">{sev}</span>
                  </div>
                ))}
                {mutation.data.risk_score != null && (
                  <div className="ml-auto text-xs font-bold px-3 py-1 rounded-full"
                    style={{ background: mutation.data.risk_score > 50 ? 'var(--coral)/15' : 'var(--emerald)/15', color: mutation.data.risk_score > 50 ? 'var(--coral)' : 'var(--emerald)' }}>
                    Risk: {mutation.data.risk_score}/100
                  </div>
                )}
              </div>
              {(mutation.data.vulnerabilities?.length ?? 0) > 0 && (
                <div className="space-y-1 max-h-96 overflow-y-auto">
                  {(mutation.data.vulnerabilities ?? []).slice(0, 30).map((v, i: number) => (
                    <div key={i} className="flex items-center gap-3 text-xs px-3 py-2 rounded-lg"
                      style={{ background: 'var(--surface-muted)' }}>
                      <AlertTriangle size={12} style={{ color: sevColor[v.severity ?? 'UNKNOWN'] || 'var(--muted-foreground)' }} />
                      <span className="font-bold text-[var(--foreground)] flex-shrink-0">{v.id || v.pkg}</span>
                      <span className="text-[var(--muted-foreground)] truncate flex-1">{v.title || v.description || ''}</span>
                      <span className="font-bold flex-shrink-0" style={{ color: sevColor[v.severity ?? 'UNKNOWN'] || 'var(--muted-foreground)' }}>
                        {v.severity}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {(!mutation.data.vulnerabilities || mutation.data.vulnerabilities.length === 0) && (
                <div className="flex items-center gap-2 text-xs text-[var(--emerald)]">
                  <CheckCircle size={14} />
                  No vulnerabilities found
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
