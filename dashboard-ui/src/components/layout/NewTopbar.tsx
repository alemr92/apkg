import { useState, useEffect, useCallback } from 'react';
import { useDashboardStore } from '@/state/dashboardStore';
import { useTranslation } from '@/hooks/useTranslation';
import { Search, Play } from 'lucide-react';
import { useSearchStore } from '@/state/searchStore';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useNavigate, useParams } from 'react-router-dom';

interface NewTopbarProps {
  git?: Record<string, any> | null;
  model?: Record<string, any> | null;
  onToggleSidebar?: () => void;
  onRunAnalysis?: () => void;
  analysisStatus?: string;
}

export function NewTopbar({ git, model, onToggleSidebar, onRunAnalysis, analysisStatus }: NewTopbarProps) {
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
  const [hasNotifications, setHasNotifications] = useState(true);

  const { projectId, '*': section } = useParams();

  const handleAnalyze = useCallback(async () => {
    if (onRunAnalysis) {
      onRunAnalysis();
    }
  }, [onRunAnalysis]);

  const isStatic = sessionStorage.getItem('isStaticMode') === 'true';
  
  // Read all static projects from sessionStorage
  const staticProjectsList = (() => {
    try {
      const staticProjectsStr = sessionStorage.getItem('staticProjects');
      if (staticProjectsStr) {
        const parsed = JSON.parse(staticProjectsStr);
        if (Array.isArray(parsed)) return parsed;
        return [parsed];
      }
    } catch (e) {}
    try {
      const legacyProj = sessionStorage.getItem('staticProject');
      if (legacyProj) return [JSON.parse(legacyProj)];
    } catch (e) {}
    return [];
  })();

  const { data: projects = [] } = useQuery({
    queryKey: ['projects'],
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
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
  };

  const isDark = theme === 'dark';
  const analysisDate = git?.latest_commit?.date
    ? new Date(git.latest_commit.date).toLocaleDateString()
    : '22 May 2026';

  const currentProject = allProjects.find((p: any) => p.id === projectId);
  const projectName = currentProject?.name || model?.metadata?.project_name || model?.project_name || 'APKG Project';
  const version = model?.metadata?.version || model?.summary?.archScore?.grade || '-';
  const currentBranch = git?.current_branch || model?.git?.current_branch || 'develop';

  const filteredProjects = allProjects.filter((p: any) =>
    (p.name || p.project_name || '').toLowerCase().includes(projectSearchQuery.toLowerCase())
  );

  return (
    <header
      className="flex h-16 items-center justify-between gap-2 sm:gap-4 px-3 sm:px-5 border-b sticky top-0 z-40 min-w-0"
      style={{
        background: 'color-mix(in oklch, var(--surface) 90%, transparent)',
        borderColor: 'var(--border)',
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
        boxShadow: scrolled ? 'var(--shadow-card)' : 'none',
      }}
    >
      {/* Left section: Hamburger (mobile), Logo, and Project Selector */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={() => { onToggleSidebar?.(); setMobileSidebarOpen(true); }}
          className="flex md:hidden items-center justify-center w-9 h-9 rounded-lg"
          style={{ color: 'var(--muted-foreground)' }}
          aria-label="Toggle sidebar"
        >
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5} className="w-5 h-5">
            <path d="M3 12h18M3 6h18M3 18h18" />
          </svg>
        </button>

        {/* Project Breadcrumb */}
        <div className="flex items-center text-xs font-semibold min-w-0">
          <button 
            type="button"
            onClick={() => navigate('/')}
            className="hidden sm:inline-flex text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
          >
            Workspace
          </button>
          
          <span className="hidden sm:inline mx-2 text-[var(--muted-foreground)] opacity-50">/</span>
          
          <div className="relative z-50 min-w-0">
            <button 
              type="button"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              aria-haspopup="menu"
              aria-expanded={dropdownOpen}
              aria-label={`Project: ${projectName}`}
              className="flex items-center gap-1.5 px-2 py-1 rounded bg-[var(--surface-muted)] text-[var(--foreground)] hover:bg-[var(--surface)] border border-transparent hover:border-[var(--border)] transition-all max-w-[42vw] sm:max-w-[200px] min-w-0"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-[var(--violet-solid)] shrink-0" />
              <span className="truncate max-w-[110px] sm:max-w-[150px]" title={projectName}>{projectName}</span>
              <svg aria-hidden="true" className="w-3 h-3 text-[var(--muted-foreground)] ml-1 shrink-0 transition-transform" style={{ transform: dropdownOpen ? 'rotate(180deg)' : 'none' }} fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </button>

            {dropdownOpen && (
              <>
                <div className="fixed inset-0 z-40 cursor-default" onClick={() => setDropdownOpen(false)} />
                <div className="absolute left-0 mt-2 w-64 rounded-xl border shadow-xl p-2.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                  style={{
                    background: 'var(--surface)',
                    borderColor: 'var(--border)',
                    boxShadow: 'var(--shadow-card)',
                  }}
                >
                  <div className="text-[9px] font-bold text-[var(--muted-foreground)] uppercase px-2.5 py-1.5">
                    {t.get('sidebar.projects', 'Projects')}
                  </div>
                  <div className="px-2 py-1.5">
                    <input
                      type="text"
                      placeholder="Buscar proyecto..."
                      value={projectSearchQuery}
                      onChange={(e) => setProjectSearchQuery(e.target.value)}
                      className="w-full px-2 py-1 rounded-md text-[11px] outline-none border border-border/60 bg-[var(--surface-muted)] focus:border-[var(--violet)] transition-colors text-[var(--foreground)]"
                    />
                  </div>
                  <div className="max-h-60 overflow-y-auto space-y-0.5">
                    {filteredProjects.map((p: any) => {
                      const isCurrent = p.id === projectId || p.id === model?.project_name || p.name === projectName;
                      return (
                        <button
                          key={p.id}
                          onClick={() => {
                            navigate(`/project/${p.id}/snapshot/latest/${section || 'overview'}`);
                            setDropdownOpen(false);
                            setProjectSearchQuery('');
                          }}
                          className="flex w-full items-center justify-between px-2.5 py-2 rounded-lg text-xs font-semibold text-left transition-colors hover:bg-[var(--surface-muted)]"
                          style={{
                            color: isCurrent ? 'var(--violet)' : 'var(--foreground)',
                          }}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <div className="w-1.5 h-1.5 rounded-full" style={{ background: isCurrent ? 'var(--violet)' : 'var(--muted-foreground)' }} />
                            <span className="truncate">{p.name || p.project_name}</span>
                          </div>
                          {p.language && (
                            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--muted-foreground)]">
                              {p.language}
                            </span>
                          )}
                        </button>
                      );
                    })}
                    {filteredProjects.length === 0 && (
                      <div className="text-[11px] text-[var(--muted-foreground)] text-center py-3">
                        No se encontraron proyectos
                      </div>
                    )}
                  </div>
                  <div className="border-t my-1.5" style={{ borderColor: 'var(--border)' }} />
                  <button
                    onClick={() => {
                      sessionStorage.setItem('openNewProjectModal', 'true');
                      navigate('/');
                      setDropdownOpen(false);
                    }}
                    className="flex w-full items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-semibold text-[var(--violet)] transition-colors hover:bg-violet-50 dark:hover:bg-violet-950/20"
                  >
                    <span className="text-base font-normal">+</span>
                    <span>{t.get('sidebar.newProject', 'Register New Project')}</span>
                  </button>
                </div>
              </>
            )}
          </div>

          <span className="hidden md:inline mx-2 text-[var(--muted-foreground)] opacity-50">/</span>

          <div className="hidden md:flex items-center gap-1.5 text-[var(--muted-foreground)] min-w-0">
            <span className="truncate max-w-[100px]">Snapshot {version}</span>
          </div>
        </div>

        {currentBranch && (
          <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-mono font-bold"
            style={{
              background: 'color-mix(in oklch, var(--teal) 10%, transparent)',
              color: 'var(--teal)',
              borderColor: 'color-mix(in oklch, var(--teal) 25%, transparent)',
            }}>
            <svg fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" className="w-3.5 h-3.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 19.5a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm0-12a1.5 1.5 0 110-3 1.5 1.5 0 010 3zm6 6a1.5 1.5 0 110-3 1.5 1.5 0 010 3z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 5.25v10.5m0-10.5A3.75 3.75 0 0115.75 9H18" />
            </svg>
            <span>{currentBranch}</span>
          </div>
        )}
        <button
          onClick={handleAnalyze}
          disabled={!projectId || analysisStatus === 'running'}
          className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-all hover:brightness-110 disabled:opacity-40 ${analysisStatus === 'running' ? 'animate-pulse' : ''}`}
          style={{
            background: analysisStatus === 'running' 
              ? 'color-mix(in oklch, var(--violet) 20%, transparent)' 
              : 'color-mix(in oklch, var(--violet) 12%, transparent)',
            color: 'var(--violet)',
            borderColor: 'color-mix(in oklch, var(--violet) 25%, transparent)',
          }}
          title="Run architecture analysis"
        >
          {analysisStatus === 'running' ? (
            <span className="w-3 h-3 border-[1.5px] border-[var(--violet)] border-t-transparent rounded-full animate-spin shrink-0" />
          ) : (
            <Play size={11} fill="currentColor" />
          )}
          <span>{analysisStatus === 'running' ? 'Analizando...' : 'Analizar'}</span>
        </button>
      </div>

      {/* Center section: Search bar */}
      <div className="hidden lg:flex items-center justify-center flex-1 max-w-md">
        <button
          onClick={openSearch}
          className="flex items-center gap-2 h-9 px-3 rounded-lg text-sm w-full transition-colors hover:bg-[var(--surface-muted)] hover:border-[var(--border-strong)]"
          style={{
            background: 'var(--surface-muted)',
            color: 'var(--muted-foreground)',
            border: '1px solid var(--border)',
          }}
        >
          <Search size={14} className="flex-shrink-0" />
          <span className="flex-1 text-left text-xs font-semibold truncate">
            {t.get('common.searchPlaceholder', 'Search classes, services, endpoints, dependencies...')}
          </span>
          <kbd className="flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-medium"
            style={{ background: 'var(--surface)', color: 'var(--muted-foreground)', border: '1px solid var(--border)' }}>
            <span>⌘</span>K
          </kbd>
        </button>
      </div>


      {/* Right section: Status chips, lang selector, theme toggle, and profile */}
      <div className="flex items-center gap-1.5 sm:gap-3 flex-shrink-0">
        {/* Analysis status chip */}
        <div className="hidden xl:flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-bold border"
          style={{
            background: 'color-mix(in oklch, var(--emerald) 10%, transparent)',
            color: 'var(--emerald)',
            borderColor: 'color-mix(in oklch, var(--emerald) 20%, transparent)',
          }}>
          <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
          Analysis: {analysisDate}
        </div>

        {/* Language selector */}
        <button
          type="button"
          onClick={() => setLocale(locale === 'es' ? 'en' : 'es')}
          className="hidden sm:flex items-center justify-center w-9 h-9 rounded-lg font-extrabold text-xs hover:bg-[var(--surface-muted)] transition-colors border"
          aria-label={locale === 'es' ? 'Switch to English' : 'Cambiar a español'}
          style={{
            color: 'var(--foreground)',
            borderColor: 'var(--border)',
          }}
          title={locale === 'es' ? 'Switch to English' : 'Cambiar a Español'}
        >
          {locale === 'es' ? 'EN' : 'ES'}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              setHasNotifications(false); // Clear badge once clicked
            }}
            aria-expanded={notificationsOpen}
            className="relative flex items-center justify-center w-9 h-9 rounded-lg border hover:bg-[var(--surface-muted)] transition-colors"
            style={{ color: 'var(--foreground)', borderColor: 'var(--border)' }}
            aria-label="Notifications"
          >
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5} className="w-[18px] h-[18px]">
              <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
            </svg>
            {hasNotifications && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full animate-pulse" style={{ background: 'var(--coral)' }} />
            )}
          </button>

          {notificationsOpen && (
            <>
              <div className="fixed inset-0 z-40 cursor-default" onClick={() => setNotificationsOpen(false)} />
              <div className="absolute right-0 mt-2 w-80 rounded-xl border shadow-xl p-2.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                style={{
                  background: 'var(--surface)',
                  borderColor: 'var(--border)',
                  boxShadow: 'var(--shadow-card)',
                }}
              >
                <div className="flex items-center justify-between px-2.5 py-1.5 border-b mb-1.5" style={{ borderColor: 'var(--border)' }}>
                  <span className="text-[10px] font-bold text-[var(--foreground)] uppercase tracking-wider">
                    {t.get('topbar.notifications', 'Notifications')}
                  </span>
                  <button 
                    onClick={() => setHasNotifications(false)}
                    className="text-[9px] font-semibold text-[var(--violet)] hover:underline"
                  >
                    {t.get('topbar.markAsRead', 'Mark as read')}
                  </button>
                </div>
                <div className="max-h-60 overflow-y-auto space-y-1.5 scrollbar-hide">
                  <div className="text-xs text-center py-6" style={{ color: 'var(--muted-foreground)' }}>
                    No notifications
                  </div>
                </div>
                <div className="border-t mt-2 pt-1.5 text-center" style={{ borderColor: 'var(--border)' }}>
                  <button
                    onClick={() => {
                      const setActiveSection = useDashboardStore.getState().setActiveSection;
                      setActiveSection('risks');
                      setNotificationsOpen(false);
                    }}
                    className="text-[10px] font-bold text-[var(--violet)] hover:underline"
                  >
                    {t.get('topbar.viewAllRisks', 'View all risk alerts')}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Theme toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="flex items-center justify-center w-9 h-9 rounded-lg transition-all border hover:bg-[var(--surface-muted)]"
          style={{ color: 'var(--foreground)', borderColor: 'var(--border)' }}
          aria-label="Toggle theme"
        >
          <div className="transition-transform duration-500" style={{ transform: isDark ? 'rotate(0deg)' : 'rotate(360deg)' }}>
            {isDark ? (
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5} className="w-[18px] h-[18px]">
                <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
              </svg>
            ) : (
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5} className="w-[18px] h-[18px]">
                <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42M12 6a6 6 0 100 12 6 6 0 000-12z" />
              </svg>
            )}
          </div>
        </button>

        {/* Avatar */}
        <div
          className="flex items-center justify-center w-9 h-9 rounded-full text-xs font-bold shadow-sm"
          style={{ background: 'color-mix(in oklch, var(--violet) 15%, transparent)', color: 'var(--violet)' }}
        >
          ADM
        </div>
      </div>
    </header>
  );
}
