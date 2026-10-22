import React, { useMemo } from 'react';
import { useDashboardStore } from '../state/dashboardStore';
import { getUICopy } from '../lib/uiCopy';
import { ComplexityDistributionChart, ConfidenceTrendChart, MethodDistributionChart, LayeredArchitectureHealth } from './EnhancedDetailPanels';

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function listLength(value) {
  return asArray(value).length;
}

function joinList(value, separator = ', ') {
  const items = asArray(value).map((item) => String(item).trim()).filter(Boolean);
  return items.length ? items.join(separator) : '—';
}

function Panel({ title, subtitle, children }) {
  return (
    <section className="app-card">
      <div className="app-card__header">
        <h2 className="app-card__title">{title}</h2>
        {subtitle ? <p className="app-card__subtitle">{subtitle}</p> : null}
      </div>
      <div className="app-card__body">{children}</div>
    </section>
  );
}

function ConfidenceBadge({ value }) {
  const tone = value >= 90 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : value >= 75 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-red-50 text-red-700 border-red-200';
  return <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${tone}`}>{value}%</span>;
}

function ComponentTable({ headers, rows }) {
  return (
    <div className="dashboard-table">
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
        <thead className="bg-slate-50 dark:bg-slate-950/50">
          <tr>
            {headers.map((header) => (
              <th key={header} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
          {rows.map((row, index) => (
            <tr key={index} onClick={row.onClick} className="cursor-pointer transition hover:bg-indigo-50/50 dark:hover:bg-slate-800/80">
              {row.cells.map((cell, cellIndex) => (
                <td key={cellIndex} className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ExpandableCard({ title, subtitle, children }) {
  return (
    <details className="app-accordion group">
      <summary className="cursor-pointer list-none">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white">{title}</h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>
          </div>
          <span className="app-accordion__pill group-open:bg-amber-50 group-open:text-amber-600">Details</span>
        </div>
      </summary>
      <div className="mt-4 border-t border-slate-200 pt-4 dark:border-slate-800">{children}</div>
    </details>
  );
}

function DetailList({ label, value }) {
  return (
    <div className="detail-row">
      <span className="detail-row__label">{label}</span>
      <span className="detail-row__value">{value}</span>
    </div>
  );
}

function FieldCardGrid({ fields }) {
  return (
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      {fields.map((field) => (
        <div key={field.name} className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">{field.name}</p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{field.type}</p>
        </div>
      ))}
    </div>
  );
}

function EntityDiagram({ repo }) {
  return (
    <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
      <div className="flex items-center justify-between text-xs font-medium uppercase tracking-[0.2em] text-slate-500">
        <span>Entity diagram</span>
        <span>{repo.entity}</span>
      </div>
      <div className="mt-4 flex items-center justify-between gap-3 text-center text-xs text-slate-600 dark:text-slate-300">
        <span className="rounded-full bg-indigo-50 px-3 py-2 text-indigo-700">{repo.name}</span>
        <span>{'→'}</span>
        <span className="rounded-full bg-amber-50 px-3 py-2 text-amber-700">{repo.entity}</span>
      </div>
    </div>
  );
}

function MethodPanel({ method, onOpen }) {
  return (
    <button onClick={onOpen} className="w-full rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-slate-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-semibold text-slate-900 dark:text-white">{method.name}</p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{method.description}</p>
        </div>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-600">{method.httpMethod || 'METHOD'}</span>
      </div>
      <div className="mt-3 grid gap-2 text-xs text-slate-500 sm:grid-cols-2 dark:text-slate-400">
        <span>{method.signature || method.path}</span>
        <span>{method.returnType}</span>
      </div>
    </button>
  );
}

function filterByFocusModule(entities, focusModule, summary) {
  if (!focusModule || !summary?.moduleMap?.length) return entities;
  const mod = summary.moduleMap.find((m) => m.module === focusModule);
  if (!mod || !mod.entities.length) return entities;
  const names = new Set(mod.entities.map((e) => e.name));
  return entities.filter((e) => names.has(e.name));
}

export function DashboardSections({ model, summary, onOpenEntity }) {
  const focusModule = useDashboardStore((state) => state.focusModule);
  const setFocusModule = useDashboardStore((state) => state.setFocusModule);
  const activeSection = useDashboardStore((state) => state.activeSection);
  const filters = useDashboardStore((state) => state.filters);
  const setSelectedMethod = useDashboardStore((state) => state.setSelectedMethod);
  const locale = useDashboardStore((state) => state.locale);
  const copy = getUICopy(locale);

  const filtered = useMemo(() => {
    const base = filterComponents(model, filters);
    if (!focusModule || !summary) return base;
    return {
      controllers: filterByFocusModule(base.controllers, focusModule, summary),
      services: filterByFocusModule(base.services, focusModule, summary),
      repositories: filterByFocusModule(base.repositories, focusModule, summary),
      dtos: filterByFocusModule(base.dtos, focusModule, summary),
    };
  }, [model, filters, focusModule, summary]);
  const visibleSection = activeSection === 'home' ? ['controllers', 'services', 'repositories', 'dtos'] : [activeSection];

  return (
    <section className="grid gap-6 xl:grid-cols-[280px_1fr]">
      <div className="app-card p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">{copy.filters.title}</h2>
          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-300">{copy.filters.live}</span>
        </div>
        <p className="mb-4 text-xs leading-5 text-slate-500 dark:text-slate-400">{activeSection === 'home' ? copy.sections.home : copy.sections[activeSection]}</p>
        <FilterBlock />
      </div>

      <div className="space-y-6">
        <SectionToolbar />
        {focusModule && (
          <div className="flex items-center gap-3 rounded-2xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm dark:border-indigo-800 dark:bg-indigo-950/30">
            <span className="font-semibold text-indigo-700 dark:text-indigo-300">Focus: {focusModule.split('.').pop()}</span>
            <button onClick={() => setFocusModule(null)} className="ml-auto text-xs text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-200 transition">× Limpiar</button>
          </div>
        )}
        {visibleSection.includes('controllers') ? <div id="controllers" className="scroll-mt-24"><ControllersSection model={model} filtered={filtered.controllers} summary={summary} onOpenMethod={setSelectedMethod} onOpenEntity={onOpenEntity} /></div> : null}
        {visibleSection.includes('services') ? <div id="services" className="scroll-mt-24"><ServicesSection model={model} filtered={filtered.services} summary={summary} onOpenMethod={setSelectedMethod} onOpenEntity={onOpenEntity} /></div> : null}
        {visibleSection.includes('repositories') ? <div id="repositories" className="scroll-mt-24"><RepositoriesSection model={model} filtered={filtered.repositories} summary={summary} onOpenEntity={onOpenEntity} /></div> : null}
        {visibleSection.includes('dtos') ? <div id="dtos" className="scroll-mt-24"><DTOsSection model={model} filtered={filtered.dtos} onOpenEntity={onOpenEntity} /></div> : null}
      </div>
    </section>
  );
}

function ControllersSection({ filtered, summary, onOpenMethod, onOpenEntity }) {
  const locale = useDashboardStore((state) => state.locale);
  const copy = getUICopy(locale);
  return (
    <>
      {/* Advanced Charts */}
      <div className="mb-6 grid gap-6 xl:grid-cols-2">
        <ComplexityDistributionChart entities={filtered} title="Complejidad de Controllers" />
        <ConfidenceTrendChart entities={filtered} title="Confianza en Controllers" />
      </div>

      <Panel title={copy.nav.controllers} subtitle={copy.sections.controllers}>
      <ComponentTable
        headers={['Nombre', 'Métodos', 'Endpoints', 'Confianza']}
        rows={filtered.map((controller) => ({
          cells: [controller.name, listLength(controller.methods), asArray(controller.methods).filter((method) => method.httpMethod).length, <ConfidenceBadge key={controller.name} value={controller.confidence} />],
          onClick: () => onOpenEntity ? onOpenEntity(controller) : onOpenMethod(asArray(controller.methods)[0] || null),
        }))}
      />
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {filtered.map((controller) => (
          <ExpandableCard key={controller.name} title={controller.name} subtitle={`${controller.annotation} · ${controller.basePath}`}>
            <DetailList label="Archivo" value={controller.file} />
            <DetailList label="Línea" value={controller.line} />
            <DetailList label="Relaciones" value={joinList(controller.relations, ' · ')} />
            <div className="mt-4 space-y-3">
              {asArray(controller.methods).map((method) => (
                <MethodPanel key={method.name} method={method} onOpen={() => onOpenMethod(method)} />
              ))}
            </div>
          </ExpandableCard>
        ))}
      </div>
    </Panel>
    </>
  );
}

function ServicesSection({ filtered, summary, onOpenMethod, onOpenEntity }) {
  const locale = useDashboardStore((state) => state.locale);
  const copy = getUICopy(locale);
  return (
    <>
      {/* Advanced Charts */}
      <div className="mb-6 grid gap-6 xl:grid-cols-2">
        <ComplexityDistributionChart entities={filtered} title="Complejidad de Services" />
        <ConfidenceTrendChart entities={filtered} title="Confianza en Services" />
      </div>

      <Panel title={copy.nav.services} subtitle={copy.sections.services}>
      <ComponentTable
        headers={['Nombre', 'Métodos', 'Dependencias', 'Usado por']}
        rows={filtered.map((service) => ({
          cells: [service.name, listLength(service.methods), listLength(service.dependencies), joinList(service.usedBy)],
          onClick: () => onOpenEntity ? onOpenEntity(service) : onOpenMethod(asArray(service.methods)[0] || null),
        }))}
      />
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {filtered.map((service) => {
          const implLabel = service.isImpl
            ? `impl. ${service.interfaceName}${service.interfaceExists ? ' ✓' : ''}`
            : service.annotation;
          const txLabel = service.transactional ? 'Transactional' : 'Non-transactional';
          return (
            <ExpandableCard key={service.name} title={service.name} subtitle={`${implLabel} · ${txLabel}`}>
              <DetailList label="Archivo" value={service.file} />
              {service.isImpl && (
                <DetailList label="Implementa" value={service.interfaceName + (service.interfaceExists ? ' (en el modelo)' : ' (interfaz no detectada)')} />
              )}
              <DetailList label="Dependencias inyectadas" value={joinList(service.dependencies)} />
              <DetailList label="Usado por" value={joinList(service.usedBy)} />
              <div className="mt-4 space-y-3">
                {asArray(service.methods).map((method) => (
                  <MethodPanel key={method.name} method={method} onOpen={() => onOpenMethod(method)} />
                ))}
              </div>
            </ExpandableCard>
          );
        })}
      </div>
    </Panel>
    </>
  );
}

function RepositoriesSection({ filtered, summary, onOpenEntity }) {
  const locale = useDashboardStore((state) => state.locale);
  const copy = getUICopy(locale);
  return (
    <>
      {/* Advanced Charts */}
      <div className="mb-6">
        <ComplexityDistributionChart entities={filtered} title="Complejidad de Repositories" />
      </div>

      <Panel title={copy.nav.repositories} subtitle={copy.sections.repositories}>
      <ComponentTable headers={['Nombre', 'Entity', 'Custom Methods']} rows={filtered.map((repo) => ({ cells: [repo.name, repo.entity, joinList(repo.customMethods)], onClick: () => onOpenEntity?.(repo) }))} />
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {filtered.map((repo) => (
          <ExpandableCard key={repo.name} title={repo.name} subtitle={`${repo.annotation} · ${repo.entity}`}>
            <DetailList label="JpaRepository" value={`JpaRepository<${repo.entity}, ID>`} />
            <DetailList label="Custom query methods" value={joinList(repo.customMethods)} />
            <DetailList label="Indices" value={joinList(repo.indices)} />
            <DetailList label="Relaciones" value={joinList(repo.relations, ' · ')} />
            <EntityDiagram repo={repo} />
          </ExpandableCard>
        ))}
      </div>
    </Panel>
    </>
  );
}

function DTOsSection({ filtered, onOpenEntity }) {
  const locale = useDashboardStore((state) => state.locale);
  const copy = getUICopy(locale);
  return (
    <Panel title={copy.nav.dtos} subtitle={copy.sections.dtos}>
      <ComponentTable headers={['Nombre', 'Campos', 'Usado en']} rows={filtered.map((dto) => ({ cells: [dto.name, listLength(dto.fields), joinList(dto.usedIn)], onClick: () => onOpenEntity?.(dto) }))} />
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {filtered.map((dto) => (
          <ExpandableCard key={dto.name} title={dto.name} subtitle={`${dto.file} · line ${dto.line}`}>
            <DetailList label="Campos" value={asArray(dto.fields).map((field) => `${field.name}: ${field.type}`).join(' | ') || '—'} />
            <DetailList label="Usado en" value={joinList(dto.usedIn)} />
            <DetailList label="Mapping" value={dto.mapping} />
            <FieldCardGrid fields={asArray(dto.fields)} />
          </ExpandableCard>
        ))}
      </div>
    </Panel>
  );
}

function FilterBlock() {
  const filters = useDashboardStore((state) => state.filters);
  const setFilters = useDashboardStore((state) => state.setFilters);
  const methods = ['all', 'GET', 'POST', 'PUT', 'DELETE'];
  const componentTypes = ['all', 'controllers', 'services', 'repositories', 'dtos'];

  const locale = useDashboardStore((state) => state.locale);
  const copy = getUICopy(locale);
  return (
    <div className="space-y-4">
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Component type</label>
        <select aria-label="Component type" value={filters.type} onChange={(event) => setFilters({ ...filters, type: event.target.value })} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900">
          {componentTypes.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">HTTP method</label>
        <select aria-label="HTTP method" value={filters.httpMethod} onChange={(event) => setFilters({ ...filters, httpMethod: event.target.value })} className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-900">
          {methods.map((item) => (
            <option key={item} value={item}>{item}</option>
          ))}
        </select>
      </div>
      <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{copy.filters.empty}</p>
    </div>
  );
}

function SectionToolbar() {
  const activeSection = useDashboardStore((state) => state.activeSection);
  return (
    <div className="app-toolbar flex flex-wrap items-center justify-between gap-3 p-4">
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Current view</p>
        <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{activeSection}</p>
      </div>
    </div>
  );
}

function filterComponents(model, filters) {
  const query = filters.query.trim().toLowerCase();
  const match = (entity, kind) => {
    if (filters.type !== 'all' && filters.type !== kind) return false;
    if (!query) return true;
    return JSON.stringify(entity).toLowerCase().includes(query);
  };
  return {
    controllers: model.entities.controllers.filter((item) => match(item, 'controllers')),
    services: model.entities.services.filter((item) => match(item, 'services')),
    repositories: model.entities.repositories.filter((item) => match(item, 'repositories')),
    dtos: model.entities.dtos.filter((item) => match(item, 'dtos')),
  };
}
