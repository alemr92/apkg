import { useEffect, useState, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api, type Project } from '@/lib/api';
import { useDashboardStore } from '@/state/dashboardStore';
import { FolderGit2, Plus, Search, X } from 'lucide-react';
import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout';
import { ProjectCard } from '@/components/projects/ProjectCard';
import { useTranslation } from '@/hooks/useTranslation';

/**
 * UX27-02: the project selector reuses the Hub's warm-glass card.
 * No per-card halos by index, no `any` in the map — language/state
 * filters mirror the Hub so both surfaces answer the same questions.
 */
export function ProjectsPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState('');
  const [analysisFilter, setAnalysisFilter] = useState<'' | 'with' | 'without'>('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [showImport, setShowImport] = useState(false);
  const [importUrl, setImportUrl] = useState('');
  const [importName, setImportName] = useState('');
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState('');
  const queryClient = useQueryClient();

  const isStatic = sessionStorage.getItem('isStaticMode') === 'true';
  const staticProjectsStr = sessionStorage.getItem('staticProjects');
  let staticProjects: Project[] = [];
  try {
    if (staticProjectsStr) {
      const parsed: unknown = JSON.parse(staticProjectsStr);
      staticProjects = Array.isArray(parsed) ? (parsed as Project[]) : [parsed as Project];
    }
  } catch {
    staticProjects = [];
  }
  // Static artifacts store the embedded project under `staticProject`; older
  // builds used `staticProjects`. Keep both readable so /projects is not empty.
  if (isStatic && staticProjects.length === 0) {
    try {
      const legacyProject = sessionStorage.getItem('staticProject');
      if (legacyProject) staticProjects = [JSON.parse(legacyProject) as Project];
    } catch {
      staticProjects = [];
    }
  }

  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: () => api.getProjects(),
    enabled: !isStatic,
  });

  // WS-13/I18N27-02: show the active workspace from the real registry and
  // feed the per-workspace locale. On any API failure nothing is shown
  // and the global locale keeps applying (never a fake workspace name).
  const { data: workspaces } = useQuery({
    queryKey: ['workspaces'],
    queryFn: () => api.getWorkspaces(),
    enabled: !isStatic,
    retry: false,
  });
  const activeWorkspace = workspaces?.find((w) => w.active) ?? null;
  const setActiveWorkspaceId = useDashboardStore((s) => s.setActiveWorkspaceId);
  useEffect(() => {
    setActiveWorkspaceId(activeWorkspace?.id ?? null);
  }, [activeWorkspace?.id, setActiveWorkspaceId]);

  const allProjects = isStatic ? staticProjects : projects.filter((p) => p.id !== 'no-project');

  const languagesPresent = useMemo(() => {
    const seen = new Set<string>();
    for (const p of allProjects) {
      const language = (p.language || '').trim();
      if (language) seen.add(language);
    }
    return [...seen].sort((a, b) => a.localeCompare(b));
  }, [allProjects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allProjects.filter((p) => {
      if (q) {
        const matches =
          (p.name || '').toLowerCase().includes(q) || (p.path || '').toLowerCase().includes(q);
        if (!matches) return false;
      }
      if (languageFilter && (p.language || '') !== languageFilter) return false;
      if (analysisFilter === 'with' && p.has_model === false) return false;
      if (analysisFilter === 'without' && p.has_model !== false) return false;
      return true;
    });
  }, [allProjects, searchQuery, languageFilter, analysisFilter]);

  const handleOpenProject = (id: string) => {
    sessionStorage.setItem('lastProject', id);
    navigate(`/project/${id}`);
  };

  const handleToggleSelected = (project: Project, selected: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (selected) next.add(project.id);
      else next.delete(project.id);
      return next;
    });
  };

  const handleAnalyzeSelected = async () => {
    if (selectedIds.size === 0) return;
    await api.analyzeProjectsBulk([...selectedIds]);
    setSelectedIds(new Set());
  };

  const handleImportFromUrl = async () => {
    const url = importUrl.trim();
    if (!url) {
      setImportError(t.get('projectsPage.importUrlRequired'));
      return;
    }
    setImporting(true);
    setImportError('');
    try {
      await api.importProjectFromUrl({ url, name: importName.trim() || undefined });
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
      setShowImport(false);
      setImportUrl('');
      setImportName('');
    } catch (err) {
      setImportError(err instanceof Error && err.message ? err.message : t.get('projectsPage.importFailed'));
    } finally {
      setImporting(false);
    }
  };

  const subtitle =
    allProjects.length === 0
      ? t.get('projectsPage.subtitleNone')
      : allProjects.length === 1
        ? t.get('projectsPage.subtitleOne')
        : t.replace(t.get('projectsPage.subtitle'), { count: allProjects.length });

  const emptyState = searchQuery || languageFilter || analysisFilter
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
            {activeWorkspace && (
              <p className="mt-1 text-xs font-semibold text-[var(--teal)]" role="status">
                {t.replace(t.get('projectsPage.activeWorkspace'), { name: activeWorkspace.name })}
              </p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.get('projectsPage.search')}
                aria-label={t.get('projectsPage.search')}
                className="input-field pl-10 pr-4 py-2 rounded-full text-xs font-semibold w-full sm:w-56 transition-all"
              />
            </div>
            <select
              value={languageFilter}
              onChange={(e) => setLanguageFilter(e.target.value)}
              aria-label={t.get('projectsPage.languageFilter')}
              className="input-field py-2 rounded-full text-xs sm:w-44"
            >
              <option value="">{t.get('projectsPage.allLanguages')}</option>
              {languagesPresent.map((language) => (
                <option key={language} value={language}>
                  {language}
                </option>
              ))}
            </select>
            <select
              value={analysisFilter}
              onChange={(e) => setAnalysisFilter(e.target.value as '' | 'with' | 'without')}
              aria-label={t.get('projectsPage.withAnalysis')}
              className="input-field py-2 rounded-full text-xs sm:w-44"
            >
              <option value="">{t.get('projectsPage.allLanguages')}</option>
              <option value="with">{t.get('projectsPage.withAnalysis')}</option>
              <option value="without">{t.get('projectsPage.withoutAnalysis')}</option>
            </select>
            {!isStatic && (
              <>
                <button type="button" onClick={() => navigate('/')} className="btn-primary rounded-full px-4 py-2 text-xs gap-1.5">
                  <Plus size={15} aria-hidden="true" />
                  <span>{t.get('projectsPage.import')}</span>
                </button>
                <button type="button" onClick={() => setShowImport(true)} className="btn-ghost rounded-full px-4 py-2 text-xs gap-1.5">
                  <span>{t.get('projectsPage.importFromUrl')}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {selectedIds.size > 0 && (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3" role="status">
            <span className="text-xs font-semibold text-[var(--foreground)]">
              {t.replace(t.get('projectsPage.selectedCount'), { count: selectedIds.size })}
            </span>
            <button type="button" onClick={handleAnalyzeSelected} className="btn-primary rounded-full px-4 py-2 text-xs">
              {t.get('projectsPage.analyzeSelected')}
            </button>
            <button type="button" onClick={() => setSelectedIds(new Set())} className="btn-ghost rounded-full px-4 py-2 text-xs">
              {t.get('projectsPage.clearSelection')}
            </button>
          </div>
        )}

        {/* Project Grid */}
        {filteredProjects.length === 0 ? (
          <div
            className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-6 py-16 text-center"
            role="status"
          >
            <FolderGit2 size={28} className="mx-auto text-[var(--muted-foreground)]" aria-hidden="true" />
            <p className="mt-4 text-sm font-bold text-[var(--foreground)]">{emptyState.title}</p>
            <p className="mt-1 text-xs text-[var(--muted-foreground)]">{emptyState.hint}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onOpen={(p) => handleOpenProject(p.id)}
                missingLanguageLabel={t.get('projectsPage.unknownLanguage')}
                selected={selectedIds.has(project.id)}
                onToggleSelected={isStatic ? undefined : handleToggleSelected}
              />
            ))}
          </div>
        )}

        {showImport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true">
            <div className="w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-xl">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-base font-bold text-[var(--foreground)]">{t.get('projectsPage.importFromUrl')}</h2>
                <button type="button" onClick={() => setShowImport(false)} aria-label={t.get('projectsPage.close')} className="text-[var(--muted-foreground)]">
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
              <label className="mt-4 block text-xs font-semibold text-[var(--foreground)]" htmlFor="import-url">
                {t.get('projectsPage.importUrlLabel')}
              </label>
              <input
                id="import-url"
                type="url"
                value={importUrl}
                onChange={(e) => setImportUrl(e.target.value)}
                placeholder="https://github.com/acme/demo.git"
                className="input-field mt-1 w-full rounded-xl px-3 py-2 text-sm"
              />
              <p className="mt-1 text-[11px] text-[var(--muted-foreground)]">{t.get('projectsPage.importUrlHint')}</p>
              <label className="mt-3 block text-xs font-semibold text-[var(--foreground)]" htmlFor="import-name">
                {t.get('projectsPage.importNameOptional')}
              </label>
              <input
                id="import-name"
                type="text"
                value={importName}
                onChange={(e) => setImportName(e.target.value)}
                className="input-field mt-1 w-full rounded-xl px-3 py-2 text-sm"
              />
              {importError && (
                <p className="mt-3 text-xs font-semibold text-red-600" role="alert">{importError}</p>
              )}
              <div className="mt-5 flex justify-end gap-2">
                <button type="button" onClick={() => setShowImport(false)} className="btn-ghost rounded-full px-4 py-2 text-xs">
                  {t.get('projectsPage.close')}
                </button>
                <button type="button" onClick={handleImportFromUrl} disabled={importing} className="btn-primary rounded-full px-4 py-2 text-xs disabled:opacity-60">
                  {importing ? t.get('projectsPage.importing') : t.get('projectsPage.importFromUrl')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </WorkspaceLayout>
  );
}
