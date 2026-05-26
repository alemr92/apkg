import React from 'react';
import {
  Bars3Icon,
  BellIcon,
  ChevronRightIcon,
  ChartBarIcon,
  CircleStackIcon,
  CodeBracketIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  MoonIcon,
  SunIcon,
  ViewColumnsIcon,
  ArrowsRightLeftIcon,
  CpuChipIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline';
import { useDashboardStore } from '../state/dashboardStore';
import { getUICopy } from '../lib/uiCopy';

const palette = {
  light: {
    bg: 'bg-slate-50 text-slate-900',
    header: 'bg-white/90 border-slate-200',
    sidebar: 'bg-white/95 border-slate-200 text-slate-900',
    surface: 'bg-white',
  },
  dark: {
    bg: 'bg-slate-950 text-slate-50',
    header: 'bg-slate-950/80 border-slate-800',
    sidebar: 'bg-slate-950/95 border-slate-800 text-slate-50',
    surface: 'bg-slate-900',
  },
};

export function Layout({ model, summary, loading, error, children }) {
  const theme = useDashboardStore((state) => state.theme);
  const locale = useDashboardStore((state) => state.locale);
  const setLocale = useDashboardStore((state) => state.setLocale);
  const toggleTheme = useDashboardStore((state) => state.toggleTheme);
  const drawerOpen = useDashboardStore((state) => state.drawerOpen);
  const setDrawerOpen = useDashboardStore((state) => state.setDrawerOpen);
  const activeSection = useDashboardStore((state) => state.activeSection);
  const setActiveSection = useDashboardStore((state) => state.setActiveSection);
  const setFilters = useDashboardStore((state) => state.setFilters);
  const query = useDashboardStore((state) => state.filters.query);
  const copy = getUICopy(locale);

  return (
    <div className="app-shell font-sans">
      <aside className={`app-sidebar fixed inset-y-0 left-0 z-30 w-72 shadow-sm transition-transform md:translate-x-0 ${drawerOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <Sidebar model={model} summary={summary} activeSection={activeSection} onChangeSection={setActiveSection} onNavigate={() => setDrawerOpen(false)} />
      </aside>

      <div className="md:pl-72">
        <header className="app-topbar sticky top-0 z-20">
          <div className="mx-auto flex max-w-[1600px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <button className="tabler-icon-button inline-flex h-11 w-11 rounded-xl md:hidden" onClick={() => setDrawerOpen(!drawerOpen)}>
              <Bars3Icon className="h-5 w-5" />
            </button>
            <div className="hidden flex-1 flex-col md:flex">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
                <span>{breadcrumbLabel(activeSection, copy)}</span>
                <ChevronRightIcon className="h-3.5 w-3.5" />
                <span>{copy.dashboard}</span>
              </div>
              <div className="mt-0.5 text-sm text-slate-500">
                {copy.dashboardSubtitle}
              </div>
            </div>
            <div className="topbar-search flex min-w-0 flex-1 items-center gap-3">
              <MagnifyingGlassIcon className="h-5 w-5 text-slate-400" />
              <input
                value={query}
                onChange={(event) => setFilters({ query: event.target.value })}
                className="w-full bg-transparent text-sm outline-none placeholder:text-slate-400"
                placeholder={copy.searchPlaceholder}
              />
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <span className="uppercase tracking-[0.18em] text-slate-500">Idioma</span>
              {['es', 'en'].map((code) => (
                <button
                  key={code}
                  onClick={() => setLocale(code)}
                  className={`rounded-lg px-3 py-2 transition ${locale === code ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900' : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'}`}
                  aria-label={code === 'es' ? 'Seleccionar español' : 'Select English'}
                >
                  {code === 'es' ? 'ES' : 'EN'}
                </button>
              ))}
            </div>
            <button
              onClick={toggleTheme}
              className="tabler-icon-button inline-flex h-11 w-11 rounded-xl"
            >
              {theme === 'dark' ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
            </button>
            <button className="tabler-action-button inline-flex h-11 items-center gap-2 rounded-xl px-4 text-sm font-medium">
              <BellIcon className="h-5 w-5" />
              {copy.userLabel}
            </button>
          </div>
        </header>

        <main className="app-main flex flex-col gap-6">
          {loading ? <InfoBanner type="info" title="Loading analysis file" message="The dashboard is trying to load the generated APKG analysis JSON." /> : null}
          {error ? <InfoBanner type="warning" title="Fallback active" message={error} /> : null}
          {children}
        </main>
      </div>
    </div>
  );
}

function Sidebar({ model, summary, activeSection, onChangeSection, onNavigate }) {
  const locale = useDashboardStore((state) => state.locale);
  const focusModule = useDashboardStore((state) => state.focusModule);
  const setFocusModule = useDashboardStore((state) => state.setFocusModule);
  const copy = getUICopy(locale);
  const sections = [
    { id: 'home', label: copy.nav.dashboard, icon: ViewColumnsIcon },
    { id: 'architecture', label: copy.nav.architecture, icon: CpuChipIcon },
    { id: 'controllers', label: copy.nav.controllers, icon: CodeBracketIcon },
    { id: 'services', label: copy.nav.services, icon: CircleStackIcon },
    { id: 'repositories', label: copy.nav.repositories, icon: ArrowsRightLeftIcon },
    { id: 'dtos', label: copy.nav.dtos, icon: ChartBarIcon },
  ];

  return (
    <div className="flex h-full flex-col text-slate-100 backdrop-blur">
      <div className="border-b border-white/10 px-5 py-5">
        <div className="app-brand">
          <div className="app-brand-mark">
            <ChartBarIcon className="h-6 w-6" />
          </div>
          <div>
            <p className="app-brand-title">APKG Studio</p>
            <p className="app-brand-subtitle">Tabler-style Java analysis dashboard</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto space-y-1 p-4">
        {sections.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => {
              onChangeSection(id);
              onNavigate?.();
            }}
            className={`app-nav-button ${activeSection === id ? 'app-nav-button--active' : 'app-nav-button--idle'}`}
          >
            <Icon className="h-5 w-5" />
            <span>{label}</span>
          </button>
        ))}

        {/* Focus Mode — module filter */}
        {summary?.moduleMap?.length > 0 && (
          <div className="mt-4 border-t border-white/10 pt-4">
            <div className="mb-2 flex items-center justify-between px-1">
              <div className="flex items-center gap-2">
                <FunnelIcon className="h-3.5 w-3.5 text-sky-300" />
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-200">Focus Mode</span>
              </div>
              {focusModule && (
                <button onClick={() => setFocusModule(null)} className="flex items-center gap-1 text-xs text-slate-400 hover:text-white transition">
                  <XMarkIcon className="h-3.5 w-3.5" />Limpiar
                </button>
              )}
            </div>
            {summary.moduleMap.map((mod) => {
              const label = mod.module.split('.').pop() || mod.module;
              const isActive = focusModule === mod.module;
              return (
                <button
                  key={mod.module}
                  onClick={() => setFocusModule(isActive ? null : mod.module)}
                  title={mod.module}
                  className={`app-nav-button w-full text-left ${isActive ? 'app-nav-button--active' : 'app-nav-button--idle'}`}
                >
                  <span className="truncate text-sm">{label}</span>
                  <span className="ml-auto shrink-0 rounded-full bg-white/10 px-1.5 py-0.5 text-[10px]">{mod.entityCount}</span>
                </button>
              );
            })}
          </div>
        )}
      </nav>

      <div className="border-t border-white/10 p-4">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-slate-100 shadow-sm">
          <p className="text-xs uppercase tracking-[0.22em] text-sky-200">{copy.projectLabel}</p>
          <p className="mt-1 text-sm font-semibold">{model.project_name}</p>
          <p className="mt-1 text-xs text-slate-300">{model.statistics?.total_files ?? 0} files detected</p>
          <p className="mt-2 text-xs leading-5 text-slate-300">{copy.projectHint}</p>
          <div className="mt-3 flex items-center gap-2 text-xs font-semibold">
            <span className="rounded-full bg-sky-500/15 px-2.5 py-1 text-sky-200">ES</span>
            <span className="text-slate-400">{locale === 'es' ? 'Predeterminado' : 'Default'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoBanner({ type, title, message }) {
  const styles = type === 'warning'
    ? 'border-amber-200 bg-amber-50 text-amber-800'
    : 'border-sky-200 bg-sky-50 text-sky-800';

  return (
    <div className={`rounded-2xl border px-4 py-3 text-sm shadow-sm ${styles}`}>
      <p className="font-semibold">{title}</p>
      <p className="mt-1">{message}</p>
    </div>
  );
}

function breadcrumbLabel(section, copy) {
  switch (section) {
    case 'architecture':
      return copy.nav.architecture;
    case 'controllers':
      return copy.nav.controllers;
    case 'services':
      return copy.nav.services;
    case 'repositories':
      return copy.nav.repositories;
    case 'dtos':
      return copy.nav.dtos;
    default:
      return copy.nav.dashboard;
  }
}