import { useState, useEffect, useCallback, useMemo } from 'react';
import { useDashboardStore, applyThemeAttribute } from '@/state/dashboardStore';
import { useTranslation } from '@/hooks/useTranslation';
import { Bell, ChevronDown, GitBranch, Menu, Moon, Play, Search, Sun } from 'lucide-react';
import { useSearchStore } from '@/state/searchStore';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';
import { WorkerJobsTray } from '@/components/panels/WorkerJobsTray';
import {
  ALERT_THRESHOLDS_EVENT,
  type ThresholdAlert,
  evaluateThresholds,
  loadAlertThresholds,
} from '@/lib/alerts';
import { useNavigate, useParams } from 'react-router-dom';
import type { Project } from '@/lib/api';
import type { AnalysisModel } from '@/types';

interface GitInfoLike {
  current_branch?: string;
  latest_commit?: { date?: string };
  [key: string]: unknown;
}

interface NewTopbarProps {
  git?: GitInfoLike | null;
  model?: AnalysisModel | null;
  onToggleSidebar?: () => void;
  onRunAnalysis?: () => void;
  analysisStatus?: string;
  /** Structured stage progress (AN-19); rendered as an accessible bar. */
  analysisProgress?: {
    percent: number;
    stage?: string;
    stageIndex?: number;
    stageTotal?: number;
    filesDone?: number;
    filesTotal?: number;
    message?: string;
  } | null;
}

export function NewTopbar({ git, model, onToggleSidebar, onRunAnalysis, analysisStatus, analysisProgress }: NewTopbarProps) {
  const progressPercent =
    analysisStatus === 'running' && analysisProgress
      ? Math.max(0, Math.min(100, Math.round(analysisProgress.percent)))
      : null;
  const theme = useDashboardStore((s) => s.theme);
  const setTheme = useDashboardStore((s) => s.setTheme);
  const locale = useDashboardStore((s) => s.locale);
  const setLocale = useDashboardStore((s) => s.setLocale);
  const setMobileSidebarOpen = useDashboardStore((s) => s.setMobileSidebarOpen);
  const [scrolled, setScrolled] = useState(false);
  const { t } = useTranslation();

  const navigate = useNavigate();
  const openSearch = useSearchStore((s) => s.openSearch);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [projectSearchQuery, setProjectSearchQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [alertThresholds, setAlertThresholds] = useState(() => loadAlertThresholds());

  useEffect(() => {
    const refresh = () => setAlertThresholds(loadAlertThresholds());
    window.addEventListener(ALERT_THRESHOLDS_EVENT, refresh);
    return () => window.removeEventListener(ALERT_THRESHOLDS_EVENT, refresh);
  }, []);

  const alerts = useMemo(
    () => evaluateThresholds(model, alertThresholds),
    [model, alertThresholds],
  );

  const alertMessage = useCallback(
    (alert: ThresholdAlert): string => {
      if (alert.id === 'score') {
        return t.replace(t.get('alerts.scoreAlert'), {
          value: alert.value,
          threshold: alert.threshold,
        });
      }
      if (alert.id === 'critical') {
        return t.replace(t.get('alerts.criticalAlert'), {
          value: alert.value,
          threshold: alert.threshold,
        });
      }
      return t.replace(t.get('alerts.cyclesAlert'), {
        value: alert.value,
        threshold: alert.threshold,
      });
    },
    [t],
  );

  const alertViewLabel = useCallback(
    (alert: ThresholdAlert): string => {
      if (alert.id === 'score') return t.get('alerts.viewOverview');
      if (alert.id === 'critical') return t.get('alerts.viewRisks');
      return t.get('alerts.viewArchitecture');
    },
    [t],
  );

  const { projectId, '*': section } = useParams();
  const isDark = theme !== 'light';

  const handleAnalyze = useCallback(() => {
    onRunAnalysis?.();
  }, [onRunAnalysis]);

  const isStatic = sessionStorage.getItem('isStaticMode') === 'true';

  const staticProjectsList = useMemo(() => {
    try {
      const staticProjectsStr = sessionStorage.getItem('staticProjects');
      if (staticProjectsStr) {
        const parsed = JSON.parse(staticProjectsStr);
        return Array.isArray(parsed) ? parsed : [parsed];
      }
      const legacyProj = sessionStorage.getItem('staticProject');
      if (legacyProj) return [JSON.parse(legacyProj)];
    } catch {
      /* ignore malformed session state */
    }
    return [];
  }, []);

  const { data: projects = [] } = useQuery({
    queryKey: queryKeys.projects(),
    queryFn: () => api.getProjects(),
    enabled: !isStatic,
  });

  const allProjects = isStatic ? staticProjectsList : projects;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleTheme = () => {
    const next = isDark ? 'light' : 'dark';
    setTheme(next);
    applyThemeAttribute(next);
  };

  const currentProject = allProjects.find((p: Project) => p.id === projectId);
  const rawTimestamp =
    currentProject?.last_analysis_at ||
    model?.metadata?.timestamp ||
    git?.latest_commit?.date ||
    null;
  const analysisDate = rawTimestamp ? new Date(rawTimestamp).toLocaleDateString() : null;

  const snapshotAgeLabel = useMemo(() => {
    if (!rawTimestamp) return t.get('topbar.snapshotUnknown');
    const ms = Date.now() - new Date(rawTimestamp).getTime();
    if (!Number.isFinite(ms) || ms < 0) return t.get('topbar.snapshotUnknown');
    const mins = Math.floor(ms / 60000);
    const age =
      mins < 1
        ? '<1m'
        : mins < 60
          ? `${mins}m`
          : mins < 1440
            ? `${Math.floor(mins / 60)}h`
            : `${Math.floor(mins / 1440)}d`;
    return t.replace(t.get('topbar.analyzedAgo'), { age });
  }, [rawTimestamp, t]);

  const projectName =
    currentProject?.name || model?.metadata?.project_name || model?.project_name || t.get('topbar.projectFallback');
  // QA fix: never present the grade as a "version". Without a real
  // version in the model, the snapshot label stays generic (the age
  // pill next to it already carries the analysis date).
  const version = model?.metadata?.version || null;
  const currentBranch =
    git?.current_branch ||
    (model as unknown as { git?: GitInfoLike } | null | undefined)?.git?.current_branch ||
    null;

  const filteredProjects = allProjects.filter((p: Project) =>
    (p.name || '').toLowerCase().includes(projectSearchQuery.toLowerCase()),
  );

  return (
    <>
    <header
      className={`sticky top-0 z-40 flex h-16 min-w-0 items-center justify-between gap-2 border-b border-[var(--border)] px-3 transition-shadow sm:gap-4 sm:px-5 ${
        scrolled ? 'shadow-[var(--shadow-card)]' : ''
      }`}
      style={{
        background: 'color-mix(in oklch, var(--background) 86%, transparent)',
        backdropFilter: 'blur(16px) saturate(1.1)',
        WebkitBackdropFilter: 'blur(16px) saturate(1.1)',
      }}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => {
            onToggleSidebar?.();
            setMobileSidebarOpen(true);
          }}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-muted)] lg:hidden"
          aria-label={t.get('topbar.openNavigation')}
          title={t.get('topbar.openNavigation')}
        >
          <Menu size={18} aria-hidden="true" />
        </button>

        <div className="flex min-w-0 items-center text-xs font-semibold">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="hidden text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)] sm:inline"
          >
            {t.get('topbar.projectBreadcrumb')}
          </button>
          <span className="mx-2 hidden text-[var(--faint-foreground)] sm:inline" aria-hidden="true">
            /
          </span>

          <div className="relative z-50 min-w-0">
            <button
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              aria-haspopup="menu"
              aria-expanded={dropdownOpen}
              aria-label={t.replace(t.get('topbar.projectSelectorAria'), { name: projectName })}
              className="flex min-w-0 max-w-[46vw] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1 text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)] sm:max-w-[220px]"
            >
              <span className="h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[var(--primary)]" aria-hidden="true" />
              <span className="max-w-[110px] truncate sm:max-w-[170px]" title={projectName}>
                {projectName}
              </span>
              <ChevronDown
                size={12}
                className="ml-1 flex-shrink-0 text-[var(--muted-foreground)] transition-transform"
                style={{ transform: dropdownOpen ? 'rotate(180deg)' : 'none' }}
                aria-hidden="true"
              />
            </button>

            {dropdownOpen && (
              <>
                <button
                  type="button"
                  aria-label={t.get('topbar.closeProjectSelector')}
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setDropdownOpen(false)}
                />
                <div
                  role="menu"
                  className="absolute left-0 z-50 mt-2 w-72 rounded-xl border p-2.5 shadow-xl"
                  style={{ background: 'var(--surface-elevated)', borderColor: 'var(--border)' }}
                >
                  <p className="px-2.5 py-1.5 text-[10px] font-semibold text-[var(--faint-foreground)]">
                    {t.get('sidebar.projects', 'Proyectos')}
                  </p>
                  <div className="px-2 py-1.5">
                    <input
                      type="text"
                      placeholder={t.get('topbar.searchProjectPlaceholder')}
                      value={projectSearchQuery}
                      onChange={(e) => setProjectSearchQuery(e.target.value)}
                      className="input-field px-2.5 py-1.5 text-[11px]"
                      aria-label={t.get('topbar.searchProjectAria')}
                    />
                  </div>
                  <div className="max-h-60 space-y-0.5 overflow-y-auto">
                    {filteredProjects.map((p: Project) => {
                      const isCurrent = p.id === projectId;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            navigate(`/project/${p.id}/snapshot/latest/${section || 'overview'}`);
                            setDropdownOpen(false);
                            setProjectSearchQuery('');
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition-colors hover:bg-[var(--surface-muted)]"
                          style={{ color: isCurrent ? 'var(--primary)' : 'var(--foreground)' }}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            <span
                              className="h-1.5 w-1.5 flex-shrink-0 rounded-full"
                              style={{ background: isCurrent ? 'var(--primary)' : 'var(--faint-foreground)' }}
                            />
                            <span className="truncate">{p.name}</span>
                          </span>
                          {p.language && (
                            <span className="ml-2 rounded bg-[var(--surface-muted)] px-1.5 py-0.5 text-[9px] font-bold text-[var(--muted-foreground)]">
                              {p.language}
                            </span>
                          )}
                        </button>
                      );
                    })}
                    {filteredProjects.length === 0 && (
                      <p className="py-3 text-center text-[11px] text-[var(--muted-foreground)]">
                        {t.get('topbar.noProjectsFound')}
                      </p>
                    )}
                  </div>
                  <div className="my-1.5 h-px bg-[var(--border)]" role="presentation" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      useDashboardStore.getState().setShowImportModal(true);
                      setDropdownOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-[var(--primary)] transition-colors hover:bg-[var(--surface-muted)]"
                  >
                    <span className="text-base font-normal" aria-hidden="true">
                      +
                    </span>
                    <span>{t.get('sidebar.newProject', 'Registrar proyecto')}</span>
                  </button>
                </div>
              </>
            )}
          </div>

          <span className="mx-2 hidden text-[var(--faint-foreground)] md:inline" aria-hidden="true">
            /
          </span>
          <div className="hidden min-w-0 items-center gap-1.5 text-[var(--muted-foreground)] md:flex">
            <span className="max-w-[160px] truncate">
              {version
                ? t.replace(t.get('topbar.snapshotLabel'), { version })
                : t.get('topbar.latestSnapshot')}
            </span>
            {projectId && (
              <button
                type="button"
                data-testid="snapshot-age-link"
                onClick={() => navigate(`/project/${projectId}/snapshot/latest/timeline`)}
                className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] font-medium text-[var(--muted-foreground)] hover:border-[var(--border-strong)] hover:text-[var(--foreground)]"
                title={analysisDate || undefined}
              >
                {snapshotAgeLabel}
              </button>
            )}
          </div>
        </div>

        {currentBranch && (
          <div
            className="hidden items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold xl:flex"
            style={{
              background: 'color-mix(in oklch, var(--teal) 9%, transparent)',
              color: 'var(--teal)',
              borderColor: 'color-mix(in oklch, var(--teal) 24%, transparent)',
            }}
          >
            <GitBranch size={12} aria-hidden="true" />
            <span>{currentBranch}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleAnalyze}
          disabled={!projectId || analysisStatus === 'running'}
          className="hidden items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 text-[11px] font-bold text-[var(--primary)] transition-colors hover:border-[var(--border-strong)] disabled:opacity-40 sm:flex"
          title={t.get('topbar.runAnalysisTitle')}
        >
          {analysisStatus === 'running' ? (
            <span className="h-3 w-3 flex-shrink-0 animate-spin rounded-full border-[1.5px] border-[var(--primary)] border-t-transparent" />
          ) : (
            <Play size={11} fill="currentColor" aria-hidden="true" />
          )}
          <span>{analysisStatus === 'running' ? t.get('topbar.analyzing') : t.get('topbar.analyze')}</span>
        </button>
      </div>

      <div className="hidden max-w-md flex-1 items-center justify-center lg:flex">
        <button
          type="button"
          onClick={openSearch}
          className="flex h-9 w-full items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 text-[var(--muted-foreground)] transition-colors hover:border-[var(--border-strong)]"
        >
          <Search size={14} className="flex-shrink-0" aria-hidden="true" />
          <span className="flex-1 truncate text-left text-xs font-semibold">
            {t.get('common.searchPlaceholder', 'Buscar clases, servicios, endpoints…')}
          </span>
          <kbd className="rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-medium">
            Ctrl K
          </kbd>
        </button>
      </div>

      <div className="flex flex-shrink-0 items-center gap-1.5 sm:gap-2">
        <div
          className="hidden items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-bold xl:flex"
          style={
            analysisDate
              ? {
                  background: 'color-mix(in oklch, var(--teal) 9%, transparent)',
                  color: 'var(--teal)',
                  borderColor: 'color-mix(in oklch, var(--teal) 20%, transparent)',
                }
              : {
                  background: 'var(--surface-muted)',
                  color: 'var(--muted-foreground)',
                  borderColor: 'var(--border)',
                }
          }
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
          {analysisDate
            ? t.replace(t.get('topbar.lastAnalysis'), { date: analysisDate })
            : t.get('topbar.noRecentAnalysis')}
        </div>

        <button
          type="button"
          onClick={() => setLocale(locale === 'es' ? 'en' : 'es')}
          className="hidden h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-xs font-extrabold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)] sm:flex"
          aria-label={t.get('topbar.languageSwitchAria')}
          title={t.get('topbar.languageSwitchTitle')}
        >
          {locale === 'es' ? 'EN' : 'ES'}
        </button>

        <WorkerJobsTray />

        <div className="relative">
          <button
            type="button"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            aria-expanded={notificationsOpen}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)]"
            aria-label={t.get('topbar.notifications')}
            title={t.get('topbar.notifications')}
          >
            <Bell size={17} aria-hidden="true" />
            {alerts.length > 0 && (
              <span
                className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[9px] font-bold text-white"
                style={{ background: 'var(--coral)' }}
                aria-hidden="true"
              >
                {alerts.length}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <>
              <button
                type="button"
                aria-label={t.get('topbar.closeNotifications')}
                className="fixed inset-0 z-40 cursor-default"
                onClick={() => setNotificationsOpen(false)}
              />
              <div
                role="dialog"
                aria-label={t.get('topbar.notifications')}
                className="absolute right-0 z-50 mt-2 w-80 rounded-xl border p-2.5 shadow-xl"
                style={{ background: 'var(--surface-elevated)', borderColor: 'var(--border)' }}
              >
                <div className="flex items-center justify-between border-b border-[var(--border)] px-2.5 py-1.5">
                  <span className="text-[10px] font-semibold text-[var(--foreground)]">
                    {t.get('topbar.notifications', 'Notificaciones')}
                  </span>
                </div>
                {alerts.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[var(--muted-foreground)]">
                    {t.get('topbar.noNotifications')}
                  </p>
                ) : (
                  <ul className="max-h-64 space-y-1 overflow-y-auto py-1.5">
                    {alerts.map((alert) => (
                      <li key={alert.id}>
                        <button
                          type="button"
                          onClick={() => {
                            useDashboardStore.getState().setActiveSection(alert.route);
                            setNotificationsOpen(false);
                          }}
                          className="flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[var(--surface-muted)]"
                        >
                          <span
                            className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full"
                            style={{
                              background:
                                alert.severity === 'critical' ? 'var(--coral)' : 'var(--gold)',
                            }}
                            aria-hidden="true"
                          />
                          <span className="min-w-0">
                            <span className="block text-[11px] font-semibold text-[var(--foreground)]">
                              {alertMessage(alert)}
                            </span>
                            <span className="block text-[10px] text-[var(--muted-foreground)]">
                              {alertViewLabel(alert)}
                            </span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="border-t border-[var(--border)] pt-1.5 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      useDashboardStore.getState().setActiveSection('risks');
                      setNotificationsOpen(false);
                    }}
                    className="text-[10px] font-bold text-[var(--primary)] hover:underline"
                  >
                    {t.get('topbar.viewAllRisks', 'Ver alertas de riesgo')}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)]"
          aria-label={isDark ? t.get('topbar.switchToLight') : t.get('topbar.switchToDark')}
          title={isDark ? t.get('topbar.switchToLight') : t.get('topbar.switchToDark')}
        >
          {isDark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
        </button>

        <div
          className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] text-[10px] font-bold text-[var(--primary)]"
          style={{ background: 'var(--surface-muted)' }}
          title={t.get('topbar.localWorkspace')}
        >
          AP
        </div>
      </div>
    </header>
    {progressPercent !== null && (
      <>
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progressPercent}
          aria-label={
            analysisProgress?.message ||
            analysisProgress?.stage ||
            t.get('topbar.analyzing')
          }
          className="h-1 w-full bg-[var(--border)]"
          data-testid="analysis-progress"
        >
          <div
            className="h-full transition-[width] duration-300"
            style={{ width: `${progressPercent}%`, background: 'var(--primary)' }}
          />
        </div>
        {/* A11Y-06: announce stage changes politely without spamming every
            percent tick (the bar above stays silent until focused). */}
        <p
          role="status"
          aria-live="polite"
          className="sr-only"
          data-testid="analysis-progress-live"
        >
          {analysisProgress?.stage
            ? `${analysisProgress.stage} ${progressPercent}%`
            : `${t.get('topbar.analyzing')} ${progressPercent}%`}
        </p>
      </>
    )}
    </>
  );
}
