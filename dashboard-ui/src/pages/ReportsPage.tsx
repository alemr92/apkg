import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { FileText, Download, Calendar, Shield, ArrowUpRight, FolderGit2 } from 'lucide-react';
import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout';
import { useNavigate } from 'react-router-dom';

export function ReportsPage() {
  const navigate = useNavigate();

  const { data: summary } = useQuery({
    queryKey: ['portfolio-summary'],
    queryFn: () => api.getPortfolioSummary(),
    staleTime: 30_000,
  });

  const { data: projects } = useQuery({
    queryKey: ['projects'],
    queryFn: () => api.getProjects(),
    staleTime: 30_000,
  });

  const stats = [
    { label: 'Total Projects', value: summary?.total_projects ?? '—', icon: FileText, color: 'var(--violet)' },
    { label: 'Avg Score', value: summary?.average_score != null ? `${Math.round(summary.average_score)}%` : '—', icon: Calendar, color: 'var(--emerald)' },
    { label: 'Total Classes', value: summary?.total_classes ?? '—', icon: Shield, color: 'var(--sky)' },
    { label: 'Total Smells', value: summary?.total_smells ?? '—', icon: Download, color: 'var(--coral)' },
  ];

  return (
    <WorkspaceLayout>
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--foreground)]">Reports</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-1">
          Workspace-wide architecture metrics and generated reports
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-2xl border border-border/60 p-5 flex items-center gap-4"
              style={{ background: 'var(--surface)' }}>
              <div className="p-2.5 rounded-xl" style={{ background: `color-mix(in oklch, ${stat.color} 12%, transparent)` }}>
                <Icon size={18} style={{ color: stat.color }} />
              </div>
              <div>
                <p className="text-2xl font-extrabold text-[var(--foreground)]">{stat.value}</p>
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] mt-0.5">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border/60 overflow-hidden" style={{ background: 'var(--surface)' }}>
        <div className="px-5 py-4 border-b border-border/60 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--foreground)]">Project Reports</h2>
          {projects && <span className="text-[11px] text-[var(--muted-foreground)] font-medium">{projects.length} projects</span>}
        </div>
        {!projects ? (
          <div className="px-5 py-8 text-center text-xs text-[var(--muted-foreground)]">Loading...</div>
        ) : projects.length === 0 ? (
          <div className="px-5 py-8 text-center text-xs text-[var(--muted-foreground)]">No projects analyzed yet</div>
        ) : (
          <div className="divide-y divide-border/60">
            {projects.map((project) => (
              <div key={project.id} className="flex items-center justify-between px-5 py-4 hover:bg-[var(--surface-muted)] transition-colors">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="p-2 rounded-xl" style={{ background: `color-mix(in oklch, var(--violet) 10%, transparent)` }}>
                    <FolderGit2 size={16} style={{ color: 'var(--violet)' }} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--foreground)] truncate">{project.name}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-[11px] text-[var(--muted-foreground)]">{project.language || '—'}</span>
                      {project.last_analysis_at && (
                        <span className="text-[11px] text-[var(--muted-foreground)]">{new Date(project.last_analysis_at).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>
                </div>
                <button onClick={() => navigate(`/project/${project.id}`)}
                  className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[11px] font-bold border border-border/60 text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)] transition-colors">
                  <span>Open</span>
                  <ArrowUpRight size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </WorkspaceLayout>
  );
}
