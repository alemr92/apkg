import { useEffect, useState, lazy, Suspense, type ReactNode } from 'react';
import { Routes, Route, Navigate, useParams } from 'react-router-dom';
import { useGlobalSearch } from '@/hooks/useGlobalSearch';
import { useTranslation } from '@/hooks/useTranslation';
import { GlobalSearchDialog } from '@/components/panels/GlobalSearchDialog';
import { StaticModeBanner } from '@/components/layout/StaticModeBanner';
import { isStaticMode, getStaticProject } from './lib/staticMode';

const ProjectHub = lazy(() => import('./pages/ProjectHub').then((m) => ({ default: m.ProjectHub })));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage').then((m) => ({ default: m.ProjectsPage })));
const PortfolioPage = lazy(() => import('./pages/PortfolioPage').then((m) => ({ default: m.PortfolioPage })));
const ReportsPage = lazy(() => import('./pages/ReportsPage').then((m) => ({ default: m.ReportsPage })));
const IntegrationsPage = lazy(() => import('./pages/IntegrationsPage').then((m) => ({ default: m.IntegrationsPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then((m) => ({ default: m.SettingsPage })));
const ProjectDashboard = lazy(() => import('./pages/ProjectDashboard'));
const ServiceDetailPage = lazy(() => import('./pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage })));

function StaticModeHandler({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [checking, setChecking] = useState(true);
  const [staticActive, setStaticActive] = useState(false);

  useEffect(() => {
    async function checkMode() {
      const staticMode = await isStaticMode();
      if (staticMode) {
        try {
          const project = await getStaticProject();
          sessionStorage.setItem('staticProject', JSON.stringify(project));
          sessionStorage.setItem('isStaticMode', 'true');
          setStaticActive(true);
        } catch (error) {
          console.error('Failed to load static project:', error);
          setStaticActive(true);
        }
      } else {
        // A live API must clear a stale static flag left by an artifact or a
        // previous server outage in this tab.
        sessionStorage.removeItem('isStaticMode');
        sessionStorage.removeItem('staticProject');
        setStaticActive(false);
      }
      setChecking(false);
    }

    checkMode();
  }, []);

  if (checking) {
    return (
      <div className="app-shell flex min-h-screen items-center justify-center">
        <div className="text-center" role="status" aria-live="polite">
          <div
            className="mx-auto h-12 w-12 animate-spin rounded-full border-2 border-t-transparent"
            style={{ borderColor: 'var(--primary)', borderTopColor: 'transparent' }}
          />
          <p className="mt-4 text-sm font-medium text-[var(--muted-foreground)]">{t.get('workspace.preparing')}</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <StaticModeBanner active={staticActive} />
      {children}
    </>
  );
}

function ProjectRedirect() {
  const { projectId } = useParams();
  return <Navigate to={`/project/${projectId}/snapshot/latest/overview`} replace />;
}

export function WorkspaceApp() {
  useGlobalSearch();
  const { t } = useTranslation();

  return (
    <StaticModeHandler>
      <Suspense
        fallback={
          <div className="app-shell flex min-h-screen items-center justify-center">
            <div className="text-center" role="status" aria-live="polite">
              <div
                className="mx-auto h-12 w-12 animate-spin rounded-full border-2 border-t-transparent"
                style={{ borderColor: 'var(--primary)', borderTopColor: 'transparent' }}
              />
              <p className="mt-4 text-sm font-medium text-[var(--muted-foreground)]">{t.get('workspace.loading')}</p>
            </div>
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<ProjectHub />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/integrations" element={<IntegrationsPage />} />
          <Route path="/settings" element={<SettingsPage />} />

          <Route path="/project/:projectId" element={<ProjectRedirect />} />
          <Route path="/project/:projectId/snapshot/:snapshotId/*" element={<ProjectDashboard />} />
          <Route path="/project/:projectId/snapshot/:snapshotId/services/:serviceId" element={<ServiceDetailPage />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <GlobalSearchDialog />
    </StaticModeHandler>
  );
}
