import React, { useMemo, useState } from 'react';
import { useAnalysisData } from '../state/dashboardStore';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

/**
 * PerformanceHintsPanel - Panel de performance hints y request traces
 * 
 * Muestra:
 * - Request traces con tiempo estimado
 * - Performance hints automáticos
 * - Análisis de capas cruzadas
 */
export default function PerformanceHintsPanel() {
  const data = useAnalysisData();
  const [selectedTrace, setSelectedTrace] = useState(0);

  const requestTraces = useMemo(() => {
    return data?.request_traces || [];
  }, [data]);

  // Prepare performance data for chart
  const performanceData = useMemo(() => {
    return requestTraces
      .map(trace => ({
        endpoint: `${trace.http_method} ${trace.endpoint}`.substring(0, 30),
        time: trace.total_estimated_time_ms,
        steps: trace.total_steps,
        layers: trace.layers_crossed?.length || 0
      }))
      .sort((a, b) => b.time - a.time)
      .slice(0, 10);
  }, [requestTraces]);

  const currentTrace = requestTraces[selectedTrace];

  // Categorize hints by severity
  const categorizedHints = useMemo(() => {
    const hints = currentTrace?.performance_hints || [];
    return {
      success: hints.filter(h => h.startsWith('✅')),
      info: hints.filter(h => h.startsWith('ℹ️') || h.startsWith('💡')),
      warning: hints.filter(h => h.startsWith('⚠️'))
    };
  }, [currentTrace]);

  if (requestTraces.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
          ⚡ Performance Hints
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          No hay request traces disponibles. Asegúrese de ejecutar el análisis con request tracing habilitado.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">
          ⚡ Performance Hints & Request Tracing
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Análisis de performance estimada y recomendaciones de optimización.
        </p>
      </div>

      {/* Performance Overview Chart */}
      {performanceData.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
            Tiempo Estimado por Endpoint (top 10)
          </h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={performanceData} margin={{ top: 20, right: 30, left: 52, bottom: 60 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="endpoint" 
                angle={-45} 
                textAnchor="end" 
                height={80}
                interval={0}
                tick={{ fontSize: 12 }}
              />
              <YAxis label={{ value: 'Tiempo (ms)', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="time" fill="#3b82f6" name="Tiempo estimado (ms)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Trace Selector */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
          Seleccionar Request Trace
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {requestTraces.map((trace, idx) => {
            const methodColors = {
              GET: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
              POST: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
              PUT: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
              DELETE: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
              PATCH: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300'
            };

            return (
              <button
                key={idx}
                onClick={() => setSelectedTrace(idx)}
                className={`text-left p-4 rounded-lg border-2 transition-colors ${
                  selectedTrace === idx
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${methodColors[trace.http_method] || 'bg-gray-100 text-gray-800'}`}>
                    {trace.http_method}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    ~{trace.total_estimated_time_ms}ms
                  </span>
                </div>
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {trace.endpoint}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {trace.total_steps} pasos, {trace.layers_crossed?.length || 0} capas
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Trace Details */}
      {currentTrace && (
        <>
          {/* Trace Summary */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
              {currentTrace.http_method} {currentTrace.endpoint}
            </h3>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded">
                <p className="text-sm text-blue-600 dark:text-blue-400">Tiempo Estimado</p>
                <p className="text-2xl font-bold text-blue-900 dark:text-blue-300">
                  {currentTrace.total_estimated_time_ms}ms
                </p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded">
                <p className="text-sm text-green-600 dark:text-green-400">Total Pasos</p>
                <p className="text-2xl font-bold text-green-900 dark:text-green-300">
                  {currentTrace.total_steps}
                </p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-900/20 p-4 rounded">
                <p className="text-sm text-purple-600 dark:text-purple-400">Capas Cruzadas</p>
                <p className="text-2xl font-bold text-purple-900 dark:text-purple-300">
                  {currentTrace.layers_crossed?.length || 0}
                </p>
              </div>
              <div className="bg-orange-50 dark:bg-orange-900/20 p-4 rounded">
                <p className="text-sm text-orange-600 dark:text-orange-400">Performance Hints</p>
                <p className="text-2xl font-bold text-orange-900 dark:text-orange-300">
                  {currentTrace.performance_hints?.length || 0}
                </p>
              </div>
            </div>

            {/* Layers */}
            <div className="mb-6">
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Capas atravesadas:
              </h4>
              <div className="flex flex-wrap gap-2">
                {currentTrace.layers_crossed?.map((layer, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 rounded text-sm"
                  >
                    {layer}
                  </span>
                ))}
              </div>
            </div>

            {/* Steps */}
            <div>
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Flujo de ejecución:
              </h4>
              <div className="space-y-2">
                {currentTrace.steps?.map((step, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded"
                  >
                    <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                      {step.order}
                    </span>
                    <div className="flex-grow">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {step.component} → {step.method}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {step.layer} layer • {step.operation_type} • ~{step.estimated_time_ms}ms
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Performance Hints */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
            <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
              💡 Performance Hints
            </h3>
            
            {/* Success hints */}
            {categorizedHints.success.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-green-700 dark:text-green-400 mb-2">
                  ✅ Bueno
                </h4>
                <ul className="space-y-2">
                  {categorizedHints.success.map((hint, idx) => (
                    <li key={idx} className="flex gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded">
                      <span className="text-green-600 dark:text-green-400">{hint}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Info hints */}
            {categorizedHints.info.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-semibold text-blue-700 dark:text-blue-400 mb-2">
                  ℹ️ Información
                </h4>
                <ul className="space-y-2">
                  {categorizedHints.info.map((hint, idx) => (
                    <li key={idx} className="flex gap-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded">
                      <span className="text-blue-600 dark:text-blue-400">{hint}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Warning hints */}
            {categorizedHints.warning.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-orange-700 dark:text-orange-400 mb-2">
                  ⚠️ Advertencias
                </h4>
                <ul className="space-y-2">
                  {categorizedHints.warning.map((hint, idx) => (
                    <li key={idx} className="flex gap-2 p-3 bg-orange-50 dark:bg-orange-900/20 rounded">
                      <span className="text-orange-600 dark:text-orange-400">{hint}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
