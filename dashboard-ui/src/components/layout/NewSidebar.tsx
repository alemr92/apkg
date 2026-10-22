import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useDashboardStore } from '@/state/dashboardStore';
import { useTranslation } from '@/hooks/useTranslation';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: 'LayoutDashboard' },
  { id: 'architecture', label: 'Architecture', icon: 'Layers' },
  { id: 'services', label: 'Services', icon: 'Server' },
  { id: 'applications', label: 'Applications', icon: 'AppWindow' },
  { id: 'infrastructure', label: 'Infrastructure', icon: 'HardDrive' },
  { id: 'topology', label: 'Topology', icon: 'GitBranch' },
  { id: 'architecture-explorer', label: 'C4 Views', icon: 'Map' },
  { id: 'risks', label: 'Risks', icon: 'ShieldAlert' },
  { id: 'compliance', label: 'Compliance', icon: 'CheckSquare' },
  { id: 'ai-insights', label: 'AI Insights', icon: 'Sparkles' },
  { id: 'reports', label: 'Reports', icon: 'FileText' },
  { id: 'integrations', label: 'Integrations', icon: 'Puzzle' },
  { id: 'timeline', label: 'Timeline', icon: 'Clock' },
  { id: 'settings', label: 'Settings', icon: 'Settings' },
];

interface NewSidebarProps {
  model?: Record<string, any>;
  summary?: Record<string, any>;
  onClose?: () => void;
  showHeader?: boolean;
}

export function NewSidebar({ onClose }: NewSidebarProps) {
  const navigate = useNavigate();
  const activeSection = useDashboardStore((s) => s.activeSection);
  const setActiveSection = useDashboardStore((s) => s.setActiveSection);
  const setShowImportModal = useDashboardStore((s) => s.setShowImportModal);
  const { t } = useTranslation();
  const isStatic = sessionStorage.getItem('isStaticMode') === 'true';

  const { data: healthData, isError } = useQuery({
    queryKey: ['health'],
    queryFn: () => api.health(),
    refetchInterval: 10000,
    retry: false,
    enabled: !isStatic,
  });

  const isOnline = isStatic || (healthData !== undefined && !isError);

  const { projectId, snapshotId = 'latest' } = useParams();

  const handleNav = (id: string) => {
    setActiveSection(id);
    if (projectId) {
      navigate(`/project/${projectId}/snapshot/${snapshotId}/${id}`);
    }
    onClose?.();
  };

  const containerVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.04, delayChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -16 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.25, ease: 'easeOut' } }
  };

  return (
    <aside className="flex h-full w-[280px] flex-col border-r select-none" style={{
      backgroundColor: 'var(--theme-sidebar-bg)',
      borderColor: 'var(--border)',
    }}>
      {/* Sidebar Header: Clickable to go back to Home */}
      <button 
        type="button"
        onClick={() => navigate('/')} 
        aria-label="APKG home"
        className="flex h-16 items-center gap-3 px-5 border-b flex-shrink-0 w-full text-left hover:bg-[var(--surface-muted)] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--violet)]"
        style={{ borderColor: 'var(--border)' }}
      >
        {/* Stylized APKG Logo Icon - Inverted chevron and inner nested upward triangle */}
        <svg aria-hidden="true" className="w-8 h-8 flex-shrink-0" viewBox="0 0 32 32" fill="none">
          <defs>
            <linearGradient id="logo-outer-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#4f46e5" />
            </linearGradient>
            <linearGradient id="logo-inner-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#312e81" />
            </linearGradient>
          </defs>
          <path
            d="M16 4L28 25h-6.5L16 14l-5.5 11H4L16 4z"
            fill="url(#logo-outer-grad)"
          />
          <path
            d="M16 14l5.5 11h-11L16 14z"
            fill="url(#logo-inner-grad)"
          />
        </svg>
        <div className="flex flex-col">
          <span className="text-sm font-black leading-none tracking-tight" style={{ color: 'var(--foreground)' }}>
            APKG
          </span>
          <span className="text-[8px] font-extrabold text-[var(--muted-foreground)] tracking-wider uppercase mt-1.5 whitespace-nowrap">
            Architecture Platform
          </span>
        </div>
      </button>

      {/* Main navigation list */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6 scrollbar-hide">
        {/* Navigation Section */}
        <div className="space-y-1">
          <span className="text-[9px] font-bold tracking-wider text-[var(--muted-foreground)] uppercase px-3 mb-1 block">
            Navigation
          </span>
          <motion.nav className="space-y-0.5" initial="hidden" animate="visible" variants={containerVariants}>
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              // Translate label dynamically
              const translatedLabel = t.get(
                `sidebar.${item.id.replace(/-./g, x => x.charAt(1).toUpperCase())}`,
                item.label
              );
              return (
                <motion.div key={item.id} variants={itemVariants}>
                  <button
                    type="button"
                    onClick={() => handleNav(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className="flex w-full items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--violet)]"
                    style={{
                      background: isActive ? 'color-mix(in oklch, var(--violet) 10%, transparent)' : 'transparent',
                      color: isActive ? 'var(--violet)' : 'var(--muted-foreground)',
                    }}
                    onMouseEnter={(e) => { if (!isActive) e.currentTarget.style.background = 'var(--surface-muted)'; }}
                    onMouseLeave={(e) => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                  >
                    <NavIcon name={item.icon} className="flex-shrink-0" style={{ width: '18px', height: '18px' }}
                      color={isActive ? 'var(--violet)' : 'var(--muted-foreground)'} />
                    <span className="flex-1 text-left py-0.5">{translatedLabel}</span>
                    {isActive && (
                      <motion.span layoutId="activeNav" className="w-[2px] h-3.5 rounded-full" style={{ background: 'var(--violet-solid)' }} />
                    )}
                  </button>
                </motion.div>
              );
            })}
          </motion.nav>
        </div>

        {/* Quick Actions Section */}
        <div className="space-y-1">
          <span className="text-[9px] font-bold tracking-wider text-[var(--muted-foreground)] uppercase px-3 mb-1 block">
            {t.get('sidebar.quickActions', 'Quick Actions')}
          </span>
          <div className="space-y-0.5">
            {[
              { 
                label: t.get('sidebar.importRepository', 'Import Repository'), 
                icon: 'Download',
                onClick: () => {
                  setShowImportModal(true);
                  onClose?.();
                }
              },
              { 
                label: t.get('sidebar.compareVersions', 'Compare Versions'), 
                icon: 'GitCompare',
                onClick: () => {
                  setActiveSection('timeline');
                  onClose?.();
                }
              },
            ].map((act) => (
              <button
                type="button"
                key={act.label}
                onClick={act.onClick}
                className="flex w-full items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-[var(--muted-foreground)] transition-all hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--violet)]"
              >
                <NavIcon name={act.icon} className="flex-shrink-0" style={{ width: '18px', height: '18px' }} color="var(--muted-foreground)" />
                <span className="flex-1 text-left py-0.5">{act.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* System Status Section */}
        <div className="space-y-2 px-3 pt-2">
          <span className="text-[9px] font-bold tracking-wider text-[var(--muted-foreground)] uppercase block">
            {t.get('sidebar.systemStatus', 'System Status')}
          </span>
          <div className="rounded-xl border border-[var(--border)] p-3" style={{ background: 'var(--surface)' }}>
            <div className="flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isOnline ? 'bg-emerald-400' : 'bg-rose-400'}`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${isOnline ? 'bg-[var(--emerald)]' : 'bg-[var(--coral)]'}`}></span>
              </span>
              <span className="text-[10px] font-bold text-[var(--foreground)] truncate">
                {isStatic ? 'Static Report Mode' : isOnline ? t.get('sidebar.allOperational', 'All Systems Operational') : 'APKG Core Offline'}
              </span>
            </div>
            <div className="text-[9px] font-medium text-[var(--muted-foreground)] mt-1.5 flex items-center justify-between">
              <span>Uptime</span>
              <span className="font-bold text-[var(--foreground)]">{isStatic ? 'Offline bundle' : isOnline ? t.get('sidebar.uptime', '99.9% Uptime') : '0.0% (Unreachable)'}</span>
            </div>

            {/* Sparkline Graph without bottom stroke */}
            <svg aria-hidden="true" className={`w-full h-10 mt-2 ${isOnline ? 'text-[var(--emerald)]' : 'text-[var(--coral)]'}`} viewBox="0 0 100 20" preserveAspectRatio="none">
              <path
                d={isOnline 
                  ? "M0,15 L10,14 L20,16 L30,12 L40,15 L50,11 L60,13 L70,8 L80,14 L90,10 L100,12 L100,20 L0,20 Z"
                  : "M0,18 L10,18 L20,18 L30,18 L40,18 L50,18 L60,18 L70,18 L80,18 L90,18 L100,18 L100,20 L0,20 Z"
                }
                fill={isOnline 
                  ? "color-mix(in oklch, var(--emerald) 10%, transparent)"
                  : "color-mix(in oklch, var(--coral) 10%, transparent)"
                }
              />
              <path
                d={isOnline
                  ? "M0,15 L10,14 L20,16 L30,12 L40,15 L50,11 L60,13 L70,8 L80,14 L90,10 L100,12"
                  : "M0,18 L10,18 L20,18 L30,18 L40,18 L50,18 L60,18 L70,18 L80,18 L90,18 L100,18"
                }
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </aside>
  );
}

/* Simple inline SVG icons */
const ICONS: Record<string, string> = {
  LayoutDashboard: 'M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z',
  Layers: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  GitBranch: 'M6 3v12M18 9a3 3 0 100-6 3 3 0 000 6zM6 21a3 3 0 100-6 3 3 0 000 6zM18 9a3 3 0 01-3 3H9a3 3 0 00-3 3',
  Server: 'M5 3h14a2 2 0 012 2v2a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2zM5 13h14a2 2 0 012 2v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 012-2z',
  AppWindow: 'M3 5a2 2 0 012-2h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2zM3 9h18M6 13h.01M6 17h.01M10 13h4',
  HardDrive: 'M22 12H2M8 19.5c-3.3 0-6-2.7-6-6v-5c0-3.3 2.7-6 6-6h8c3.3 0 6 2.7 6 6v5c0 3.3-2.7 6-6 6zM6 8h.01M10 8h.01M14 8h.01',
  ShieldAlert: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM12 8v4M12 16h.01',
  CheckSquare: 'M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11',
  Sparkles: 'M12 2l2.4 7.2L21 12l-6.6 2.8L12 22l-2.4-7.2L3 12l6.6-2.8L12 2z',
  FileText: 'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8zM14 2v6h6M16 13H8M16 17H8M10 9H8',
  Clock: 'M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10 10-4.5 10-10S17.5 2 12 2zM12 6v6l4 2',
  Settings: 'M12 15a3 3 0 100-6 3 3 0 000 6zM19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z',
  Plus: 'M12 5v14M5 12h14',
  Download: 'M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1M12 4v12m0 0l-4-4m4 4l4-4',
  GitCompare: 'M16 16v1a2 2 0 01-2 2H3a2 2 0 01-2-2V7a2 2 0 012-2h11a2 2 0 012 2v1M18 8h4M20 6v4',
  Map: 'M3 6l6-3 6 3 6-3v14l-6 3-6-3-6 3V6zm6-3v14m6-11v14',
};

function NavIcon({ name, className, color, style }: { name: string; className?: string; color?: string; style?: React.CSSProperties }) {
  const path = ICONS[name];
  if (!path) return null;
  return (
    <svg aria-hidden="true" className={className} style={style} fill="none" stroke={color || 'currentColor'}
      viewBox="0 0 24 24" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
}
