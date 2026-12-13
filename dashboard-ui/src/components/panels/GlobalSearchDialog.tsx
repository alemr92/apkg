import { useMemo } from 'react';
import { Command } from 'cmdk';
import { useSearchStore } from '@/state/searchStore';
import { useDashboardStore } from '@/state/dashboardStore';
import { useTranslation } from '@/hooks/useTranslation';
import {
  FileText,
  Settings,
  ShieldAlert,
  Layers,
  Server,
  GitBranch,
  AppWindow,
  HardDrive,
  CheckSquare,
  Sparkles,
  Clock,
  LayoutDashboard,
  Search,
  X,
  Plus,
  Download,
  SunMoon,
  Link2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from '@/state/toastStore';
import type { AnalysisModel, Entity } from '@/types';

const NAV_ICONS: Record<string, typeof LayoutDashboard> = {
  overview: LayoutDashboard,
  architecture: Layers,
  services: Server,
  applications: AppWindow,
  infrastructure: HardDrive,
  topology: GitBranch,
  risks: ShieldAlert,
  compliance: CheckSquare,
  'ai-insights': Sparkles,
  reports: FileText,
  timeline: Clock,
  settings: Settings,
};

interface GlobalSearchDialogProps {
  /** Optional override; by default the dialog reads the open project model. */
  model?: AnalysisModel | null;
}

/**
 * Command palette built on cmdk (the same primitive used by shadcn/ui and
 * Linear-style menus). cmdk provides the accessible combobox semantics,
 * roving selection and keyboard navigation; the workspace supplies the
 * localized content and visual language.
 */
export function GlobalSearchDialog({ model }: GlobalSearchDialogProps) {
  const isOpen = useSearchStore((s) => s.isOpen);
  const closeSearch = useSearchStore((s) => s.closeSearch);
  const query = useSearchStore((s) => s.query);
  const setQuery = useSearchStore((s) => s.setQuery);
  const storeModel = useSearchStore((s) => s.model);
  const recentQueries = useSearchStore((s) => s.recentQueries);
  const rememberQuery = useSearchStore((s) => s.rememberQuery);
  const clearRecentQueries = useSearchStore((s) => s.clearRecentQueries);
  const setActiveSection = useDashboardStore((s) => s.setActiveSection);
  const setSelectedComponent = useDashboardStore((s) => s.setSelectedComponent);
  const setShowImportModal = useDashboardStore((s) => s.setShowImportModal);
  const theme = useDashboardStore((s) => s.theme);
  const setTheme = useDashboardStore((s) => s.setTheme);
  const navigate = useNavigate();
  const { t } = useTranslation();
  const activeModel = model ?? storeModel;

  const allEntities = useMemo(() => {
    if (!activeModel?.entities) return [];
    return [
      ...(activeModel.entities.controllers || []).map((e) => ({ ...e, stereotype: 'controller' as const })),
      ...(activeModel.entities.services || []).map((e) => ({ ...e, stereotype: 'service' as const })),
      ...(activeModel.entities.repositories || []).map((e) => ({ ...e, stereotype: 'repository' as const })),
      ...(activeModel.entities.dtos || []).map((e) => ({ ...e, stereotype: 'dto' as const })),
    ] as (Entity & { stereotype: string })[];
  }, [activeModel]);

  const filteredEntities = useMemo(() => {
    if (!query.trim()) return allEntities.slice(0, 5);
    const q = query.toLowerCase();
    return allEntities.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        (e.package && e.package.toLowerCase().includes(q)),
    );
  }, [allEntities, query]);

  const navigationItems = useMemo(
    () => [
      { id: 'overview', label: t.get('sidebar.overview', 'Overview') },
      { id: 'architecture', label: t.get('sidebar.architecture', 'Architecture') },
      { id: 'services', label: t.get('sidebar.services', 'Services') },
      { id: 'topology', label: t.get('sidebar.topology', 'Topology') },
      { id: 'risks', label: t.get('sidebar.risks', 'Risks') },
      { id: 'compliance', label: t.get('sidebar.compliance', 'Compliance') },
      { id: 'ai-insights', label: t.get('sidebar.aiInsights', 'AI Insights') },
      { id: 'reports', label: t.get('sidebar.reports', 'Reports') },
      { id: 'timeline', label: t.get('sidebar.timeline', 'Timeline') },
      { id: 'settings', label: t.get('sidebar.settings', 'Settings') },
    ],
    [t],
  );

  const filteredNavigation = useMemo(() => {
    if (!query.trim()) return navigationItems;
    const q = query.toLowerCase();
    return navigationItems.filter((item) => item.label.toLowerCase().includes(q));
  }, [navigationItems, query]);

  const handleSelectNav = (id: string) => {
    rememberQuery(query);
    setActiveSection(id);
    closeSearch();
  };

  const handleSelectEntity = (entity: Entity) => {
    rememberQuery(query);
    setActiveSection('classes');
    setSelectedComponent(entity);
    closeSearch();
  };

  const actionItems = useMemo(
    () => [
      {
        id: 'add-project',
        label: t.get('globalSearch.actionAddProject'),
        icon: Plus,
        onSelect: () => {
          setShowImportModal(true);
          closeSearch();
        },
      },
      {
        id: 'export-reports',
        label: t.get('globalSearch.actionExport'),
        icon: Download,
        onSelect: () => {
          setActiveSection('export');
          closeSearch();
        },
      },
      {
        id: 'toggle-theme',
        label: t.get('globalSearch.actionToggleTheme'),
        icon: SunMoon,
        onSelect: () => {
          const next = theme === 'light' ? 'dark' : 'light';
          setTheme(next);
          document.documentElement.classList.toggle('dark', next === 'dark');
          document.documentElement.classList.toggle('light', next === 'light');
          closeSearch();
        },
      },
      {
        id: 'copy-link',
        label: t.get('globalSearch.actionCopyLink'),
        icon: Link2,
        onSelect: () => {
          navigator.clipboard?.writeText(window.location.href).catch(() => {});
          toast.success(t.get('globalSearch.linkCopied'));
          closeSearch();
        },
      },
      {
        id: 'open-settings',
        label: t.get('globalSearch.actionSettings'),
        icon: Settings,
        onSelect: () => {
          navigate('/settings');
          closeSearch();
        },
      },
    ],
    [t, theme, setTheme, setShowImportModal, setActiveSection, navigate, closeSearch],
  );

  const filteredActions = useMemo(() => {
    if (!query.trim()) return actionItems;
    const q = query.toLowerCase();
    return actionItems.filter((item) => item.label.toLowerCase().includes(q));
  }, [actionItems, query]);

  const showRecent = !query.trim() && recentQueries.length > 0;

  const hasResults =
    filteredActions.length > 0 || filteredNavigation.length > 0 || filteredEntities.length > 0;

  return (
    <Command.Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) closeSearch();
      }}
      label={t.get('globalSearch.title')}
      shouldFilter={false}
      overlayClassName="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-sm"
      contentClassName="fixed left-1/2 top-[10vh] z-[10000] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--foreground)] shadow-2xl"
      className="flex max-h-[70vh] flex-col"
    >
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-[var(--border)] px-4">
        <Search className="h-5 w-5 shrink-0 opacity-50" aria-hidden="true" />
        <Command.Input
          value={query}
          onValueChange={setQuery}
          placeholder={t.get('globalSearch.placeholder')}
          className="h-11 w-full bg-transparent text-sm outline-none placeholder:text-[var(--muted-foreground)]"
        />
        <kbd className="hidden rounded border border-[var(--border)] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--muted-foreground)] sm:inline">
          Esc
        </kbd>
        <button
          type="button"
          onClick={closeSearch}
          aria-label={t.get('globalSearch.close')}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
        >
          <X size={14} aria-hidden="true" />
        </button>
      </div>

      <Command.List
        label={t.get('globalSearch.results')}
        className="max-h-[380px] overflow-y-auto p-3"
      >
        {!hasResults && (
          <div className="py-6 text-center text-sm text-[var(--muted-foreground)]">
            {t.get('globalSearch.empty')}
          </div>
        )}

        {showRecent && (
          <Command.Group
            heading={t.get('globalSearch.recent')}
            className="mb-2 px-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[var(--muted-foreground)]"
          >
            {recentQueries.map((recent) => (
              <Command.Item
                key={recent}
                value={`recent-${recent}`}
                onSelect={() => setQuery(recent)}
                className="flex cursor-pointer items-center gap-3 rounded-xl p-2.5 text-xs font-semibold text-[var(--muted-foreground)] outline-none aria-selected:bg-[var(--surface-muted)] aria-selected:text-[var(--foreground)]"
              >
                <Clock className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                <span className="truncate">{recent}</span>
              </Command.Item>
            ))}
            <Command.Item
              value="recent-clear"
              onSelect={() => clearRecentQueries()}
              className="flex cursor-pointer items-center gap-3 rounded-xl p-2.5 text-[11px] font-medium text-[var(--muted-foreground)] outline-none aria-selected:bg-[var(--surface-muted)] aria-selected:text-[var(--foreground)]"
            >
              <X className="h-3.5 w-3.5 flex-shrink-0" aria-hidden="true" />
              <span>{t.get('globalSearch.clearRecent')}</span>
            </Command.Item>
          </Command.Group>
        )}

        {filteredActions.length > 0 && (
          <Command.Group
            heading={t.get('globalSearch.actionsHeading')}
            className="mb-2 px-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[var(--muted-foreground)]"
          >
            {filteredActions.map((action) => {
              const Icon = action.icon;
              return (
                <Command.Item
                  key={action.id}
                  value={`action-${action.id}`}
                  onSelect={action.onSelect}
                  className="flex cursor-pointer items-center gap-3 rounded-xl p-2.5 text-xs font-semibold text-[var(--foreground)] outline-none aria-selected:bg-[var(--surface-muted)]"
                >
                  <Icon className="h-4 w-4 text-[var(--primary)]" aria-hidden="true" />
                  <span>{action.label}</span>
                </Command.Item>
              );
            })}
          </Command.Group>
        )}

        {filteredNavigation.length > 0 && (
          <Command.Group
            heading={t.get('globalSearch.navigation')}
            className="px-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[var(--muted-foreground)]"
          >
            {filteredNavigation.map((item) => {
              const Icon = NAV_ICONS[item.id] || LayoutDashboard;
              return (
                <Command.Item
                  key={item.id}
                  value={`nav-${item.id}`}
                  onSelect={() => handleSelectNav(item.id)}
                  className="flex cursor-pointer items-center gap-3 rounded-xl p-2.5 text-xs font-semibold text-[var(--foreground)] outline-none aria-selected:bg-[var(--surface-muted)]"
                >
                  <Icon className="h-4 w-4 text-[var(--muted-foreground)]" aria-hidden="true" />
                  <span>{item.label}</span>
                </Command.Item>
              );
            })}
          </Command.Group>
        )}

        {filteredEntities.length > 0 && (
          <Command.Group
            heading={t.get('globalSearch.entities')}
            className="mt-2 px-1 [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:font-bold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-[var(--muted-foreground)]"
          >
            {filteredEntities.map((entity) => (
              <Command.Item
                key={`${entity.stereotype}-${entity.name}`}
                value={`${entity.stereotype}-${entity.name}`}
                onSelect={() => handleSelectEntity(entity)}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-xl p-2.5 text-xs font-semibold text-[var(--foreground)] outline-none aria-selected:bg-[var(--surface-muted)]"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <FileText
                    className="h-4 w-4 flex-shrink-0 text-[var(--muted-foreground)]"
                    aria-hidden="true"
                  />
                  <div className="truncate">
                    <span className="text-sm font-semibold">{entity.name}</span>
                    {entity.package && (
                      <span className="ml-2 truncate text-[11px] text-[var(--muted-foreground)]">
                        ({entity.package})
                      </span>
                    )}
                  </div>
                </div>
                <span className="ml-2 flex-shrink-0 rounded border border-[var(--border)] bg-[var(--surface-muted)] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[var(--muted-foreground)]">
                  {entity.stereotype}
                </span>
              </Command.Item>
            ))}
          </Command.Group>
        )}
      </Command.List>

      <div className="shrink-0 border-t border-[var(--border)] px-4 py-2 text-[10px] text-[var(--muted-foreground)]">
        {t.get('globalSearch.hint')}
      </div>
    </Command.Dialog>
  );
}
