import { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { WorkspaceApp } from './WorkspaceApp';
import { Toaster } from './components/ui/Toaster';
import { isBrowserOffline } from './lib/registerServiceWorker';
import { useTranslation } from './hooks/useTranslation';

/** FE-11: non-blocking offline notice. The read-only shell keeps working;
 *  server-backed actions fail honestly instead of pretending to save. */
function OfflineBanner() {
  const { t } = useTranslation();
  const [offline, setOffline] = useState(isBrowserOffline);

  useEffect(() => {
    const goOffline = () => setOffline(true);
    const goOnline = () => setOffline(false);
    window.addEventListener('offline', goOffline);
    window.addEventListener('online', goOnline);
    return () => {
      window.removeEventListener('offline', goOffline);
      window.removeEventListener('online', goOnline);
    };
  }, []);

  if (!offline) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-0 top-0 z-[200] border-b border-[var(--border)] bg-[var(--gold)] px-4 py-2 text-center text-xs font-semibold text-[#07110f]"
    >
      {t.get('offlineBanner.message')}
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
      {/* `user` disables transform and layout animations when the operating
          system asks for reduced motion; opacity fades remain, matching the
          CSS reset in styles.css. */}
      <MotionConfig reducedMotion="user">
        <BrowserRouter>
          <Routes>
            {/* The classic dashboard was retired in favor of the workspace shell.
                Old bookmarks keep working by redirecting to the project list. */}
            <Route path="/legacy/*" element={<Navigate to="/" replace />} />
            <Route path="/classic/*" element={<Navigate to="/" replace />} />
            <Route path="*" element={<WorkspaceApp />} />
          </Routes>
        </BrowserRouter>
        <Toaster />
        <OfflineBanner />
      </MotionConfig>
    </QueryClientProvider>
  );
}
