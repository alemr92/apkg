import { useEffect, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  FolderGit2,
  Layers,
  FileText,
  Puzzle,
  Settings,
  X,
  type LucideIcon,
} from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDashboardStore, applyThemeAttribute } from '@/state/dashboardStore';
import { useTranslation } from '@/hooks/useTranslation';
import { Drawer2026 } from '../ui/Drawer2026.tsx';

/**
 * DS27-02 (2027) — the single app shell ("cristal cálido operativo").
 *
 * One chrome everywhere: a slim floating rail (64px, Lucide icons, active
 * pill) with the six global destinations, an optional contextual panel
 * (project sections in `NewSidebar`), an optional minimal topbar slot and
 * the entity-detail drawer.
 *
 * `WorkspaceLayout` (global pages) and `MainLayout` (project pages) are
 * thin adapters over this component, so existing callers, routes and
 * tests keep working while there is exactly one shell implementation.
 * On small screens the rail collapses into the top bar / mobile drawer;
 * the contextual panel becomes an off-canvas drawer (existing behaviour).
 */

export interface AppShellProps {
  /** Global-page content (used when no project panel/topbar is given). */
  children?: ReactNode;
  /** Project-page content (preferred over children when both are set). */
  main?: ReactNode;
  /** Contextual navigation panel (project sections); hidden on global pages. */
  panel?: ReactNode;
  /** Minimal topbar slot (project pages render `NewTopbar` here). */
  topbar?: ReactNode;
  /** Entity-detail drawer content. */
  drawer?: ReactNode;
  drawerOpen?: boolean;
  onDrawerClose?: () => void;
  /** Entity-detail drawer title (defaults to the shared i18n label). */
  drawerTitle?: string;
}

const RAIL_TABS: Array<{ id: string; labelKey: string; icon: LucideIcon }> = [
  { id: '/', labelKey: 'workspaceLayout.home', icon: LayoutDashboard },
  { id: '/projects', labelKey: 'workspaceLayout.projects', icon: FolderGit2 },
  { id: '/portfolio', labelKey: 'workspaceLayout.portfolio', icon: Layers },
  { id: '/reports', labelKey: 'workspaceLayout.reports', icon: FileText },
  { id: '/integrations', labelKey: 'workspaceLayout.integrations', icon: Puzzle },
  { id: '/settings', labelKey: 'workspaceLayout.settings', icon: Settings },
];

function BrandMark({ size = 36 }: { size?: number }) {
  return (
    <svg style={{ width: size, height: size }} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--surface-muted)" stroke="var(--border)" />
      <path d="M16 5.5L26.5 25h-6L16 14.9 11.5 25h-6L16 5.5z" fill="var(--primary)" />
      <path d="M16 16.2l4.7 8.8h-9.4l4.7-8.8z" fill="var(--accent)" fillOpacity="0.72" />
    </svg>
  );
}

export function AppShellRail() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav
      aria-label={t.get('appShell.railNav')}
      className="shell-rail"
      data-testid="app-shell-rail"
    >
      <button
        type="button"
        onClick={() => navigate('/')}
        aria-hidden="true"
        tabIndex={-1}
        className="shell-rail-brand"
      >
        <BrandMark size={34} />
      </button>
      <div className="shell-rail-items">
        {RAIL_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            tab.id === '/' ? location.pathname === '/' : location.pathname.startsWith(tab.id);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => navigate(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              aria-label={t.get(tab.labelKey)}
              title={t.get(tab.labelKey)}
              className="shell-rail-item"
              data-active={isActive ? 'true' : undefined}
            >
              <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function AppShell({
  children,
  main,
  panel,
  topbar,
  drawer,
  drawerOpen = false,
  onDrawerClose,
  drawerTitle,
}: AppShellProps) {
  const theme = useDashboardStore((state) => state.theme);
  const mobileSidebarOpen = useDashboardStore((state) => state.mobileSidebarOpen);
  const setMobileSidebarOpen = useDashboardStore((state) => state.setMobileSidebarOpen);
  const { t } = useTranslation();

  useEffect(() => {
    applyThemeAttribute(theme);
  }, [theme]);

  const content = main ?? children;
  const hasPanel = Boolean(panel);
  const closeLabel = t.get('appShell.closeNavigation');

  return (
    <div className="app-shell shell-root">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-[var(--primary)] focus:px-3 focus:py-2 focus:text-xs focus:font-bold focus:text-[var(--primary-foreground)]"
      >
        {t.get('appShell.skipToContent')}
      </a>

      <AppShellRail />

      {hasPanel && (
        <aside
          className="shell-panel hidden lg:flex"
          aria-label={t.get('appShell.projectNav')}
        >
          {panel}
        </aside>
      )}

      <div className="shell-main-column">
        {topbar && <div className="shell-topbar-slot">{topbar}</div>}

        <main
          id="main-content"
          className={hasPanel ? 'shell-main shell-main-scroll' : 'shell-main'}
        >
          <div className="app-content">{content}</div>
        </main>
      </div>

      <Drawer2026
        open={drawerOpen}
        onClose={onDrawerClose ?? (() => {})}
        title={drawerTitle ?? t.get('appShell.entityDetail')}
        closeLabel={t.get('common.close')}
      >
        {drawer}
      </Drawer2026>

      <AnimatePresence>
        {hasPanel && mobileSidebarOpen && (
          <motion.div
            className="fixed inset-0 z-50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <button
              type="button"
              aria-label={closeLabel}
              className="absolute inset-0 bg-black/55 backdrop-blur-sm"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <motion.aside
              className="shell-panel-mobile"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 320 }}
              aria-label={t.get('appShell.projectNav')}
            >
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                aria-label={closeLabel}
                className="absolute right-2 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)]"
              >
                <X size={16} aria-hidden="true" />
              </button>
              {panel}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
