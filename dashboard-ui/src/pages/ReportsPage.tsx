import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { toast } from '@/state/toastStore';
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
import type { ReportRecord, ReportScheduleResponse } from '@/types/api.generated';

const REPORT_TYPES = ['onboarding', 'audit', 'technical'] as const;
type ReportType = (typeof REPORT_TYPES)[number];

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 KB';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ReportsPage() {
  const navigate = useNavigate();
  const { t, locale } = useTranslation();
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [scheduleProject, setScheduleProject] = useState('');
  const [scheduleType, setScheduleType] = useState<ReportType>('onboarding');
  const [scheduleHours, setScheduleHours] = useState('24');
  const [scheduleBusy, setScheduleBusy] = useState<string | null>(null);
  const [scheduleError, setScheduleError] = useState<string | null>(null);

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

  const {
    data: schedules,
    isError: schedulesError,
  } = useQuery<ReportScheduleResponse[]>({
    queryKey: ['report-schedules'],
    queryFn: () => api.getReportSchedules(),
    staleTime: 30_000,
  });

  const reportTypeLabel = (type: string) => {
    if (type === 'audit') return t.get('reportsPage.typeAudit');
    if (type === 'technical') return t.get('reportsPage.typeTechnical');
    return t.get('reportsPage.typeOnboarding');
  };

  const handleDownload = async (record: ReportRecord) => {
    setBusyId(record.id);
    setActionError(null);
    const type = REPORT_TYPES.includes(record.report_type as ReportType)
      ? (record.report_type as ReportType)
      : 'onboarding';
    try {
      await toast.promise(
        (async () => {
          const blob = await api.downloadReport(record.project_id, type);
          const url = URL.createObjectURL(blob);
          const anchor = document.createElement('a');
          anchor.href = url;
          anchor.download = record.filename;
          document.body.appendChild(anchor);
          anchor.click();
          anchor.remove();
          URL.revokeObjectURL(url);
          return blob;
        })(),
        {
          loading: t.get('reportsPage.historyDownloading'),
          success: t.get('reportsPage.historyDownloaded'),
          error: t.get('reportsPage.historyDownloadError'),
        },
      );
    } catch {
      // `toast.promise` already reported the failure; no duplicate banner.
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (record: ReportRecord) => {
    setBusyId(record.id);
    setActionError(null);
    try {
      await api.deleteReport(record.id);
      await queryClient.invalidateQueries({ queryKey: ['reports'] });
      toast.success(t.get('reportsPage.historyDeleted'));
    } catch {
      setActionError(t.get('reportsPage.historyDeleteError'));
    } finally {
      setBusyId(null);
    }
  };

  const formatInterval = (hours: number) => {
    if (hours % 24 === 0) {
      const days = hours / 24;
      return days === 1
        ? t.get('reportsPage.scheduleEveryDay')
        : t.replace(t.get('reportsPage.scheduleEveryDays'), { count: days });
    }
    return t.replace(t.get('reportsPage.scheduleEveryHours'), { count: hours });
  };

  const createSchedule = async () => {
    const projectId = scheduleProject || projects?.[0]?.id || '';
    const interval = Number(scheduleHours);
    if (!Number.isInteger(interval) || interval < 1 || interval > 8760) {
      setScheduleError(t.get('reportsPage.scheduleIntervalError'));
      return;
    }
    if (!projectId) {
      setScheduleError(t.get('reportsPage.scheduleNoProject'));
      return;
    }
    setScheduleBusy('create');
    setScheduleError(null);
    try {
      await api.createReportSchedule({
        project_id: projectId,
        report_type: scheduleType,
        interval_hours: interval,
      });
      await queryClient.invalidateQueries({ queryKey: ['report-schedules'] });
      toast.success(t.get('reportsPage.scheduleCreated'));
    } catch {
      setScheduleError(t.get('reportsPage.scheduleCreateError'));
    } finally {
      setScheduleBusy(null);
    }
  };

  const toggleSchedule = async (schedule: ReportScheduleResponse) => {
    setScheduleBusy(schedule.id);
    setScheduleError(null);
    try {
      await api.updateReportSchedule(schedule.id, { enabled: !schedule.enabled });
      await queryClient.invalidateQueries({ queryKey: ['report-schedules'] });
      toast.success(t.get('reportsPage.scheduleUpdated'));
    } catch {
      setScheduleError(t.get('reportsPage.scheduleUpdateError'));
    } finally {
      setScheduleBusy(null);
    }
  };

  const runScheduleNow = async (schedule: ReportScheduleResponse) => {
    setScheduleBusy(schedule.id);
    setScheduleError(null);
    try {
      const result = await api.runReportSchedule(schedule.id);
      await queryClient.invalidateQueries({ queryKey: ['report-schedules'] });
      await queryClient.invalidateQueries({ queryKey: ['reports'] });
      if (result.status === 'ok') {
        toast.success(t.get('reportsPage.scheduleRan'));
      } else {
        setScheduleError(result.error || t.get('reportsPage.scheduleRunError'));
      }
    } catch {
      setScheduleError(t.get('reportsPage.scheduleRunError'));
    } finally {
      setScheduleBusy(null);
    }
  };

  const deleteSchedule = async (schedule: ReportScheduleResponse) => {
    setScheduleBusy(schedule.id);
    setScheduleError(null);
    try {
      await api.deleteReportSchedule(schedule.id);
      await queryClient.invalidateQueries({ queryKey: ['report-schedules'] });
      toast.success(t.get('reportsPage.scheduleDeleted'));
    } catch {
      setScheduleError(t.get('reportsPage.scheduleDeleteError'));
    } finally {
      setScheduleBusy(null);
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

  const intervalHours = Number(scheduleHours);
  const intervalValid =
    Number.isInteger(intervalHours) && intervalHours >= 1 && intervalHours <= 8760;
  const hasProjects = Boolean(projects && projects.length > 0);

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

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-2xl border border-border/60 p-3 sm:p-5 flex items-center gap-3 sm:gap-4"
              style={{ background: 'var(--surface)' }}>
              <div className="p-2 sm:p-2.5 rounded-xl" style={{ background: `color-mix(in oklch, ${stat.color} 12%, transparent)` }}>
                <Icon size={18} style={{ color: stat.color }} />
              </div>
              <div className="min-w-0">
                <p className="text-xl sm:text-2xl font-extrabold text-[var(--foreground)]">{stat.value}</p>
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
              <div key={project.id} className="flex flex-col gap-3 px-4 py-3 hover:bg-[var(--surface-muted)] transition-colors sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
                <div className="flex items-center gap-3 min-w-0 sm:gap-4">
                  <div className="p-2 rounded-xl" style={{ background: `color-mix(in oklch, var(--violet) 10%, transparent)` }}>
                    <FolderGit2 size={16} style={{ color: 'var(--violet)' }} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[var(--foreground)] truncate">{project.name}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-[11px] text-[var(--muted-foreground)]">{project.language || '—'}</span>
                      {project.last_analysis_at && (
                        <span className="text-[11px] text-[var(--muted-foreground)]">{new Date(project.last_analysis_at).toLocaleDateString(locale === 'es' ? 'es-ES' : 'en-US', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                      )}
                    </div>
                  </div>
                </div>
                <button onClick={() => navigate(`/project/${project.id}`)}
                  className="flex items-center gap-1.5 self-start px-3 py-1.5 rounded-full text-[11px] font-bold border border-border/60 text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)] transition-colors sm:self-auto sm:px-4">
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
                        {formatBytes(record.size_bytes ?? 0)}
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

      <div className="rounded-2xl border border-border/60 overflow-hidden" style={{ background: 'var(--surface)' }}>
        <div className="px-5 py-4 border-b border-border/60 flex items-center justify-between">
          <h2 className="text-sm font-bold text-[var(--foreground)]">{t.get('reportsPage.schedulesTitle')}</h2>
          {schedules && schedules.length > 0 && (
            <span className="text-[11px] text-[var(--muted-foreground)] font-medium">
              {schedules.length === 1
                ? t.get('reportsPage.scheduleCountOne')
                : t.replace(t.get('reportsPage.scheduleCount'), { count: schedules.length })}
            </span>
          )}
        </div>
        <p className="px-5 pt-4 text-xs text-[var(--muted-foreground)]">
          {t.get('reportsPage.schedulesDescription')}
        </p>

        {scheduleError && (
          <p className="px-5 pt-3 text-[11px]" style={{ color: 'var(--coral)' }} role="alert">
            {scheduleError}
          </p>
        )}

        <div className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-end">
          <label className="flex-1 min-w-0">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-1">
              {t.get('reportsPage.scheduleProject')}
            </span>
            <select
              value={scheduleProject || projects?.[0]?.id || ''}
              onChange={(event) => setScheduleProject(event.target.value)}
              aria-invalid={!hasProjects}
              aria-describedby={!hasProjects ? 'schedule-project-help' : undefined}
              className="input-field w-full px-3 py-2 text-sm"
            >
              {(projects ?? []).map((project) => (
                <option key={project.id} value={project.id}>{project.name}</option>
              ))}
            </select>
            {!hasProjects && (
              <span
                id="schedule-project-help"
                className="mt-1 block text-[10px] font-normal normal-case tracking-normal text-[var(--muted-foreground)]"
              >
                {t.get('reportsPage.scheduleNoProjectsHelp')}
              </span>
            )}
          </label>
          <label className="sm:w-40">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-1">
              {t.get('reportsPage.scheduleType')}
            </span>
            <select
              value={scheduleType}
              onChange={(event) => setScheduleType(event.target.value as ReportType)}
              className="input-field w-full px-3 py-2 text-sm"
            >
              {REPORT_TYPES.map((type) => (
                <option key={type} value={type}>{reportTypeLabel(type)}</option>
              ))}
            </select>
          </label>
          <label className="sm:w-32">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)] mb-1">
              {t.get('reportsPage.scheduleInterval')}
            </span>
            <input
              id="schedule-interval"
              type="number"
              min={1}
              max={8760}
              step={1}
              value={scheduleHours}
              onChange={(event) => setScheduleHours(event.target.value)}
              aria-label={t.get('reportsPage.scheduleInterval')}
              aria-invalid={!intervalValid}
              aria-describedby={
                intervalValid
                  ? 'schedule-interval-help'
                  : 'schedule-interval-help schedule-interval-error'
              }
              className={`input-field w-full px-3 py-2 text-sm ${
                intervalValid ? '' : 'border-[var(--coral)]'
              }`}
            />
            <span
              id="schedule-interval-help"
              className="mt-1 block text-[10px] font-normal normal-case tracking-normal text-[var(--muted-foreground)]"
            >
              {t.get('reportsPage.scheduleIntervalHelp')}
            </span>
            {!intervalValid && (
              <span
                id="schedule-interval-error"
                role="alert"
                className="mt-1 block text-[10px] font-normal normal-case tracking-normal text-[var(--coral)]"
              >
                {t.get('reportsPage.scheduleIntervalError')}
              </span>
            )}
          </label>
          <button
            type="button"
            onClick={createSchedule}
            disabled={scheduleBusy === 'create' || !hasProjects || !intervalValid}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2 text-xs font-bold text-[var(--foreground)] disabled:opacity-50"
          >
            {t.get('reportsPage.scheduleCreate')}
          </button>
        </div>

        {!schedules ? (
          <div className="px-5 py-8 text-center text-xs text-[var(--muted-foreground)]">
            {schedulesError ? t.get('reportsPage.scheduleError') : t.get('reportsPage.loading')}
          </div>
        ) : schedules.length === 0 ? (
          <div className="px-5 py-8 text-center text-xs text-[var(--muted-foreground)]">
            {t.get('reportsPage.scheduleEmpty')}
          </div>
        ) : (
          <div className="divide-y divide-border/60 border-t border-border/60">
            {schedules.map((schedule) => (
              <div
                key={schedule.id}
                className="flex flex-col gap-3 px-5 py-4 hover:bg-[var(--surface-muted)] transition-colors lg:flex-row lg:items-center lg:justify-between"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[var(--foreground)] truncate">
                    {schedule.project_name || schedule.project_id}
                  </p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-0.5">
                    <span className="text-[11px] font-medium text-[var(--foreground)]">
                      {reportTypeLabel(schedule.report_type)}
                    </span>
                    <span className="text-[11px] text-[var(--muted-foreground)]">
                      {formatInterval(schedule.interval_hours)}
                    </span>
                    <span className="text-[11px] text-[var(--muted-foreground)]">
                      {t.get('reportsPage.scheduleNext')}: {new Date(schedule.next_run_at).toLocaleString()}
                    </span>
                    {schedule.last_run_at && (
                      <span
                        className="text-[11px]"
                        style={{
                          color:
                            schedule.last_status === 'error'
                              ? 'var(--coral)'
                              : 'var(--emerald)',
                        }}
                        title={schedule.last_error || undefined}
                      >
                        {t.get('reportsPage.scheduleLast')}: {new Date(schedule.last_run_at).toLocaleString()}
                        {' · '}
                        {schedule.last_status === 'error'
                          ? t.get('reportsPage.scheduleStatusError')
                          : t.get('reportsPage.scheduleStatusOk')}
                      </span>
                    )}
                    {!schedule.enabled && (
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                        {t.get('reportsPage.schedulePaused')}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => runScheduleNow(schedule)}
                    disabled={scheduleBusy === schedule.id}
                    aria-label={`${t.get('reportsPage.scheduleRunNow')} ${schedule.project_name || schedule.project_id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] disabled:opacity-50"
                  >
                    <FileCheck size={13} aria-hidden="true" />
                    {t.get('reportsPage.scheduleRunNow')}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSchedule(schedule)}
                    disabled={scheduleBusy === schedule.id}
                    aria-label={`${schedule.enabled ? t.get('reportsPage.schedulePause') : t.get('reportsPage.scheduleResume')} ${schedule.project_name || schedule.project_id}`}
                    className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--muted-foreground)] disabled:opacity-50"
                  >
                    {schedule.enabled
                      ? t.get('reportsPage.schedulePause')
                      : t.get('reportsPage.scheduleResume')}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteSchedule(schedule)}
                    disabled={scheduleBusy === schedule.id}
                    aria-label={`${t.get('reportsPage.scheduleDelete')} ${schedule.project_name || schedule.project_id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--muted-foreground)] disabled:opacity-50"
                  >
                    <Trash2 size={13} aria-hidden="true" />
                    {t.get('reportsPage.scheduleDelete')}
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
