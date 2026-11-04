import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useDashboardStore } from '@/state/dashboardStore';
import { Drawer2026 } from '../ui/Drawer2026.tsx';

export function MainLayout({
  topbar,
  sidebar,
  main,
  panel,
  panelOpen,
  onPanelClose,
}) {
  const theme = useDashboardStore((state) => state.theme);
  const mobileSidebarOpen = useDashboardStore((state) => state.mobileSidebarOpen);
  const setMobileSidebarOpen = useDashboardStore((state) => state.setMobileSidebarOpen);

  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'light') {
      html.classList.remove('dark');
      html.classList.add('light');
    } else {
      html.classList.remove('light');
      html.classList.add('dark');
    }
  }, [theme]);

  return (
    <div className="app-shell flex h-screen w-screen overflow-hidden">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-[var(--primary)] focus:px-3 focus:py-2 focus:text-xs focus:font-bold focus:text-[var(--primary-foreground)]"
      >
        Saltar al contenido
      </a>

      {sidebar && (
        <aside
          className="hidden h-full flex-shrink-0 flex-col border-r border-[var(--border)] lg:flex"
          style={{ width: 'var(--sidebar-width)', backgroundColor: 'var(--theme-sidebar-bg)' }}
        >
          {sidebar}
        </aside>
      )}

      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        {topbar && <div className="z-20 flex-shrink-0">{topbar}</div>}

        <main
          id="main-content"
          className="relative flex-1 overflow-y-auto overflow-x-hidden scrollbar-hide"
        >
          <div className="app-content">{main}</div>
        </main>
      </div>

      <Drawer2026 open={panelOpen} onClose={onPanelClose} title="Detalle de entidad">
        {panel}
      </Drawer2026>

      <AnimatePresence>
        {mobileSidebarOpen && (
          <motion.div
            className="fixed inset-0 z-50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <button
              type="button"
              aria-label="Cerrar navegación"
              className="absolute inset-0 bg-black/55 backdrop-blur-sm"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <motion.aside
              className="relative flex h-full w-[var(--sidebar-width)] flex-col border-r border-[var(--border)]"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 320 }}
              style={{ backgroundColor: 'var(--theme-sidebar-bg)' }}
            >
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                aria-label="Cerrar navegación"
                className="absolute right-2 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)]"
              >
                <X size={16} aria-hidden="true" />
              </button>
              {sidebar}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="fixed bottom-4 right-4 z-40 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-strong)] text-[var(--primary-foreground)] shadow-lg"
          style={{ background: 'var(--primary)' }}
          aria-label={mobileSidebarOpen ? 'Cerrar navegación' : 'Abrir navegación'}
          aria-expanded={mobileSidebarOpen}
        >
          <Menu size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
