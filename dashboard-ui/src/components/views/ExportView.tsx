import { useState } from 'react';
import { BarChart3, BookOpen, CheckCircle, Code, FileText, Globe, ShieldCheck, Table } from 'lucide-react';
import { api } from '@/lib/api';
import { buildCSV, buildMarkdown, buildHTML } from '../../lib/reportExporter';
import { PageHeader, PremiumCard } from '@/components/premium';
import { EmptyState, ErrorState } from '@/components/shared/RouteState';
import { useTranslation } from '@/hooks/useTranslation';

interface ExportViewProps {
  projectName: string;
  projectId: string;
  model?: any;
  summary?: any;
}

export function ExportView({ projectName, projectId, model }: ExportViewProps) {
  const { t } = useTranslation();
  const [exporting, setExporting] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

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

  const handleExport = async (type: string) => {
    setExporting(type);
    setDone(null);
    setError(null);
    try {
      if (type.startsWith('pdf-')) {
        const pdfType = type.replace('pdf-', '') as 'onboarding' | 'audit' | 'technical';
        const blob = await api.exportPDF(projectId, pdfType);
        const suffix =
          pdfType === 'audit' ? 'summary' : pdfType === 'technical' ? 'architecture' : 'onboarding';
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
        try {
          const blob = await api.exportFindingsCSV(projectId);
          downloadBlob(blob, `${projectName}-findings.csv`);
        } catch {
          downloadBlob(new Blob([buildCSV(model, projectName)], { type: 'text/csv' }), `${projectName}-analysis.csv`);
        }
      } else if (type === 'markdown') {
        downloadBlob(new Blob([buildMarkdown(model, projectName)], { type: 'text/markdown' }), `${projectName}-report.md`);
      } else if (type === 'html') {
        try {
          const blob = await api.exportInteractiveHtml(projectId);
          downloadBlob(blob, `${projectName}-interactive.html`);
        } catch {
          downloadBlob(new Blob([buildHTML(model, projectName)], { type: 'text/html' }), `${projectName}-report.html`);
        }
      } else if (type === 'sarif') {
        const blob = await api.exportSARIF(projectId);
        downloadBlob(blob, `${projectName}.sarif.json`);
      }
      setDone(type);
    } catch (err: any) {
      setError(err?.message || t.get('exportView.errorFallback'));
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
        <h3 className="text-sm font-semibold text-[var(--foreground)]">{t.get('exportView.pdfAboutTitle')}</h3>
        <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
          {t.get('exportView.pdfAboutBody')}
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
