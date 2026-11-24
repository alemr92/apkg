import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import {
  FileText,
  Download,
  Calendar,
  Shield,
  ArrowUpRight,
  FolderGit2,
  Trash2,
  FileCheck,
} from 'lucide-react';
import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '@/hooks/useTranslation';
import type { ReportRecord } from '@/types/api.generated';

const REPORT_TYPES = ['onboarding', 'audit', 'technical'] as const;
type ReportType = (typeof REPORT_TYPES)[number];

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ReportsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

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

  const {
    data: reports,
    isError: reportsError,
  } = useQuery<ReportRecord[]>({
    queryKey: ['reports'],
    queryFn: () => api.getReports(),
    staleTime: 30_000,
  });

  const reportTypeLabel = (type: string) => {
    if (type === 'audit') return t.get('reportsPage.typeAudit');
    if (type === 'technical') return t.get('reportsPage.typeTechnical');
    return t.get('reportsPage.typeOnboarding');
  };

  const handleDownload = async (record: ReportRecord) => {
    setBusyId(record.id);
    setActionMessage(null);
    setActionError(null);
    try {
      const type = REPORT_TYPES.includes(record.report_type as ReportType)
        ? (record.report_type as ReportType)
        : 'onboarding';
      const blob = await api.downloadReport(record.project_id, type);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = record.filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      setActionMessage(t.get('reportsPage.historyDownloaded'));
    } catch {
      setActionError(t.get('reportsPage.historyDownloadError'));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (record: ReportRecord) => {
    setBusyId(record.id);
    setActionMessage(null);
    setActionError(null);
    try {
      await api.deleteReport(record.id);
      await queryClient.invalidateQueries({ queryKey: ['reports'] });
      setActionMessage(t.get('reportsPage.historyDeleted'));
    } catch {
      setActionError(t.get('reportsPage.historyDeleteError'));
    } finally {
      setBusyId(null);
    }
  };

  const stats = [
    { label: t.get('reportsPage.totalProjects'), value: summary?.total_projects ?? '—', icon: FileText, color: 'var(--violet)' },
    { label: t.get('reportsPage.avgScore'), value: summary?.average_score != null ? `${Math.round(summary.average_score)}%` : '—', icon: Calendar, color: 'var(--emerald)' },
    { label: t.get('reportsPage.totalClasses'), value: summary?.total_classes ?? '—', icon: Shield, color: 'var(--sky)' },
    { label: t.get('reportsPage.totalSmells'), value: summary?.total_smells ?? '—', icon: Download, color: 'var(--coral)' },
  ];

  const projectCount = !projects
    ? ''
    : projects.length === 0
      ? t.get('reportsPage.projectCountNone')
      : projects.length === 1
        ? t.get('reportsPage.projectCountOne')
        : t.replace(t.get('reportsPage.projectCount'), { count: projects.length });

  return (
    <WorkspaceLayout>
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--foreground)]">
          {t.get('reportsPage.title')}
        </h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-1">
          {t.get('reportsPage.subtitle')}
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
          <h2 className="text-sm font-bold text-[var(--foreground)]">{t.get('reportsPage.projectReports')}</h2>
          {projectCount && <span className="text-[11px] text-[var(--muted-foreground)] font-medium">{projectCount}</span>}
        </div>
        {!projects ? (
          <div className="px-5 py-8 text-center text-xs text-[var(--muted-foreground)]">{t.get('reportsPage.loading')}</div>
        ) : projects.length === 0 ? (
          <div className="px-5 py-8 text-center text-xs text-[var(--muted-foreground)]">{t.get('reportsPage.empty')}</div>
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
                  <span>{t.get('reportsPage.open')}</span>
                  <ArrowUpRight size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border/60 overflow-hidden" style={{ background: 'var(--surface)' }}>
        <div className="px-5 py-4 border-b border-border/60 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--foreground)]">{t.get('reportsPage.historyTitle')}</h2>
          {reports && reports.length > 0 && (
            <span className="text-[11px] text-[var(--muted-foreground)] font-medium">
              {reports.length === 1
                ? t.get('reportsPage.historyCountOne')
                : t.replace(t.get('reportsPage.historyCount'), { count: reports.length })}
            </span>
          )}
        </div>

        {actionMessage && (
          <p className="px-5 pt-4 text-[11px]" style={{ color: 'var(--emerald)' }} role="status">
            {actionMessage}
          </p>
        )}
        {actionError && (
          <p className="px-5 pt-4 text-[11px]" style={{ color: 'var(--coral)' }} role="alert">
            {actionError}
          </p>
        )}

        {!reports ? (
          <div className="px-5 py-8 text-center text-xs text-[var(--muted-foreground)]">
            {reportsError ? t.get('reportsPage.historyError') : t.get('reportsPage.loading')}
          </div>
        ) : reports.length === 0 ? (
          <div className="px-5 py-8 text-center text-xs text-[var(--muted-foreground)]">
            {t.get('reportsPage.historyEmpty')}
          </div>
        ) : (
          <div className="divide-y divide-border/60">
            {reports.map((record) => (
              <div
                key={record.id}
                className="flex flex-col gap-3 px-5 py-4 hover:bg-[var(--surface-muted)] transition-colors sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className="p-2 rounded-xl" style={{ background: `color-mix(in oklch, var(--sky) 10%, transparent)` }}>
                    <FileCheck size={16} style={{ color: 'var(--sky)' }} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--foreground)] truncate">
                      {record.project_name || record.project_id}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5">
                      <span className="text-[11px] font-medium text-[var(--foreground)]">
                        {reportTypeLabel(record.report_type)}
                      </span>
                      <span className="text-[11px] text-[var(--muted-foreground)]">
                        {new Date(record.created_at).toLocaleString()}
                      </span>
                      <span className="text-[11px] text-[var(--muted-foreground)]">
                        {formatBytes(record.size_bytes)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleDownload(record)}
                    disabled={busyId === record.id}
                    aria-label={`${t.get('reportsPage.historyDownload')} ${record.filename}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] disabled:opacity-50"
                  >
                    <Download size={13} aria-hidden="true" />
                    {t.get('reportsPage.historyDownload')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(record)}
                    disabled={busyId === record.id}
                    aria-label={`${t.get('reportsPage.historyDelete')} ${record.filename}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--muted-foreground)] disabled:opacity-50"
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    {t.get('reportsPage.historyDelete')}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
    </WorkspaceLayout>
  );
}
