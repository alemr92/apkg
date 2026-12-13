import { OnboardingGuide } from '@/components/shared/OnboardingGuide';
import {
  markOnboardingCompleted,
  onboardingCompletedAt,
  onboardingStartedAt,
} from '@/lib/onboardingProgress';
import { useEffect, useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  Boxes,
  FolderGit2,
  Pencil,
  Play,
  Plus,
  Search,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import { api } from '@/lib/api';
import type { Project } from '@/lib/api';
import { useTranslation } from '@/hooks/useTranslation';
import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout';
import {
  EmptyState,
  ErrorState,
  GlassPanel,
  PageHeader,
  PremiumCard,
  SectionHeader,
  StatusPill,
} from '@/components/premium';

/**
 * Original APKG welcome illustration: a quiet ridge line at night with a
 * constellation of service nodes above it. It is deliberately drawn with
 * simple geometry (no stock art, no copied reference composition).
 */
function WelcomeBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 1440 620"
        preserveAspectRatio="xMidYMid slice"
        role="presentation"
      >
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#07110f" />
            <stop offset="52%" stopColor="#0a1a21" />
            <stop offset="100%" stopColor="#0d1420" />
          </linearGradient>
          <linearGradient id="ridgeBack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#163a3a" />
            <stop offset="100%" stopColor="#0a1c1d" />
          </linearGradient>
          <linearGradient id="ridgeMid" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f2c2b" />
            <stop offset="100%" stopColor="#081716" />
          </linearGradient>
          <linearGradient id="ridgeFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0a1f1e" />
            <stop offset="100%" stopColor="#06100f" />
          </linearGradient>
          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e9c46a" stopOpacity="0.5" />
            <stop offset="55%" stopColor="#e9c46a" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#e9c46a" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="fog" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#5eead4" stopOpacity="0" />
            <stop offset="50%" stopColor="#5eead4" stopOpacity="0.09" />
            <stop offset="100%" stopColor="#5eead4" stopOpacity="0" />
          </linearGradient>
        </defs>

        <rect width="1440" height="620" fill="url(#sky)" />

        {/* Warm moon and ambient wash */}
        <circle cx="1120" cy="132" r="180" fill="url(#moonGlow)" />
        <circle cx="1120" cy="132" r="30" fill="#f3dc9c" opacity="0.85" />

        {/* Constellation of service nodes: reads as a system, not decoration. */}
        <g stroke="#5eead4" strokeOpacity="0.26" strokeWidth="1" fill="none">
          <path d="M180 120 L300 78 L410 140 L520 96 L640 168" />
          <path d="M300 78 L330 188 L520 96" />
          <path d="M640 168 L760 108 L880 166" />
          <path d="M410 140 L470 226 L330 188" />
        </g>
        <g fill="#e9c46a">
          {[
            [180, 120], [300, 78], [410, 140], [520, 96], [640, 168],
            [760, 108], [880, 166], [330, 188], [470, 226],
          ].map(([cx, cy], i) => (
            <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={i % 3 === 0 ? 2.6 : 1.7} opacity={i % 3 === 0 ? 0.9 : 0.55} />
          ))}
        </g>

        {/* Ridge layers */}
        <path
          d="M0 430 L140 352 L252 404 L372 292 L488 384 L604 318 L726 408 L842 330 L960 400 L1090 322 L1208 396 L1320 348 L1440 412 L1440 620 L0 620 Z"
          fill="url(#ridgeBack)"
        />
        <path
          d="M0 500 L120 440 L244 492 L360 414 L470 486 L590 430 L704 504 L828 438 L950 502 L1074 442 L1198 506 L1318 452 L1440 510 L1440 620 L0 620 Z"
          fill="url(#ridgeMid)"
        />
        <path
          d="M0 566 L150 512 L286 556 L420 504 L548 560 L690 512 L820 566 L958 516 L1090 562 L1226 518 L1350 560 L1440 536 L1440 620 L0 620 Z"
          fill="url(#ridgeFront)"
        />

        {/* Fog band */}
        <rect x="0" y="470" width="1440" height="90" fill="url(#fog)" />
      </svg>

      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(7,17,15,0.86)_0%,rgba(7,17,15,0.5)_48%,rgba(7,17,15,0.2)_100%)]" />
      <div className="blueprint-grid absolute inset-0 opacity-40" />
    </div>
  );
}

export function ProjectHub() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [showNewModal, setShowNewModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const [manualName, setManualName] = useState('');
  const [manualPath, setManualPath] = useState('');
  const [pathHint, setPathHint] = useState('');
  const [submitError, setSubmitError] = useState('');

  const isStatic = sessionStorage.getItem('isStaticMode') === 'true';
  const staticProjects = useMemo<Project[]>(() => {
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

  const { data: projects = [], isLoading, error, refetch } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: async () => api.getProjects(),
    refetchInterval: 5000,
    enabled: !isStatic,
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteProject,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });

  const renameMutation = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => api.updateProject(id, { name }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });

  const reanalyzeMutation = useMutation({
    mutationFn: (id: string) => api.startAnalysis(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });

  const handleRename = (project: Project, event: React.MouseEvent) => {
    event.stopPropagation();
    const next = window.prompt(t.get('projectHub.renamePrompt', 'Nuevo nombre del proyecto:'), project.name);
    if (next && next.trim() && next.trim() !== project.name) {
      renameMutation.mutate({ id: project.id, name: next.trim() });
    }
  };

  const handleReanalyze = (id: string, event: React.MouseEvent) => {
    event.stopPropagation();
    reanalyzeMutation.mutate(id);
  };

  // PROD-02: first-run funnel is local-only (started → completed stamps).
  useEffect(() => {
    onboardingStartedAt();
  }, []);

  useEffect(() => {
    if (!showNewModal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowNewModal(false);
    };
    document.addEventListener('keydown', onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [showNewModal]);

  const handleDelete = (id: string, event: React.MouseEvent) => {
    event.stopPropagation();
    if (confirm(t.get('projectHub.confirmDelete'))) {
      deleteMutation.mutate(id);
    }
  };

  const handleOpenProject = (id: string) => {
    sessionStorage.setItem('lastProject', id);
    navigate(`/project/${id}`);
  };

  const allProjects = isStatic ? staticProjects : projects.filter((p) => p.id !== 'no-project');

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return allProjects;
    return allProjects.filter((p) => {
      const nameMatch = (p.name || '').toLowerCase().includes(query);
      const pathMatch = (p.path || '').toLowerCase().includes(query);
      return nameMatch || pathMatch;
    });
  }, [allProjects, searchQuery]);

  const kpiStats = useMemo(() => {
    const numeric = (value: unknown) => {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : 0;
    };
    const totalProjects = allProjects.length;
    const totalClasses = allProjects.reduce((sum, p: Project) => sum + numeric(p.classes_count), 0);
    const totalRisks = allProjects.reduce((sum, p: Project) => sum + numeric(p.smells_count), 0);
    const scored = allProjects.filter(
      (p: Project) => p.score !== null && p.score !== undefined && Number.isFinite(Number(p.score)),
    );
    const avgHealth =
      scored.length > 0
        ? Math.round(scored.reduce((sum, p: Project) => sum + Number(p.score), 0) / scored.length)
        : null;
    return { totalProjects, totalClasses, totalRisks, avgHealth };
  }, [allProjects]);

  const handleImportSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const name = manualName.trim();
    const path = manualPath.trim();
    if (!name || !path || isStatic) return;

    setSubmitError('');
    try {
      await api.createProject({ name, path });
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowNewModal(false);
      setManualName('');
      setManualPath('');
      setPathHint('');
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : t.get('projectHub.submitError'));
    }
  };

  const healthTone: 'neutral' | 'emerald' | 'gold' | 'coral' =
    kpiStats.avgHealth === null ? 'neutral' : kpiStats.avgHealth >= 80 ? 'emerald' : kpiStats.avgHealth >= 60 ? 'gold' : 'coral';

  return (
    <WorkspaceLayout>
      <div className="space-y-10">
        {/* ---------------------------------------------------------------- */}
        {/* Welcome / project entry                                          */}
        {/* ---------------------------------------------------------------- */}
        <section className="relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border)]">
          <WelcomeBackdrop />

          <div className="relative z-10 grid gap-8 px-5 py-10 sm:px-8 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(320px,420px)] lg:items-center lg:px-12 lg:py-16">
            <div className="max-w-2xl">
              <p className="eyebrow text-[var(--primary)]">Architecture Intelligence</p>
              <h1 className="display-serif mt-3 text-4xl text-[#f7f4ee] sm:text-5xl lg:text-[3.4rem]">
                {t.get('projectHub.heroTitleLine1')}
                <br />
                {t.get('projectHub.heroTitleLine2')}
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#c9d6d1] sm:text-base">
                {t.get('projectHub.heroBody')}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                {!isStatic && (
                  <button type="button" onClick={() => setShowNewModal(true)} className="btn-primary">
                    <Plus size={16} aria-hidden="true" />
                    {t.get('projectHub.importProject')}
                  </button>
                )}
                <a href="#projects" className="btn-secondary">
                  {t.get('projectHub.viewProjects')}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-[#a9bab4]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#5eead4]" aria-hidden="true" />
                  {t.get('projectHub.localAnalysis')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#e9c46a]" aria-hidden="true" />
                  {t.get('projectHub.noMandatoryAI')}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#f9a8d4]" aria-hidden="true" />
                  {t.get('projectHub.pdfReports')}
                </span>
              </div>
            </div>

            <GlassPanel
              className="p-5 sm:p-6"
              style={{
                background: 'rgb(9 24 26 / 0.62)',
                borderColor: 'rgb(247 244 238 / 0.18)',
                boxShadow: '0 24px 80px rgb(0 0 0 / 0.45), 0 1px 0 rgb(255 255 255 / 0.08) inset',
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="eyebrow text-[#a9bab4]">{t.get('projectHub.workspaceStatus')}</p>
                <StatusPill tone={healthTone} dot>
                  {kpiStats.avgHealth === null ? t.get('projectHub.noData') : `${kpiStats.avgHealth}/100`}
                </StatusPill>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-3">
                <div>
                  <p className="display-serif text-3xl text-[#f7f4ee]">{kpiStats.totalProjects}</p>
                  <p className="mt-1 text-[10px] font-medium tracking-[0.01em] text-[#8fa19c]">{t.get('projectHub.projects')}</p>
                </div>
                <div>
                  <p className="display-serif text-3xl text-[#f7f4ee]">{kpiStats.totalClasses}</p>
                  <p className="mt-1 text-[10px] font-medium tracking-[0.01em] text-[#8fa19c]">{t.get('projectHub.classes')}</p>
                </div>
                <div>
                  <p className="display-serif text-3xl text-[#f7f4ee]">{kpiStats.totalRisks}</p>
                  <p className="mt-1 text-[10px] font-medium tracking-[0.01em] text-[#8fa19c]">{t.get('projectHub.risks')}</p>
                </div>
              </div>

              <div className="mt-5 h-px w-full bg-white/10" role="presentation" />

              <div className="mt-5 space-y-3">
                {[
                  { icon: Boxes, label: t.get('projectHub.capabilityStructure') },
                  { icon: ShieldAlert, label: t.get('projectHub.capabilityFindings') },
                  { icon: Sparkles, label: t.get('projectHub.capabilityReports') },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex items-start gap-2.5 text-[11px] leading-relaxed text-[#c9d6d1]">
                      <Icon size={14} className="mt-0.5 flex-shrink-0 text-[#e9c46a]" aria-hidden="true" />
                      <span>{item.label}</span>
                    </div>
                  );
                })}
              </div>
            </GlassPanel>
          </div>
        </section>

        {error && !isStatic && (
          <ErrorState
            title={t.get('projectHub.connectionError')}
            description={error.message}
            onRetry={() => refetch()}
          />
        )}

        {/* ---------------------------------------------------------------- */}
        {/* Real workspace metrics                                           */}
        {/* ---------------------------------------------------------------- */}
        <section aria-label={t.get('projectHub.summaryAria')} className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: t.get('projectHub.projects'), value: kpiStats.totalProjects, icon: FolderGit2, tone: 'gold' as const },
            { label: t.get('projectHub.classesAnalyzed'), value: kpiStats.totalClasses, icon: Boxes, tone: 'teal' as const },
            { label: t.get('projectHub.risksDetected'), value: kpiStats.totalRisks, icon: ShieldAlert, tone: 'coral' as const },
            {
              label: t.get('projectHub.avgHealth'),
              value: kpiStats.avgHealth === null ? '—' : `${kpiStats.avgHealth}%`,
              icon: Activity,
              tone: healthTone,
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <PremiumCard key={stat.label} className="flex items-start justify-between gap-3 p-4 sm:p-5">
                <div className="min-w-0">
                  <p className="eyebrow truncate">{stat.label}</p>
                  <p
                    className="mt-2 text-2xl font-semibold tabular-nums tracking-tight sm:text-3xl"
                    style={{
                      color:
                        stat.tone === 'gold'
                          ? 'var(--gold)'
                          : stat.tone === 'teal'
                            ? 'var(--teal)'
                            : stat.tone === 'coral'
                              ? 'var(--coral)'
                              : stat.tone === 'emerald'
                                ? 'var(--emerald)'
                                : 'var(--foreground)',
                    }}
                  >
                    {stat.value}
                  </p>
                </div>
                <span
                  className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-muted)]"
                  style={{ color: `var(--${stat.tone === 'gold' ? 'gold' : stat.tone})` }}
                >
                  <Icon size={16} aria-hidden="true" />
                </span>
              </PremiumCard>
            );
          })}
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* Projects                                                         */}
        {/* ---------------------------------------------------------------- */}
        <section id="projects" className="scroll-mt-24 space-y-5">
          <PageHeader
            eyebrow={t.get('projectHub.projectsEyebrow')}
            title={t.get('projectHub.projectsTitle')}
            description={t.get('projectHub.projectsDescription')}
            actions={
              <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
                <div className="relative">
                  <Search
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--faint-foreground)]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.get('projectHub.searchPlaceholder')}
                    aria-label={t.get('projectHub.searchAria')}
                    className="input-field w-full py-2 pl-9 pr-3 text-xs sm:w-64"
                  />
                </div>
                {!isStatic && (
                  <button type="button" onClick={() => setShowNewModal(true)} className="btn-primary px-4 py-2 text-xs">
                    <Plus size={14} aria-hidden="true" />
                    {t.get('projectHub.import')}
                  </button>
                )}
              </div>
            }
          />

          <SectionHeader
            title={t.get('projectHub.importedTitle')}
            description={t.replace(t.get('projectHub.importedCount'), {
              shown: filteredProjects.length,
              total: allProjects.length,
            })}
          />

          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-live="polite">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="skeleton h-[212px]" />
              ))}
              <span className="sr-only">{t.get('projectHub.loadingProjects')}</span>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="space-y-6">
              {!isStatic && !searchQuery && !onboardingCompletedAt() ? (
                <OnboardingGuide
                  hasProject={false}
                  hasSnapshot={false}
                  onAddProject={() => setShowNewModal(true)}
                  onCompleted={() => markOnboardingCompleted()}
                />
              ) : null}
              <EmptyState
              title={
                searchQuery
                  ? t.get('projectHub.noMatchesTitle')
                  : t.get('projectHub.emptyTitle')
              }
              description={
                searchQuery
                  ? t.get('projectHub.noMatchesHint')
                  : isStatic
                    ? t.get('projectHub.emptyStaticHint')
                    : t.get('projectHub.emptyHint')
              }
              action={
                !isStatic && !searchQuery ? (
                  <button type="button" onClick={() => setShowNewModal(true)} className="btn-primary px-4 py-2 text-xs">
                    <Plus size={14} aria-hidden="true" />
                    {t.get('projectHub.importProject')}
                  </button>
                ) : undefined
              }
            />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {!isStatic && (
                <button
                  type="button"
                  onClick={() => setShowNewModal(true)}
                  className="group flex min-h-[212px] flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-[var(--border)] bg-[var(--surface)] p-6 text-center transition-colors hover:border-[var(--primary)]"
                >
                  <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--primary)] transition-transform ">
                    <Plus size={18} aria-hidden="true" />
                  </span>
                  <span className="text-sm font-semibold text-[var(--foreground)]">{t.get('projectHub.importProject')}</span>
                  <span className="mt-1 max-w-[210px] text-xs leading-relaxed text-[var(--muted-foreground)]">
                    {t.get('projectHub.importHint')}
                  </span>
                </button>
              )}

              {filteredProjects.map((project: Project) => {
                const hasAnalysis = project.has_model !== false;
                const scoreValue = Number(project.score);
                const hasScore = hasAnalysis && Number.isFinite(scoreValue);
                const score = hasScore ? Math.round(scoreValue) : null;
                const smellsValue = Number(project.smells_count);
                const smellsCount = hasAnalysis && Number.isFinite(smellsValue) ? Math.round(smellsValue) : null;
                const classesValue = Number(project.classes_count);
                const classesCount = hasAnalysis && Number.isFinite(classesValue) ? Math.round(classesValue) : null;
                const healthColor =
                  score === null ? 'var(--muted-foreground)' : score >= 85 ? 'var(--emerald)' : score >= 70 ? 'var(--gold)' : 'var(--coral)';

                return (
                  <PremiumCard
                    key={project.id}
                    as="article"
                    interactive
                    className="flex min-h-[212px] cursor-pointer flex-col justify-between gap-4 p-5"
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => handleOpenProject(project.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleOpenProject(project.id);
                        }
                      }}
                      className="flex h-full flex-col justify-between gap-4 rounded-lg focus-visible:outline-none"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--teal)]">
                            <FolderGit2 size={17} aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <h3 className="truncate text-sm font-semibold text-[var(--foreground)]">{project.name}</h3>
                            <p className="mt-0.5 truncate text-[11px] text-[var(--muted-foreground)]" title={project.path}>
                              {project.path || t.get('projectHub.pathMissing')}
                            </p>
                          </div>
                        </div>
                        {!isStatic && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={(e) => handleReanalyze(project.id, e)}
                              className="rounded p-1 text-[var(--faint-foreground)] transition-colors hover:text-[var(--primary)]"
                              aria-label={t.get('topbar.analyze')}
                              title={t.get('topbar.runAnalysisTitle')}
                            >
                              <Play size={13} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleRename(project, e)}
                              className="rounded p-1 text-[var(--faint-foreground)] transition-colors hover:text-[var(--foreground)]"
                              aria-label={t.get('projectHub.renameAria', `Rename ${project.name}`)}
                              title={t.get('projectHub.renameTitle', 'Rename')}
                            >
                              <Pencil size={13} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => handleDelete(project.id, e)}
                              className="rounded p-1 text-[var(--faint-foreground)] transition-colors hover:text-[var(--coral)]"
                              aria-label={t.replace(t.get('projectHub.deleteAria'), { name: project.name })}
                              title={t.get('projectHub.deleteTitle')}
                            >
                              <X size={14} aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { label: t.get('projectHub.health'), value: score === null ? '—' : `${score}%`, color: healthColor },
                          { label: t.get('projectHub.risks'), value: smellsCount ?? '—', color: 'var(--coral)' },
                          { label: t.get('projectHub.classes'), value: classesCount ?? '—', color: 'var(--teal)' },
                        ].map((metric) => (
                          <div
                            key={metric.label}
                            className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-2 text-center"
                          >
                            <p className="text-sm font-semibold tabular-nums" style={{ color: metric.color }}>
                              {metric.value}
                            </p>
                            <p className="mt-0.5 text-[9px] font-medium tracking-[0.01em] text-[var(--faint-foreground)]">
                              {metric.label}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center justify-between border-t border-[var(--border)] pt-3">
                        <span className="flex items-center gap-1.5 text-[10px] text-[var(--muted-foreground)]">
                          <span className="h-1.5 w-1.5 rounded-full" style={{ background: healthColor }} aria-hidden="true" />
                          {project.language || t.get('projectHub.languageMissing')}
                          <span aria-hidden="true">·</span>
                          {project.last_analysis_at
                            ? new Date(project.last_analysis_at).toLocaleDateString()
                            : t.get('projectHub.noAnalysis')}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[var(--primary)]">
                          {t.get('projectHub.open')}
                          <ArrowUpRight size={12} aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </PremiumCard>
                );
              })}
            </div>
          )}
        </section>

        {/* ---------------------------------------------------------------- */}
        {/* How the product works — real capabilities only                    */}
        {/* ---------------------------------------------------------------- */}
        <section aria-label={t.get('projectHub.howItWorksAria')} className="grid gap-4 md:grid-cols-3">
          {[
            {
              step: '01',
              title: t.get('projectHub.stepAnalyzeTitle'),
              body: t.get('projectHub.stepAnalyzeBody'),
            },
            {
              step: '02',
              title: t.get('projectHub.stepUnderstandTitle'),
              body: t.get('projectHub.stepUnderstandBody'),
            },
            {
              step: '03',
              title: t.get('projectHub.stepDocumentTitle'),
              body: t.get('projectHub.stepDocumentBody'),
            },
          ].map((item) => (
            <PremiumCard key={item.step} flat className="p-5">
              <p className="display-serif text-2xl text-[var(--primary)]">{item.step}</p>
              <h3 className="mt-2 text-sm font-semibold text-[var(--foreground)]">{item.title}</h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted-foreground)]">{item.body}</p>
            </PremiumCard>
          ))}
        </section>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Import dialog                                                      */}
      {/* ------------------------------------------------------------------ */}
      {showNewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgb(0 0 0 / 0.62)', backdropFilter: 'blur(6px)' }}
          onClick={() => setShowNewModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="import-project-title"
            className="relative w-full max-w-md rounded-[var(--radius-lg)] border border-[var(--border)] p-6 shadow-2xl"
            style={{ background: 'var(--surface-elevated)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setShowNewModal(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
              aria-label={t.get('projectHub.close')}
            >
              <X size={15} aria-hidden="true" />
            </button>

            <p className="eyebrow">{t.get('projectHub.newProject')}</p>
            <h2 id="import-project-title" className="mt-1 text-lg font-semibold text-[var(--foreground)]">
              {t.get('projectHub.dialogTitle')}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
              {t.get('projectHub.dialogBody')}
            </p>

            <form onSubmit={handleImportSubmit} className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="project-name" className="text-[11px] font-semibold tracking-[0.01em] text-[var(--muted-foreground)]">
                  {t.get('projectHub.nameLabel')}
                </label>
                <input
                  id="project-name"
                  type="text"
                  required
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder={t.get('projectHub.namePlaceholder')}
                  className="input-field text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="project-path" className="text-[11px] font-semibold tracking-[0.01em] text-[var(--muted-foreground)]">
                  {t.get('projectHub.pathLabel')}
                </label>
                <div className="flex gap-2">
                  <input
                    id="project-path"
                    type="text"
                    required
                    value={manualPath}
                    onChange={(e) => {
                      setManualPath(e.target.value);
                      if (pathHint) setPathHint('');
                    }}
                    placeholder={t.get('projectHub.pathPlaceholder')}
                    className="input-field text-xs"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const picker = (window as Window & { showDirectoryPicker?: () => Promise<{ name: string }> }).showDirectoryPicker;
                        if (!picker) throw new Error('Directory picker unavailable');
                        const dirHandle = await picker();
                        if (!manualName) setManualName(dirHandle.name);
                        if (!manualPath) {
                          setManualPath('');
                          setPathHint(t.get('projectHub.pickerHint'));
                        }
                      } catch {
                        /* picker cancelled */
                      }
                    }}
                    className="flex flex-shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)]"
                    title={t.get('projectHub.pickerTitle')}
                    aria-label={t.get('projectHub.pickerAria')}
                  >
                    <FolderGit2 size={16} aria-hidden="true" />
                  </button>
                </div>
                {pathHint && <p className="text-[10px] text-[var(--gold)]">{pathHint}</p>}
              </div>

              {submitError && (
                <p
                  className="rounded-lg border px-3 py-2 text-[11px] text-[var(--coral)]"
                  role="alert"
                  style={{
                    borderColor: 'color-mix(in oklch, var(--coral) 28%, transparent)',
                    background: 'color-mix(in oklch, var(--coral) 10%, transparent)',
                  }}
                >
                  {submitError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="btn-ghost px-4 py-2 text-xs"
                >
                  {t.get('projectHub.cancel')}
                </button>
                <button type="submit" className="btn-primary px-5 py-2 text-xs">
                  {t.get('projectHub.create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </WorkspaceLayout>
  );
}
