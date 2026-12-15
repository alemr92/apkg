import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useDashboardStore, applyThemeAttribute } from '@/state/dashboardStore';
import { useTranslation } from '@/hooks/useTranslation';
import { Sun, Moon, Globe, User, Shield, Palette, BellRing, Database, Save } from 'lucide-react';
import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout';
import { api, type Project } from '@/lib/api';
import {
  type AlertThresholds,
  loadAlertThresholds,
  saveAlertThresholds,
} from '@/lib/alerts';

export function SettingsPage() {
  const theme = useDashboardStore((s) => s.theme);
  const setTheme = useDashboardStore((s) => s.setTheme);
  const locale = useDashboardStore((s) => s.locale);
  const setLocale = useDashboardStore((s) => s.setLocale);
  const { t } = useTranslation();
  const [thresholds, setThresholds] = useState<AlertThresholds>(() => loadAlertThresholds());
  const [retention, setRetention] = useState<Record<string, number>>({});
  const [retentionStatus, setRetentionStatus] = useState<
    Record<string, 'saving' | 'saved' | 'error' | undefined>
  >({});

  const { data: projects } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: () => api.getProjects(),
    staleTime: 30_000,
  });
  const projectList = projects ?? [];

  useEffect(() => {
    if (!projects) return;
    setRetention((previous) => {
      const next = { ...previous };
      for (const project of projects) {
        if (next[project.id] === undefined) {
          next[project.id] = project.keep_snapshots ?? 0;
        }
      }
      return next;
    });
  }, [projects]);

  const saveRetention = async (projectId: string) => {
    setRetentionStatus((previous) => ({ ...previous, [projectId]: 'saving' }));
    try {
      await api.updateRetention(projectId, retention[projectId] ?? 0);
      setRetentionStatus((previous) => ({ ...previous, [projectId]: 'saved' }));
    } catch {
      setRetentionStatus((previous) => ({ ...previous, [projectId]: 'error' }));
    }
  };

  const pruneNow = async (projectId: string) => {
    const keep = retention[projectId] ?? 0;
    if (keep <= 0) return;
    setRetentionStatus((previous) => ({ ...previous, [projectId]: 'saving' }));
    try {
      await api.pruneSnapshots(projectId, keep);
      setRetentionStatus((previous) => ({ ...previous, [projectId]: 'saved' }));
    } catch {
      setRetentionStatus((previous) => ({ ...previous, [projectId]: 'error' }));
    }
  };

  const isDark = theme === 'dark';

  const updateThreshold = (key: keyof AlertThresholds, rawValue: string) => {
    const next = saveAlertThresholds({
      ...thresholds,
      [key]: Number(rawValue),
    } as Partial<AlertThresholds>);
    setThresholds(next);
  };

  const toggleTheme = () => {
    const nextDark = !isDark;
    setTheme(nextDark ? 'dark' : 'light');
    applyThemeAttribute(nextDark ? 'dark' : 'light');
    localStorage.setItem('apkg-theme', nextDark ? 'dark' : 'light');
  };

  const isFile = typeof window !== 'undefined' && window.location.protocol === 'file:';
  const sections = [
    {
      title: t.get('settingsPage.workspace'),
      icon: User,
      fields: [
        {
          label: t.get('settingsPage.mode'),
          value: isFile ? t.get('settingsPage.staticArtifact') : t.get('settingsPage.localServer'),
        },
        {
          label: t.get('settingsPage.location'),
          // D-04: say what serves the workspace, not the frontend origin.
          value: isFile ? t.get('settingsPage.localFile') : t.get('settingsPage.serverMode'),
        },
        { label: t.get('settingsPage.signIn'), value: t.get('settingsPage.noAccounts') },
      ],
    },
    {
      title: t.get('settingsPage.preferences'),
      icon: Palette,
      fields: [
        {
          label: t.get('settingsPage.theme'),
          value: isDark ? t.get('settingsPage.dark') : t.get('settingsPage.light'),
          action: toggleTheme,
          icon: isDark ? Sun : Moon,
        },
        {
          label: t.get('settingsPage.language'),
          value: locale === 'es' ? t.get('settingsPage.spanish') : t.get('settingsPage.english'),
          action: () => setLocale(locale === 'es' ? 'en' : 'es'),
          icon: Globe,
        },
      ],
    },
  ];

  const alertRows: Array<{
    key: keyof AlertThresholds;
    label: string;
    hint: string;
    min: number;
    max: number;
  }> = [
    {
      key: 'scoreMin',
      label: t.get('alerts.scoreMinLabel'),
      hint: t.get('alerts.scoreMinHint'),
      min: 0,
      max: 100,
    },
    {
      key: 'criticalMax',
      label: t.get('alerts.criticalMaxLabel'),
      hint: t.get('alerts.criticalMaxHint'),
      min: 0,
      max: 100000,
    },
    {
      key: 'cyclesMax',
      label: t.get('alerts.cyclesMaxLabel'),
      hint: t.get('alerts.cyclesMaxHint'),
      min: 0,
      max: 100000,
    },
  ];

  return (
    <WorkspaceLayout>
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--foreground)]">
          {t.get('settingsPage.title')}
        </h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-1">
          {t.get('settingsPage.description')}
        </p>
      </div>

      <div className="space-y-6">
        {sections.map((section) => {
          const SectionIcon = section.icon;
          return (
            <div key={section.title} className="rounded-2xl border border-border/60 overflow-hidden"
              style={{ background: 'var(--surface)' }}>
              <div className="px-5 py-4 border-b border-border/60 flex items-center gap-2.5">
                <SectionIcon aria-hidden="true" size={15} style={{ color: 'var(--violet)' }} />
                <h2 className="text-sm font-bold text-[var(--foreground)]">{section.title}</h2>
              </div>
              <div className="divide-y divide-border/60">
                {section.fields.map((field) => (
                  <div key={field.label} className="flex items-center justify-between px-5 py-3.5">
                    <span className="text-sm text-[var(--foreground)]">{field.label}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-[var(--muted-foreground)]">{field.value}</span>
                      {'action' in field && (
                        <button
                          type="button"
                          aria-label={t.replace(t.get('settingsPage.toggleAria'), { field: field.label })}
                          onClick={field.action}
                          className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] transition-colors"
                          style={{ color: 'var(--violet)' }}>
                          {'icon' in field ? <field.icon aria-hidden="true" size={15} /> : null}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border/60 overflow-hidden"
        style={{ background: 'var(--surface)' }}>
        <div className="px-5 py-4 border-b border-border/60 flex items-center gap-2.5">
          <BellRing aria-hidden="true" size={15} style={{ color: 'var(--violet)' }} />
          <h2 className="text-sm font-bold text-[var(--foreground)]">{t.get('alerts.title')}</h2>
        </div>
        <p className="px-5 pt-4 text-xs text-[var(--muted-foreground)]">
          {t.get('alerts.description')}
        </p>
        <div className="divide-y divide-border/60 mt-3">
          {alertRows.map((row) => (
            <div key={row.key} className="flex items-center justify-between gap-4 px-5 py-3.5">
              <div className="min-w-0">
                <p className="text-sm text-[var(--foreground)]">{row.label}</p>
                <p id={`alert-hint-${row.key}`} className="text-xs text-[var(--muted-foreground)] mt-0.5">
                  {row.hint}
                </p>
              </div>
              <input
                type="number"
                inputMode="numeric"
                min={row.min}
                max={row.max}
                step={1}
                value={thresholds[row.key]}
                aria-label={row.label}
                aria-describedby={`alert-hint-${row.key}`}
                onChange={(event) => updateThreshold(row.key, event.target.value)}
                className="input-field w-20 shrink-0 px-2.5 py-1.5 text-right text-sm"
              />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-border/60 overflow-hidden"
        style={{ background: 'var(--surface)' }}>
        <div className="px-5 py-4 border-b border-border/60 flex items-center gap-2.5">
          <Database aria-hidden="true" size={15} style={{ color: 'var(--violet)' }} />
          <h2 className="text-sm font-bold text-[var(--foreground)]">{t.get('settingsPage.retentionTitle')}</h2>
        </div>
        <p className="px-5 pt-4 text-xs text-[var(--muted-foreground)]">
          {t.get('settingsPage.retentionDescription')}
        </p>
        {projectList.length === 0 ? (
          <p className="px-5 py-6 text-xs text-[var(--muted-foreground)]">
            {t.get('settingsPage.retentionNoProjects')}
          </p>
        ) : (
          <div className="divide-y divide-border/60 mt-3">
            {projectList.map((project) => {
              const value = retention[project.id] ?? 0;
              const status = retentionStatus[project.id];
              return (
                <div key={project.id} className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm text-[var(--foreground)] truncate">{project.name}</p>
                    <p
                      id={`retention-help-${project.id}`}
                      className="text-xs text-[var(--muted-foreground)] mt-0.5"
                    >
                      {value === 0
                        ? t.get('settingsPage.retentionUnlimited')
                        : t.replace(t.get('settingsPage.retentionKeep'), { count: value })}
                    </p>
                    {status === 'saved' && (
                      <p className="text-[10px] mt-1" style={{ color: 'var(--emerald)' }} role="status">
                        {t.get('settingsPage.retentionSaved')}
                      </p>
                    )}
                    {status === 'error' && (
                      <p className="text-[10px] mt-1" style={{ color: 'var(--coral)' }} role="alert">
                        {t.get('settingsPage.retentionError')}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={100000}
                      step={1}
                      value={value}
                      aria-label={t.replace(t.get('settingsPage.retentionInputAria'), { project: project.name })}
                      aria-describedby={`retention-help-${project.id}`}
                      onChange={(event) => {
                        const next = Math.max(0, Number(event.target.value) || 0);
                        setRetention((previous) => ({ ...previous, [project.id]: next }));
                        setRetentionStatus((previous) => ({ ...previous, [project.id]: undefined }));
                      }}
                      className="input-field w-20 shrink-0 px-2.5 py-1.5 text-right text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => saveRetention(project.id)}
                      disabled={status === 'saving'}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] disabled:opacity-50"
                    >
                      <Save size={13} aria-hidden="true" />
                      {t.get('settingsPage.retentionSave')}
                    </button>
                    <button
                      type="button"
                      onClick={() => pruneNow(project.id)}
                      disabled={value <= 0 || status === 'saving'}
                      className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--muted-foreground)] disabled:opacity-50"
                    >
                      {t.get('settingsPage.retentionPrune')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-border/60 p-5 text-center"
        style={{ background: 'var(--surface)' }}>
        <Shield size={20} className="mx-auto mb-2" style={{ color: 'var(--muted-foreground)' }} />
        <p className="text-xs text-[var(--muted-foreground)]">
          {t.get('settingsPage.versionLabel')}
        </p>
      </div>
    </div>
    </WorkspaceLayout>
  );
}
