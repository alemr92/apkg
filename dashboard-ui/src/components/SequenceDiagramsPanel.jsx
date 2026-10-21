import React, { useMemo, useState } from 'react';
import { useAnalysisData } from '../state/dashboardStore';
import { MermaidDiagram } from './MermaidDiagram';

/**
 * SequenceDiagramsPanel - Panel de diagramas de secuencia generados automáticamente
 * 
 * Muestra diagramas de secuencia Mermaid para los endpoints detectados
 */
export default function SequenceDiagramsPanel() {
  const data = useAnalysisData();
  const [selectedDiagram, setSelectedDiagram] = useState(0);

  const sequenceDiagrams = useMemo(() => {
    return data?.sequence_diagrams || [];
  }, [data]);

  if (sequenceDiagrams.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
          🌊 Diagramas de Secuencia
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          No hay diagramas de secuencia disponibles. Asegúrese de ejecutar el análisis con sequence analysis habilitado.
        </p>
      </div>
    );
  }

  const currentDiagram = sequenceDiagrams[selectedDiagram];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white">
          🌊 Diagramas de Secuencia Automáticos
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Visualización del flujo de ejecución entre componentes para cada endpoint REST.
        </p>
      </div>

      {/* Diagram Selector */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
          Seleccionar Endpoint
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {sequenceDiagrams.map((diagram, idx) => {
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
                onClick={() => setSelectedDiagram(idx)}
                className={`text-left p-4 rounded-lg border-2 transition-colors ${
                  selectedDiagram === idx
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${methodColors[diagram.http_method] || 'bg-gray-100 text-gray-800'}`}>
                    {diagram.http_method}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    {diagram.step_count} pasos
                  </span>
                </div>
                <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                  {diagram.endpoint}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {diagram.participants?.join(' → ') || 'No participants'}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Diagram */}
      {currentDiagram && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="mb-4">
            <h3 className="text-xl font-bold mb-2 text-gray-900 dark:text-white">
              {currentDiagram.http_method} {currentDiagram.endpoint}
            </h3>
            <div className="flex gap-4 text-sm text-gray-600 dark:text-gray-400">
              <span>📊 {currentDiagram.step_count} pasos</span>
              <span>🔗 {currentDiagram.participants?.length || 0} participantes</span>
            </div>
          </div>

          {/* Mermaid Diagram */}
          <div className="bg-gray-50 dark:bg-gray-900 p-6 rounded-lg">
            <MermaidDiagram definition={currentDiagram.mermaid} />
          </div>

          {/* Participants */}
          <div className="mt-6">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
              Componentes involucrados:
            </h4>
            <div className="flex flex-wrap gap-2">
              {currentDiagram.participants?.map((participant, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded text-sm text-gray-800 dark:text-gray-200"
                >
                  {participant}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      {sequenceDiagrams.length > 1 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 flex justify-between items-center">
          <button
            onClick={() => setSelectedDiagram(Math.max(0, selectedDiagram - 1))}
            disabled={selectedDiagram === 0}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            ← Anterior
          </button>
          <span className="text-gray-600 dark:text-gray-400">
            {selectedDiagram + 1} de {sequenceDiagrams.length}
          </span>
          <button
            onClick={() => setSelectedDiagram(Math.min(sequenceDiagrams.length - 1, selectedDiagram + 1))}
            disabled={selectedDiagram === sequenceDiagrams.length - 1}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Siguiente →
          </button>
        </div>
      )}
    </div>
  );
}
