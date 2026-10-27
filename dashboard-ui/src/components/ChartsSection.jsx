import React from 'react';
import { ResponsiveContainer, Tooltip, CartesianGrid, XAxis, YAxis, Line, AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { useDashboardStore } from '../state/dashboardStore';
import { getUICopy } from '../lib/uiCopy';
import { DependencyGraph } from './DependencyGraph';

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

export function ChartsSection({ model, summary, onOpenEntity }) {
  const locale = useDashboardStore((state) => state.locale);
  const focusModule = useDashboardStore((state) => state.focusModule);
  const copy = getUICopy(locale);
  const dimensions = architectureDimensions(model);

  return (
    <section id="section-charts" className="grid gap-6 scroll-mt-24 xl:grid-cols-[1.35fr_0.95fr]">
      <Panel title={copy.charts.architecture} subtitle={copy.charts.architectureSubtitle}>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-950/30">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={trendData(model)}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fill: '#64748b' }} />
                <YAxis tick={{ fill: '#64748b' }} />
                <Tooltip />
                <Area type="monotone" dataKey="confidence" stroke="#206bc4" fill="#e9f2ff" />
                <Line type="monotone" dataKey="cohesion" stroke="#f59f00" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3">
            <MiniStat label={locale === 'es' ? 'Complejidad' : 'Complexity'} value={dimensions.complexity} />
            <MiniStat label={locale === 'es' ? 'Acoplamiento' : 'Coupling'} value={dimensions.coupling} />
            <MiniStat label={locale === 'es' ? 'Cohesión' : 'Cohesion'} value={dimensions.cohesion} />
            <MiniStat label={locale === 'es' ? 'Mantenibilidad (proxy)' : 'Maintainability (proxy)'} value={dimensions.maintainability} />
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                <p className="mb-2 font-semibold text-slate-700 dark:text-slate-100">{locale === 'es' ? 'Tecnologías detectadas' : 'Detected stack'}</p>
              <div className="flex flex-wrap gap-2">
                {technologyChips(model).map((tech) => (
                  <span key={tech} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm dark:border-slate-700 dark:bg-slate-950/60">{tech}</span>
                ))}
              </div>
            </div>
              <p className="rounded-xl border border-sky-100 bg-sky-50 px-4 py-3 text-xs leading-5 text-sky-800 dark:border-sky-900/40 dark:bg-sky-950/30 dark:text-sky-200">
                {copy.charts.architectureNote}
              </p>
          </div>
        </div>
      </Panel>

      <div className="space-y-6">
        <Panel title={copy.charts.radar} subtitle={copy.charts.radarSubtitle}>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData(model, locale)}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" />
              <PolarRadiusAxis angle={30} domain={[0, 100]} />
              <Radar name={locale === 'es' ? 'Dimensiones medidas' : 'Measured dimensions'} dataKey="A" stroke="#206bc4" fill="#206bc4" fillOpacity={0.2} />
            </RadarChart>
          </ResponsiveContainer>
            <p className="mt-4 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-200">
              {copy.charts.radarNote}
            </p>
        </Panel>

        <Panel title={copy.charts.dependency} subtitle={copy.charts.dependencySubtitle}>
          {(() => {
            const stats = graphStats(model);
            const shortModule = focusModule ? focusModule.split('.').slice(-2).join('.') : null;
            return (
              <>
                <div className="mb-3 flex flex-wrap items-center gap-3">
                  <span className="flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:border-blue-800 dark:bg-blue-950/30 dark:text-blue-300">
                    <span className="h-2 w-2 rounded-sm bg-blue-500"></span>Controller
                  </span>
                  <span className="flex items-center gap-1.5 rounded-full border border-violet-200 bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700 dark:border-violet-800 dark:bg-violet-950/30 dark:text-violet-300">
                    <span className="h-2 w-2 rounded-sm bg-violet-500"></span>Service
                  </span>
                  <span className="flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-500"></span>Repository
                  </span>
                  {focusModule && (
                    <span className="flex items-center gap-1.5 rounded-full border border-indigo-300 bg-indigo-100 px-2.5 py-1 text-xs font-semibold text-indigo-800 dark:border-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-200">
                      Focus: {shortModule}
                    </span>
                  )}
                  <span className="ml-auto text-xs text-slate-400">
                    {stats.nodes} entidades · {stats.edges} relaciones
                    {onOpenEntity && <span className="ml-2 text-indigo-400">· click para detalle</span>}
                  </span>
                </div>
                <DependencyGraph
                  model={model}
                  focusModule={focusModule}
                  summary={summary}
                  onOpenEntity={onOpenEntity}
                />
                <p className="mt-3 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs leading-5 text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-200">
                  {focusModule
                    ? `Vista filtrada: módulo "${shortModule}" y sus vecinos directos.`
                    : `Mostrando hasta 18 nodos más conectados de ${stats.nodes} entidades y ${stats.edges} relaciones. Haz clic en un nodo para ver su detalle.`}
                </p>
              </>
            );
          })()}
        </Panel>
      </div>
    </section>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">{value ?? '—'}</p>
    </div>
  );
}

// ─── Dynamic dependency graph ────────────────────────────────────────────────

function buildDependencyMermaid(model, focusModule, summary) {
  const calls = (model?.relations?.calls || []);
  if (calls.length === 0) return null;

  // Map entity names to layer
  const layerOf = {};
  for (const e of (model.entities?.controllers || [])) layerOf[e.name] = 'ctrl';
  for (const e of (model.entities?.services || [])) layerOf[e.name] = 'svc';
  for (const e of (model.entities?.repositories || [])) layerOf[e.name] = 'repo';

  // Focus mode: restrict to module entities + direct neighbors
  let allowedNodes = null;
  if (focusModule && summary?.moduleMap?.length) {
    const mod = summary.moduleMap.find((m) => m.module === focusModule);
    if (mod?.entities?.length) {
      allowedNodes = new Set(mod.entities.map((e) => e.name));
      for (const c of calls) {
        if (allowedNodes.has(c.from) && layerOf[c.to]) allowedNodes.add(c.to);
        if (allowedNodes.has(c.to) && layerOf[c.from]) allowedNodes.add(c.from);
      }
    }
  }

  // Compute degree for non-DTO nodes (within focus if active)
  const degree = {};
  for (const c of calls) {
    if (!layerOf[c.from] || !layerOf[c.to]) continue;
    if (allowedNodes && (!allowedNodes.has(c.from) || !allowedNodes.has(c.to))) continue;
    degree[c.from] = (degree[c.from] || 0) + 1;
    degree[c.to] = (degree[c.to] || 0) + 1;
  }
  if (Object.keys(degree).length === 0) return null;

  // Top nodes (more when focused, since set is already small)
  const maxNodes = allowedNodes ? Math.min(24, allowedNodes.size + 4) : 16;
  const topNodes = new Set(
    Object.entries(degree)
      .sort(([, a], [, b]) => b - a)
      .slice(0, maxNodes)
      .map(([name]) => name),
  );

  // Edges between top nodes (dedup, max 22)
  const seen = new Set();
  const edges = [];
  for (const c of calls) {
    if (!topNodes.has(c.from) || !topNodes.has(c.to)) continue;
    const key = `${c.from}\u2192${c.to}`;
    if (seen.has(key)) continue;
    seen.add(key);
    edges.push(c);
    if (edges.length >= 22) break;
  }
  if (edges.length === 0) return null;

  const usedNodes = new Set();
  edges.forEach((e) => { usedNodes.add(e.from); usedNodes.add(e.to); });

  // Prefix with 'n' to avoid Mermaid keyword collisions
  const toId = (name) => `n${name.replace(/[^a-zA-Z0-9_]/g, '_')}`;

  const lines = ['flowchart LR'];
  for (const name of usedNodes) {
    const layer = layerOf[name] || 'svc';
    const id = toId(name);
    const label = name.length > 20 ? `${name.slice(0, 18)}..` : name;
    if (layer === 'repo') {
      lines.push(`  ${id}[(${label})]:::repo`);
    } else {
      lines.push(`  ${id}[${label}]:::${layer}`);
    }
  }
  edges.forEach((e) => lines.push(`  ${toId(e.from)} --> ${toId(e.to)}`));
  lines.push('  classDef ctrl fill:#3b82f6,stroke:#1d4ed8,color:#fff');
  lines.push('  classDef svc fill:#8b5cf6,stroke:#6d28d9,color:#fff');
  lines.push('  classDef repo fill:#10b981,stroke:#047857,color:#fff');
  return lines.join('\n');
}

function graphStats(model) {
  const ctrl = (model.entities?.controllers || []).length;
  const svc = (model.entities?.services || []).length;
  const repo = (model.entities?.repositories || []).length;
  return {
    nodes: ctrl + svc + repo,
    edges: (model.relations?.calls || []).length,
  };
}

function trendData(model) {
  return [...(model.entities?.controllers || []), ...(model.entities?.services || []), ...(model.entities?.repositories || []), ...(model.entities?.dtos || [])].map((entity) => ({
    name: entity.name,
    confidence: normalizedConfidence(entity),
    cohesion: entityCohesion(entity),
  }));
}

function architectureDimensions(model) {
  const raw = model?.architecture_analysis?.score?.dimensions
    || model?.architecture_score?.dimensions
    || {};
  const value = (entry) => {
    if (typeof entry === 'number') return entry;
    const numeric = Number(entry?.score);
    return Number.isFinite(numeric) ? numeric : 0;
  };
  const complexity = value(raw.complexity);
  const coupling = value(raw.coupling);
  const cohesion = value(raw.cohesion ?? raw.modularity);
  const maintainability = raw.maintainability === undefined
    ? Math.round(((complexity + cohesion) / 2) * 100) / 100
    : value(raw.maintainability);
  return {
    complexity,
    coupling,
    cohesion,
    maintainability,
  };
}

function normalizedConfidence(entity) {
  const numeric = Number(entity?.confidence);
  if (!Number.isFinite(numeric)) return 0;
  return Math.round(numeric <= 1 ? numeric * 100 : numeric);
}

function entityCohesion(entity) {
  const tcc = Number(entity?.cohesion_metrics?.tcc);
  return Number.isFinite(tcc) ? Math.round(tcc * 100) : 0;
}

function radarData(model, locale) {
  const dimensions = architectureDimensions(model);
  const label = (es, en) => (locale === 'es' ? es : en);
  return [
    { subject: label('Complejidad', 'Complexity'), A: dimensions.complexity },
    { subject: label('Acoplamiento', 'Coupling'), A: dimensions.coupling },
    { subject: label('Cohesión', 'Cohesion'), A: dimensions.cohesion },
    { subject: label('Mantenibilidad (proxy)', 'Maintainability (proxy)'), A: dimensions.maintainability },
  ];
}

function technologyChips(model) {
  const stack = model?.technology_stack || {};
  const detectedLanguages = (model?.metadata?.detection?.languages || [])
    .map((language) => language?.name)
    .filter(Boolean);
  const values = [
    ...(stack.frameworks || []),
    ...(stack.platforms || []),
    ...(stack.libraries || []),
    ...detectedLanguages,
  ].filter(Boolean);
  const unique = [...new Set(values)].slice(0, 8);
  return unique.length > 0 ? unique : ['No detectado'];
}