import React, { lazy, Suspense } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { WorkspaceApp } from './WorkspaceApp';

// The classic dashboard pulls in chart libraries that the workspace does not
// need on first load, so keep it in its own chunk.
const LegacyDashboard = lazy(() => import('./LegacyDashboard'));

function LegacyLoading() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--background)]">
      <p className="text-sm text-[var(--muted-foreground)]">Cargando dashboard clásico…</p>
    </div>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 30000,
    },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <HashRouter>
        <Routes>
          {/* Classic single-page dashboard kept as a fallback while the v2.6
              workspace shell is rolled out. */}
          <Route
            path="/legacy/*"
            element={
              <Suspense fallback={<LegacyLoading />}>
                <LegacyDashboard />
              </Suspense>
            }
          />
          <Route path="/classic/*" element={<Navigate to="/legacy" replace />} />
          <Route path="*" element={<WorkspaceApp />} />
        </Routes>
      </HashRouter>
    </QueryClientProvider>
  );
}
