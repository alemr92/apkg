import { useState } from 'react';
import { BookOpen, ShieldCheck, BarChart3, Code, Table, FileText, CheckCircle, Globe } from 'lucide-react';
import { api } from '@/lib/api';
import { buildCSV, buildMarkdown, buildHTML } from '../../lib/reportExporter';

interface ExportViewProps {
  projectName: string;
  projectId: string;
  model?: any;
  summary?: any;
}

export function ExportView({ projectName, projectId, model }: ExportViewProps) {
  const [exporting, setExporting] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const types = [
    {
      id: 'pdf-onboarding', label: 'PDF Onboarding', desc: 'Guía completa para nuevos desarrolladores (~30 páginas)',
      icon: BookOpen, color: '#6366f1', bg: '#6366f115',
    },
    {
      id: 'pdf-audit', label: 'PDF Audit', desc: 'Resumen ejecutivo con score, insights y recomendaciones (~8 páginas)',
      icon: ShieldCheck, color: '#10b981', bg: '#10b98115',
    },
    {
      id: 'pdf-technical', label: 'PDF Arquitectura', desc: 'Documentación técnica completa con análisis módulo por módulo',
      icon: BarChart3, color: '#0ea5e9', bg: '#0ea5e915',
    },
    {
      id: 'json', label: 'JSON', desc: 'Datos completos del análisis en formato JSON',
      icon: Code, color: '#6366f1', bg: '#6366f115',
    },
    {
      id: 'csv', label: 'CSV', desc: 'Tabla plana de entidades y smells para hojas de cálculo',
      icon: Table, color: '#10b981', bg: '#10b98115',
    },
    {
      id: 'markdown', label: 'Markdown', desc: 'Reporte portable en formato Markdown',
      icon: FileText, color: '#f59e0b', bg: '#f59e0b15',
    },
    {
      id: 'html', label: 'HTML', desc: 'Reporte visual en formato HTML',
      icon: Globe, color: '#ec4899', bg: '#ec489915',
    },
  ];

  const handleExport = async (type: string) => {
    setExporting(type);
    setDone(null);
    setError(null);
    try {
      if (type.startsWith('pdf-')) {
        const pdfType = type.replace('pdf-', '') as 'onboarding' | 'audit' | 'technical';
        const blob = await api.exportPDF(projectId, pdfType);
        downloadBlob(blob, `${projectName}-${pdfType}-report.pdf`);
      } else if (type === 'json') {
        const jsonData = model
          ? { ...model, _exported_at: new Date().toISOString() }
          : { project_name: projectName, _exported_at: new Date().toISOString(), note: 'No analysis data available' };
        downloadBlob(
          new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' }),
          `${projectName}-analysis.json`
        );
      } else if (type === 'csv') {
        downloadBlob(new Blob([buildCSV(model, projectName)], { type: 'text/csv' }), `${projectName}-analysis.csv`);
      } else if (type === 'markdown') {
        downloadBlob(new Blob([buildMarkdown(model, projectName)], { type: 'text/markdown' }), `${projectName}-report.md`);
      } else if (type === 'html') {
        downloadBlob(new Blob([buildHTML(model, projectName)], { type: 'text/html' }), `${projectName}-report.html`);
      }
      setDone(type);
    } catch (err: any) {
      setError(err?.message || 'Export failed');
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold" style={{ color: 'var(--theme-text)' }}>Exportar análisis</h2>
        <p className="text-sm mt-1" style={{ color: 'var(--theme-text-tertiary)' }}>
          Descarga el análisis de <strong style={{ color: 'var(--color-brand-primary)' }}>{projectName}</strong> en el formato que prefieras
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl text-sm text-red-600 bg-red-50 dark:bg-red-900/20 dark:text-red-400 border border-red-200 dark:border-red-800">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {types.map(({ id, label, desc, icon: Icon, color, bg }) => (
          <button
            key={id}
            onClick={() => handleExport(id)}
            disabled={exporting !== null}
            className="relative p-6 rounded-2xl border text-left transition-all group disabled:opacity-50 hover:shadow-lg hover:-translate-y-0.5"
            style={{
              backgroundColor: 'var(--theme-bg-secondary)',
              borderColor: done === id ? color : 'var(--theme-border)',
            }}
          >
            {done === id && (
              <div className="absolute top-3 right-3">
                <CheckCircle className="w-5 h-5" style={{ color }} />
              </div>
            )}
            <div className="flex items-center justify-center w-12 h-12 rounded-2xl mb-4" style={{ backgroundColor: bg }}>
              {exporting === id ? (
                <div className="w-6 h-6 border-2 border-transparent rounded-full animate-spin" style={{ borderTopColor: color, borderRightColor: color }} />
              ) : (
                <Icon className="w-6 h-6" style={{ color }} />
              )}
            </div>
            <h3 className="font-semibold text-sm mb-1" style={{ color: 'var(--theme-text)' }}>{label}</h3>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--theme-text-tertiary)' }}>{desc}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  URL.revokeObjectURL(url); document.body.removeChild(a);
}
