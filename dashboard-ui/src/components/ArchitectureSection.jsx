import React, { useState } from 'react';
import {
  ExclamationTriangleIcon,
  LightBulbIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  FireIcon,
  BoltIcon,
  CubeTransparentIcon,
  ChartBarIcon,
  SignalIcon,
  CpuChipIcon,
} from '@heroicons/react/24/outline';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import { useDashboardStore } from '../state/dashboardStore';
import { getUICopy } from '../lib/uiCopy';
import { hasSummaryData } from '../lib/summary';

// ─── Score color helpers ──────────────────────────────────────────────────────

function scoreColor(value) {
  if (value >= 80) return 'text-emerald-600 dark:text-emerald-400';
  if (value >= 60) return 'text-amber-500 dark:text-amber-400';
  return 'text-red-500 dark:text-red-400';
}

function scoreBg(value) {
  if (value >= 80) return 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800';
  if (value >= 60) return 'bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800';
  return 'bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-800';
}

function scoreBarColor(value) {
  if (value >= 80) return '#10b981';
  if (value >= 60) return '#f59e0b';
  return '#ef4444';
}

function severityBadge(severity) {
  const map = {
    baja: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    moderada: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    alta: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
    crítica: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
    desconocida: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400',
  };
  return map[severity] || map.desconocida;
}

function insightIcon(kind) {
  if (kind === 'riesgo') return <ExclamationTriangleIcon className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />;
  if (kind === 'recomendación') return <ArrowRightIcon className="h-4 w-4 text-sky-500 flex-shrink-0 mt-0.5" />;
  return <LightBulbIcon className="h-4 w-4 text-violet-500 flex-shrink-0 mt-0.5" />;
}

function findingIcon(kind) {
  if (kind === 'riesgo') return <ExclamationTriangleIcon className="h-3.5 w-3.5 text-amber-500 flex-shrink-0 mt-0.5" />;
  return <LightBulbIcon className="h-3.5 w-3.5 text-violet-500 flex-shrink-0 mt-0.5" />;
}

// ─── Panel wrapper ────────────────────────────────────────────────────────────

function Panel({ title, subtitle, icon: Icon, children, className = '' }) {
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${className}`}>
      <div className="flex items-start gap-3 border-b border-slate-100 px-6 py-4 dark:border-slate-800">
        {Icon && (
          <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-800">
            <Icon className="h-4 w-4 text-slate-600 dark:text-slate-400" />
          </div>
        )}
        <div>
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</p>
          {subtitle && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
        </div>
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

// ─── Score panel ─────────────────────────────────────────────────────────────

function ScorePanel({ score }) {
  const { overall, severity, subscores } = score;
  const subscopeEntries = Object.entries(subscores).map(([key, val]) => ({ key, val }));
  const chartData = subscopeEntries.map(({ key, val }) => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    value: val,
  }));

  return (
    <Panel title="Puntuación arquitectónica" subtitle="Score global y desglose por dimensión" icon={ChartBarIcon}>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        {/* Big number */}
        <div className={`flex flex-col items-center justify-center rounded-2xl border p-6 ${scoreBg(overall)}`}>
          <span className={`text-5xl font-black tabular-nums ${scoreColor(overall)}`}>{overall}</span>
          <span className="mt-1 text-xs font-semibold text-slate-500 dark:text-slate-400">/ 100</span>
          <span className={`mt-2 rounded-full px-3 py-1 text-xs font-semibold capitalize ${severityBadge(severity)}`}>
            {severity}
          </span>
        </div>

        {/* Sub-scores bar chart */}
        {chartData.length > 0 ? (
          <div className="flex-1">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              Subpuntuaciones
            </p>
            <ResponsiveContainer width="100%" height={chartData.length * 36 + 10}>
              <BarChart
                data={chartData}
                layout="vertical"
                margin={{ top: 0, right: 40, left: 0, bottom: 0 }}
                barSize={14}
              >
                <XAxis type="number" domain={[0, 100]} hide />
                <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => [`${value} / 100`, 'Score']}
                  contentStyle={{ fontSize: 12, borderRadius: 8 }}
                />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={scoreBarColor(entry.value)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="flex-1 text-sm text-slate-400 dark:text-slate-500">Sin subpuntuaciones disponibles.</p>
        )}
      </div>
    </Panel>
  );
}

// ─── Smells panel ─────────────────────────────────────────────────────────────

function SmellCard({ title, count, entities, emptyLabel, color }) {
  const [expanded, setExpanded] = useState(false);
  const hasEntities = entities.length > 0;
  return (
    <div className={`rounded-xl border p-4 ${hasEntities ? color : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50'}`}>
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">{title}</p>
        <span className={`text-xl font-black ${hasEntities ? 'text-slate-900 dark:text-slate-100' : 'text-slate-400'}`}>
          {count}
        </span>
      </div>
      {hasEntities ? (
        <>
          <button
            onClick={() => setExpanded(!expanded)}
            className="mt-2 text-xs font-medium text-sky-600 hover:underline dark:text-sky-400"
          >
            {expanded ? 'Ocultar' : `Ver ${entities.length}`}
          </button>
          {expanded && (
            <ul className="mt-2 space-y-1">
              {entities.map((e) => (
                <li key={e.name} className="text-xs text-slate-700 dark:text-slate-300">
                  <span className="font-medium">{e.name}</span>
                  {e.method_count ? <span className="text-slate-400"> · {e.method_count} métodos</span> : null}
                  {e.severity ? (
                    <span className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${severityBadge(e.severity)}`}>
                      {e.severity}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </>
      ) : (
        <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{emptyLabel}</p>
      )}
    </div>
  );
}

function SmellsPanel({ smells }) {
  const total = smells.total;
  return (
    <Panel
      title={`Smells detectados${total > 0 ? ` · ${total} total` : ''}`}
      subtitle="Patrones que indican posibles problemas de diseño o acoplamiento"
      icon={FireIcon}
    >
      {total === 0 ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300">
          <CheckCircleIcon className="h-5 w-5 flex-shrink-0" />
          <span>No se detectaron smells arquitectónicos. La base de código presenta una distribución equilibrada.</span>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <SmellCard
            title="Fat Controllers"
            count={smells.fatControllers.length}
            entities={smells.fatControllers}
            emptyLabel="Ninguno"
            color="border-orange-200 bg-orange-50 dark:border-orange-800 dark:bg-orange-950/20"
          />
          <SmellCard
            title="Fat Services"
            count={smells.fatServices.length}
            entities={smells.fatServices}
            emptyLabel="Ninguno"
            color="border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20"
          />
          <SmellCard
            title="God Classes"
            count={smells.godClasses.length}
            entities={smells.godClasses}
            emptyLabel="Ninguna"
            color="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-950/20"
          />
          <SmellCard
            title="Entidades Inestables"
            count={smells.unstableEntities.length}
            entities={smells.unstableEntities}
            emptyLabel="Ninguna"
            color="border-violet-200 bg-violet-50 dark:border-violet-800 dark:bg-violet-950/20"
          />
        </div>
      )}
    </Panel>
  );
}

// ─── Layer narrative panel ────────────────────────────────────────────────────

function LayerNarrativePanel({ layers }) {
  if (!layers.length) return null;
  return (
    <Panel title="Narrativa por capa" subtitle="Estado y resumen de cada capa arquitectónica" icon={CubeTransparentIcon}>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {layers.map((layer) => (
          <div
            key={layer.layer}
            className={`rounded-xl border p-4 ${
              layer.issueCount > 0
                ? 'border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20'
                : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-400">
                {layer.layer}
              </p>
              {layer.issueCount > 0 ? (
                <ExclamationTriangleIcon className="h-4 w-4 flex-shrink-0 text-amber-500" />
              ) : (
                <CheckCircleIcon className="h-4 w-4 flex-shrink-0 text-emerald-500" />
              )}
            </div>
            <p className="mt-1 text-lg font-black text-slate-900 dark:text-slate-100">{layer.count}</p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{layer.summary}</p>
          </div>
        ))}
      </div>
    </Panel>
  );
}

// ─── Insights panel ───────────────────────────────────────────────────────────

function InsightsPanel({ insights }) {
  if (!insights.length) return null;
  return (
    <Panel title="Insights arquitectónicos" subtitle="Hallazgos, riesgos y recomendaciones del análisis" icon={LightBulbIcon}>
      <ul className="space-y-3">
        {insights.map((insight, i) => (
          <li key={i} className="flex items-start gap-3">
            {insightIcon(insight.kind)}
            <div className="min-w-0">
              <span
                className={`mr-2 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  insight.kind === 'riesgo'
                    ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                    : insight.kind === 'recomendación'
                    ? 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300'
                    : 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300'
                }`}
              >
                {insight.kind}
              </span>
              <span className="text-sm text-slate-700 dark:text-slate-300">{insight.message}</span>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

// ─── Entity insights panel ────────────────────────────────────────────────────

function EntityInsightsPanel({ entityInsights }) {
  const [expanded, setExpanded] = useState({});

  if (!entityInsights.length) return null;

  const toggle = (name) =>
    setExpanded((prev) => ({ ...prev, [name]: !prev[name] }));

  return (
    <Panel
      title="Hallazgos por entidad"
      subtitle="Clases con smells, inestabilidad o alta centralidad"
      icon={ExclamationTriangleIcon}
    >
      <ul className="divide-y divide-slate-100 dark:divide-slate-800">
        {entityInsights.map((entity) => (
          <li key={entity.name} className="py-3 first:pt-0 last:pb-0">
            <button
              className="flex w-full items-center justify-between gap-3 text-left"
              onClick={() => toggle(entity.name)}
            >
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{entity.name}</span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  {entity.kind}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                  {entity.findingCount} hallazgo{entity.findingCount !== 1 ? 's' : ''}
                </span>
                <ArrowRightIcon
                  className={`h-4 w-4 text-slate-400 transition-transform ${expanded[entity.name] ? 'rotate-90' : ''}`}
                />
              </div>
            </button>
            {expanded[entity.name] && (
              <ul className="mt-2 space-y-1.5 pl-2">
                {entity.findings.map((f, i) => (
                  <li key={i} className="flex items-start gap-2">
                    {findingIcon(f.kind)}
                    <span className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">{f.message}</span>
                  </li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

// ─── Hotspots panel ───────────────────────────────────────────────────────────

function HotspotsPanel({ hotspots, graph }) {
  const hasData = hotspots.length > 0 || graph.nodeTotal > 0;
  if (!hasData) return null;

  return (
    <Panel title="Nodos críticos" subtitle="Clases con mayor centralidad y su impacto en la red" icon={SignalIcon}>
      <div className="mb-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
        {[
          { label: 'Nodos', value: graph.nodeTotal },
          { label: 'Aristas', value: graph.edgeTotal },
          { label: 'Densidad', value: graph.density ? (graph.density * 100).toFixed(1) + '%' : '—' },
          { label: 'Ciclos', value: graph.hasCycles ? graph.cycleCount : '0' },
        ].map(({ label, value }) => (
          <div key={label} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-900/50">
            <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
            <p className="mt-0.5 text-base font-bold text-slate-900 dark:text-slate-100">{value}</p>
          </div>
        ))}
      </div>

      {hotspots.length > 0 && (
        <ul className="space-y-2">
          {hotspots.map((h, i) => (
            <li key={i} className="flex items-start gap-3 rounded-xl bg-slate-50 px-4 py-2.5 dark:bg-slate-800/50">
              <BoltIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500" />
              <div>
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">{h.name}</span>
                {h.whyItMatters && (
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{h.whyItMatters}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-8 py-16 text-center dark:border-slate-700 dark:bg-slate-900/50">
      <CubeTransparentIcon className="h-12 w-12 text-slate-300 dark:text-slate-600" />
      <div>
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">Sin datos de inteligencia</p>
        <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
          Ejecuta el pipeline con una versión reciente de APKG para generar SUMMARY.json con score, smells e insights.
        </p>
      </div>
    </div>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────

export function ArchitectureSection({ summary }) {
  const locale = useDashboardStore((state) => state.locale);
  const copy = getUICopy(locale);
  const archCopy = copy.architecture || {};

  const empty = !hasSummaryData(summary);

  return (
    <section id="architecture" className="space-y-6 scroll-mt-24">
      <div className="app-page-header">
        <div className="space-y-2">
          <span className="app-page-kicker">
            <CpuChipIcon className="h-3.5 w-3.5" />
            {archCopy.kicker || 'Inteligencia'}
          </span>
          <div>
            <h1 className="app-page-title">{archCopy.title || 'Arquitectura'}</h1>
            <p className="app-page-subtitle">
              {archCopy.subtitle || 'Score arquitectónico, smells, insights y hallazgos por entidad.'}
            </p>
          </div>
        </div>
      </div>

      {empty ? (
        <EmptyState />
      ) : (
        <div className="flex flex-col gap-5">
          <ScorePanel score={summary.score} />
          <SmellsPanel smells={summary.smells} />
          <LayerNarrativePanel layers={summary.layerNarrative} />
          <InsightsPanel insights={summary.insights} />
          <EntityInsightsPanel entityInsights={summary.entityInsights} />
          <HotspotsPanel hotspots={summary.hotspots} graph={summary.graph} />
        </div>
      )}
    </section>
  );
}
