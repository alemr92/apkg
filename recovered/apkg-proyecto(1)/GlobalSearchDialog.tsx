import { useMemo, useEffect, useRef } from 'react';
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
  X
} from 'lucide-react';
import type { Entity } from '@/types';

const NAV_ICONS: Record<string, any> = {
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
  model: any;
}

export function GlobalSearchDialog({ model }: GlobalSearchDialogProps) {
  const isOpen = useSearchStore((s) => s.isOpen);
  const closeSearch = useSearchStore((s) => s.closeSearch);
  const query = useSearchStore((s) => s.query);
  const setQuery = useSearchStore((s) => s.setQuery);
  const setActiveSection = useDashboardStore((s) => s.setActiveSection);
  const setSelectedComponent = useDashboardStore((s) => s.setSelectedComponent);
  const { t } = useTranslation();
  const modalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input when search opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Close search when clicking outside or pressing ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        closeSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, closeSearch]);

  // Extract all entities in the project
  const allEntities = useMemo(() => {
    if (!model?.entities) return [];
    return [
      ...(model.entities.controllers || []).map((e: any) => ({ ...e, stereotype: 'controller' })),
      ...(model.entities.services || []).map((e: any) => ({ ...e, stereotype: 'service' })),
      ...(model.entities.repositories || []).map((e: any) => ({ ...e, stereotype: 'repository' })),
      ...(model.entities.dtos || []).map((e: any) => ({ ...e, stereotype: 'dto' })),
    ] as (Entity & { stereotype: string })[];
  }, [model]);

  // Filter entities by search query
  const filteredEntities = useMemo(() => {
    if (!query.trim()) return allEntities.slice(0, 5); // Default show top 5
    const q = query.toLowerCase();
    return allEntities.filter(e => 
      e.name.toLowerCase().includes(q) || 
      (e.package && e.package.toLowerCase().includes(q))
    );
  }, [allEntities, query]);

  const navigationItems = [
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
  ];

  const filteredNavigation = useMemo(() => {
    if (!query.trim()) return navigationItems;
    const q = query.toLowerCase();
    return navigationItems.filter(item => item.label.toLowerCase().includes(q));
  }, [query, t]);

  const handleSelectNav = (id: string) => {
    setActiveSection(id);
    closeSearch();
  };

  const handleSelectEntity = (entity: Entity) => {
    // Navigate to classes view where the entity details panel will open
    setActiveSection('classes');
    setSelectedComponent(entity);
    closeSearch();
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-[9999] flex items-start justify-center bg-black/60 backdrop-blur-sm p-4 pt-[10vh] animate-in fade-in duration-200"
      onClick={closeSearch}
    >
      <div 
        ref={modalRef}
        className="w-full max-w-lg rounded-2xl border shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-200"
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--foreground)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="flex items-center border-b px-4 h-14" style={{ borderColor: 'var(--border)' }}>
          <Search className="mr-2 h-5 w-5 shrink-0 opacity-50 text-[var(--muted-foreground)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.get('common.searchPlaceholder', 'Search classes, services, endpoints, dependencies...')}
            className="flex h-11 w-full bg-transparent text-sm outline-none placeholder:text-[var(--muted-foreground)]"
            style={{ color: 'var(--foreground)' }}
          />
          <button 
            type="button"
            onClick={closeSearch}
            className="p-1.5 rounded-lg border hover:bg-[var(--surface-muted)] transition-colors opacity-70 hover:opacity-100"
            style={{ borderColor: 'var(--border)' }}
          >
            <X size={14} />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-[380px] overflow-y-auto p-3 space-y-4">
          {filteredNavigation.length === 0 && filteredEntities.length === 0 && (
            <div className="py-6 text-center text-sm" style={{ color: 'var(--muted-foreground)' }}>
              No results found.
            </div>
          )}

          {filteredNavigation.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 py-1.5 text-[10px] font-bold text-[var(--muted-foreground)] uppercase tracking-wider">
                Navigation
              </div>
              <div className="space-y-0.5">
                {filteredNavigation.map((item) => {
                  const IconComp = NAV_ICONS[item.id] || LayoutDashboard;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectNav(item.id)}
                      className="w-full flex items-center gap-3 cursor-pointer p-2.5 rounded-xl text-xs font-semibold hover:bg-[var(--surface-muted)] transition-colors text-left"
                      style={{ color: 'var(--foreground)' }}
                    >
                      <IconComp className="h-4 w-4 text-[var(--muted-foreground)]" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {filteredEntities.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 py-1.5 text-[10px] font-bold text-[var(--muted-foreground)] uppercase tracking-wider">
                Classes & Services
              </div>
              <div className="space-y-0.5">
                {filteredEntities.map((entity) => {
                  return (
                    <button
                      key={`${entity.stereotype}-${entity.name}`}
                      type="button"
                      onClick={() => handleSelectEntity(entity)}
                      className="w-full flex items-center justify-between cursor-pointer p-2.5 rounded-xl text-xs font-semibold hover:bg-[var(--surface-muted)] transition-colors text-left"
                      style={{ color: 'var(--foreground)' }}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="h-4 w-4 text-[var(--muted-foreground)] flex-shrink-0" />
                        <div className="truncate">
                          <span className="font-semibold text-sm">{entity.name}</span>
                          {entity.package && (
                            <span className="text-[11px] text-[var(--muted-foreground)] ml-2 truncate">({entity.package})</span>
                          )}
                        </div>
                      </div>
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--muted-foreground)] border flex-shrink-0 ml-2" style={{ borderColor: 'var(--border)' }}>
                        {entity.stereotype}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
