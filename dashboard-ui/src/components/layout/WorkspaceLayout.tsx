import { useState, useEffect, useRef } from 'react';
import { Sun, Moon, LayoutDashboard, FolderGit2, FileText, Puzzle, Settings, User, LogOut, ChevronDown } from 'lucide-react';
import { useDashboardStore } from '@/state/dashboardStore';
import { useNavigate, useLocation } from 'react-router-dom';

interface WorkspaceLayoutProps {
  children: React.ReactNode;
}

const GLOBAL_TABS = [
  { id: '/', label: 'Home', icon: LayoutDashboard },
  { id: '/projects', label: 'Projects', icon: FolderGit2 },
  { id: '/reports', label: 'Reports', icon: FileText },
  { id: '/integrations', label: 'Integrations', icon: Puzzle },
  { id: '/settings', label: 'Settings', icon: Settings },
];

export function WorkspaceLayout({ children }: WorkspaceLayoutProps) {
  const theme = useDashboardStore((s) => s.theme);
  const setTheme = useDashboardStore((s) => s.setTheme);
  const [dark, setDark] = useState(theme === 'dark');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const location = useLocation();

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
    const prefers = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
    const saved = localStorage.getItem('apkg-theme');
    const isDark = saved ? saved === 'dark' : !!prefers;
    setDark(isDark);
    setTheme(isDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', isDark);
  }, []);

  const toggleTheme = () => {
    const nextDark = !dark;
    setDark(nextDark);
    setTheme(nextDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', nextDark);
    localStorage.setItem('apkg-theme', nextDark ? 'dark' : 'light');
  };

  return (
    <div className="min-h-screen relative overflow-hidden transition-colors duration-300 bg-[var(--background)] text-[var(--foreground)]">
      {/* ── Glow Backdrop Blobs ── */}
      <div className="fixed -z-10 inset-0 pointer-events-none overflow-hidden opacity-40 dark:opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-[var(--violet-solid)] blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-[oklch(0.60_0.18_310)] blur-[120px]" />
        <div className="absolute top-[30%] right-[20%] w-[40%] h-[40%] rounded-full bg-[oklch(0.50_0.15_290)] blur-[120px]" />
      </div>

      {/* ── Sticky Header (glass) ── */}
      <header className="sticky top-0 z-30 border-b border-border/60 bg-background/70 backdrop-blur-xl transition-all">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          
          {/* Left - Brand + Nav Tabs */}
          <div className="flex items-center gap-6">
            {/* APKG Logo - clickable → home */}
            <button onClick={() => navigate('/')} className="flex items-center gap-3 cursor-pointer">
              <svg className="w-9 h-9 flex-shrink-0" viewBox="0 0 32 32" fill="none">
                <defs>
                  <linearGradient id="logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#38bdf8" />
                    <stop offset="100%" stopColor="#4f46e5" />
                  </linearGradient>
                </defs>
                <path
                  d="M16 4L28 25h-6.5L16 14l-5.5 11H4L16 4z"
                  fill="url(#logo-grad)"
                />
                <path
                  d="M16 14l5.5 11h-11L16 14z"
                  fill="url(#logo-grad)"
                  opacity="0.5"
                />
              </svg>
              <div className="flex flex-col">
                <span className="font-semibold text-sm leading-none tracking-tight text-[var(--foreground)]">APKG</span>
                <span className="text-[10px] text-[var(--muted-foreground)]">Architecture Platform</span>
              </div>
            </button>

            {/* Global Navigation Tabs */}
            <nav className="hidden md:flex items-center gap-1">
              {GLOBAL_TABS.map((tab) => {
                const Icon = tab.icon;
                const isActive = tab.id === '/' ? location.pathname === '/' : location.pathname.startsWith(tab.id);
                return (
                  <button
                    key={tab.id}
                    onClick={() => navigate(tab.id)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                    style={{
                      background: isActive ? `color-mix(in oklch, var(--violet) 12%, transparent)` : 'transparent',
                      color: isActive ? 'var(--violet)' : 'var(--muted-foreground)',
                    }}
                  >
                    <Icon size={14} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right - Profile & Theme */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2.5 rounded-xl border border-border/60 hover:bg-secondary/50 text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            >
              {dark ? <Sun size={15} /> : <Moon size={15} />}
            </button>
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-1.5 h-8 pl-1 pr-2 rounded-full border border-border/60 hover:bg-secondary/50 transition-colors cursor-pointer"
              >
                <div className="h-7 w-7 rounded-full bg-gradient-to-br from-[oklch(0.68_0.18_315)] to-[var(--violet)] flex items-center justify-center text-white text-[10px] font-bold">
                  AM
                </div>
                <ChevronDown size={12} className="text-[var(--muted-foreground)]" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl border shadow-xl p-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                  style={{
                    background: 'var(--surface)',
                    borderColor: 'var(--border)',
                    boxShadow: 'var(--shadow-card)',
                  }}>
                  <button onClick={() => { navigate('/settings'); setMenuOpen(false); }}
                    className="flex w-full items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--surface-muted)] transition-colors">
                    <User size={14} />
                    <span>Profile</span>
                  </button>
                  <button onClick={() => { navigate('/settings'); setMenuOpen(false); }}
                    className="flex w-full items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--surface-muted)] transition-colors">
                    <Settings size={14} />
                    <span>Settings</span>
                  </button>
                  <div className="my-1 border-t" style={{ borderColor: 'var(--border)' }} />
                  <button onClick={() => { navigate('/'); setMenuOpen(false); }}
                    className="flex w-full items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-[var(--coral)] hover:bg-[var(--surface-muted)] transition-colors">
                    <LogOut size={14} />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── Main Content ── */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {children}
      </main>
    </div>
  );
}
