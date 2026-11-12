import { useEffect, useState } from 'react';
import { Download, FileText, Plus, Trash2, X } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { buildCSV } from '../../lib/reportExporter';
import type { AnalysisModel } from '@/types';
import { EmptyState, PageHeader, PremiumCard, StatusPill } from '@/components/premium';

interface ReportsViewProps {
  model?: AnalysisModel;
}

type ReportTemplateId = 'audit' | 'onboarding' | 'technical' | 'csv' | 'json';

interface ReportTemplate {
  id: ReportTemplateId;
  name: string;
  format: 'PDF' | 'CSV' | 'JSON';
  description: string;
  sections: string[];
}

interface GeneratedReport {
  id: string;
  name: string;
  format: string;
  template: ReportTemplateId;
  date: string;
  size: string;
}

const REPORTS_STORAGE_PREFIX = 'apkg.generatedReports.v1';

const TEMPLATES: ReportTemplate[] = [
  {
    id: 'audit',
    name: 'Resumen del proyecto',
    format: 'PDF',
    description: 'Qué es, qué hace, tecnologías, estructura, métricas y estado general.',
    sections: ['Identidad del proyecto', 'Tecnologías', 'Estructura', 'Métricas', 'Estado general'],
  },
  {
    id: 'onboarding',
    name: 'Onboarding',
    format: 'PDF',
    description: 'Preparación del entorno, ejecución, comprensión y primeros pasos.',
    sections: ['Requisitos', 'Instalación', 'Ejecución', 'Arquitectura básica', 'Primeros cambios'],
  },
  {
    id: 'technical',
    name: 'Arquitectura',
    format: 'PDF',
    description: 'Módulos, componentes, relaciones, diagramas, flujos y decisiones.',
    sections: ['Capas', 'Componentes', 'Dependencias', 'Diagramas', 'Decisiones'],
  },
  {
    id: 'csv',
    name: 'Entidades y hallazgos',
    format: 'CSV',
    description: 'Tabla plana para hojas de cálculo con entidades y hallazgos.',
    sections: ['Entidades', 'Hallazgos'],
  },
  {
    id: 'json',
    name: 'Modelo de análisis',
    format: 'JSON',
    description: 'Modelo completo del análisis en formato JSON.',
    sections: ['Modelo completo'],
  },
];

export function ReportsView({ model }: ReportsViewProps) {
  const { projectId } = useParams<{ projectId: string }>();
  const [showNewModal, setShowNewModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate>(TEMPLATES[0]!);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const [reports, setReports] = useState<GeneratedReport[]>(() => {
    try {
      const saved = localStorage.getItem(`${REPORTS_STORAGE_PREFIX}.${projectId || 'default'}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      /* localStorage may be unavailable or contain invalid JSON */
    }
    return [];
  });

  const saveReports = (nextReports: GeneratedReport[]) => {
    setReports(nextReports);
    try {
      localStorage.setItem(
        `${REPORTS_STORAGE_PREFIX}.${projectId || 'default'}`,
        JSON.stringify(nextReports),
      );
    } catch {
      /* localStorage may be unavailable or full */
    }
  };

  const clearReports = () => {
    saveReports([]);
  };

  useEffect(() => {
    if (!showNewModal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowNewModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showNewModal]);

  const activeProjectName = model?.project_name || projectId || 'proyecto';

  const downloadTemplate = async (template: ReportTemplate) => {
    if (!projectId) return;
    if (template.id === 'audit' || template.id === 'onboarding' || template.id === 'technical') {
      const blob = await api.exportPDF(projectId, template.id);
      const suffix =
        template.id === 'audit' ? 'resumen' : template.id === 'technical' ? 'arquitectura' : 'onboarding';
      downloadBlob(blob, `${activeProjectName}-${suffix}.pdf`);
      return { size: blob.size };
    }
    if (template.id === 'csv') {
      const csvContent = buildCSV(model!, activeProjectName);
      const blob = new Blob([csvContent], { type: 'text/csv' });
      downloadBlob(blob, `${activeProjectName}-entidades.csv`);
      return { size: blob.size };
    }
    const blob = new Blob([JSON.stringify(model || {}, null, 2)], { type: 'application/json' });
    downloadBlob(blob, `${activeProjectName}-modelo.json`);
    return { size: blob.size };
  };

  const handleGenerateReport = async () => {
    if (!projectId) return;
    setGenerating(true);
    setError('');
    try {
      const { size } = await downloadTemplate(selectedTemplate);
      const newReport: GeneratedReport = {
        id: `rep-${Date.now()}`,
        name: `${selectedTemplate.name} · ${new Date().toLocaleDateString()}`,
        format: selectedTemplate.format,
        template: selectedTemplate.id,
        date: new Date().toLocaleDateString(),
        size: formatBytes(size),
      };
      saveReports([newReport, ...reports]);
      setShowNewModal(false);
    } catch (err: any) {
      setError(err?.message || 'No se pudo generar el informe.');
    } finally {
      setGenerating(false);
    }
  };

  const handleRedownload = async (report: GeneratedReport) => {
    const template = TEMPLATES.find((item) => item.id === report.template);
    if (!template) {
      setError('La plantilla original ya no está disponible.');
      return;
    }
    setError('');
    try {
      await downloadTemplate(template);
    } catch (err: any) {
      setError(err?.message || 'No se pudo descargar el informe.');
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Entrega"
        title="Informes"
        description="Genera y descarga la documentación del proyecto. El historial se guarda en este navegador y sobrevive a la recarga."
        meta={<span className="text-xs text-[var(--muted-foreground)]">{reports.length} informes guardados</span>}
        actions={
          <div className="flex items-center gap-2">
            {reports.length > 0 && (
              <button
                type="button"
                onClick={clearReports}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-sm font-semibold text-[var(--muted-foreground)] transition-colors hover:border-[var(--coral)] hover:text-[var(--coral)]"
              >
                <Trash2 size={15} aria-hidden="true" />
                Vaciar historial
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowNewModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--gold)] px-3 py-2 text-sm font-semibold text-[#07110f] transition-opacity hover:opacity-90"
            >
              <Plus size={15} aria-hidden="true" />
              Nuevo informe
            </button>
          </div>
        }
      />

      {(model as any)?.semgrep_status?.available === false && (
        <div className="rounded-xl border border-[color-mix(in_oklch,var(--gold)_35%,var(--border))] bg-[color-mix(in_oklch,var(--gold)_8%,var(--surface))] px-4 py-3 text-xs text-[var(--foreground)]">
          <strong>Semgrep no disponible.</strong> Los hallazgos de seguridad de estos informes pueden estar incompletos.
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[var(--coral)] bg-[color-mix(in_oklch,var(--coral)_8%,transparent)] px-4 py-3 text-xs text-[var(--coral)]">
          {error}
        </div>
      )}

      {reports.length === 0 ? (
        <EmptyState
          title="Sin informes generados"
          description="Genera el resumen, la guía de onboarding o el informe de arquitectura desde esta pantalla."
          icon={<FileText size={20} aria-hidden="true" />}
        />
      ) : (
        <PremiumCard className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
                  {['Informe', 'Formato', 'Fecha', 'Tamaño', 'Acciones'].map((label) => (
                    <th
                      key={label}
                      className={`px-5 py-3 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)] ${
                        label === 'Acciones' ? 'text-right' : ''
                      }`}
                    >
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-muted)]">
                    <td className="px-5 py-3.5 font-medium text-[var(--foreground)]">{report.name}</td>
                    <td className="px-5 py-3.5">
                      <StatusPill
                        tone={report.format === 'PDF' ? 'coral' : report.format === 'CSV' ? 'emerald' : 'gold'}
                      >
                        {report.format}
                      </StatusPill>
                    </td>
                    <td className="px-5 py-3.5 text-[var(--muted-foreground)]">{report.date}</td>
                    <td className="px-5 py-3.5 text-[var(--muted-foreground)]">{report.size}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          type="button"
                          onClick={() => handleRedownload(report)}
                          className="inline-flex items-center gap-1 font-semibold text-[var(--gold)] hover:underline"
                        >
                          <Download size={12} aria-hidden="true" />
                          Descargar
                        </button>
                        <button
                          type="button"
                          onClick={() => saveReports(reports.filter((item) => item.id !== report.id))}
                          className="inline-flex items-center gap-1 font-semibold text-[var(--coral)] hover:underline"
                        >
                          <Trash2 size={12} aria-hidden="true" />
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </PremiumCard>
      )}

      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="report-modal-title">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowNewModal(false)}
            aria-hidden="true"
          />
          <div className="relative flex w-full max-w-3xl flex-col gap-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl md:flex-row">
            <div className="flex-1 space-y-4">
              <div className="flex items-center justify-between">
                <h3 id="report-modal-title" className="text-base font-semibold text-[var(--foreground)]">
                  Generar informe
                </h3>
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="rounded-lg p-1 text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
                  aria-label="Cerrar"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--muted-foreground)]">Plantilla</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {TEMPLATES.map((template) => {
                    const selected = selectedTemplate.id === template.id;
                    return (
                      <button
                        key={template.id}
                        type="button"
                        onClick={() => setSelectedTemplate(template)}
                        className="rounded-lg border p-3 text-left transition-colors"
                        style={{
                          borderColor: selected ? 'var(--gold)' : 'var(--border)',
                          background: selected ? 'color-mix(in oklch, var(--gold) 7%, var(--surface))' : 'var(--surface-muted)',
                        }}
                        aria-pressed={selected}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[var(--foreground)]">{template.name}</span>
                          <span className="text-[10px] font-bold text-[var(--faint-foreground)]">{template.format}</span>
                        </span>
                        <span className="mt-1 block text-[11px] leading-relaxed text-[var(--muted-foreground)]">
                          {template.description}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-[var(--border)] pt-3">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="rounded-lg px-3 py-2 text-xs text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleGenerateReport}
                  disabled={generating}
                  className="rounded-lg bg-[var(--gold)] px-4 py-2 text-xs font-semibold text-[#07110f] transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {generating ? 'Generando…' : 'Generar y descargar'}
                </button>
              </div>
            </div>

            <div className="hidden w-full flex-col justify-between border-l border-[var(--border)] pl-5 md:flex md:w-64">
              <div>
                <span className="mb-3 block text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
                  Contenido de la plantilla
                </span>
                <div className="flex aspect-[3/4] flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 shadow-inner">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                      <span className="text-[10px] font-semibold text-[var(--foreground)]">{selectedTemplate.name}</span>
                      <span className="rounded bg-[var(--gold)] px-1.5 py-0.5 text-[9px] font-bold text-[#07110f]">
                        {selectedTemplate.format}
                      </span>
                    </div>
                    {selectedTemplate.sections.map((section) => (
                      <div key={section} className="flex items-center gap-1.5">
                        <span className="h-1 w-1 rounded-full bg-[var(--gold)]" aria-hidden="true" />
                        <span className="text-[10px] text-[var(--muted-foreground)]">{section}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-[var(--border)] pt-2 text-center font-mono text-[9px] text-[var(--faint-foreground)]">
                    {activeProjectName}
                  </div>
                </div>
              </div>
              <p className="pt-4 text-center font-mono text-[10px] text-[var(--muted-foreground)]">
                Generado a partir del modelo persistido
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function formatBytes(bytes: number): string {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  URL.revokeObjectURL(url);
  document.body.removeChild(anchor);
}
