import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, CartesianGrid, XAxis, YAxis, LineChart, Line, AreaChart, Area, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts';
import { useDashboardStore } from '../state/dashboardStore';
import { getUICopy } from '../lib/uiCopy';
import { MermaidDiagram } from './MermaidDiagram';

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

export function ChartsSection({ model }) {
  const locale = useDashboardStore((state) => state.locale);
  const copy = getUICopy(locale);

  return (
    <section className="grid gap-6 xl:grid-cols-[1.35fr_0.95fr]">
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
                <Line type="monotone" dataKey="maintainability" stroke="#f59f00" strokeWidth={2} dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-3">
            <MiniStat label="Testability" value={model.statistics.testability ?? 0} />
            <MiniStat label="Documentation" value={model.statistics.documentation ?? 0} />
            <MiniStat label="Maintainability" value={model.statistics.maintainability ?? 0} />
            <MiniStat label="Confidence" value={`${model.statistics.confidence ?? 0}%`} />
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                <p className="mb-2 font-semibold text-slate-700 dark:text-slate-100">{locale === 'es' ? 'Tecnologías' : 'Tech stack'}</p>
              <div className="flex flex-wrap gap-2">
                {['React', 'Tailwind', 'Recharts', 'Mermaid', 'Zustand', 'TanStack Query'].map((tech) => (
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
            <RadarChart data={radarData(model)}>
              <PolarGrid />
              <PolarAngleAxis dataKey="subject" />
              <PolarRadiusAxis angle={30} domain={[0, 100]} />
              <Radar dataKey="A" stroke="#206bc4" fill="#206bc4" fillOpacity={0.2} />
              <Radar dataKey="B" stroke="#f59f00" fill="#f59f00" fillOpacity={0.16} />
              <Legend />
            </RadarChart>
          </ResponsiveContainer>
            <p className="mt-4 rounded-xl border border-amber-100 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-200">
              {copy.charts.radarNote}
            </p>
        </Panel>

        <Panel title={copy.charts.dependency} subtitle={copy.charts.dependencySubtitle}>
          <MermaidDiagram
            definition={`flowchart LR
  UserController[UserController] --> UserService[UserService]
  UserService --> UserRepository[UserRepository]
  UserController --> UserDTO[UserDTO]
  UserService --> UserDTO`}
            className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-950/30"
          />
      <p className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-xs leading-5 text-emerald-800 dark:border-emerald-900/40 dark:bg-emerald-950/30 dark:text-emerald-200">
        {copy.charts.dependencyNote}
      </p>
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

function trendData(model) {
  return [...model.entities.controllers, ...model.entities.services, ...model.entities.repositories, ...model.entities.dtos].map((entity, index) => ({
    name: entity.name,
    confidence: entity.confidence,
    maintainability: 100 - index * 4,
  }));
}

function radarData(model) {
  const statistics = model.statistics || {};
  return [
    { subject: 'Testability', A: statistics.testability ?? 0, B: 74 },
    { subject: 'Documentation', A: statistics.documentation ?? 0, B: 81 },
    { subject: 'Maintainability', A: statistics.maintainability ?? 0, B: 89 },
    { subject: 'Confidence', A: statistics.confidence ?? 0, B: 92 },
  ];
}