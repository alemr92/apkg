import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { FileText, Globe, Table, FileJson, CheckCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { useTranslation } from '@/hooks/useTranslation';
import { buildCSV, buildHTML } from '../../lib/reportExporter';


interface ExportReportPanelProps {
  model?: any;
}

export function ExportReportPanel({ model }: ExportReportPanelProps) {
  const { projectId } = useParams<{ projectId: string }>();
  const [exporting, setExporting] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showPdfModal, setShowPdfModal] = useState(false);
  const { t } = useTranslation();

  const formats = [
    { id: 'PDF', label: 'PDF', icon: FileText, color: '#f43f5e', bg: '#f43f5e15' },
    { id: 'HTML', label: 'HTML', icon: Globe, color: '#0ea5e9', bg: '#0ea5e915' },
    { id: 'CSV', label: 'CSV', icon: Table, color: '#10b981', bg: '#10b98115' },
    { id: 'JSON', label: 'JSON', icon: FileJson, color: '#eab308', bg: '#eab30815' },
  ];

  const handleExportPDF = async (pdfType: 'audit' | 'technical' | 'onboarding') => {
    setShowPdfModal(false);
    if (!projectId) return;

    let formatId = 'PDF_AUDIT';
    let filenameSuffix = 'audit-report';
    if (pdfType === 'technical') {
      formatId = 'PDF_TECH';
      filenameSuffix = 'technical-report';
    } else if (pdfType === 'onboarding') {
      formatId = 'PDF_ONBOARD';
      filenameSuffix = 'onboarding-guide';
    }

    setExporting(formatId);
    setDone(null);
    setError(null);

    try {
      const activeProjectName = model?.project_name || projectId;
      const blob = await api.exportPDF(projectId, pdfType);
      downloadBlob(blob, `${activeProjectName}-${filenameSuffix}.pdf`);
      setDone(formatId);
      setTimeout(() => setDone(null), 3000);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || t.get('exportReportPanel.error', 'Export failed'));
      setTimeout(() => setError(null), 5000);
    } finally {
      setExporting(null);
    }
  };

  const handleExport = async (format: string) => {
    if (!projectId) return;
    if (format === 'PDF') {
      setShowPdfModal(true);
      return;
    }

    setExporting(format);
    setDone(null);
    setError(null);

    try {
      const activeProjectName = model?.project_name || projectId;

      if (format === 'JSON') {
        const jsonContent = JSON.stringify(model || { project: activeProjectName }, null, 2);
        downloadBlob(
          new Blob([jsonContent], { type: 'application/json' }),
          `${activeProjectName}-analysis.json`
        );
      } else if (format === 'CSV') {
        const csvContent = buildCSV(model, activeProjectName);
        downloadBlob(
          new Blob([csvContent], { type: 'text/csv' }),
          `${activeProjectName}-analysis.csv`
        );
      } else if (format === 'HTML') {
        const htmlContent = buildHTML(model, activeProjectName);
        downloadBlob(
          new Blob([htmlContent], { type: 'text/html' }),
          `${activeProjectName}-report.html`
        );
      }
      setDone(format);
      setTimeout(() => setDone(null), 3000);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || t.get('exportReportPanel.error', 'Export failed'));
      setTimeout(() => setError(null), 5000);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div
      className="flex flex-col gap-3 h-full w-full relative overflow-hidden"
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-card)',
        boxShadow: 'var(--shadow-card)',
        padding: '20px',
      }}
    >
      <div className="relative z-10 flex flex-col gap-2 h-full justify-between">
        {/* Label */}
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-[2px] bg-slate-400 dark:bg-slate-500 flex-shrink-0" />
            <span
              className="text-[10px] font-bold uppercase tracking-[0.1em]"
              style={{ color: 'var(--muted-foreground)' }}
            >
              {t.get('exportReportPanel.title', 'Export Report')}
            </span>
          </div>
          {error && <span className="text-[9px] text-red-500 font-semibold truncate max-w-[120px]">{error}</span>}
        </div>

        {/* Buttons grid */}
        <div className="grid grid-cols-2 gap-2 mt-2">
          {formats.map(({ id, label, icon: Icon, color, bg }) => {
            const isExporting = id === 'PDF' ? exporting?.startsWith('PDF_') : exporting === id;
            const isDone = id === 'PDF' ? done?.startsWith('PDF_') : done === id;
            return (
              <button
                key={id}
                onClick={() => handleExport(id)}
                disabled={exporting !== null}
                title={t.replace(t.get('exportReportPanel.exportAs', 'Export as {format}'), { format: label })}
                className="flex items-center justify-start gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold border transition-all hover:bg-[var(--surface-muted)] active:scale-95 disabled:opacity-50"
                style={{
                  borderColor: isDone ? color : 'var(--border)',
                  background: isDone ? bg : 'var(--surface)',
                  color: 'var(--foreground)',
                }}
              >
                {isExporting ? (
                  <div className="w-3.5 h-3.5 border-2 border-transparent rounded-full animate-spin" style={{ borderTopColor: color, borderRightColor: color }} />
                ) : isDone ? (
                  <CheckCircle size={12} style={{ color }} className="flex-shrink-0" />
                ) : (
                  <Icon size={12} style={{ color }} className="flex-shrink-0" />
                )}
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* PDF Export Type Selector Modal */}
      {showPdfModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div 
            className="w-full max-w-md rounded-2xl border p-6 flex flex-col gap-4 shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-200"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
              color: 'var(--foreground)'
            }}
          >
            <div className="flex flex-col gap-1.5">
              <h3 className="text-base font-bold tracking-tight">{t.get('exportView.pdfModalTitle', 'Seleccionar Reporte PDF')}</h3>
              <p className="text-[11px]" style={{ color: 'var(--muted-foreground)' }}>
                {t.get('exportView.pdfModalDesc', 'Selecciona el tipo de informe que deseas generar y descargar.')}
              </p>
            </div>

            <div className="flex flex-col gap-2.5 my-2">
              <button
                onClick={() => handleExportPDF('audit')}
                className="flex flex-col text-left p-3 rounded-xl border transition-all hover:bg-[var(--surface-muted)] hover:border-rose-400 group"
                style={{ borderColor: 'var(--border)' }}
              >
                <span className="text-xs font-bold text-rose-500 flex items-center gap-1.5">
                  <FileText size={13} />
                  {t.get('exportView.auditLabel', 'Audit PDF')}
                </span>
                <span className="text-[10px] mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                  {t.get('exportView.auditDesc', 'Auditoría executiva de deuda técnica y smells (10 págs).')}
                </span>
              </button>

              <button
                onClick={() => handleExportPDF('technical')}
                className="flex flex-col text-left p-3 rounded-xl border transition-all hover:bg-[var(--surface-muted)] hover:border-indigo-400 group"
                style={{ borderColor: 'var(--border)' }}
              >
                <span className="text-xs font-bold text-indigo-500 flex items-center gap-1.5">
                  <FileText size={13} />
                  {t.get('exportView.techLabel', 'Tech PDF')}
                </span>
                <span className="text-[10px] mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                  {t.get('exportView.techDesc', 'Especificación técnica completa y catálogo de componentes (50+ págs).')}
                </span>
              </button>

              <button
                onClick={() => handleExportPDF('onboarding')}
                className="flex flex-col text-left p-3 rounded-xl border transition-all hover:bg-[var(--surface-muted)] hover:border-pink-400 group"
                style={{ borderColor: 'var(--border)' }}
              >
                <span className="text-xs font-bold text-pink-500 flex items-center gap-1.5">
                  <FileText size={13} />
                  {t.get('exportView.onboardingLabel', 'Onboarding PDF')}
                </span>
                <span className="text-[10px] mt-0.5" style={{ color: 'var(--muted-foreground)' }}>
                  {t.get('exportView.onboardingDesc', 'Guía rápida para desarrolladores, configuración y patrones (30 págs).')}
                </span>
              </button>
            </div>

            <div className="flex justify-end gap-2 mt-2">
              <button
                onClick={() => setShowPdfModal(false)}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold border transition-all active:scale-95"
                style={{
                  borderColor: 'var(--border)',
                  background: 'var(--surface)',
                  color: 'var(--foreground)'
                }}
              >
                {t.get('exportView.cancel', 'Cancelar')}
              </button>
            </div>
          </div>
        </div>
      )}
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
