/**
 * Enhanced Detail Panels - Advanced visualizations for entities
 * 
 * Provides rich charts and metrics for Controllers, Services, and Repositories
 */

import React from 'react';
import { BarChart, Bar, LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Card, Panel, ProgressBar, StatCard } from './ui/SharedComponents';
import { colors } from '../lib/design-tokens';
import { ChartBarIcon, CodeBracketIcon, FlagIcon } from '@heroicons/react/24/outline';

// ─── Complexity Distribution Chart ────────────────────────────────────────────

export function ComplexityDistributionChart({ entities, title = 'Distribución de Complejidad' }) {
  const data = entities.map(entity => ({
    name: entity.name.length > 20 ? entity.name.substring(0, 18) + '...' : entity.name,
    complexity: entity.methods?.length || entity.customMethods?.length || entity.fields?.length || 0,
    confidence: Math.round((entity.confidence || 0) * 100),
  })).sort((a, b) => b.complexity - a.complexity).slice(0, 10);

  return (
    <Panel icon={ChartBarIcon} title={title} subtitle="Top 10 componentes por complejidad">
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} angle={-45} textAnchor="end" height={100} />
          <YAxis tick={{ fill: '#64748b' }} />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#fff', 
              border: '1px solid #e2e8f0', 
              borderRadius: '8px',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            }}
          />
          <Bar dataKey="complexity" radius={[8, 8, 0, 0]}>
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.complexity > 10 ? colors.severity.high : entry.complexity > 5 ? colors.severity.medium : colors.status.success} 
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 dark:border-emerald-900/40 dark:bg-emerald-950/20">
          <div className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">Simple</div>
          <div className="mt-1 text-2xl font-black text-emerald-900 dark:text-emerald-100">
            {data.filter(d => d.complexity <= 5).length}
          </div>
          <div className="mt-0.5 text-[10px] text-emerald-700 dark:text-emerald-300">≤ 5 métodos</div>
        </div>
        <div className="rounded-xl border border-amber-100 bg-amber-50 p-3 dark:border-amber-900/40 dark:bg-amber-950/20">
          <div className="text-xs font-semibold text-amber-600 dark:text-amber-400">Moderado</div>
          <div className="mt-1 text-2xl font-black text-amber-900 dark:text-amber-100">
            {data.filter(d => d.complexity > 5 && d.complexity <= 10).length}
          </div>
          <div className="mt-0.5 text-[10px] text-amber-700 dark:text-amber-300">6-10 métodos</div>
        </div>
        <div className="rounded-xl border border-red-100 bg-red-50 p-3 dark:border-red-900/40 dark:bg-red-950/20">
          <div className="text-xs font-semibold text-red-600 dark:text-red-400">Complejo</div>
          <div className="mt-1 text-2xl font-black text-red-900 dark:text-red-100">
            {data.filter(d => d.complexity > 10).length}
          </div>
          <div className="mt-0.5 text-[10px] text-red-700 dark:text-red-300">&gt; 10 métodos</div>
        </div>
      </div>
    </Panel>
  );
}

// ─── Confidence Trend Chart ───────────────────────────────────────────────────

export function ConfidenceTrendChart({ entities, title = 'Tendencia de Confianza' }) {
  const data = entities.map((entity, idx) => ({
    index: idx + 1,
    name: entity.name.length > 15 ? entity.name.substring(0, 13) + '...' : entity.name,
    confidence: Math.round((entity.confidence || 0) * 100),
  }));

  const avgConfidence = data.length > 0 ? (data.reduce((sum, d) => sum + d.confidence, 0) / data.length) : 0;

  return (
    <Panel icon={FlagIcon} title={title} subtitle="Nivel de confianza del análisis por entidad">
      <ResponsiveContainer width="100%" height={250}>
        <AreaChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="index" tick={{ fill: '#64748b' }} label={{ value: 'Entidad #', position: 'insideBottom', offset: -5 }} />
          <YAxis domain={[70, 100]} tick={{ fill: '#64748b' }} />
          <Tooltip 
            content={({ active, payload }) => {
              if (!active || !payload || !payload.length) return null;
              const data = payload[0].payload;
              return (
                <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  <div className="font-semibold text-slate-900 dark:text-white">{data.name}</div>
                  <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                    Confianza: <span className="font-bold text-blue-600 dark:text-blue-400">{data.confidence}%</span>
                  </div>
                </div>
              );
            }}
          />
          <Area type="monotone" dataKey="confidence" stroke={colors.brand.primary} fill="#eef2ff" strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>

      <div className="mt-4 flex items-center justify-between rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 dark:border-blue-900/40 dark:bg-blue-950/20">
        <div className="text-sm font-semibold text-blue-900 dark:text-blue-100">Confianza Promedio</div>
        <div className="text-2xl font-black text-blue-600 dark:text-blue-400">{avgConfidence.toFixed(1)}%</div>
      </div>
    </Panel>
  );
}

// ─── Method Distribution Pie Chart ────────────────────────────────────────────

export function MethodDistributionChart({ controllers, services, repositories }) {
  const data = [
    { name: 'Controllers', value: controllers.reduce((sum, c) => sum + (c.methods?.length || 0), 0), color: colors.entity.controller.border },
    { name: 'Services', value: services.reduce((sum, s) => sum + (s.customMethods?.length || 0), 0), color: colors.entity.service.border },
    { name: 'Repositories', value: repositories.reduce((sum, r) => sum + (r.customMethods?.length || 0), 0), color: colors.entity.repository.border },
  ];

  const total = data.reduce((sum, d) => sum + d.value, 0);

  return (
    <Panel icon={CodeBracketIcon} title="Distribución de Métodos" subtitle="Por tipo de componente">
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={70}
            outerRadius={110}
            paddingAngle={5}
            label={({ name, value }) => `${name}: ${value}`}
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>

      <div className="mt-4 space-y-2">
        {data.map(item => (
          <div key={item.name} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{item.name}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-bold text-slate-900 dark:text-white">{item.value}</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {total > 0 ? ((item.value / total) * 100).toFixed(1) : 0}%
              </span>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

// ─── Layered Architecture Health ─────────────────────────────────────────────

export function LayeredArchitectureHealth({ controllers, services, repositories, summary }) {
  const layers = [
    { 
      name: 'Controllers', 
      count: controllers.length, 
      color: colors.entity.controller.border,
      avgMethods: controllers.reduce((sum, c) => sum + (c.methods?.length || 0), 0) / (controllers.length || 1),
      coverage: controllers.filter(c => (c.confidence || 0) >= 0.85).length / (controllers.length || 1),
    },
    { 
      name: 'Services', 
      count: services.length, 
      color: colors.entity.service.border,
      avgMethods: services.reduce((sum, s) => sum + (s.customMethods?.length || 0), 0) / (services.length || 1),
      coverage: services.filter(s => (s.confidence || 0) >= 0.85).length / (services.length || 1),
    },
    { 
      name: 'Repositories', 
      count: repositories.length, 
      color: colors.entity.repository.border,
      avgMethods: repositories.reduce((sum, r) => sum + (r.customMethods?.length || 0), 0) / (repositories.length || 1),
      coverage: repositories.filter(r => (r.confidence || 0) >= 0.85).length / (repositories.length || 1),
    },
  ];

  return (
    <Card>
      <h3 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">Salud de Arquitectura en Capas</h3>
      <div className="space-y-4">
        {layers.map(layer => (
          <div key={layer.name} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full" style={{ backgroundColor: layer.color }} />
                <span className="font-semibold text-slate-900 dark:text-white">{layer.name}</span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <span className="text-slate-600 dark:text-slate-400">
                  {layer.count} componentes
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">
                  {layer.avgMethods.toFixed(1)} métodos avg
                </span>
              </div>
            </div>
            <ProgressBar 
              value={Math.round(layer.coverage * 100)} 
              max={100} 
              color={layer.color}
              label={`Cobertura de análisis: ${Math.round(layer.coverage * 100)}%`}
            />
          </div>
        ))}
      </div>

      {summary?.graph && (
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <StatCard 
            label="Densidad" 
            value={summary.graph.density ? (summary.graph.density * 100).toFixed(1) + '%' : '0%'}
            hint="Conexión del grafo"
            color={colors.status.info}
          />
          <StatCard 
            label="Nodos" 
            value={summary.graph.nodeTotal || 0}
            hint="Componentes totales"
            color={colors.brand.primary}
          />
          <StatCard 
            label="Aristas" 
            value={summary.graph.edgeTotal || 0}
            hint="Relaciones detectadas"
            color={colors.brand.secondary}
          />
        </div>
      )}
    </Card>
  );
}
