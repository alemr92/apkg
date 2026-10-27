import React, { useEffect, useState } from 'react';
import { ArrowDownTrayIcon, ChartBarIcon, FireIcon, BoltIcon, ExclamationTriangleIcon, CubeTransparentIcon } from '@heroicons/react/24/outline';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, CartesianGrid, XAxis, YAxis, LineChart, Line, AreaChart, Area } from 'recharts';
import { useDashboardStore } from '../state/dashboardStore';
import { getUICopy } from '../lib/uiCopy';
import { MermaidDiagram } from './MermaidDiagram';

const COLORS = ['#4f46e5', '#fbbf24', '#10b981'];

// ─── Hero Section Component ───────────────────────────────────────────────────

function HeroSection({ summary }) {
  const [animate, setAnimate] = useState(false);
  
  useEffect(() => {
    // Trigger animation after mount
    const timer = setTimeout(() => setAnimate(true), 100);
    return () => clearTimeout(timer);
  }, []);

  if (!summary) {
    return null;
  }

  const score = summary.score || {};
  const graph = summary.graph || {};
  const smells = summary.smells || {};
  const hotspots = summary.hotspots || [];
  const dimensions = score.dimensions || {};
  
  const scoreValue = typeof score.overall === 'number' ? score.overall : 0;
  const grade = score.grade || '—';
  const healthStatus = score.severity || score.health_status || 'desconocida';
  
  // Color coding by score
  const getScoreColor = (value) => {
    if (value >= 85) return { bg: 'from-emerald-500 to-teal-500', text: 'text-emerald-600 dark:text-emerald-400', ring: 'ring-emerald-500/30' };
    if (value >= 70) return { bg: 'from-blue-500 to-indigo-500', text: 'text-blue-600 dark:text-blue-400', ring: 'ring-blue-500/30' };
    if (value >= 55) return { bg: 'from-amber-500 to-orange-500', text: 'text-amber-600 dark:text-amber-400', ring: 'ring-amber-500/30' };
    return { bg: 'from-red-500 to-rose-500', text: 'text-red-600 dark:text-red-400', ring: 'ring-red-500/30' };
  };
  
  const scoreColors = getScoreColor(scoreValue);
  
  const setActiveSection = useDashboardStore((state) => state.setActiveSection);
  
  const scrollToRisks = () => {
    setActiveSection('risks');
    setTimeout(() => {
      document.getElementById('risks')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };
  
  const heroMetrics = [
    { 
      label: 'Hotspots', 
      value: hotspots.length || 0, 
      icon: FireIcon, 
      color: 'from-amber-500 to-orange-500',
      onClick: scrollToRisks,
      bgLight: 'bg-amber-50 dark:bg-amber-950/20',
      textColor: 'text-amber-600 dark:text-amber-400',
      description: 'Componentes críticos'
    },
    { 
      label: 'Ciclos', 
      value: graph.cycleCount || 0, 
      icon: BoltIcon, 
      color: 'from-red-500 to-rose-500',
      bgLight: 'bg-red-50 dark:bg-red-950/20',
      textColor: 'text-red-600 dark:text-red-400',
      description: 'Dependencias circulares'
    },
    { 
      label: 'Smells', 
      value: smells.total || 0, 
      icon: ExclamationTriangleIcon, 
      color: 'from-orange-500 to-amber-500',
      bgLight: 'bg-orange-50 dark:bg-orange-950/20',
      textColor: 'text-orange-600 dark:text-orange-400',
      description: 'Smells detectados'
    },
    { 
      label: 'Dimensiones', 
      value: Object.keys(dimensions).length || 0, 
      icon: CubeTransparentIcon, 
      color: 'from-indigo-500 to-purple-500',
      bgLight: 'bg-indigo-50 dark:bg-indigo-950/20',
      textColor: 'text-indigo-600 dark:text-indigo-400',
      description: 'Aspectos analizados'
    },
  ];

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-slate-50 to-slate-100 dark:border-slate-800 dark:from-slate-900 dark:to-slate-950">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 dark:from-blue-500/10 dark:via-purple-500/10 dark:to-pink-500/10" />
      <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-gradient-to-br from-blue-400/20 to-purple-400/20 blur-3xl" />
      <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-gradient-to-br from-pink-400/20 to-orange-400/20 blur-3xl" />
      
      <div className="relative px-8 py-12 md:px-12 md:py-16">
        <div className="grid gap-8 lg:grid-cols-[auto_1fr] lg:gap-12">
          {/* Left: Score Circle */}
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className={`transition-all duration-1000 ${animate ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}>
              <div className={`relative flex h-48 w-48 items-center justify-center rounded-full bg-gradient-to-br ${scoreColors.bg} p-1 shadow-2xl ring-8 ${scoreColors.ring}`}>
                <div className="flex h-full w-full items-center justify-center rounded-full bg-white dark:bg-slate-900">
                  <div className="text-center">
                    <div className={`text-5xl font-black ${scoreColors.text}`}>
                      {scoreValue.toFixed(0)}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
                      / 100
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="text-center">
              <div className={`inline-flex items-center gap-2 rounded-full bg-white px-6 py-2 shadow-lg ring-1 ring-slate-900/5 dark:bg-slate-800 dark:ring-white/10 ${animate ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'} transition-all delay-300 duration-700`}>
                <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Grade</span>
                <span className={`text-2xl font-black ${scoreColors.text}`}>{grade}</span>
              </div>
              <div className={`mt-3 text-sm font-medium ${scoreColors.text} ${animate ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'} transition-all delay-500 duration-700`}>
                {healthStatus}
              </div>
            </div>
          </div>

          {/* Right: Content */}
          <div className="space-y-6">
            <div className={`space-y-3 ${animate ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'} transition-all delay-200 duration-700`}>
              <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white md:text-5xl">
                Architecture Intelligence
              </h1>
              <p className="text-lg leading-relaxed text-slate-600 dark:text-slate-300">
                Análisis profundo de tu arquitectura Java con detección automática de patrones,
                smells, hotspots y recomendaciones priorizadas.
              </p>
            </div>

            {/* Metrics Grid */}
            <div className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-4 ${animate ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'} transition-all delay-400 duration-700`}>
              {heroMetrics.map((metric, idx) => {
                const Icon = metric.icon;
                return (
                  <div
                    key={metric.label}
                    className={`group rounded-2xl ${metric.bgLight} border border-slate-200/50 p-4 backdrop-blur-sm transition-all hover:scale-105 hover:shadow-lg dark:border-slate-700/50`}
                    style={{ transitionDelay: `${400 + idx * 100}ms` }}
                  >
                    <div className="flex items-start justify-between">
                      <div className={`rounded-lg bg-gradient-to-br ${metric.color} p-2 shadow-lg`}>
                        <Icon className="h-5 w-5 text-white" />
                      </div>
                      <div className={`text-right text-3xl font-black ${metric.textColor}`}>
                        {metric.value}
                      </div>
                    </div>
                    <div className="mt-3">
                      <div className="text-sm font-bold text-slate-900 dark:text-white">
                        {metric.label}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {metric.description}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* CTA Buttons */}
            <div className={`flex flex-wrap gap-3 ${animate ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'} transition-all delay-700 duration-700`}>
              <a
                href="#architecture"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:scale-105 hover:shadow-xl"
              >
                <CubeTransparentIcon className="h-5 w-5" />
                Ver Análisis Completo
              </a>
              <a
                href="../documentation/AUDIT_REPORT.pdf"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:scale-105 hover:shadow-md dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <ArrowDownTrayIcon className="h-5 w-5" />
                Descargar Reporte
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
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

function StatCard({ label, value, hint, accent }) {
  return (
    <div className="kpi-card">
      <div className="kpi-label">
        <p>{label}</p>
        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accent }} />
      </div>
      <p className="kpi-value">{value}</p>
      <p className="kpi-hint">{hint}</p>
    </div>
  );
}

export function DashboardHome({ model, summary }) {
  const setSelectedMethod = useDashboardStore((state) => state.setSelectedMethod);
  const locale = useDashboardStore((state) => state.locale);
  const copy = getUICopy(locale);
  const stats = model.statistics || {};
  const kpis = [
    { label: 'Controllers', value: model.entities.controllers.length, hint: 'REST surface', accent: '#4f46e5' },
    { label: 'Services', value: model.entities.services.length, hint: 'Business logic', accent: '#fbbf24' },
    { label: 'Repositories', value: model.entities.repositories.length, hint: 'Persistence layer', accent: '#10b981' },
    { label: 'Endpoints', value: stats.endpoints ?? 0, hint: 'API routes', accent: '#f97316' },
  ];

  return (
    <section id="home" className="space-y-6 scroll-mt-24">
      {/* Hero Section */}
      <HeroSection summary={summary} />

      <div className="app-page-header">
        <div className="space-y-2">
          <span className="app-page-kicker">
            <ChartBarIcon className="h-3.5 w-3.5" />
            {copy.home.kicker}
          </span>
          <div>
            <h1 className="app-page-title">{copy.home.title}</h1>
            <p className="app-page-subtitle">
              {copy.home.subtitle}
            </p>
          </div>
        </div>
        <div className="app-page-actions">
          <span className="app-page-chip app-page-chip--primary">{copy.home.chipPrimary}</span>
          <span className="app-page-chip">{copy.home.chipSecondary}</span>
        </div>
      </div>

      <div className="tabler-stat-strip">
        {kpis.map((item) => (
          <StatCard key={item.label} {...item} />
        ))}
      </div>

      <Panel title={copy.home.guideTitle} subtitle={copy.home.guideSubtitle}>
        <div className="grid gap-3 lg:grid-cols-2 xl:grid-cols-3">
          {copy.home.guideItems.map((item) => (
            <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</p>
              <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{item.description}</p>
            </div>
          ))}
        </div>
      </Panel>

      <div className="grid gap-6 xl:grid-cols-3">
        <Panel title="Distribución por tipo" subtitle={copy.home.guideItems[4].description}>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie data={pieData(model)} dataKey="value" nameKey="name" innerRadius={72} outerRadius={110} paddingAngle={4}>
                {pieData(model).map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <p className="mt-4 rounded-xl border border-indigo-100 bg-indigo-50 px-4 py-3 text-xs leading-5 text-indigo-800 dark:border-indigo-900/40 dark:bg-indigo-950/30 dark:text-indigo-200">
            {locale === 'es'
              ? 'Esta dona resume la estructura base del proyecto. Sirve para ver si el análisis está concentrado en una sola capa o repartido entre varias.'
              : 'This donut summarizes the project base structure. It helps show whether the analysis is concentrated in one layer or spread across several.'}
          </p>
        </Panel>

        <Panel title="Métodos por componente" subtitle={copy.home.guideItems[5].description}>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData(model)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fill: '#64748b' }} />
              <YAxis tick={{ fill: '#64748b' }} />
              <Tooltip />
              <Bar dataKey="value" radius={[10, 10, 0, 0]} fill="#4f46e5" />
            </BarChart>
          </ResponsiveContainer>
          <p className="mt-4 rounded-xl border border-violet-100 bg-violet-50 px-4 py-3 text-xs leading-5 text-violet-800 dark:border-violet-900/40 dark:bg-violet-950/30 dark:text-violet-200">
            {locale === 'es'
              ? 'Cada barra representa cuántos métodos tiene cada componente. Las barras más altas indican piezas con más comportamiento y mayor coste de revisión.'
              : 'Each bar represents how many methods each component has. Taller bars indicate parts with more behavior and a higher review cost.'}
          </p>
        </Panel>

        <Panel title="Confianza por entidad" subtitle={copy.home.guideItems[6].description}>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={lineData(model)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fill: '#64748b' }} />
              <YAxis domain={[70, 100]} tick={{ fill: '#64748b' }} />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="#fbbf24" strokeWidth={3} dot={{ r: 4, fill: '#4f46e5' }} />
            </LineChart>
          </ResponsiveContainer>
          <p className="mt-4 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-200">
            {locale === 'es'
              ? 'Mide qué tan seguro está el análisis de haber clasificado correctamente cada componente. Valores cercanos a 70% indican ambigüedad (sin anotaciones claras). Valores sobre 90% indican detección precisa. Usa esta métrica para validar componentes con confianza baja manualmente.'
              : 'Measures how confident the analysis is about correctly classifying each component. Values near 70% indicate ambiguity (no clear annotations). Values above 90% indicate precise detection. Use this metric to manually validate low-confidence components.'}
          </p>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="Top 10 componentes más complejos" subtitle={locale === 'es' ? 'Ordena por complejidad para priorizar revisiones.' : 'Sorted by complexity to prioritize reviews.'}>
          <ComplexityTable model={model} onOpenMethod={setSelectedMethod} />
        </Panel>
        <Panel title={copy.home.flowsTitle} subtitle={copy.home.flowsSubtitle}>
          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <FlowPill text="Controller to service to repository" />
            <FlowPill text="DTO mapping and response shaping" />
            <FlowPill text="Transaction boundary to persistence" />
          </div>
          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
            <MermaidDiagram
              definition={`flowchart LR
  Controller[Controller] --> Service[Service]
  Service --> Repository[Repository]
  Service --> DTO[DTO]
  Repository --> Entity[Entity]`}
            />
          </div>
          <p className="mt-4 rounded-xl border border-sky-100 bg-sky-50 px-4 py-3 text-xs leading-5 text-sky-800 dark:border-sky-900/40 dark:bg-sky-950/30 dark:text-sky-200">
            {copy.home.guideItems[7].description}
          </p>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title={copy.home.statsTitle} subtitle={copy.home.statsSubtitle}>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              ['Files', stats.total_files ?? 0],
              ['Relations', stats.relations ?? 0],
              ['Methods', stats.methods ?? 0],
              ['Confidence', `${stats.confidence ?? 0}%`],
            ].map(([label, value]) => (
              <MiniStat key={label} label={label} value={value} />
            ))}
          </div>
          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/60">
            <div className="flex flex-wrap gap-2 text-xs text-slate-500 dark:text-slate-300">
              {detectedStack(model).map((tech) => (
                <span key={tech} className="rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </Panel>
        <Panel title="Line / area analytics" subtitle={locale === 'es' ? 'Cruza confianza medida con cohesión TCC por entidad.' : 'Crosses measured confidence with per-entity TCC cohesion.'}>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={trendData(model)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fill: '#64748b' }} />
              <YAxis tick={{ fill: '#64748b' }} />
              <Tooltip />
              <Area type="monotone" dataKey="confidence" stroke="#4f46e5" fill="#eef2ff" />
              <Line type="monotone" dataKey="cohesion" stroke="#fbbf24" strokeWidth={2} dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title={copy.home.diagramsTitle} subtitle={copy.home.diagramsSubtitle}>
          <div className="space-y-4">
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900/50">
              <div className="mb-3 flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                <span>model.json structure</span>
                <span>{countSummary(model)}</span>
              </div>
              <MermaidDiagram definition={modelJsonDiagram(model)} />
            </div>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900/50">
              <div className="mb-3 flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400">
                <span>SUMMARY.json focus</span>
                <span>{summaryCountLabel(model)}</span>
              </div>
              <MermaidDiagram definition={summaryJsonDiagram(model)} />
            </div>
          </div>
          <p className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs leading-5 text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-200">
            {copy.home.guideItems[8].description}
          </p>
        </Panel>

        <Panel title={copy.home.artifactsTitle} subtitle={copy.home.artifactsSubtitle}>
          <div className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
            <FlowPill text="model.json exposes project, statistics, entities, relations, metadata and universal" />
            <FlowPill text="SUMMARY.json compresses the analysis into risks, signals and onboarding clues" />
            <FlowPill text="analysis_report.json keeps the canonical machine-readable export" />
          </div>
          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-900/50">
            <MermaidDiagram definition={artifactMapDiagram(model)} />
          </div>
          <p className="mt-4 rounded-xl border border-teal-100 bg-teal-50 px-4 py-3 text-xs leading-5 text-teal-800 dark:border-teal-900/40 dark:bg-teal-950/30 dark:text-teal-200">
            {copy.home.guideItems[9].description}
          </p>
        </Panel>
      </div>

      <Panel title="Export artifacts" subtitle="PDF, JSON and Markdown outputs generated by APKG">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          {[
            { label: 'REPORT.pdf', href: '../documentation/REPORT.pdf', description: 'Printable report', icon: ArrowDownTrayIcon },
            { label: 'model.json', href: '../analysis/model.json', description: 'Structured analysis model', icon: ArrowDownTrayIcon },
            { label: 'README.md', href: '../analysis/README.md', description: 'Markdown overview', icon: ArrowDownTrayIcon },
            { label: 'SUMMARY.json', href: '../analysis/SUMMARY.json', description: 'Onboarding summary', icon: ArrowDownTrayIcon },
          ].map((artifact) => {
            const Icon = artifact.icon;
            return (
              <a key={artifact.label} href={artifact.href} className="app-page-chip app-page-chip--primary flex-col items-start justify-start gap-1 rounded-2xl p-4 text-left no-underline hover:shadow-sm">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <Icon className="h-4 w-4" />
                  {artifact.label}
                </span>
                <span className="text-xs font-normal text-slate-500 dark:text-slate-300">{artifact.description}</span>
              </a>
            );
          })}
        </div>
      </Panel>
    </section>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <p className="text-xs uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-white">{value}</p>
    </div>
  );
}

function FlowPill({ text }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
      <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{text}</span>
    </div>
  );
}

function ComplexityTable({ model, onOpenMethod }) {
  const rows = [...model.entities.controllers, ...model.entities.services, ...model.entities.repositories, ...model.entities.dtos]
    .map((entity) => {
      const score = entity.methods?.length ?? entity.customMethods?.length ?? entity.fields?.length ?? 0;
      const complexity = score <= 2 ? 'simple' : score <= 5 ? 'medium' : 'complex';
      return {
        name: entity.name,
        score,
        complexity,
        confidence: entity.confidence,
        entity,
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);

  return (
    <div className="dashboard-table">
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
        <thead className="bg-slate-50 dark:bg-slate-950/50">
          <tr>
            {['Component', 'Complexity', 'Confidence'].map((header) => (
              <th key={header} className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">{header}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
          {rows.map((row) => (
            <tr key={row.name} className="cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/70" onClick={() => row.entity.methods?.[0] && onOpenMethod(row.entity.methods[0])}>
              <td className="px-4 py-3 text-sm font-medium text-slate-900 dark:text-white">{row.name}</td>
              <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200">{row.complexity}</td>
              <td className="px-4 py-3 text-sm text-slate-700 dark:text-slate-200">{row.confidence}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function pieData(model) {
  return [
    { name: 'Controllers', value: model.entities.controllers.length, color: '#4f46e5' },
    { name: 'Services', value: model.entities.services.length, color: '#fbbf24' },
    { name: 'Repositories', value: model.entities.repositories.length, color: '#10b981' },
  ];
}

function barData(model) {
  return [...model.entities.controllers, ...model.entities.services, ...model.entities.repositories].map((entity) => ({
    name: entity.name,
    value: entity.methods?.length ?? entity.customMethods?.length ?? 0,
  }));
}

function lineData(model) {
  return [...(model.entities?.controllers || []), ...(model.entities?.services || []), ...(model.entities?.repositories || []), ...(model.entities?.dtos || [])].map((entity, index) => ({
    name: entity.name,
    value: normalizedConfidence(entity),
    cohesion: entityCohesion(entity),
    index,
  }));
}

function trendData(model) {
  return lineData(model).map((item) => ({
    name: item.name,
    confidence: item.value,
    cohesion: item.cohesion,
  }));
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

function detectedStack(model) {
  const stack = model?.technology_stack || {};
  const languages = (model?.metadata?.detection?.languages || [])
    .map((language) => language?.name)
    .filter(Boolean);
  const values = [
    ...(stack.frameworks || []),
    ...(stack.platforms || []),
    ...(stack.libraries || []),
    ...languages,
  ].filter(Boolean);
  const unique = [...new Set(values)].slice(0, 8);
  return unique.length > 0 ? unique : ['No detectado'];
}

function countSummary(model) {
  return `C${model.entities.controllers.length} S${model.entities.services.length} R${model.entities.repositories.length} D${model.entities.dtos.length}`;
}

function summaryCountLabel(model) {
  const risks = Number(model?.metadata?.performance?.architecture?.cycle_count ?? 0);
  return `${risks} cycle${risks === 1 ? '' : 's'} / ${model.statistics?.confidence ?? 0}% confidence`;
}

function modelJsonDiagram(model) {
  return `flowchart TD
  root[model.json]
  root --> project[project_name]
  root --> statistics[statistics]
  root --> entities[entities]
  root --> relations[relations]
  root --> metadata[metadata]
  root --> universal[universal]
  entities --> controllers["controllers (${model.entities.controllers.length})"]
  entities --> services["services (${model.entities.services.length})"]
  entities --> repositories["repositories (${model.entities.repositories.length})"]
  entities --> dtos["dtos (${model.entities.dtos.length})"]
  relations --> calls[calls]
  relations --> dependencies[dependencies]
  metadata --> perf[performance]
  metadata --> fingerprints[fingerprints]
  universal --> classes[classes]
  universal --> methods[methods]
  universal --> modules[modules]`;
}

function summaryJsonDiagram(model) {
  const riskCount = Number(model?.metadata?.performance?.architecture?.cycle_count ?? 0);
  return `flowchart LR
  summary[SUMMARY.json]
  summary --> overview[overview]
  summary --> architecture[architecture]
  summary --> risks["risks (${riskCount})"]
  summary --> onboarding[onboarding]
  summary --> fingerprints[fingerprint snapshot]
  architecture --> density[density]
  architecture --> central[central nodes]
  risks --> cycles[cycle hints]
  onboarding --> actions[next steps]
  fingerprints --> repo[repo hash]
  fingerprints --> entity[entity hash]`;
}

function artifactMapDiagram(model) {
  const cycleCount = Math.max(1, Number(model?.metadata?.performance?.architecture?.cycle_count ?? 0));
  return `flowchart TD
  root[APKG exports]
  root --> model[model.json]
  root --> summary[SUMMARY.json]
  root --> report[REPORT.html]
  root --> pdf[REPORT.pdf]
  model --> diagram[diagram view]
  summary --> risks[risk view]
  report --> charts[charts]
  pdf --> printable[printable output]
  diagram --> controllers[controllers]
  diagram --> services[services]
  diagram --> repositories[repositories]
  risks --> cycleSignal["${cycleCount} cycle signal"]`;
}
