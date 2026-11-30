import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  FolderGit2,
  GitCommitHorizontal,
  Minus,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { api } from '@/lib/api';
import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout';
import { useTranslation } from '@/hooks/useTranslation';
import type { PortfolioProject, PortfolioResponse, PortfolioTotals } from '@/types/api.generated';

const EMPTY_TOTALS: PortfolioTotals = {
  projects: 0,
  analyzed_projects: 0,
  snapshots: 0,
  score_average: null,
  classes: 0,
  endpoints: 0,
  smells: 0,
};

function readStaticPortfolio(): PortfolioResponse {
  let projects: any[] = [];
  try {
    const raw = sessionStorage.getItem('staticProjects');
    if (raw) {
      const parsed = JSON.parse(raw);
      projects = Array.isArray(parsed) ? parsed : [parsed];
    }
  } catch {
    projects = [];
  }
  if (projects.length === 0) {
    try {
      const legacy = sessionStorage.getItem('staticProject');
      if (legacy) projects = [JSON.parse(legacy)];
    } catch {
      projects = [];
    }
  }

  const entries: PortfolioProject[] = projects.map((project) => ({
    id: String(project.id ?? 'static-project'),
    name: String(project.name ?? 'APKG'),
    path: String(project.path ?? ''),
    score: Number.isFinite(Number(project.score)) ? Number(project.score) : null,
    grade: project.grade ?? null,
    classes_count: Number(project.classes_count) || 0,
    endpoints_count: Number(project.endpoints_count) || 0,
    smells_count: Number(project.smells_count) || 0,
    last_analysis_at: project.last_analysis_at ?? null,
    snapshot_count: 0,
    has_model: project.has_model !== false,
    trend: null,
  }));

  const scores = entries
    .map((entry) => entry.score)
    .filter((score): score is number => typeof score === 'number');

  return {
    projects: entries,
    totals: {
      projects: entries.length,
      analyzed_projects: entries.filter((entry) => (entry.snapshot_count ?? 0) > 0 || entry.has_model).length,
      snapshots: 0,
      score_average: scores.length
        ? Math.round((scores.reduce((sum, score) => sum + score, 0) / scores.length) * 10) / 10
        : null,
      classes: entries.reduce((sum, entry) => sum + (entry.classes_count ?? 0), 0),
      endpoints: entries.reduce((sum, entry) => sum + (entry.endpoints_count ?? 0), 0),
      smells: entries.reduce((sum, entry) => sum + (entry.smells_count ?? 0), 0),
    },
  };
}

function signed(value: number, suffix = '') {
  const rounded = Math.round(value * 100) / 100;
  return `${rounded > 0 ? '+' : ''}${rounded}${suffix}`;
}

function TrendCell({ project }: { project: PortfolioProject }) {
  const { t } = useTranslation();
  const trend = project.trend;

  if (!trend) {
    return (
      <span className="inline-flex items-center gap-1 text-[11px] text-[var(--muted-foreground)]">
        <Minus size={12} aria-hidden="true" />
        {t.get('portfolioPage.noTrend')}
      </span>
    );
  }

  const scoreDelta = trend.score_delta;
  const scoreTone =
    scoreDelta == null || scoreDelta === 0
      ? 'var(--muted-foreground)'
      : scoreDelta > 0
        ? 'var(--emerald)'
        : 'var(--coral)';
  const ScoreIcon = scoreDelta == null || scoreDelta === 0 ? Minus : scoreDelta > 0 ? TrendingUp : TrendingDown;

  const smellsDelta = trend.smells_delta ?? 0;
  const smellsTone = smellsDelta === 0 ? 'var(--muted-foreground)' : smellsDelta > 0 ? 'var(--coral)' : 'var(--emerald)';

  return (
    <div className="flex flex-col gap-1">
      <span className="inline-flex items-center gap-1 text-[11px] font-semibold" style={{ color: scoreTone }}>
        <ScoreIcon size={12} aria-hidden="true" />
        {scoreDelta == null ? '—' : signed(scoreDelta)}
      </span>
      <span className="inline-flex items-center gap-1 text-[10px]" style={{ color: smellsTone }}>
        <AlertTriangle size={10} aria-hidden="true" />
        {signed(smellsDelta)}
      </span>
    </div>
  );
}

function scoreColor(score: number | null | undefined) {
  if (score == null) return 'var(--muted-foreground)';
  if (score >= 85) return 'var(--emerald)';
  if (score >= 70) return 'var(--amber)';
  return 'var(--coral)';
}

export function PortfolioPage() {
  const navigate = useNavigate();
  const { t, locale } = useTranslation();

  const isStatic = sessionStorage.getItem('isStaticMode') === 'true';

  const { data, isLoading, isError } = useQuery<PortfolioResponse>({
    queryKey: ['portfolio'],
    queryFn: () => api.getPortfolio(),
    staleTime: 30_000,
    enabled: !isStatic,
  });

  const portfolio = isStatic ? readStaticPortfolio() : data;
  const totals = portfolio?.totals ?? EMPTY_TOTALS;
  const projects = portfolio?.projects ?? [];

  const formatDate = (value: string | null | undefined) => {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleDateString(locale === 'es' ? 'es-ES' : 'en-US', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const openProject = (projectId: string) => {
    sessionStorage.setItem('lastProject', projectId);
    navigate(`/project/${projectId}`);
  };

  const stats = [
    { label: t.get('portfolioPage.totalProjects'), value: String(totals.projects), icon: FolderGit2, color: 'var(--violet)' },
    { label: t.get('portfolioPage.analyzedProjects'), value: String(totals.analyzed_projects), icon: Boxes, color: 'var(--sky)' },
    { label: t.get('portfolioPage.totalSnapshots'), value: String(totals.snapshots), icon: GitCommitHorizontal, color: 'var(--emerald)' },
    {
      label: t.get('portfolioPage.averageScore'),
      value: totals.score_average != null ? `${Math.round(totals.score_average)}%` : '—',
      icon: TrendingUp,
      color: 'var(--amber)',
    },
  ];

  return (
    <WorkspaceLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--foreground)]">
            {t.get('portfolioPage.title')}
          </h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">
            {t.get('portfolioPage.subtitle')}
          </p>
        </div>

        {isStatic && (
          <p className="rounded-2xl border border-border/60 bg-[var(--surface)] px-4 py-3 text-xs text-[var(--muted-foreground)]" role="note">
            {t.get('portfolioPage.staticNotice')}
          </p>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-border/60 p-3 sm:p-5 flex items-center gap-3 sm:gap-4"
                style={{ background: 'var(--surface)' }}
              >
                <div className="p-2 sm:p-2.5 rounded-xl" style={{ background: `color-mix(in oklch, ${stat.color} 12%, transparent)` }}>
                  <Icon size={18} style={{ color: stat.color }} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-lg sm:text-xl font-extrabold text-[var(--foreground)]">{stat.value}</p>
                  <p className="text-[11px] font-medium text-[var(--muted-foreground)]">{stat.label}</p>
                </div>
              </div>
            );
          })}
        </div>

        {isLoading && !isStatic ? (
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center" role="status">
            <p className="text-sm text-[var(--muted-foreground)]">{t.get('portfolioPage.loading')}</p>
          </div>
        ) : isError ? (
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center" role="alert">
            <p className="text-sm font-bold text-[var(--coral)]">{t.get('portfolioPage.error')}</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center" role="status">
            <FolderGit2 size={28} className="mx-auto text-[var(--muted-foreground)]" aria-hidden="true" />
            <p className="mt-4 text-sm font-bold text-[var(--foreground)]">{t.get('portfolioPage.emptyTitle')}</p>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">{t.get('portfolioPage.emptyHint')}</p>
          </div>
        ) : (
          <>
            <ul className="space-y-3 md:hidden" aria-label={t.get('portfolioPage.title')}>
              {projects.map((project) => (
                <li
                  key={project.id}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 font-bold text-[var(--foreground)]">
                        <FolderGit2 size={14} className="shrink-0 text-[var(--muted-foreground)]" aria-hidden="true" />
                        <span className="truncate">{project.name}</span>
                      </p>
                      {project.path && (
                        <p className="mt-0.5 truncate text-[10px] text-[var(--muted-foreground)]">{project.path}</p>
                      )}
                    </div>
                    <span
                      className="inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-sm font-extrabold"
                      style={{
                        color: scoreColor(project.score),
                        background: `color-mix(in oklch, ${scoreColor(project.score)} 12%, transparent)`,
                      }}
                    >
                      {project.score != null ? Math.round(project.score) : '—'}
                      {project.grade && <span className="text-[10px] font-semibold opacity-80">{project.grade}</span>}
                    </span>
                  </div>
                  <dl className="mt-3 grid grid-cols-3 gap-2 text-[10px]">
                    <div>
                      <dt className="text-[var(--muted-foreground)]">{t.get('portfolioPage.snapshots')}</dt>
                      <dd className="mt-0.5 font-bold text-[var(--foreground)]">{project.snapshot_count ?? 0}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--muted-foreground)]">{t.get('portfolioPage.smells')}</dt>
                      <dd className="mt-0.5 font-bold text-[var(--coral)]">{project.smells_count ?? 0}</dd>
                    </div>
                    <div>
                      <dt className="text-[var(--muted-foreground)]">{t.get('portfolioPage.trend')}</dt>
                      <dd className="mt-0.5"><TrendCell project={project} /></dd>
                    </div>
                  </dl>
                  <button
                    type="button"
                    onClick={() => openProject(project.id)}
                    className="mt-3 inline-flex w-full items-center justify-center gap-1 rounded-full bg-[var(--surface-muted)] px-3 py-2 text-[11px] font-bold text-[var(--foreground)] hover:bg-white/10"
                  >
                    {t.get('portfolioPage.open')}
                    <ArrowUpRight size={12} strokeWidth={2.5} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] md:block">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <caption className="sr-only">{t.get('portfolioPage.title')}</caption>
                <thead>
                  <tr className="border-b border-[var(--border)] text-[10px] uppercase tracking-widest text-[var(--muted-foreground)]">
                    <th scope="col" className="px-3 py-2.5 font-semibold sm:px-4 sm:py-3">{t.get('portfolioPage.project')}</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold sm:px-4 sm:py-3">{t.get('portfolioPage.score')}</th>
                    <th scope="col" className="px-3 py-2.5 font-semibold sm:px-4 sm:py-3">{t.get('portfolioPage.trend')}</th>
                    <th scope="col" className="hidden px-3 py-2.5 font-semibold sm:table-cell sm:px-4 sm:py-3">{t.get('portfolioPage.snapshots')}</th>
                    <th scope="col" className="hidden px-3 py-2.5 font-semibold lg:table-cell sm:px-4 sm:py-3">{t.get('portfolioPage.classes')}</th>
                    <th scope="col" className="hidden px-3 py-2.5 font-semibold lg:table-cell sm:px-4 sm:py-3">{t.get('portfolioPage.endpoints')}</th>
                    <th scope="col" className="hidden px-3 py-2.5 font-semibold sm:table-cell sm:px-4 sm:py-3">{t.get('portfolioPage.smells')}</th>
                    <th scope="col" className="hidden px-3 py-2.5 font-semibold xl:table-cell sm:px-4 sm:py-3">{t.get('portfolioPage.lastAnalysis')}</th>
                    <th scope="col" className="px-2 py-2.5 text-right font-semibold sm:px-4 sm:py-3"><span className="sr-only">{t.get('portfolioPage.open')}</span></th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((project) => (
                    <tr key={project.id} className="border-b border-[var(--border)]/60 last:border-0 hover:bg-[var(--surface-muted)]/50">
                      <td className="px-3 py-2.5 sm:px-4 sm:py-3">
                        <div className="flex items-center gap-2 min-w-0">
                          <FolderGit2 size={14} className="text-[var(--muted-foreground)] flex-shrink-0" aria-hidden="true" />
                          <div className="min-w-0">
                            <p className="font-bold text-[var(--foreground)] truncate">{project.name}</p>
                            <p className="hidden text-[10px] text-[var(--muted-foreground)] truncate sm:block">{project.path || '—'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 sm:px-4 sm:py-3">
                        <span className="inline-flex items-center gap-1.5 font-bold" style={{ color: scoreColor(project.score) }}>
                          {project.score != null ? Math.round(project.score) : '—'}
                          {project.grade && <span className="text-[10px] font-semibold opacity-80">{project.grade}</span>}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 sm:px-4 sm:py-3"><TrendCell project={project} /></td>
                      <td className="hidden px-3 py-2.5 text-[var(--foreground)] sm:table-cell sm:px-4 sm:py-3">{project.snapshot_count ?? 0}</td>
                      <td className="hidden px-3 py-2.5 text-[var(--foreground)] lg:table-cell sm:px-4 sm:py-3">{project.classes_count ?? 0}</td>
                      <td className="hidden px-3 py-2.5 text-[var(--foreground)] lg:table-cell sm:px-4 sm:py-3">{project.endpoints_count ?? 0}</td>
                      <td className="hidden px-3 py-2.5 text-[var(--coral)] sm:table-cell sm:px-4 sm:py-3">{project.smells_count ?? 0}</td>
                      <td className="hidden px-3 py-2.5 text-[var(--muted-foreground)] xl:table-cell sm:px-4 sm:py-3">{formatDate(project.last_analysis_at)}</td>
                      <td className="px-2 py-2.5 text-right sm:px-4 sm:py-3">
                        <button
                          type="button"
                          onClick={() => openProject(project.id)}
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold bg-[var(--surface-muted)] text-[var(--foreground)] hover:bg-white/10 sm:px-3"
                        >
                          {t.get('portfolioPage.open')}
                          <ArrowUpRight size={12} strokeWidth={2.5} aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </div>
          </>
        )}
      </div>
    </WorkspaceLayout>
  );
}
