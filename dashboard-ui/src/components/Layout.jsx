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
  ArrowPathIcon,
  ExclamationTriangleIcon,
  ShieldCheckIcon,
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
    { id: 'risks', label: 'Riesgos & Smells', icon: ExclamationTriangleIcon },
    { id: 'score', label: 'Health Score', icon: ShieldCheckIcon },
    { id: 'architecture', label: copy.nav.architecture, icon: CpuChipIcon },
    { id: 'comparison', label: 'Comparación', icon: ArrowPathIcon },
    { id: 'controllers', label: copy.nav.controllers, icon: CodeBracketIcon },
    { id: 'services', label: copy.nav.services, icon: CircleStackIcon },
    { id: 'repositories', label: copy.nav.repositories, icon: ArrowsRightLeftIcon },
    { id: 'dtos', label: copy.nav.dtos, icon: ChartBarIcon },
  ];

  const handleNavClick = (id) => {
    onChangeSection(id);
    onNavigate?.();
    // Scroll suave a la sección
    setTimeout(() => {
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 100);
  };

  // Estadísticas del proyecto
  const stats = model?.statistics || {};
  const projectName = model?.metadata?.project_name || 'APKG Analysis';
  const totalEntities = 
    (model?.entities?.controllers?.length || 0) +
    (model?.entities?.services?.length || 0) +
    (model?.entities?.repositories?.length || 0) +
    (model?.entities?.dtos?.length || 0);

  return (
    <div className="flex h-full flex-col backdrop-blur">
      {/* Header con logo mejorado */}
      <div className="border-b border-slate-200 bg-gradient-to-br from-indigo-500 to-purple-600 px-6 py-6 dark:border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 shadow-lg backdrop-blur">
            <ChartBarIcon className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">APKG Studio</h1>
            <p className="text-xs text-indigo-100">Architecture Intelligence</p>
          </div>
        </div>
      </div>

      {/* Stats cards */}
      <div className="space-y-2 border-b border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {locale === 'es' ? 'Proyecto' : 'Project'}
        </div>
        <div className="text-sm font-medium text-slate-900 dark:text-slate-100">
          {projectName}
        </div>
        <div className="grid grid-cols-2 gap-2 pt-2">
          <div className="rounded-lg bg-white p-3 shadow-sm dark:bg-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {locale === 'es' ? 'Entidades' : 'Entities'}
            </div>
            <div className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
              {totalEntities}
            </div>
          </div>
          <div className="rounded-lg bg-white p-3 shadow-sm dark:bg-slate-800">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {locale === 'es' ? 'Confianza' : 'Confidence'}
            </div>
            <div className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
              {stats.confidence ?? 0}%
            </div>
          </div>
        </div>
      </div>

      {/* Navegación principal */}
      <nav className="flex-1 overflow-y-auto overflow-x-hidden p-4">
        <div className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {locale === 'es' ? 'Navegación' : 'Navigation'}
        </div>
        <div className="space-y-1">
          {sections.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => handleNavClick(id)}
              className={`app-nav-button w-full ${activeSection === id ? 'app-nav-button--active' : 'app-nav-button--idle'}`}
            >
              <Icon className="h-5 w-5" />
              <span className="flex-1 text-left">{label}</span>
              {activeSection === id && (
                <div className="h-2 w-2 rounded-full bg-indigo-600 dark:bg-indigo-400"></div>
              )}
            </button>
          ))}
        </div>

        {/* Focus Mode — module filter */}
        {summary?.moduleMap?.length > 0 && (
          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FunnelIcon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Focus Mode
                </span>
              </div>
              {focusModule && (
                <button
                  onClick={() => setFocusModule(null)}
                  className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <XMarkIcon className="h-3.5 w-3.5" />
                  {locale === 'es' ? 'Limpiar' : 'Clear'}
                </button>
              )}
            </div>
            <div className="space-y-1">
              {summary.moduleMap.map((mod) => {
                const label = mod.module.split('.').slice(-2).join('.') || mod.module;
                const isActive = focusModule === mod.module;
                return (
                  <button
                    key={mod.module}
                    onClick={() => setFocusModule(isActive ? null : mod.module)}
                    title={mod.module}
                    className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
                      isActive
                        ? 'bg-indigo-50 font-medium text-indigo-900 dark:bg-indigo-950/30 dark:text-indigo-200'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex-1 truncate text-left">{label}</span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                      isActive
                        ? 'bg-indigo-200 text-indigo-900 dark:bg-indigo-800 dark:text-indigo-100'
                        : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                    }`}>
                      {mod.entityCount}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </nav>

      {/* Footer con metadata */}
      <div className="border-t border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-700 dark:bg-slate-800">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-950">
              <ChartBarIcon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">APKG v1.1.0</p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {model?.statistics?.total_files ?? 0} {locale === 'es' ? 'archivos' : 'files'}
              </p>
            </div>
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
    case 'comparison':
      return 'Comparación';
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
