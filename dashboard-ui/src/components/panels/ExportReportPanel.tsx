import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { FileText, Globe, Table, FileJson, CheckCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { useTranslation } from '@/hooks/useTranslation';
import { buildCSV, buildHTML } from '../../lib/reportExporter';
import type { AnalysisModel } from '@/types';

interface ExportReportPanelProps {
  model?: AnalysisModel;
}

const FORMATS = [
  { id: 'PDF', label: 'PDF', icon: FileText, color: 'var(--coral)' },
  { id: 'HTML', label: 'HTML', icon: Globe, color: 'var(--teal)' },
  { id: 'CSV', label: 'CSV', icon: Table, color: 'var(--emerald)' },
  { id: 'JSON', label: 'JSON', icon: FileJson, color: 'var(--gold)' },
];

export function ExportReportPanel({ model }: ExportReportPanelProps) {
  const { projectId } = useParams<{ projectId: string }>();
  const [exporting, setExporting] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showPdfModal, setShowPdfModal] = useState(false);
  // PDF27-05: executive is the recommended onboarding route (≤15 pp.);
  // `default` remains available for the full catalog.
  const [onboardingTemplate, setOnboardingTemplate] = useState<'executive' | 'default' | 'minimal'>(
    'executive',
  );
  const { t } = useTranslation();

  const handleExportPDF = async (pdfType: 'audit' | 'technical' | 'onboarding') => {
    setShowPdfModal(false);
    if (!projectId) return;

    const formatId =
      pdfType === 'technical' ? 'PDF_TECH' : pdfType === 'onboarding' ? 'PDF_ONBOARD' : 'PDF_AUDIT';
    const filenameSuffix =
      pdfType === 'technical'
        ? 'technical-report'
        : pdfType === 'onboarding'
          ? 'onboarding-guide'
          : 'audit-report';

    setExporting(formatId);
    setDone(null);
    setError(null);

    try {
      const activeProjectName = model?.project_name || projectId;
      const blob = await api.exportPDF(
        projectId,
        pdfType,
        'es',
        pdfType === 'onboarding' ? onboardingTemplate : undefined,
      );
      downloadBlob(blob, `${activeProjectName}-${filenameSuffix}.pdf`);
      setDone(formatId);
      setTimeout(() => setDone(null), 3000);
    } catch (err: unknown) {
      console.error(err);
      setError(err instanceof Error ? err.message : t.get('exportReportPanel.error'));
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
        downloadBlob(
          new Blob([JSON.stringify(model || { project: activeProjectName }, null, 2)], {
            type: 'application/json',
          }),
          `${activeProjectName}-analysis.json`,
        );
      } else if (format === 'CSV') {
        downloadBlob(
          new Blob([buildCSV(model ?? ({} as AnalysisModel), activeProjectName)], { type: 'text/csv' }),
          `${activeProjectName}-analysis.csv`,
        );
      } else if (format === 'HTML') {
        downloadBlob(
          new Blob([buildHTML(model ?? ({} as AnalysisModel), activeProjectName)], { type: 'text/html' }),
          `${activeProjectName}-report.html`,
        );
      }
      setDone(format);
      setTimeout(() => setDone(null), 3000);
    } catch (err: unknown) {
      console.error(err);
      setError(err instanceof Error ? err.message : t.get('exportReportPanel.error'));
      setTimeout(() => setError(null), 5000);
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="premium-card flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="eyebrow">{t.get('exportReportPanel.title')}</p>
        {error && (
          <span className="truncate text-[10px] font-medium text-[var(--coral)]" role="alert">
            {error}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {FORMATS.map(({ id, label, icon: Icon, color }) => {
          const isExporting = id === 'PDF' ? exporting?.startsWith('PDF_') : exporting === id;
          const isDone = id === 'PDF' ? done?.startsWith('PDF_') : done === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => handleExport(id)}
              disabled={exporting !== null}
              title={t.replace(t.get('exportReportPanel.exportAs'), { format: label })}
              className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)] disabled:opacity-50"
            >
              {isExporting ? (
                <span
                  className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-t-transparent"
                  style={{ borderColor: color, borderTopColor: 'transparent' }}
                />
              ) : isDone ? (
                <CheckCircle size={13} style={{ color }} aria-hidden="true" />
              ) : (
                <Icon size={13} style={{ color }} aria-hidden="true" />
              )}
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <p className="text-[10px] leading-relaxed text-[var(--muted-foreground)]">
        {t.get('exportReportPanel.pdfHint')}
      </p>

      {showPdfModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          style={{ background: 'rgb(0 0 0 / 0.62)', backdropFilter: 'blur(6px)' }}
          onClick={() => setShowPdfModal(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pdf-report-title"
            className="relative w-full max-w-md rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface-elevated)] p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <h3 id="pdf-report-title" className="text-base font-semibold text-[var(--foreground)]">
              {t.get('exportView.pdfModalTitle')}
            </h3>
            <p className="mt-1 text-[11px] leading-relaxed text-[var(--muted-foreground)]">
              {t.get('exportView.pdfModalDesc')}
            </p>

            <div className="mt-3">
              <label htmlFor="onboarding-template" className="text-[11px] font-semibold text-[var(--muted-foreground)]">
                {t.get('exportView.templateLabel')}
              </label>
              <select
                id="onboarding-template"
                value={onboardingTemplate}
                onChange={(e) => setOnboardingTemplate(e.target.value as 'executive' | 'default' | 'minimal')}
                className="input-field mt-1.5 py-2 text-xs"
                aria-label={t.get('exportView.templateLabel')}
              >
                <option value="executive">{t.get('exportView.templateExecutive')}</option>
                <option value="default">{t.get('exportView.templateDefault')}</option>
                <option value="minimal">{t.get('exportView.templateMinimal')}</option>
              </select>
              <p className="mt-1 text-[10px] text-[var(--muted-foreground)]">
                {t.get('exportView.templateHint')}
              </p>
            </div>

            <div className="my-4 flex flex-col gap-2.5">
              {[
                {
                  type: 'audit' as const,
                  label: t.get('exportView.auditLabel'),
                  description: t.get('exportView.auditDesc'),
                  color: 'var(--coral)',
                },
                {
                  type: 'technical' as const,
                  label: t.get('exportView.techLabel'),
                  description: t.get('exportView.techDesc'),
                  color: 'var(--teal)',
                },
                {
                  type: 'onboarding' as const,
                  label: t.get('exportView.onboardingLabel'),
                  description: t.get('exportView.onboardingDesc'),
                  color: 'var(--gold)',
                },
              ].map((option) => (
                <button
                  key={option.type}
                  type="button"
                  onClick={() => handleExportPDF(option.type)}
                  className="flex flex-col rounded-xl border border-[var(--border)] p-3 text-left transition-colors hover:bg-[var(--surface-muted)]"
                >
                  <span className="flex items-center gap-1.5 text-xs font-semibold" style={{ color: option.color }}>
                    <FileText size={13} aria-hidden="true" />
                    {option.label}
                  </span>
                  <span className="mt-0.5 text-[10px] text-[var(--muted-foreground)]">
                    {option.description}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowPdfModal(false)}
                className="btn-secondary px-3.5 py-1.5 text-xs"
              >
                {t.get('exportView.cancel')}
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
