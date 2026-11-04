import React, { useState, useEffect } from 'react';
import { ModernSidebar } from './ui/ModernSidebar';
import { ModernHeader } from './ui/ModernHeader';
import { useDashboardStore } from '../state/dashboardStore';
import { ExclamationTriangleIcon, InformationCircleIcon } from '@heroicons/react/24/outline';

export function Layout({ model, summary, loading, error, children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const theme = useDashboardStore((state) => state.theme);

  // Apply dark mode class to html element
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [theme]);

  // Close sidebar on mobile when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (sidebarOpen && window.innerWidth < 768) {
        const sidebar = document.getElementById('mobile-sidebar');
        if (sidebar && !sidebar.contains(e.target)) {
          setSidebarOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [sidebarOpen]);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-950">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex md:flex-shrink-0">
        <div className="flex w-72 flex-col">
          <ModernSidebar model={model} summary={summary} />
        </div>
      </aside>

      {/* Sidebar - Mobile */}
      {sidebarOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
          <aside
            id="mobile-sidebar"
            className="fixed inset-y-0 left-0 z-50 w-72 md:hidden animate-slide-in-left"
          >
            <ModernSidebar 
              model={model} 
              summary={summary} 
              onClose={() => setSidebarOpen(false)}
            />
          </aside>
        </>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <ModernHeader 
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          sidebarOpen={sidebarOpen}
          model={model}
          summary={summary}
        />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[1800px] p-4 sm:p-6 lg:p-8">
            {/* Loading State */}
            {loading && (
              <div className="mb-6 animate-fade-in-down">
                <InfoBanner 
                  type="info" 
                  title="Loading Analysis" 
                  message="Loading the generated APKG analysis data..." 
                />
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="mb-6 animate-fade-in-down">
                <InfoBanner 
                  type="warning" 
                  title="Fallback Mode Active" 
                  message={error} 
                />
              </div>
            )}

            {/* Main Content */}
            <div className="space-y-6">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

// Info Banner Component
function InfoBanner({ type, title, message }) {
  const config = {
    info: {
      bg: 'bg-info-50 dark:bg-info-900/20',
      border: 'border-info-200 dark:border-info-800',
      icon: 'text-info-600 dark:text-info-400',
      title: 'text-info-900 dark:text-info-100',
      message: 'text-info-700 dark:text-info-300',
      Icon: InformationCircleIcon,
    },
    warning: {
      bg: 'bg-warning-50 dark:bg-warning-900/20',
      border: 'border-warning-200 dark:border-warning-800',
      icon: 'text-warning-600 dark:text-warning-400',
      title: 'text-warning-900 dark:text-warning-100',
      message: 'text-warning-700 dark:text-warning-300',
      Icon: ExclamationTriangleIcon,
    },
  };

  const style = config[type] || config.info;
  const Icon = style.Icon;

  return (
    <div className={`rounded-xl border ${style.bg} ${style.border} p-4`}>
      <div className="flex items-start gap-3">
        <Icon className={`h-5 w-5 flex-shrink-0 ${style.icon} mt-0.5`} />
        <div className="flex-1 min-w-0">
          <h3 className={`text-sm font-semibold ${style.title}`}>{title}</h3>
          <p className={`mt-1 text-sm ${style.message}`}>{message}</p>
        </div>
      </div>
    </div>
  );
}
