import { useEffect, useMemo, useState } from 'react';
import { BarChart3, BookOpen, CheckCircle, ChevronLeft, ChevronRight, Code, Download, Eye, FileText, Globe, ShieldCheck, Table, X } from 'lucide-react';
import { api } from '@/lib/api';
import { buildCSV, buildMarkdown, buildHTML } from '../../lib/reportExporter';
import { PageHeader, PremiumCard } from '@/components/premium';
import { EmptyState, ErrorState } from '@/components/shared/RouteState';
import { useTranslation } from '@/hooks/useTranslation';
import type { AnalysisModel, Summary } from '@/types';

interface ExportViewProps {
  projectName: string;
  projectId: string;
  model?: AnalysisModel;
  summary?: Summary;
}

interface ExportPreview {
  type: string;
  label: string;
  filename: string;
  blob: Blob;
  /** Object URL minted for the live blob; revoked on close/unmount. */
  url: string;
}

const PREVIEW_PAGE_LINES = 60;

export function ExportView({ projectName, projectId, model }: ExportViewProps) {
  const { t } = useTranslation();
  const [exporting, setExporting] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<ExportPreview | null>(null);
  const [previewPage, setPreviewPage] = useState(0);
  const [previewText, setPreviewText] = useState<string | null>(null);
  // INT27-10: GitHub publish is preview-first (dry-run), then explicit
  // confirmation with a per-request token that is never persisted.
  const [publishRepo, setPublishRepo] = useState('');
  const [publishTag, setPublishTag] = useState('');
  const [publishStage, setPublishStage] = useState<'idle' | 'preview' | 'published' | 'error'>('idle');
  const [publishUrl, setPublishUrl] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  const handlePublishGithub = async (confirm: boolean) => {
    if (publishing || !publishRepo.trim() || !publishTag.trim()) return;
    setPublishing(true);
    try {
      const result = await api.publishGithubRelease(
        projectId,
        { repo: publishRepo.trim(), tag: publishTag.trim(), dry_run: !confirm },
        confirm ? window.prompt(t.get('exportView.publishTokenPrompt')) || undefined : undefined,
      );
      if (!confirm) {
        setPublishStage('preview');
      } else {
        setPublishUrl(result.release?.html_url || result.url || null);
        setPublishStage('published');
      }
    } catch (err) {
      setPublishStage('error');
      setError(err instanceof Error ? err.message : t.get('exportView.errorFallback'));
    } finally {
      setPublishing(false);
    }
  };

  // Revoke the preview blob URL whenever it is replaced or unmounted.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview.url);
    };
  }, [preview]);

  // Text formats preview as paginated lines (60/page); PDFs render in an
  // iframe with the browser's own pager, so no text is read for them.
  const previewLines = useMemo(() => {
    if (!previewText) return [];
    return previewText.split('\n');
  }, [previewText]);
  const previewPageCount = Math.max(1, Math.ceil(previewLines.length / PREVIEW_PAGE_LINES));
  const visibleLines = previewLines.slice(
    previewPage * PREVIEW_PAGE_LINES,
    (previewPage + 1) * PREVIEW_PAGE_LINES,
  );

  const types = [
    {
      id: 'pdf-audit',
      label: t.get('exportView.auditLabel'),
      desc: t.get('exportView.auditDesc'),
      icon: ShieldCheck,
      color: 'var(--gold)',
    },
    {
      id: 'pdf-onboarding',
      label: t.get('exportView.onboardingLabel'),
      desc: t.get('exportView.onboardingDesc'),
      icon: BookOpen,
      color: 'var(--teal)',
    },
    {
      id: 'pdf-technical',
      label: t.get('exportView.techLabel'),
      desc: t.get('exportView.techDesc'),
      icon: BarChart3,
      color: 'var(--sky)',
    },
    {
      id: 'json',
      label: t.get('exportView.jsonLabel'),
      desc: t.get('exportView.jsonDesc'),
      icon: Code,
      color: 'var(--rose)',
    },
    {
      id: 'csv',
      label: t.get('exportView.csvLabel'),
      desc: t.get('exportView.csvDesc'),
      icon: Table,
      color: 'var(--emerald)',
    },
    {
      id: 'markdown',
      label: t.get('exportView.mdLabel'),
      desc: t.get('exportView.mdDesc'),
      icon: FileText,
      color: 'var(--muted-foreground)',
    },
    {
      id: 'html',
      label: t.get('exportView.htmlLabel'),
      desc: t.get('exportView.htmlDesc'),
      icon: Globe,
      color: 'var(--coral)',
    },
    {
      id: 'sarif',
      label: t.get('exportView.sarifLabel'),
      desc: t.get('exportView.sarifDesc'),
      icon: ShieldCheck,
      color: 'var(--teal)',
    },
  ];

  const emptyModel: AnalysisModel = {
    project_name: projectName,
    entities: { controllers: [], services: [], repositories: [], dtos: [] },
  };
  const clientModel = model ?? emptyModel;

  // One builder per format: returns the exact bytes the user would
  // download, so preview and download can never diverge (EXP-03).
  const buildExportBlob = async (type: string): Promise<{ blob: Blob; filename: string }> => {
    if (type.startsWith('pdf-')) {
      const pdfType = type.replace('pdf-', '') as 'onboarding' | 'audit' | 'technical';
      const blob = await api.exportPDF(projectId, pdfType);
      const suffix =
        pdfType === 'audit' ? 'summary' : pdfType === 'technical' ? 'architecture' : 'onboarding';
      return { blob, filename: `${projectName}-${suffix}.pdf` };
    }
    if (type === 'json') {
      const jsonData = model
        ? { ...model, _exported_at: new Date().toISOString() }
        : { project_name: projectName, _exported_at: new Date().toISOString(), note: 'No analysis data available' };
      return {
        blob: new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' }),
        filename: `${projectName}-analysis.json`,
      };
    }
    if (type === 'csv') {
      try {
        const blob = await api.exportFindingsCSV(projectId);
        return { blob, filename: `${projectName}-findings.csv` };
      } catch {
        return {
          blob: new Blob([buildCSV(clientModel, projectName)], { type: 'text/csv' }),
          filename: `${projectName}-analysis.csv`,
        };
      }
    }
    if (type === 'markdown') {
      return {
        blob: new Blob([buildMarkdown(clientModel, projectName)], { type: 'text/markdown' }),
        filename: `${projectName}-report.md`,
      };
    }
    if (type === 'html') {
      try {
        const blob = await api.exportInteractiveHtml(projectId);
        return { blob, filename: `${projectName}-interactive.html` };
      } catch {
        return {
          blob: new Blob([buildHTML(clientModel, projectName)], { type: 'text/html' }),
          filename: `${projectName}-report.html`,
        };
      }
    }
    if (type === 'sarif') {
      const blob = await api.exportSARIF(projectId);
      return { blob, filename: `${projectName}.sarif.json` };
    }
    throw new Error(`Unknown export type: ${type}`);
  };

  const handlePreview = async (type: string, label: string) => {
    setExporting(type);
    setError(null);
    try {
      const { blob, filename } = await buildExportBlob(type);
      setPreview({ type, label, filename, blob, url: URL.createObjectURL(blob) });
      setPreviewPage(0);
      if (blob.type.startsWith('text/') || blob.type.includes('json')) {
        setPreviewText(await readBlobText(blob));
      } else {
        setPreviewText(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : t.get('exportView.errorFallback'));
    } finally {
      setExporting(null);
    }
  };

  const handleExport = async (type: string) => {
    setExporting(type);
    setDone(null);
    setError(null);
    try {
      const { blob, filename } = await buildExportBlob(type);
      downloadBlob(blob, filename);
      setDone(type);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.get('exportView.errorFallback'));
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.get('exportView.eyebrow')}
        title={t.get('exportView.title')}
        description={t.replace(t.get('exportView.subtitle'), { projectName })}
      />

      {error && (
        <ErrorState
          message={error}
          onRetry={() => setError(null)}
        />
      )}

      {!model && (
        <EmptyState unknownLabel={t.get('routeState.unknownValue')} />
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {types.map(({ id, label, desc, icon: Icon, color }) => {
          const isDone = done === id;
          return (
            <div
              key={id}
              className="premium-card premium-card-interactive relative flex flex-col gap-4 p-5"
              style={{ borderColor: isDone ? color : undefined }}
            >
              {isDone && (
                <span className="absolute right-4 top-4">
                  <CheckCircle size={20} style={{ color }} aria-hidden="true" />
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
              {/* EXP-03: sibling buttons — a nested interactive element inside
                  the download <button> would be invalid HTML and Playwright's
                  center-click would hit the preview chip instead of downloading. */}
              <span className="mt-auto flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleExport(id)}
                  disabled={exporting !== null}
                  aria-label={label}
                  className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                  style={{ background: color }}
                >
                  <Download size={16} aria-hidden="true" />
                  {t.get('exportView.previewDownload')}
                </button>
                <button
                  type="button"
                  onClick={() => void handlePreview(id, label)}
                  disabled={exporting !== null}
                  aria-label={`${t.get('exportView.previewLabel')}: ${label}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--foreground)] hover:bg-[var(--muted)] disabled:opacity-50"
                >
                  <Eye size={16} aria-hidden="true" />
                  {t.get('exportView.previewLabel')}
                </button>
              </span>
            </div>
          );
        })}
      </div>

      <section className="premium-card space-y-3 p-5" aria-label={t.get('exportView.publishTitle')}>
        <h3 className="text-sm font-semibold text-[var(--foreground)]">{t.get('exportView.publishTitle')}</h3>
        <p className="text-xs text-[var(--muted-foreground)]">{t.get('exportView.publishDesc')}</p>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={publishRepo}
            onChange={(e) => setPublishRepo(e.target.value)}
            placeholder="owner/repo"
            aria-label={t.get('exportView.publishRepo')}
            className="input-field min-w-[180px] flex-1 py-2 text-xs"
          />
          <input
            type="text"
            value={publishTag}
            onChange={(e) => setPublishTag(e.target.value)}
            placeholder="v2.6.0"
            aria-label={t.get('exportView.publishTag')}
            className="input-field w-36 py-2 text-xs"
          />
          <button
            type="button"
            disabled={publishing || !publishRepo.trim() || !publishTag.trim()}
            onClick={() => void handlePublishGithub(false)}
            className="btn-secondary px-3.5 py-2 text-xs disabled:opacity-50"
          >
            {t.get('exportView.publishPreview')}
          </button>
          <button
            type="button"
            disabled={publishing || publishStage !== 'preview'}
            onClick={() => void handlePublishGithub(true)}
            className="btn-primary px-3.5 py-2 text-xs disabled:opacity-50"
          >
            {t.get('exportView.publishConfirm')}
          </button>
        </div>
        {publishStage === 'preview' && (
          <p className="text-[11px] text-[var(--muted-foreground)]" role="status">
            {t.get('exportView.publishPreviewReady')}
          </p>
        )}
        {publishStage === 'published' && (
          <p className="text-[11px] font-semibold text-[var(--emerald)]" role="status">
            {t.get('exportView.publishDone')}
            {publishUrl ? (
              <>
                {' '}
                <a href={publishUrl} target="_blank" rel="noreferrer" className="underline">
                  {publishUrl}
                </a>
              </>
            ) : null}
          </p>
        )}
        {publishStage === 'error' && (
          <p className="text-[11px] font-semibold text-[var(--coral)]" role="alert">
            {t.get('exportView.publishError')}
          </p>
        )}
      </section>

      {preview && (
        <section
          aria-label={`${t.get('exportView.previewLabel')}: ${preview.label}`}
          className="premium-card space-y-4 p-5"
          data-testid="export-preview"
        >
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-sm font-semibold text-[var(--foreground)]">
              {t.get('exportView.previewLabel')}: {preview.label}
            </h3>
            <span className="text-xs text-[var(--muted-foreground)]">{preview.filename}</span>
            <span className="ml-auto flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  downloadBlob(preview.blob, preview.filename);
                  setDone(preview.type);
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--foreground)] hover:bg-[var(--muted)]"
              >
                <Download size={16} aria-hidden="true" />
                {t.get('exportView.previewDownload')}
              </button>
              <button
                type="button"
                aria-label={t.get('exportView.previewClose')}
                onClick={() => setPreview(null)}
                className="inline-flex items-center rounded-md border border-[var(--border)] p-1.5 text-[var(--foreground)] hover:bg-[var(--muted)]"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </span>
          </div>

          {preview.blob.type.includes('pdf') ? (
            <iframe
              title={preview.label}
              src={preview.url}
              className="h-[70vh] w-full rounded-md border border-[var(--border)] bg-white"
            />
          ) : previewText === null ? (
            <p className="text-xs text-[var(--muted-foreground)]">
              {t.get('exportView.previewGenerating')}
            </p>
          ) : (
            <div className="space-y-3">
              <pre className="max-h-[50vh] overflow-auto whitespace-pre-wrap rounded-md border border-[var(--border)] bg-[var(--background)] p-4 text-[11px] leading-relaxed">
                {visibleLines.join('\n')}
              </pre>
              {previewPageCount > 1 && (
                <div className="flex items-center justify-center gap-3">
                  <button
                    type="button"
                    aria-label={t.get('exportView.previewPrevPage')}
                    disabled={previewPage === 0}
                    onClick={() => setPreviewPage((p) => Math.max(0, p - 1))}
                    className="inline-flex items-center rounded-md border border-[var(--border)] p-1.5 disabled:opacity-40"
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                  </button>
                  <span className="text-xs text-[var(--muted-foreground)]">
                    {t.replace(t.get('exportView.previewPageOf'), {
                      page: String(previewPage + 1),
                      total: String(previewPageCount),
                    })}
                  </span>
                  <button
                    type="button"
                    aria-label={t.get('exportView.previewNextPage')}
                    disabled={previewPage >= previewPageCount - 1}
                    onClick={() => setPreviewPage((p) => Math.min(previewPageCount - 1, p + 1))}
                    className="inline-flex items-center rounded-md border border-[var(--border)] p-1.5 disabled:opacity-40"
                  >
                    <ChevronRight size={16} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      <PremiumCard className="p-5">
        <h3 className="text-sm font-semibold text-[var(--foreground)]">{t.get('exportView.pdfAboutTitle')}</h3>
        <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
          {t.get('exportView.pdfAboutBody')}
        </p>
      </PremiumCard>
    </div>
  );
}

/** Read a blob as text; jsdom lacks Blob.text(), so FileReader is the fallback. */
async function readBlobText(blob: Blob): Promise<string> {
  if (typeof blob.text === 'function') return blob.text();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(reader.error ?? new Error('FileReader failed'));
    reader.readAsText(blob);
  });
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
