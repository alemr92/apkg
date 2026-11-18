import { useEffect, useState, lazy, Suspense, type ReactNode } from 'react';
import { HashRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useGlobalSearch } from '@/hooks/useGlobalSearch';
import { isStaticMode, getStaticProject } from './lib/staticMode';

// Lazy load pages for better performance
const ProjectHub = lazy(() => import('./pages/ProjectHub').then(m => ({ default: m.ProjectHub })));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage').then(m => ({ default: m.ProjectsPage })));
const ReportsPage = lazy(() => import('./pages/ReportsPage').then(m => ({ default: m.ReportsPage })));
const IntegrationsPage = lazy(() => import('./pages/IntegrationsPage').then(m => ({ default: m.IntegrationsPage })));
const SettingsPage = lazy(() => import('./pages/SettingsPage').then(m => ({ default: m.SettingsPage })));
const ProjectDashboard = lazy(() => import('./pages/ProjectDashboard'));
const ServiceDetailPage = lazy(() => import('./pages/ServiceDetailPage').then(m => ({ default: m.ServiceDetailPage })));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 30000, // 30 seconds
    },
  },
});

console.log('📦 App.tsx - Configurando App component');

// ─── Static Mode Handler ──────────────────────────────────────────────────────

interface StaticModeHandlerProps {
  children: ReactNode;
}

function StaticModeHandler({ children }: StaticModeHandlerProps) {
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    async function checkMode() {
      const staticMode = await isStaticMode();
      
      if (staticMode) {
        console.log('📄 Static mode detected - preparing model.json');
        try {
          const project = await getStaticProject();
          // Store in sessionStorage for ProjectHub and ProjectDashboard to use
          sessionStorage.setItem('staticProject', JSON.stringify(project));
          sessionStorage.setItem('isStaticMode', 'true');
        } catch (error) {
          console.error('Failed to load static project:', error);
        }
      }
      
      setChecking(false);
    }

    checkMode();
  }, []);

  // Show loading while checking mode
  if (checking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-400 border-t-transparent mx-auto"></div>
          <p className="mt-4 text-slate-300 text-lg">Cargando análisis...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

// ─── App Content ──────────────────────────────────────────────────────────────

function ProjectRedirect() {
  const { projectId } = useParams();
  return <Navigate to={`/project/${projectId}/snapshot/latest/overview`} replace />;
}

function AppContent() {
  // Enable global search keyboard shortcut (Ctrl+K / Cmd+K)
  useGlobalSearch();

  console.log('🎨 App component rendering...');
  return (
    <StaticModeHandler>
      <Suspense fallback={
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-400 border-t-transparent mx-auto"></div>
            <p className="mt-4 text-slate-300 text-lg">Cargando vista...</p>
          </div>
        </div>
      }>
        <Routes>
          {/* Global Workspace Routes */}
          <Route path="/" element={<ProjectHub />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="/integrations" element={<IntegrationsPage />} />
          <Route path="/settings" element={<SettingsPage />} />

          {/* Legacy backward compatibility redirect */}
          <Route path="/project/:projectId" element={<ProjectRedirect />} />
          
          {/* Project-level Routes with Snapshot Context */}
          <Route path="/project/:projectId/snapshot/:snapshotId/*" element={<ProjectDashboard />} />
          <Route path="/project/:projectId/snapshot/:snapshotId/services/:serviceId" element={<ServiceDetailPage />} />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </StaticModeHandler>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <HashRouter>
        <AppContent />
      </HashRouter>
    </QueryClientProvider>
  );
}
