import { useState, useEffect, useRef } from 'react';
import {
  Sun,
  Moon,
  LayoutDashboard,
  FolderGit2,
  Layers,
  FileText,
  Puzzle,
  Settings,
  ChevronDown,
  Activity,
} from 'lucide-react';
import { useDashboardStore } from '@/state/dashboardStore';
import { useTranslation } from '@/hooks/useTranslation';
import { useNavigate, useLocation } from 'react-router-dom';

interface WorkspaceLayoutProps {
  children: React.ReactNode;
}

const GLOBAL_TABS = [
  { id: '/', labelKey: 'workspaceLayout.home', icon: LayoutDashboard },
  { id: '/projects', labelKey: 'workspaceLayout.projects', icon: FolderGit2 },
  { id: '/portfolio', labelKey: 'workspaceLayout.portfolio', icon: Layers },
  { id: '/reports', labelKey: 'workspaceLayout.reports', icon: FileText },
  { id: '/integrations', labelKey: 'workspaceLayout.integrations', icon: Puzzle },
  { id: '/settings', labelKey: 'workspaceLayout.settings', icon: Settings },
];

function BrandMark() {
  return (
    <svg className="h-9 w-9 flex-shrink-0" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--surface-muted)" stroke="var(--border)" />
      <path d="M16 5.5L26.5 25h-6L16 14.9 11.5 25h-6L16 5.5z" fill="var(--primary)" />
      <path d="M16 16.2l4.7 8.8h-9.4l4.7-8.8z" fill="var(--accent)" fillOpacity="0.72" />
    </svg>
  );
}

export function WorkspaceLayout({ children }: WorkspaceLayoutProps) {
  const { t } = useTranslation();
  const theme = useDashboardStore((s) => s.theme);
  const setTheme = useDashboardStore((s) => s.setTheme);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const isDark = theme !== 'light';

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.classList.toggle('light', !isDark);
  }, [isDark]);

  const toggleTheme = () => {
    const next = isDark ? 'light' : 'dark';
    setTheme(next);
    document.documentElement.classList.toggle('dark', next === 'dark');
    document.documentElement.classList.toggle('light', next === 'light');
  };

  return (
    <div className="app-shell relative min-h-screen overflow-x-hidden">
      {/* Ambient light: two restrained gradients, no decorative card halos. */}
      <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div className="absolute -top-40 right-[-10%] h-[420px] w-[560px] rounded-full bg-[var(--teal)] opacity-[0.06] blur-[140px]" />
        <div className="absolute bottom-[-20%] left-[-10%] h-[420px] w-[520px] rounded-full bg-[var(--gold)] opacity-[0.05] blur-[150px]" />
      </div>

      <header className="app-topbar sticky top-0 z-30">
        <div className="app-content px-4 sm:px-6">
          <div className="flex h-16 items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-6">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="flex items-center gap-3 rounded-lg text-left"
                aria-label={t.get('workspaceLayout.homeAria')}
              >
                <BrandMark />
                <span className="flex flex-col">
                  <span className="text-sm font-semibold leading-none tracking-tight text-[var(--foreground)]">
                    APKG
                  </span>
                  <span className="mt-1 text-[10px] tracking-[0.02em] text-[var(--faint-foreground)]">
                    Architecture Intelligence
                  </span>
                </span>
              </button>

              <nav className="hidden items-center gap-1 md:flex" aria-label={t.get('workspaceLayout.mainNav')}>
                {GLOBAL_TABS.map((tab) => {
                  const Icon = tab.icon;
                  const isActive = tab.id === '/' ? location.pathname === '/' : location.pathname.startsWith(tab.id);
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => navigate(tab.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors"
                      style={{
                        color: isActive ? 'var(--primary)' : 'var(--muted-foreground)',
                        background: isActive ? 'color-mix(in oklch, var(--primary) 10%, transparent)' : 'transparent',
                      }}
                    >
                      <Icon size={14} aria-hidden="true" />
                      <span>{t.get(tab.labelKey)}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-1.5 rounded-full border border-[var(--border)] px-2.5 py-1 text-[10px] font-semibold text-[var(--muted-foreground)] lg:inline-flex">
                <Activity size={11} className="text-[var(--teal)]" aria-hidden="true" />
                {t.get('workspaceLayout.localFirst')}
              </span>
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isDark ? t.get('workspaceLayout.themeToLight') : t.get('workspaceLayout.themeToDark')}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
              >
                {isDark ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
              </button>
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen(!menuOpen)}
                  aria-haspopup="menu"
                  aria-expanded={menuOpen}
                  aria-label={t.get('workspaceLayout.accountMenu')}
                  className="flex h-9 items-center gap-1.5 rounded-full border border-[var(--border)] pl-1 pr-2 transition-colors hover:bg-[var(--surface-muted)]"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--surface-muted)] text-[10px] font-bold text-[var(--primary)]">
                    AP
                  </span>
                  <ChevronDown size={12} className="text-[var(--muted-foreground)]" aria-hidden="true" />
                </button>
                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 z-50 mt-2 w-52 rounded-xl border p-1.5 shadow-xl"
                    style={{ background: 'var(--surface-elevated)', borderColor: 'var(--border)' }}
                  >
                    <div className="px-3 py-2">
                      <p className="text-xs font-semibold text-[var(--foreground)]">{t.get('workspaceLayout.workspaceName')}</p>
                      <p className="mt-0.5 text-[10px] text-[var(--faint-foreground)]">{t.get('workspaceLayout.noAuth')}</p>
                    </div>
                    <div className="my-1 h-px bg-[var(--border)]" role="presentation" />
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => { navigate('/settings'); setMenuOpen(false); }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)]"
                    >
                      <Settings size={14} aria-hidden="true" />
                      {t.get('workspaceLayout.preferences')}
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => { navigate('/projects'); setMenuOpen(false); }}
                      className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)]"
                    >
                      <FolderGit2 size={14} aria-hidden="true" />
                      {t.get('workspaceLayout.projects')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <nav className="-mx-1 flex items-center gap-1 overflow-x-auto px-1 pb-2 md:hidden" aria-label={t.get('workspaceLayout.mobileNav')}>
            {GLOBAL_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.id === '/' ? location.pathname === '/' : location.pathname.startsWith(tab.id);
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => navigate(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className="flex flex-shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
                  style={{
                    color: isActive ? 'var(--primary)' : 'var(--muted-foreground)',
                    background: isActive ? 'color-mix(in oklch, var(--primary) 10%, transparent)' : 'transparent',
                  }}
                >
                  <Icon size={13} aria-hidden="true" />
                  {t.get(tab.labelKey)}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="app-content px-4 py-6 sm:px-6 sm:py-8">{children}</main>

      <footer className="app-content px-4 pb-8 pt-2 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-4 text-[10px] text-[var(--faint-foreground)]">
          <span>{t.get('workspaceLayout.footerTagline')}</span>
          <span>{t.get('workspaceLayout.footerVersion')}</span>
        </div>
      </footer>
    </div>
  );
}
