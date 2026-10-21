import React, { useState } from 'react';
import {
  MagnifyingGlassIcon,
  MoonIcon,
  SunIcon,
  ArrowDownTrayIcon,
  ShareIcon,
  PrinterIcon,
  Bars3Icon,
  XMarkIcon,
  ChevronDownIcon,
  DocumentTextIcon,
  DocumentArrowDownIcon,
  TableCellsIcon,
} from '@heroicons/react/24/outline';
import { useDashboardStore } from '../../state/dashboardStore';

function downloadFile(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function escapeCsv(value) {
  const text = value == null ? '' : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function buildEntitiesCsv(model) {
  const rows = [['type', 'name', 'module', 'file', 'methods', 'endpoints', 'description']];
  Object.entries(model?.entities || {}).forEach(([type, entities]) => {
    (entities || []).forEach((entity) => {
      rows.push([
        type,
        entity.name,
        entity.module || entity.package || '',
        entity.file || '',
        (entity.methods || []).length,
        (entity.endpoints || []).length,
        entity.description || '',
      ]);
    });
  });
  return rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n');
}

export function ModernHeader({ onToggleSidebar, sidebarOpen, model, summary }) {
  const theme = useDashboardStore((state) => state.theme);
  const toggleTheme = useDashboardStore((state) => state.toggleTheme);
  const filters = useDashboardStore((state) => state.filters);
  const setFilters = useDashboardStore((state) => state.setFilters);
  const locale = useDashboardStore((state) => state.locale);
  const setLocale = useDashboardStore((state) => state.setLocale);
  
  const [showExportMenu, setShowExportMenu] = useState(false);

  const handleExport = (format) => {
    setShowExportMenu(false);
    if (!model) {
      return;
    }
    const projectName = model.metadata?.project_name || 'apkg-analysis';
    if (format === 'json') {
      downloadFile(`${projectName}.json`, JSON.stringify({ model, summary }, null, 2), 'application/json');
    } else if (format === 'csv') {
      downloadFile(`${projectName}-entities.csv`, buildEntitiesCsv(model), 'text/csv;charset=utf-8');
    } else if (format === 'pdf') {
      window.print();
    }
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'APKG Analysis Report',
        text: 'Check out this architecture analysis',
        url: window.location.href,
      }).catch(console.error);
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md">
      <div className="flex h-16 items-center gap-4 px-4 sm:px-6">
        {/* Mobile Menu Toggle */}
        <button
          onClick={onToggleSidebar}
          className="btn-ghost md:hidden h-10 w-10 p-0"
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? (
            <XMarkIcon className="h-5 w-5" />
          ) : (
            <Bars3Icon className="h-5 w-5" />
          )}
        </button>

        {/* Search Bar */}
        <div className="flex-1 max-w-xl">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filters.query || ''}
              onChange={(e) => setFilters({ query: e.target.value })}
              placeholder="Search classes, methods, endpoints..."
              className="w-full rounded-lg bg-slate-100 dark:bg-slate-800 border-0 pl-10 pr-4 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-primary-500 transition-all"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Export Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="btn-secondary hidden sm:flex items-center gap-2 h-10"
            >
              <ArrowDownTrayIcon className="h-4 w-4" />
              <span className="hidden lg:inline">Export</span>
              <ChevronDownIcon className="h-3 w-3" />
            </button>
            
            {showExportMenu && (
              <>
                <div 
                  className="fixed inset-0 z-10" 
                  onClick={() => setShowExportMenu(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-48 z-20 rounded-xl bg-white dark:bg-slate-800 shadow-xl border border-slate-200 dark:border-slate-700 py-2">
                  <button
                    onClick={() => handleExport('pdf')}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <DocumentTextIcon className="h-4 w-4" />
                    Print / Save as PDF
                  </button>
                  <button
                    onClick={() => handleExport('json')}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <DocumentArrowDownIcon className="h-4 w-4" />
                    Export as JSON
                  </button>
                  <button
                    onClick={() => handleExport('csv')}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors"
                  >
                    <TableCellsIcon className="h-4 w-4" />
                    Export as CSV
                  </button>
                </div>
              </>
            )}
          </div>

          {/* Share Button */}
          <button
            onClick={handleShare}
            className="btn-ghost hidden sm:flex h-10 w-10 p-0"
            title="Share"
          >
            <ShareIcon className="h-5 w-5" />
          </button>

          {/* Print Button */}
          <button
            onClick={handlePrint}
            className="btn-ghost hidden sm:flex h-10 w-10 p-0"
            title="Print"
          >
            <PrinterIcon className="h-5 w-5" />
          </button>

          {/* Language Selector */}
          <div className="hidden sm:flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-1">
            {['es', 'en'].map((lang) => (
              <button
                key={lang}
                onClick={() => setLocale(lang)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold uppercase transition-all ${
                  locale === lang
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {lang}
              </button>
            ))}
          </div>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="btn-ghost h-10 w-10 p-0"
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? (
              <SunIcon className="h-5 w-5" />
            ) : (
              <MoonIcon className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
