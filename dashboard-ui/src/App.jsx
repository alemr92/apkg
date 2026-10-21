import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { WorkspaceApp } from './WorkspaceApp';
import LegacyDashboard from './LegacyDashboard';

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
          <Route path="/legacy/*" element={<LegacyDashboard />} />
          <Route path="/classic/*" element={<Navigate to="/legacy" replace />} />
          <Route path="*" element={<WorkspaceApp />} />
        </Routes>
      </HashRouter>
    </QueryClientProvider>
  );
}
