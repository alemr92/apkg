import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api, type Project } from '@/lib/api';
import { FolderGit2, ArrowUpRight, Plus, Search } from 'lucide-react';
import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout';
import { useTranslation } from '@/hooks/useTranslation';

export function ProjectsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');

  const isStatic = sessionStorage.getItem('isStaticMode') === 'true';
  const staticProjectsStr = sessionStorage.getItem('staticProjects');
  let staticProjects: Project[] = [];
  try {
    if (staticProjectsStr) {
      staticProjects = JSON.parse(staticProjectsStr);
      if (!Array.isArray(staticProjects)) staticProjects = [staticProjects];
    }
  } catch(e) {}
  // Static artifacts store the embedded project under `staticProject`; older
  // builds used `staticProjects`. Keep both readable so /projects is not empty.
  if (isStatic && staticProjects.length === 0) {
    try {
      const legacyProject = sessionStorage.getItem('staticProject');
      if (legacyProject) staticProjects = [JSON.parse(legacyProject)];
    } catch (e) {}
  }

  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: () => api.getProjects(),
    enabled: !isStatic,
  });

  const allProjects = isStatic ? staticProjects : projects.filter(p => p.id !== 'no-project');

  const filteredProjects = useMemo(() => {
    return allProjects.filter(p => {
      const q = searchQuery.toLowerCase();
      return (p.name || '').toLowerCase().includes(q) || (p.path || '').toLowerCase().includes(q);
    });
  }, [allProjects, searchQuery]);

  const handleOpenProject = (id: string) => {
    sessionStorage.setItem('lastProject', id);
    navigate(`/project/${id}`);
  };

  const cardAccents = [
    { text: 'var(--violet)' },
    { text: 'var(--sky)' },
    { text: 'var(--emerald)' },
    { text: 'var(--amber)' },
  ];

  const subtitle =
    allProjects.length === 0
      ? t.get('projectsPage.subtitleNone')
      : allProjects.length === 1
        ? t.get('projectsPage.subtitleOne')
        : t.replace(t.get('projectsPage.subtitle'), { count: allProjects.length });

  const emptyState = searchQuery
    ? { title: t.get('projectsPage.noMatchesTitle'), hint: t.get('projectsPage.noMatchesHint') }
    : { title: t.get('projectsPage.emptyTitle'), hint: t.get('projectsPage.emptyHint') };

  return (
    <WorkspaceLayout>
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[var(--foreground)]">
            {t.get('projectsPage.title')}
          </h1>
          <p className="text-sm text-[var(--muted-foreground)] mt-1">{subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.get('projectsPage.search')}
              aria-label={t.get('projectsPage.search')}
              className="pl-10 pr-4 py-2 rounded-full text-xs font-semibold outline-none border border-border/60 bg-transparent focus:border-[var(--violet)] w-full sm:w-56 transition-all"
            />
          </div>
          {!isStatic && (
            <button onClick={() => navigate('/')} className="btn-primary rounded-full px-4 py-2 text-xs gap-1.5">
              <Plus size={15} />
              <span>{t.get('projectsPage.import')}</span>
            </button>
          )}
        </div>
      </div>

      {/* Project Grid */}
      {filteredProjects.length === 0 ? (
        <div
          className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center"
          role="status"
        >
          <FolderGit2 size={28} className="mx-auto text-[var(--muted-foreground)]" />
          <p className="mt-4 text-sm font-bold text-[var(--foreground)]">{emptyState.title}</p>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">{emptyState.hint}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProjects.map((project: any, idx: number) => {
            const hasAnalysis = project.has_model !== false;
            const scoreValue = Number(project.score);
            const hasScore = hasAnalysis && Number.isFinite(scoreValue);
            const score = hasScore ? Math.round(scoreValue) : 0;
            const smellsValue = Number(project.smells_count);
            const smellsCount = hasAnalysis && Number.isFinite(smellsValue) ? Math.round(smellsValue) : null;
            const classesValue = Number(project.classes_count);
            const classesCount = hasAnalysis && Number.isFinite(classesValue) ? Math.round(classesValue) : null;
            const healthColor = !hasScore
              ? 'var(--muted-foreground)'
              : score >= 85 ? 'var(--emerald)' : score >= 70 ? 'var(--amber)' : 'var(--coral)';
            const accent = cardAccents[idx % cardAccents.length]!;

            return (
              <div
                key={project.id}
                onClick={() => handleOpenProject(project.id)}
                className="group relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col justify-between h-[220px] cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-transparent"
              >
                <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full blur-[64px] pointer-events-none opacity-30 group-hover:opacity-60 transition-opacity duration-500"
                  style={{ background: accent.text }} />
                <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full blur-[48px] pointer-events-none opacity-10 group-hover:opacity-30 transition-opacity duration-500"
                  style={{ background: accent.text }} />
                <div className="absolute inset-0 rounded-3xl border-2 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                  style={{ borderColor: accent.text }} />

                <div className="flex items-start justify-between gap-3 relative z-10">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="h-10 w-10 rounded-2xl flex items-center justify-center" style={{ backgroundColor: 'var(--surface-muted)' }}>
                      <FolderGit2 size={18} className="text-[var(--foreground)]" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm text-[var(--foreground)] truncate">{project.name}</h3>
                      <p className="text-[11px] text-[var(--muted-foreground)] truncate mt-0.5">{project.path || '—'}</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 relative z-10 my-4">
                  <div className="flex flex-col items-center justify-center rounded-2xl py-3"
                    style={{ background: `color-mix(in oklch, ${healthColor} 18%, transparent)`, border: `1px solid color-mix(in oklch, ${healthColor} 25%, transparent)` }}>
                    <span className="text-base font-bold" style={{ color: healthColor }}>{hasScore ? `${score}%` : '—'}</span>
                    <span className="text-[8px] uppercase tracking-widest font-semibold mt-1" style={{ color: healthColor }}>
                      {t.get('projectsPage.health')}
                    </span>
                  </div>
                  <div className="flex flex-col items-center justify-center rounded-2xl py-3"
                    style={{ background: `color-mix(in oklch, var(--coral) 15%, transparent)`, border: `1px solid color-mix(in oklch, var(--coral) 25%, transparent)` }}>
                    <span className="text-base font-bold" style={{ color: 'var(--coral)' }}>{smellsCount ?? '—'}</span>
                    <span className="text-[8px] uppercase tracking-widest font-semibold mt-1" style={{ color: 'var(--coral)' }}>
                      {t.get('projectsPage.risks')}
                    </span>
                  </div>
                  <div className="flex flex-col items-center justify-center rounded-2xl py-3"
                    style={{ background: `color-mix(in oklch, var(--primary) 15%, transparent)`, border: `1px solid color-mix(in oklch, var(--primary) 25%, transparent)` }}>
                    <span className="text-base font-bold" style={{ color: 'var(--primary)' }}>{classesCount ?? '—'}</span>
                    <span className="text-[8px] uppercase tracking-widest font-semibold mt-1" style={{ color: 'var(--primary)' }}>
                      {t.get('projectsPage.services')}
                    </span>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between relative z-10 border-t border-[var(--border)]/50 mt-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--muted-foreground)]">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent.text }} />
                    <span>{project.language || t.get('projectsPage.unknownLanguage')}</span>
                  </div>
                  <button className="px-4 py-1.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 bg-[var(--surface-muted)] text-[var(--foreground)] hover:bg-white/10">
                    <span>{t.get('projectsPage.open')}</span>
                    <ArrowUpRight size={12} strokeWidth={2.5} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
    </WorkspaceLayout>
  );
}
