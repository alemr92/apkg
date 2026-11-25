import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { WorkspaceApp } from './WorkspaceApp';
import { Toaster } from './components/ui/Toaster';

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
          {/* The classic dashboard was retired in favor of the workspace shell.
              Old bookmarks keep working by redirecting to the project list. */}
          <Route path="/legacy/*" element={<Navigate to="/" replace />} />
          <Route path="/classic/*" element={<Navigate to="/" replace />} />
          <Route path="*" element={<WorkspaceApp />} />
        </Routes>
      </HashRouter>
      <Toaster />
    </QueryClientProvider>
  );
}
