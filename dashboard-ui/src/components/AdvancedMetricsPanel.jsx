import React, { useMemo } from 'react';
import { BarChart, Bar, ScatterChart, Scatter, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell, ReferenceLine } from 'recharts';
import { useAnalysisData } from '../state/dashboardStore';

/**
 * AdvancedMetricsPanel - Panel de métricas avanzadas (cohesión y acoplamiento)
 * 
 * Muestra:
 * - Tabla de métricas de cohesión (LCOM4, TCC)
 * - Tabla de métricas de acoplamiento (Fan-in/out, Instability)
 * - Gráfico de Main Sequence (Abstractness vs Instability)
 */
export default function AdvancedMetricsPanel() {
  const data = useAnalysisData();

  // Extract classes with metrics
  const classesWithMetrics = useMemo(() => {
    const universal = data?.universal || {};
    const classes = universal.classes || [];
    
    return classes
      .filter(cls => cls.cohesion_metrics || cls.coupling_metrics)
      .map(cls => ({
        name: cls.name || 'Unknown',
        kind: cls.kind || 'component',
        cohesion: cls.cohesion_metrics || {},
        coupling: cls.coupling_metrics || {},
        auto_description: cls.auto_description || '',
        auto_responsibilities: cls.auto_responsibilities || []
      }));
  }, [data]);

  // Prepare Main Sequence data
  const mainSequenceData = useMemo(() => {
    return classesWithMetrics
      .filter(cls => cls.coupling.abstractness !== undefined && cls.coupling.instability !== undefined)
      .map(cls => ({
        name: cls.name,
        abstractness: cls.coupling.abstractness || 0,
        instability: cls.coupling.instability || 0,
        distance: cls.coupling.distance_from_main || 0,
        kind: cls.kind
      }));
  }, [classesWithMetrics]);

  // Color mapping for component types
  const kindColors = {
    controller: '#3b82f6',  // blue
    service: '#10b981',     // green
    repository: '#f59e0b',  // amber
    dto: '#8b5cf6',         // purple
    component: '#64748b'    // gray
  };

  if (classesWithMetrics.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
          📐 Métricas Avanzadas
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          No hay métricas avanzadas disponibles. Asegúrese de ejecutar el análisis con las métricas habilitadas.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">
          📐 Métricas Avanzadas de Calidad
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-4">
          Análisis de cohesión y acoplamiento por componente.
        </p>
        
        {/* Metrics glossary */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
          <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
            <span className="font-semibold text-gray-900 dark:text-white">LCOM4:</span>
            <span className="text-gray-600 dark:text-gray-300 ml-2">
              Grupos desconectados de métodos. Ideal: 1
            </span>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
            <span className="font-semibold text-gray-900 dark:text-white">TCC:</span>
            <span className="text-gray-600 dark:text-gray-300 ml-2">
              Cohesión entre métodos. Ideal: &gt; 0.5
            </span>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
            <span className="font-semibold text-gray-900 dark:text-white">Fan-in:</span>
            <span className="text-gray-600 dark:text-gray-300 ml-2">
              Clases que dependen de esta (estabilidad)
            </span>
          </div>
          <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
            <span className="font-semibold text-gray-900 dark:text-white">Instability:</span>
            <span className="text-gray-600 dark:text-gray-300 ml-2">
              0=estable, 1=inestable
            </span>
          </div>
        </div>
      </div>

      {/* Cohesion Metrics Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
          Métricas de Cohesión
        </h3>
        <div className="overflow-x-auto" role="region" tabIndex={0} aria-label="Metrics table">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Componente
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Tipo
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  LCOM4
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  TCC
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Nivel
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {classesWithMetrics.slice(0, 20).map((cls, idx) => {
                if (!cls.cohesion.lcom4 && cls.cohesion.lcom4 !== 0) return null;
                
                const levelColors = {
                  very_high: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
                  high: 'bg-green-50 text-green-700 dark:bg-green-800 dark:text-green-200',
                  medium: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
                  low: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
                  very_low: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                };

                return (
                  <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {cls.name}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">
                      <span className={`px-2 py-1 rounded text-xs ${kindColors[cls.kind] ? 'text-white' : ''}`}
                            style={{ backgroundColor: kindColors[cls.kind] || '#64748b' }}>
                        {cls.kind}
                      </span>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-center text-gray-900 dark:text-white">
                      {cls.cohesion.lcom4}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-center text-gray-900 dark:text-white">
                      {cls.cohesion.tcc?.toFixed(3) || 'N/A'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-center">
                      <span className={`px-2 py-1 rounded text-xs ${levelColors[cls.cohesion.cohesion_level] || 'bg-gray-100 text-gray-800'}`}>
                        {cls.cohesion.cohesion_level || 'unknown'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Coupling Metrics Table */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
          Métricas de Acoplamiento
        </h3>
        <div className="overflow-x-auto" role="region" tabIndex={0} aria-label="Metrics table">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Componente
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Fan-in
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Fan-out
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Instability
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                  Estabilidad
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {classesWithMetrics.slice(0, 20).map((cls, idx) => {
                if (!cls.coupling.fan_in && cls.coupling.fan_in !== 0) return null;
                
                const stabilityColors = {
                  very_stable: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
                  stable: 'bg-green-50 text-green-700 dark:bg-green-800 dark:text-green-200',
                  balanced: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
                  unstable: 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
                  very_unstable: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300'
                };

                return (
                  <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                    <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                      {cls.name}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-center text-gray-900 dark:text-white">
                      {cls.coupling.fan_in}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-center text-gray-900 dark:text-white">
                      {cls.coupling.fan_out}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-center text-gray-900 dark:text-white">
                      {cls.coupling.instability?.toFixed(3) || 'N/A'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-center">
                      <span className={`px-2 py-1 rounded text-xs ${stabilityColors[cls.coupling.stability_level] || 'bg-gray-100 text-gray-800'}`}>
                        {cls.coupling.stability_level || 'unknown'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Main Sequence Chart */}
      {mainSequenceData.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">
            Gráfico de Secuencia Principal (Main Sequence)
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            La línea ideal es donde Abstractness + Instability = 1. 
            Componentes cerca de esta línea están bien balanceados.
          </p>
          
          <ResponsiveContainer width="100%" height={400}>
            <ScatterChart margin={{ top: 20, right: 20, bottom: 60, left: 60 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                type="number" 
                dataKey="instability" 
                name="Instability"
                label={{ value: 'Instability (0=stable, 1=unstable)', position: 'bottom', offset: 40 }}
                domain={[0, 1]}
              />
              <YAxis 
                type="number" 
                dataKey="abstractness" 
                name="Abstractness"
                label={{ value: 'Abstractness', angle: -90, position: 'left', offset: 40 }}
                domain={[0, 1]}
              />
              <Tooltip 
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    const data = payload[0].payload;
                    return (
                      <div className="bg-white dark:bg-gray-800 p-3 rounded shadow-lg border border-gray-200 dark:border-gray-700">
                        <p className="font-semibold text-gray-900 dark:text-white">{data.name}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Type: {data.kind}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Abstractness: {data.abstractness.toFixed(3)}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Instability: {data.instability.toFixed(3)}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Distance: {data.distance.toFixed(3)}</p>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend />
              
              {/* Main Sequence line: A + I = 1 */}
              <ReferenceLine 
                segment={[{ x: 0, y: 1 }, { x: 1, y: 0 }]} 
                stroke="#22c55e" 
                strokeDasharray="5 5"
                label={{ value: 'Main Sequence', position: 'top' }}
              />
              
              {/* Zone of Pain (top-left) */}
              <ReferenceLine 
                segment={[{ x: 0, y: 0.7 }, { x: 0.3, y: 0.7 }]} 
                stroke="#ef4444" 
                strokeDasharray="3 3"
                strokeOpacity={0.5}
              />
              
              {/* Zone of Uselessness (bottom-right) */}
              <ReferenceLine 
                segment={[{ x: 0.7, y: 0.3 }, { x: 0.7, y: 0 }]} 
                stroke="#f59e0b" 
                strokeDasharray="3 3"
                strokeOpacity={0.5}
              />
              
              <Scatter name="Components" data={mainSequenceData}>
                {mainSequenceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={kindColors[entry.kind] || kindColors.component} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
          
          <div className="mt-4 grid grid-cols-3 gap-4 text-sm">
            <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded">
              <p className="font-semibold text-green-800 dark:text-green-300">✓ Main Sequence</p>
              <p className="text-green-600 dark:text-green-400">Componentes bien balanceados</p>
            </div>
            <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded">
              <p className="font-semibold text-red-800 dark:text-red-300">Zone of Pain</p>
              <p className="text-red-600 dark:text-red-400">Muy estable pero poco abstracto</p>
            </div>
            <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded">
              <p className="font-semibold text-orange-800 dark:text-orange-300">Zone of Uselessness</p>
              <p className="text-orange-600 dark:text-orange-400">Muy abstracto pero inestable</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
