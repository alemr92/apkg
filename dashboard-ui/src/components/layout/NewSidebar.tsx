import { useNavigate, useParams } from 'react-router-dom';
import { queryKeys } from '@/lib/queryKeys';
import {
  AppWindow,
  Boxes,
  CheckSquare,
  Clock,
  Download,
  FileDown,
  FileText,
  GitBranch,
  GitCompare,
  HardDrive,
  Layers,
  LayoutDashboard,
  Map,
  Puzzle,
  Server,
  Settings,
  ShieldAlert,
  Sparkles,
  type LucideIcon,
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { useDashboardStore } from '@/state/dashboardStore';
import { useTranslation } from '@/hooks/useTranslation';
import { api } from '@/lib/api';

interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
}

interface NavGroup {
  key: string;
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    key: 'panorama',
    label: 'Panorama',
    items: [
      { id: 'overview', label: 'Vista general', icon: LayoutDashboard },
      { id: 'timeline', label: 'Historial', icon: Clock },
    ],
  },
  {
    key: 'architecture',
    label: 'Arquitectura',
    items: [
      { id: 'architecture', label: 'Arquitectura', icon: Layers },
      { id: 'architecture-explorer', label: 'Vistas C4', icon: Map },
      { id: 'topology', label: 'Topología', icon: GitBranch },
      { id: 'services', label: 'Servicios', icon: Server },
      { id: 'applications', label: 'Aplicaciones', icon: AppWindow },
      { id: 'infrastructure', label: 'Infraestructura', icon: HardDrive },
      { id: 'classes', label: 'Clases', icon: Boxes },
    ],
  },
  {
    key: 'quality',
    label: 'Calidad',
    items: [
      { id: 'risks', label: 'Riesgos', icon: ShieldAlert },
      { id: 'compliance', label: 'Salud técnica', icon: CheckSquare },
      { id: 'ai-insights', label: 'Recomendaciones', icon: Sparkles },
    ],
  },
  {
    key: 'delivery',
    label: 'Entrega',
    items: [
      { id: 'reports', label: 'Informes', icon: FileText },
      { id: 'export', label: 'Exportar', icon: FileDown },
      { id: 'compare', label: 'Comparar', icon: GitCompare },
    ],
  },
  {
    key: 'system',
    label: 'Sistema',
    items: [
      { id: 'integrations', label: 'Integraciones', icon: Puzzle },
      { id: 'settings', label: 'Ajustes', icon: Settings },
    ],
  },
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
    queryKey: queryKeys.health(),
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

  return (
    <aside className="flex h-full w-full flex-col select-none" aria-label={t.get('sidebar.sectionsAria')}>
      <button
        type="button"
        onClick={() => navigate('/')}
        aria-label={t.get('sidebar.homeAria')}
        className="flex h-16 flex-shrink-0 items-center gap-3 border-b border-[var(--border)] px-4 text-left transition-colors hover:bg-[var(--surface-muted)]"
      >
        <svg className="h-8 w-8 flex-shrink-0" viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <rect width="32" height="32" rx="9" fill="var(--surface-muted)" stroke="var(--border)" />
          <path d="M16 5.5L26.5 25h-6L16 14.9 11.5 25h-6L16 5.5z" fill="var(--primary)" />
          <path d="M16 16.2l4.7 8.8h-9.4l4.7-8.8z" fill="var(--accent)" fillOpacity="0.72" />
        </svg>
        <span className="flex min-w-0 flex-col">
          <span className="text-sm font-semibold leading-none tracking-tight text-[var(--foreground)]">APKG</span>
          <span className="mt-1 text-[10px] tracking-[0.02em] text-[var(--faint-foreground)]">
            {t.get('sidebar.workspaceLabel')}
          </span>
        </span>
      </button>

      <div className="flex-1 space-y-5 overflow-y-auto px-2.5 py-4 scrollbar-hide">
        {NAV_GROUPS.map((group) => (
          <nav key={group.key} aria-label={t.get(`sidebar.navGroups.${group.key}`, group.label)} className="space-y-0.5">
            <p className="px-2.5 pb-1.5 text-[10px] font-semibold tracking-[0.02em] text-[var(--faint-foreground)]">
              {t.get(`sidebar.navGroups.${group.key}`, group.label)}
            </p>
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              const translatedLabel = t.get(
                `sidebar.${item.id.replace(/-./g, (x) => x.charAt(1).toUpperCase())}`,
                item.label,
              );
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className="group flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors"
                  style={{
                    background: isActive ? 'color-mix(in oklch, var(--primary) 11%, transparent)' : 'transparent',
                    color: isActive ? 'var(--primary)' : 'var(--muted-foreground)',
                  }}
                >
                  <Icon
                    size={15}
                    className="flex-shrink-0"
                    style={{ color: isActive ? 'var(--primary)' : 'var(--faint-foreground)' }}
                    aria-hidden="true"
                  />
                  <span className="flex-1 truncate text-left">{translatedLabel}</span>
                  {isActive && <span className="h-1.5 w-1.5 rounded-full bg-[var(--primary)]" aria-hidden="true" />}
                </button>
              );
            })}
          </nav>
        ))}

        <div className="space-y-1">
          <p className="px-2.5 pb-1.5 text-[10px] font-semibold tracking-[0.02em] text-[var(--faint-foreground)]">
            {t.get('sidebar.quickActions', 'Acciones rápidas')}
          </p>
          <button
            type="button"
            onClick={() => { setShowImportModal(true); onClose?.(); }}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
          >
            <Download size={15} className="flex-shrink-0 text-[var(--faint-foreground)]" aria-hidden="true" />
            <span className="flex-1 text-left">{t.get('sidebar.importRepository', 'Importar repositorio')}</span>
          </button>
          <button
            type="button"
            onClick={() => handleNav('compare')}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
          >
            <GitCompare size={15} className="flex-shrink-0 text-[var(--faint-foreground)]" aria-hidden="true" />
            <span className="flex-1 text-left">{t.get('sidebar.compareVersions', 'Comparar versiones')}</span>
          </button>
        </div>
      </div>

      <div className="flex-shrink-0 border-t border-[var(--border)] p-3">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              {!isStatic && isOnline && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--emerald)] opacity-60" />
              )}
              <span
                className="relative inline-flex h-2 w-2 rounded-full"
                style={{ background: isOnline ? 'var(--emerald)' : 'var(--coral)' }}
              />
            </span>
            <span className="truncate text-[10px] font-bold text-[var(--foreground)]">
              {isStatic
                ? t.get('sidebar.status.staticReport')
                : isOnline
                  ? t.get('sidebar.status.coreConnected')
                  : t.get('sidebar.status.coreDisconnected')}
            </span>
          </div>
          <div className="mt-1.5 flex items-center justify-between text-[9px] font-medium text-[var(--muted-foreground)]">
            <span>{t.get('sidebar.connection', 'Conexión')}</span>
            <span className="font-bold text-[var(--foreground)]">
              {isStatic
                ? t.get('sidebar.status.offlineBundle')
                : isOnline
                  ? t.get('sidebar.status.online')
                  : t.get('sidebar.status.unavailable')}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
