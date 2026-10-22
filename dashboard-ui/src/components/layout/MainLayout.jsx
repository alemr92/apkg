import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDashboardStore } from '@/state/dashboardStore';
import { Drawer2026 } from '../ui/Drawer2026.tsx';

export function MainLayout({ 
  topbar,
  sidebar, 
  main, 
  panel,
  panelOpen,
  onPanelClose
}) {
  const theme = useDashboardStore((state) => state.theme);
  const mobileSidebarOpen = useDashboardStore((state) => state.mobileSidebarOpen);
  const setMobileSidebarOpen = useDashboardStore((state) => state.setMobileSidebarOpen);

  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'light') {
      html.classList.remove('dark');
    } else {
      html.classList.add('dark');
    }
  }, [theme]);

  return (
    <div className="flex h-screen w-screen overflow-hidden" style={{ backgroundColor: 'var(--background)' }}>
      {/* LEFT SIDEBAR */}
      {sidebar && (
        <aside className="hidden lg:flex lg:flex-shrink-0 w-[280px] flex-col z-10 h-full" style={{
          backgroundColor: 'var(--theme-sidebar-bg)',
          borderRight: '1px solid var(--border)'
        }}>
          {sidebar}
        </aside>
      )}

      {/* RIGHT CONTAINER */}
      <div className="flex-1 flex flex-col overflow-hidden h-full">
        {/* TOPBAR */}
        {topbar && <div className="flex-shrink-0 z-20">{topbar}</div>}

        {/* MAIN CONTENT */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden relative scrollbar-hide">
          <div className="h-full">
            {main}
          </div>
        </main>
      </div>

      {/* RIGHT PANEL - Drawer2026 */}
      <Drawer2026 open={panelOpen} onClose={onPanelClose} title="Entity Details">
        {panel}
      </Drawer2026>

      {/* MOBILE SIDEBAR */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <motion.div className="fixed inset-0 z-50 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setMobileSidebarOpen(false)} />
            <motion.aside className="relative w-[280px] h-full flex flex-col"
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              style={{ backgroundColor: 'var(--theme-sidebar-bg)' }}>
              {sidebar}
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="lg:hidden fixed bottom-4 right-4 z-40">
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="flex items-center justify-center w-12 h-12 rounded-full shadow-lg text-white"
          style={{ background: 'var(--violet-solid)' }}
          aria-label={mobileSidebarOpen ? 'Close navigation' : 'Open navigation'}
          title={mobileSidebarOpen ? 'Close menu' : 'Open menu'}
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}
