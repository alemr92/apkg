import { useState } from 'react';
import { BarChart3, BookOpen, CheckCircle, Code, FileText, Globe, ShieldCheck, Table } from 'lucide-react';
import { api } from '@/lib/api';
import { buildCSV, buildMarkdown, buildHTML } from '../../lib/reportExporter';
import { PageHeader, PremiumCard } from '@/components/premium';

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
      id: 'pdf-audit',
      label: 'Resumen del proyecto',
      desc: 'Qué es, qué hace, tecnologías, estructura, métricas y estado general.',
      icon: ShieldCheck,
      color: 'var(--gold)',
    },
    {
      id: 'pdf-onboarding',
      label: 'Onboarding',
      desc: 'Cómo preparar el entorno, ejecutar, comprender y empezar a trabajar en el proyecto.',
      icon: BookOpen,
      color: 'var(--teal)',
    },
    {
      id: 'pdf-technical',
      label: 'Arquitectura',
      desc: 'Módulos, componentes, relaciones, diagramas, flujos y decisiones arquitectónicas.',
      icon: BarChart3,
      color: 'var(--sky)',
    },
    {
      id: 'json',
      label: 'JSON',
      desc: 'Modelo de análisis completo en formato JSON.',
      icon: Code,
      color: 'var(--rose)',
    },
    {
      id: 'csv',
      label: 'CSV',
      desc: 'Tabla plana de entidades y hallazgos para hojas de cálculo.',
      icon: Table,
      color: 'var(--emerald)',
    },
    {
      id: 'markdown',
      label: 'Markdown',
      desc: 'Informe portable en formato Markdown.',
      icon: FileText,
      color: 'var(--muted-foreground)',
    },
    {
      id: 'html',
      label: 'HTML',
      desc: 'Informe visual autocontenido en formato HTML.',
      icon: Globe,
      color: 'var(--coral)',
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
        const suffix =
          pdfType === 'audit' ? 'resumen' : pdfType === 'technical' ? 'arquitectura' : 'onboarding';
        downloadBlob(blob, `${projectName}-${suffix}.pdf`);
      } else if (type === 'json') {
        const jsonData = model
          ? { ...model, _exported_at: new Date().toISOString() }
          : { project_name: projectName, _exported_at: new Date().toISOString(), note: 'No analysis data available' };
        downloadBlob(
          new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' }),
          `${projectName}-analysis.json`,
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
      setError(err?.message || 'No se pudo exportar el análisis.');
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Entrega"
        title="Exportar análisis"
        description={`Descarga el análisis de ${projectName} en el formato que necesites. Los tres informes PDF conservan el contenido técnico completo.`}
      />

      {error && (
        <div
          className="rounded-xl border p-4 text-sm"
          style={{
            background: 'color-mix(in oklch, var(--coral) 10%, transparent)',
            borderColor: 'var(--coral)',
            color: 'var(--coral)',
          }}
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {types.map(({ id, label, desc, icon: Icon, color }) => {
          const isDone = done === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleExport(id)}
              disabled={exporting !== null}
              className="premium-card premium-card-interactive relative flex flex-col gap-4 p-5 text-left disabled:opacity-50"
              style={{ borderColor: isDone ? color : undefined }}
            >
              {isDone && (
                <span className="absolute right-4 top-4">
                  <CheckCircle size={18} style={{ color }} aria-hidden="true" />
                </span>
              )}
              <span
                className="flex h-11 w-11 items-center justify-center rounded-xl"
                style={{ background: `color-mix(in oklch, ${color} 14%, transparent)`, color }}
              >
                {exporting === id ? (
                  <span
                    className="h-5 w-5 animate-spin rounded-full border-2 border-transparent"
                    style={{ borderTopColor: color, borderRightColor: color }}
                  />
                ) : (
                  <Icon size={20} aria-hidden="true" />
                )}
              </span>
              <span>
                <span className="block text-sm font-semibold text-[var(--foreground)]">{label}</span>
                <span className="mt-1 block text-xs leading-relaxed text-[var(--muted-foreground)]">{desc}</span>
              </span>
            </button>
          );
        })}
      </div>

      <PremiumCard className="p-5">
        <h3 className="text-sm font-semibold text-[var(--foreground)]">Sobre los informes PDF</h3>
        <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
          Los PDF se generan a partir del modelo de análisis persistido. Si un informe falla, comprueba que el
          análisis del proyecto ha terminado y que el backend está disponible.
        </p>
      </PremiumCard>
    </div>
  );
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  URL.revokeObjectURL(url);
  document.body.removeChild(a);
}
