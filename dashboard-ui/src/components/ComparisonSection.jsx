/**
 * APKG Dashboard - Comparison Section
 * 
 * Visualiza la comparación entre la versión actual y un baseline.
 * Muestra deltas de métricas, módulos añadidos/eliminados, y cambios en huellas.
 */

import React, { useMemo } from 'react';
import { useDashboardStore } from '../state/dashboardStore';
import { getUICopy } from '../lib/uiCopy';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  LineChart, Line, AreaChart, Area
} from 'recharts';
import {
  ArrowTrendingUpIcon, ArrowTrendingDownIcon, PlusCircleIcon, MinusCircleIcon,
  CheckCircleIcon, ExclamationTriangleIcon, DocumentTextIcon, ShieldCheckIcon
} from '@heroicons/react/24/outline';
import { Card, Panel, Badge, StatCard } from './ui/SharedComponents';
import { colors } from '../lib/design-tokens';

// ─── Helper Functions ─────────────────────────────────────────────────────────

function formatDelta(delta) {
  if (delta === null || delta === undefined || delta === '—') return '—';
  const num = Number(delta);
  if (isNaN(num)) return delta;
  if (num === 0) return '0';
  return num > 0 ? `+${num}` : `${num}`;
}

function getDeltaTone(delta) {
  if (!delta || delta === '—' || delta === 0) return 'text-slate-600';
  return delta > 0 ? 'text-emerald-600' : 'text-red-600';
}

function getDeltaIcon(delta) {
  if (!delta || delta === '—' || delta === 0) return null;
  return delta > 0 ? ArrowTrendingUpIcon : ArrowTrendingDownIcon;
}

// ─── Comparison Summary Card ──────────────────────────────────────────────────

function ComparisonSummaryCard({ comparison }) {
  const projectName = comparison.project_name || 'Proyecto';
  const baselineLabel = comparison.baseline_label || 'Baseline';
  const totalMetrics = comparison.metrics?.length || 0;
  const changedMetrics = comparison.metrics?.filter(m => m.delta && m.delta !== 0 && m.delta !== '—').length || 0;
  const totalFingerprints = comparison.fingerprints?.length || 0;
  const changedFingerprints = comparison.fingerprints?.filter(f => f.estado === 'cambió').length || 0;

  return (
    <Card variant="elevated" padding="lg">
      <div className="mb-4">
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
          Comparación de Arquitectura
        </h2>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          <span className="font-medium">{projectName}</span> comparado con{' '}
          <span className="font-medium text-indigo-600 dark:text-indigo-400">{baselineLabel}</span>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Métricas Comparadas"
          value={totalMetrics}
          icon={DocumentTextIcon}
          color={colors.brand.primary}
        />
        <StatCard
          label="Métricas Cambiadas"
          value={changedMetrics}
          hint={`${totalMetrics - changedMetrics} sin cambios`}
          trend={changedMetrics === 0 ? 0 : changedMetrics}
          icon={ExclamationTriangleIcon}
          color={changedMetrics > 0 ? colors.status.warning : colors.status.success}
        />
        <StatCard
          label="Huellas Analizadas"
          value={totalFingerprints}
          icon={ShieldCheckIcon}
          color={colors.brand.secondary}
        />
        <StatCard
          label="Huellas Cambiadas"
          value={changedFingerprints}
          hint={`${totalFingerprints - changedFingerprints} sin cambios`}
          trend={changedFingerprints}
          icon={changedFingerprints > 0 ? ExclamationTriangleIcon : CheckCircleIcon}
          color={changedFingerprints > 0 ? colors.status.error : colors.status.success}
        />
      </div>
    </Card>
  );
}

// ─── Metrics Comparison Chart ─────────────────────────────────────────────────

function MetricsComparisonChart({ metrics }) {
  const chartData = useMemo(() => {
    if (!metrics || metrics.length === 0) return [];
    
    return metrics.map(metric => ({
      name: metric.métrica || metric.metric || 'Desconocido',
      baseline: Number(metric.base) || 0,
      current: Number(metric.actual) || 0,
      delta: Number(metric.delta) || 0
    }));
  }, [metrics]);

  if (chartData.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-slate-500">
        No hay métricas para comparar
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={400}>
      <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis
          dataKey="name"
          angle={-45}
          textAnchor="end"
          height={100}
          tick={{ fill: '#64748b', fontSize: 12 }}
        />
        <YAxis tick={{ fill: '#64748b' }} />
        <Tooltip
          contentStyle={{
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
          }}
        />
        <Legend
          wrapperStyle={{ paddingTop: '20px' }}
          iconType="circle"
        />
        <Bar
          dataKey="baseline"
          fill={colors.score.good.from}
          name="Baseline"
          radius={[8, 8, 0, 0]}
        />
        <Bar
          dataKey="current"
          fill={colors.brand.primary}
          name="Actual"
          radius={[8, 8, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── Metrics Change Table ─────────────────────────────────────────────────────

function MetricsChangeTable({ metrics }) {
  const changedMetrics = useMemo(() => {
    if (!metrics) return [];
    return metrics.filter(m => m.delta && m.delta !== 0 && m.delta !== '—');
  }, [metrics]);

  if (changedMetrics.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center text-slate-500">
        <CheckCircleIcon className="mr-2 h-5 w-5 text-emerald-500" />
        No hay cambios en las métricas
      </div>
    );
  }

  return (
    <div className="overflow-x-auto" role="region" tabIndex={0} aria-label="Changed metrics table">
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
        <thead className="bg-slate-50 dark:bg-slate-950/50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              Métrica
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
              Baseline
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
              Actual
            </th>
            <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500">
              Delta
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
          {changedMetrics.map((metric, idx) => {
            const deltaValue = Number(metric.delta);
            const DeltaIcon = getDeltaIcon(deltaValue);
            
            return (
              <tr key={idx} className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                  {metric.métrica || metric.metric}
                </td>
                <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-400">
                  {metric.base || '—'}
                </td>
                <td className="px-4 py-3 text-right font-medium text-slate-900 dark:text-slate-100">
                  {metric.actual || '—'}
                </td>
                <td className={`px-4 py-3 text-right font-semibold ${getDeltaTone(deltaValue)}`}>
                  <span className="inline-flex items-center gap-1">
                    {DeltaIcon && <DeltaIcon className="h-4 w-4" />}
                    {formatDelta(deltaValue)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

// ─── Module Changes ───────────────────────────────────────────────────────────

function ModuleChanges({ audit }) {
  if (!audit) return null;

  const modulesAdded = audit.modules_added || [];
  const modulesRemoved = audit.modules_removed || [];

  if (modulesAdded.length === 0 && modulesRemoved.length === 0) {
    return (
      <Card padding="lg">
        <div className="flex items-center justify-center py-8 text-slate-500">
          <CheckCircleIcon className="mr-2 h-5 w-5 text-emerald-500" />
          No hay cambios en módulos
        </div>
      </Card>
    );
  }

  return (
    <Card padding="lg">
      <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
        Cambios en Módulos
      </h3>

      {modulesAdded.length > 0 && (
        <div className="mb-6">
          <div className="mb-2 flex items-center gap-2">
            <PlusCircleIcon className="h-5 w-5 text-emerald-600" />
            <h4 className="font-medium text-emerald-700 dark:text-emerald-400">
              Módulos Añadidos ({modulesAdded.length})
            </h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {modulesAdded.map((module, idx) => (
              <Badge key={idx} variant="success">
                {module}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {modulesRemoved.length > 0 && (
        <div>
          <div className="mb-2 flex items-center gap-2">
            <MinusCircleIcon className="h-5 w-5 text-red-600" />
            <h4 className="font-medium text-red-700 dark:text-red-400">
              Módulos Eliminados ({modulesRemoved.length})
            </h4>
          </div>
          <div className="flex flex-wrap gap-2">
            {modulesRemoved.map((module, idx) => (
              <Badge key={idx} variant="error">
                {module}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </Card>
  );
}

// ─── Fingerprints Changes ─────────────────────────────────────────────────────

function FingerprintsTable({ fingerprints }) {
  const changedFingerprints = useMemo(() => {
    if (!fingerprints) return [];
    return fingerprints.filter(f => f.estado === 'cambió');
  }, [fingerprints]);

  if (changedFingerprints.length === 0) {
    return (
      <div className="flex h-32 items-center justify-center text-slate-500">
        <ShieldCheckIcon className="mr-2 h-5 w-5 text-emerald-500" />
        No hay cambios en huellas detectados
      </div>
    );
  }

  return (
    <div className="overflow-x-auto" role="region" tabIndex={0} aria-label="Changed fingerprints table">
      <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
        <thead className="bg-slate-50 dark:bg-slate-950/50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
              Huella
            </th>
            <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-500">
              Estado
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white dark:divide-slate-800 dark:bg-slate-900">
          {changedFingerprints.map((fingerprint, idx) => (
            <tr key={idx} className="transition hover:bg-slate-50 dark:hover:bg-slate-800/50">
              <td className="px-4 py-3 font-mono text-sm text-slate-900 dark:text-slate-100">
                {fingerprint.huella || 'Desconocida'}
              </td>
              <td className="px-4 py-3 text-center">
                <Badge variant="warning">Cambió</Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Main Comparison Section ──────────────────────────────────────────────────

export function ComparisonSection({ comparison }) {
  const locale = useDashboardStore((state) => state.locale);
  const copy = getUICopy(locale);

  // Si no hay datos de comparación, mostrar mensaje
  if (!comparison || !comparison.metrics) {
    return (
      <section id="comparison" className="section-container">
        <Card padding="xl">
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <DocumentTextIcon className="mb-4 h-16 w-16 text-slate-300" />
            <h2 className="mb-2 text-xl font-semibold text-slate-700 dark:text-slate-300">
              No hay datos de comparación
            </h2>
            <p className="max-w-md text-slate-500">
              Para generar una comparación, ejecuta:
              <code className="mt-2 block rounded bg-slate-100 px-3 py-2 text-sm dark:bg-slate-800">
                apkg analyze ./proyecto --out ./salida --baseline ./baseline
              </code>
            </p>
          </div>
        </Card>
      </section>
    );
  }

  return (
    <section id="comparison" className="section-container">
      <div className="space-y-6">
        {/* Summary Card */}
        <ComparisonSummaryCard comparison={comparison} />

        {/* Metrics Comparison Chart */}
        <Panel
          title="Comparación de Métricas"
          subtitle="Visualización de cambios entre baseline y versión actual"
        >
          <MetricsComparisonChart metrics={comparison.metrics} />
        </Panel>

        {/* Metrics Change Table */}
        <Panel
          title="Métricas Cambiadas"
          subtitle="Detalles de las métricas que han experimentado cambios"
        >
          <MetricsChangeTable metrics={comparison.metrics} />
        </Panel>

        {/* Module Changes */}
        {comparison.audit && (
          <ModuleChanges audit={comparison.audit} />
        )}

        {/* Fingerprints */}
        <Panel
          title="Huellas de Arquitectura"
          subtitle="Cambios detectados en las huellas criptográficas del sistema"
        >
          <FingerprintsTable fingerprints={comparison.fingerprints} />
        </Panel>

        {/* Audit Trail */}
        {comparison.audit && (
          <Card padding="lg">
            <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
              Trazabilidad de Auditoría
            </h3>
            <div className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <div className="flex justify-between">
                <span className="font-medium">Salida actual:</span>
                <span className="font-mono text-xs">{comparison.audit.current_output}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Salida baseline:</span>
                <span className="font-mono text-xs">{comparison.audit.baseline_output}</span>
              </div>
              <div className="flex justify-between">
                <span className="font-medium">Generado:</span>
                <span className="font-mono text-xs">{comparison.generated_at}</span>
              </div>
            </div>
          </Card>
        )}
      </div>
    </section>
  );
}
