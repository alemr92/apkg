import { useEffect, useState } from 'react';
import { Download, FileText, Plus, Trash2, X } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { clearReportHistory, loadReportHistory, saveReportHistory } from '@/lib/reportHistory';
import { buildCSV } from '../../lib/reportExporter';
import type { AnalysisModel } from '@/types';
import { EmptyState, PageHeader, PremiumCard, StatusPill } from '@/components/premium';
import { useTranslation } from '@/hooks/useTranslation';

interface ReportsViewProps {
  model?: AnalysisModel;
}

type ReportTemplateId = 'audit' | 'onboarding' | 'technical' | 'csv' | 'json';

interface ReportTemplate {
  id: ReportTemplateId;
  format: 'PDF' | 'CSV' | 'JSON';
  nameKey: string;
  descriptionKey: string;
  sectionKeys: string[];
}

interface GeneratedReport {
  id: string;
  name: string;
  format: string;
  template: ReportTemplateId;
  date: string;
  size: string;
}

const TEMPLATES: ReportTemplate[] = [
  {
    id: 'audit',
    format: 'PDF',
    nameKey: 'reportsView.templates.audit.name',
    descriptionKey: 'reportsView.templates.audit.description',
    sectionKeys: [
      'reportsView.templates.audit.sections.0',
      'reportsView.templates.audit.sections.1',
      'reportsView.templates.audit.sections.2',
      'reportsView.templates.audit.sections.3',
      'reportsView.templates.audit.sections.4',
    ],
  },
  {
    id: 'onboarding',
    format: 'PDF',
    nameKey: 'reportsView.templates.onboarding.name',
    descriptionKey: 'reportsView.templates.onboarding.description',
    sectionKeys: [
      'reportsView.templates.onboarding.sections.0',
      'reportsView.templates.onboarding.sections.1',
      'reportsView.templates.onboarding.sections.2',
      'reportsView.templates.onboarding.sections.3',
      'reportsView.templates.onboarding.sections.4',
    ],
  },
  {
    id: 'technical',
    format: 'PDF',
    nameKey: 'reportsView.templates.technical.name',
    descriptionKey: 'reportsView.templates.technical.description',
    sectionKeys: [
      'reportsView.templates.technical.sections.0',
      'reportsView.templates.technical.sections.1',
      'reportsView.templates.technical.sections.2',
      'reportsView.templates.technical.sections.3',
      'reportsView.templates.technical.sections.4',
    ],
  },
  {
    id: 'csv',
    format: 'CSV',
    nameKey: 'reportsView.templates.csv.name',
    descriptionKey: 'reportsView.templates.csv.description',
    sectionKeys: [
      'reportsView.templates.csv.sections.0',
      'reportsView.templates.csv.sections.1',
    ],
  },
  {
    id: 'json',
    format: 'JSON',
    nameKey: 'reportsView.templates.json.name',
    descriptionKey: 'reportsView.templates.json.description',
    sectionKeys: ['reportsView.templates.json.sections.0'],
  },
];

export function ReportsView({ model }: ReportsViewProps) {
  const { t } = useTranslation();
  const { projectId } = useParams<{ projectId: string }>();
  const [showNewModal, setShowNewModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate>(TEMPLATES[0]!);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const [reports, setReports] = useState<GeneratedReport[]>(() =>
    loadReportHistory<GeneratedReport>(projectId),
  );

  const saveReports = (nextReports: GeneratedReport[]) => {
    setReports(nextReports);
    saveReportHistory(projectId, nextReports);
  };

  const clearReports = () => {
    clearReportHistory(projectId);
    setReports([]);
  };

  useEffect(() => {
    if (!showNewModal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowNewModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showNewModal]);

  const activeProjectName = model?.project_name || projectId || t.get('reportsView.projectFallback');

  const templateName = (template: ReportTemplate) => t.get(template.nameKey);
  const templateDescription = (template: ReportTemplate) => t.get(template.descriptionKey);
  const templateSections = (template: ReportTemplate) =>
    template.sectionKeys.map((key) => t.get(key));

  const downloadTemplate = async (template: ReportTemplate) => {
    if (!projectId) return;
    if (template.id === 'audit' || template.id === 'onboarding' || template.id === 'technical') {
      const blob = await api.exportPDF(projectId, template.id);
      const suffix =
        template.id === 'audit' ? 'summary' : template.id === 'technical' ? 'architecture' : 'onboarding';
      downloadBlob(blob, `${activeProjectName}-${suffix}.pdf`);
      return { size: blob.size };
    }
    if (template.id === 'csv') {
      const csvContent = buildCSV(model!, activeProjectName);
      const blob = new Blob([csvContent], { type: 'text/csv' });
      downloadBlob(blob, `${activeProjectName}-entities.csv`);
      return { size: blob.size };
    }
    const blob = new Blob([JSON.stringify(model || {}, null, 2)], { type: 'application/json' });
    downloadBlob(blob, `${activeProjectName}-model.json`);
    return { size: blob.size };
  };

  const handleGenerateReport = async () => {
    if (!projectId) return;
    setGenerating(true);
    setError('');
    try {
      const result = await downloadTemplate(selectedTemplate);
      if (!result) return;
      const newReport: GeneratedReport = {
        id: `rep-${Date.now()}`,
        name: `${templateName(selectedTemplate)} · ${new Date().toLocaleDateString()}`,
        format: selectedTemplate.format,
        template: selectedTemplate.id,
        date: new Date().toLocaleDateString(),
        size: formatBytes(result.size),
      };
      saveReports([newReport, ...reports]);
      setShowNewModal(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t.get('reportsView.errorGenerate'));
    } finally {
      setGenerating(false);
    }
  };

  const handleRedownload = async (report: GeneratedReport) => {
    const template = TEMPLATES.find((item) => item.id === report.template);
    if (!template) {
      setError(t.get('reportsView.errorTemplateMissing'));
      return;
    }
    setError('');
    try {
      await downloadTemplate(template);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : t.get('reportsView.errorDownload'));
    }
  };

  const columns = [
    { key: 'name', label: t.get('reportsView.columns.name'), className: '' },
    { key: 'format', label: t.get('reportsView.columns.format'), className: '' },
    { key: 'date', label: t.get('reportsView.columns.date'), className: 'hidden md:table-cell' },
    { key: 'size', label: t.get('reportsView.columns.size'), className: 'hidden sm:table-cell' },
    { key: 'actions', label: t.get('reportsView.columns.actions'), className: 'text-right' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.get('reportsView.eyebrow')}
        title={t.get('reportsView.title')}
        description={t.get('reportsView.description')}
        meta={
          <span className="text-xs text-[var(--muted-foreground)]">
            {t.replace(t.get('reportsView.savedCount'), { count: reports.length })}
          </span>
        }
        actions={
          <div className="flex items-center gap-2">
            {reports.length > 0 && (
              <button
                type="button"
                onClick={clearReports}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-sm font-semibold text-[var(--muted-foreground)] transition-colors hover:border-[var(--coral)] hover:text-[var(--coral)]"
              >
                <Trash2 size={16} aria-hidden="true" />
                {t.get('reportsView.clearHistory')}
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowNewModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--gold)] px-3 py-2 text-sm font-semibold text-[#07110f] transition-opacity hover:opacity-90"
            >
              <Plus size={16} aria-hidden="true" />
              {t.get('reportsView.newReport')}
            </button>
          </div>
        }
      />

      {model?.semgrep_status?.available === false && (
        <div className="rounded-xl border border-[color-mix(in_oklch,var(--gold)_35%,var(--border))] bg-[color-mix(in_oklch,var(--gold)_8%,var(--surface))] px-4 py-3 text-xs text-[var(--foreground)]">
          <strong>{t.get('reportsView.semgrepWarningStrong')}</strong>{' '}
          {t.get('reportsView.semgrepWarningBody')}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-[var(--coral)] bg-[color-mix(in_oklch,var(--coral)_8%,transparent)] px-4 py-3 text-xs text-[var(--coral)]">
          {error}
        </div>
      )}

      {reports.length === 0 ? (
        <EmptyState
          title={t.get('reportsView.emptyTitle')}
          description={t.get('reportsView.emptyDescription')}
          icon={<FileText size={20} aria-hidden="true" />}
        />
      ) : (
        <PremiumCard className="overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-muted)]">
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      className={`px-3 py-2.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)] sm:px-5 sm:py-3 ${column.className}`}
                    >
                      {column.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.id} className="border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-muted)]">
                    <td className="max-w-[10rem] truncate px-3 py-3 font-medium text-[var(--foreground)] sm:max-w-none sm:px-5 sm:py-3.5">{report.name}</td>
                    <td className="px-3 py-3 sm:px-5 sm:py-3.5">
                      <StatusPill
                        tone={report.format === 'PDF' ? 'coral' : report.format === 'CSV' ? 'emerald' : 'gold'}
                      >
                        {report.format}
                      </StatusPill>
                    </td>
                    <td className="hidden px-3 py-3 text-[var(--muted-foreground)] md:table-cell sm:px-5 sm:py-3.5">{report.date}</td>
                    <td className="hidden px-3 py-3 text-[var(--muted-foreground)] sm:table-cell sm:px-5 sm:py-3.5">{report.size}</td>
                    <td className="px-2 py-3 sm:px-5 sm:py-3.5">
                      <div className="flex items-center justify-end gap-2 sm:gap-3">
                        <button
                          type="button"
                          onClick={() => handleRedownload(report)}
                          aria-label={`${t.get('reportsView.download')} ${report.name}`}
                          className="inline-flex items-center gap-1 font-semibold text-[var(--gold)] hover:underline"
                        >
                          <Download size={16} aria-hidden="true" />
                          <span className="hidden sm:inline">{t.get('reportsView.download')}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => saveReports(reports.filter((item) => item.id !== report.id))}
                          aria-label={`${t.get('reportsView.delete')} ${report.name}`}
                          className="inline-flex items-center gap-1 font-semibold text-[var(--coral)] hover:underline"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                          <span className="hidden sm:inline">{t.get('reportsView.delete')}</span>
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
                  {t.get('reportsView.modalTitle')}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="rounded-lg p-1 text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
                  aria-label={t.get('reportsView.close')}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-[var(--muted-foreground)]">
                  {t.get('reportsView.templateLabel')}
                </p>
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
                          <span className="text-xs font-semibold text-[var(--foreground)]">
                            {templateName(template)}
                          </span>
                          <span className="text-[10px] font-bold text-[var(--faint-foreground)]">{template.format}</span>
                        </span>
                        <span className="mt-1 block text-[11px] leading-relaxed text-[var(--muted-foreground)]">
                          {templateDescription(template)}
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
                  {t.get('reportsView.cancel')}
                </button>
                <button
                  type="button"
                  onClick={handleGenerateReport}
                  disabled={generating}
                  className="rounded-lg bg-[var(--gold)] px-4 py-2 text-xs font-semibold text-[#07110f] transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {generating ? t.get('reportsView.generating') : t.get('reportsView.generateAndDownload')}
                </button>
              </div>
            </div>

            <div className="hidden w-full flex-col justify-between border-l border-[var(--border)] pl-5 md:flex md:w-64">
              <div>
                <span className="mb-3 block text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
                  {t.get('reportsView.templateContents')}
                </span>
                <div className="flex aspect-[3/4] flex-col justify-between rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4 shadow-inner">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
                      <span className="text-[10px] font-semibold text-[var(--foreground)]">
                        {templateName(selectedTemplate)}
                      </span>
                      <span className="rounded bg-[var(--gold)] px-1.5 py-0.5 text-[9px] font-bold text-[#07110f]">
                        {selectedTemplate.format}
                      </span>
                    </div>
                    {templateSections(selectedTemplate).map((section) => (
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
                {t.get('reportsView.generatedFromModel')}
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
