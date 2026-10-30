import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { useParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { useTranslation } from '@/hooks/useTranslation';
import { buildCSV } from '../../lib/reportExporter';

import type { AnalysisModel } from '@/types';

interface ReportsViewProps {
  model?: AnalysisModel;
}

interface GeneratedReport {
  id: string;
  name: string;
  format: string;
  date: string;
  size: string;
}

export function ReportsView({ model }: ReportsViewProps) {
  const { projectId } = useParams<{ projectId: string }>();
  const [showNewModal, setShowNewModal] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<{ id: string; name: string; sections: string[] } | null>(null);
  const [generating, setGenerating] = useState(false);
  const { t, locale } = useTranslation();

  const isEs = locale === 'es';

  const [reports, setReports] = useState<GeneratedReport[]>(() => {
    try {
      const saved = sessionStorage.getItem(`generated_reports_${projectId || 'default'}`);
      if (saved) return JSON.parse(saved);
    } catch {}

    return [];
  });

  const saveReports = (newReports: GeneratedReport[]) => {
    setReports(newReports);
    sessionStorage.setItem(`generated_reports_${projectId || 'default'}`, JSON.stringify(newReports));
  };

  const handleGenerateReport = async () => {
    if (!projectId) return;
    setGenerating(true);
    const activeProjectName = model?.project_name || projectId;
    const templateId = selectedTemplate?.id || 'exec';
    
    try {
      let blob: Blob;
      if (templateId === 'exec') {
        blob = await api.exportPDF(projectId, 'audit', model);
        downloadBlob(blob, `${activeProjectName}-executive-summary.pdf`);
      } else if (templateId === 'tech') {
        blob = await api.exportPDF(projectId, 'technical', model);
        downloadBlob(blob, `${activeProjectName}-technical-report.pdf`);
      } else if (templateId === 'onboarding') {
        blob = await api.exportPDF(projectId, 'onboarding', model);
        downloadBlob(blob, `${activeProjectName}-onboarding-guide.pdf`);
      } else if (templateId === 'compliance') {
        const csvContent = buildCSV(model!, activeProjectName);
        blob = new Blob([csvContent], { type: 'text/csv' });
        downloadBlob(blob, `${activeProjectName}-compliance-report.csv`);
      } else if (templateId === 'risk') {
        blob = await api.exportPDF(projectId, 'audit', model);
        downloadBlob(blob, `${activeProjectName}-risk-assessment.pdf`);
      } else {
        blob = new Blob([JSON.stringify(model || {}, null, 2)], { type: 'application/json' });
        downloadBlob(blob, `${activeProjectName}-architecture-review.json`);
      }

      const reportName = selectedTemplate ? `${selectedTemplate.name} - ${new Date().toLocaleDateString()}` : (isEs ? "Informe de Auditoría Personalizado" : "Custom Audit Report");
      const newRep: GeneratedReport = {
        id: `rep-${Date.now()}`,
        name: reportName,
        format: templateId === 'compliance' ? 'CSV' : templateId === 'arch' ? 'JSON' : 'PDF',
        date: new Date().toLocaleDateString(),
        size: formatBytes(blob.size),
      };
      saveReports([newRep, ...reports]);

      setShowNewModal(false);
      setSelectedTemplate(null);
    } catch (err: any) {
      console.error(err);
      alert(t.get('reportsView.generateFailed', 'Failed to generate report: ') + err.message);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold" style={{ color: 'var(--foreground)' }}>{t.get('reportsView.title', 'Generated Reports')}</h2>
          <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
            {t.get('reportsView.subtitle', 'Export and manage architecture analysis reports')}
          </p>
        </div>
        <button onClick={() => setShowNewModal(true)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-all hover:brightness-110"
          style={{ background: 'var(--violet-solid)', color: '#fff' }}>
          <Plus size={15} />
          {t.get('reportsView.newReport', 'New Report')}
        </button>
      </div>

      {(model as any)?.semgrep_status?.available === false && (
        <div
          className="rounded-xl border px-4 py-3 text-xs"
          style={{
            borderColor: 'var(--amber)',
            background: 'color-mix(in oklch, var(--amber) 10%, transparent)',
            color: 'var(--foreground)',
          }}
        >
          <strong>{isEs ? 'Semgrep no disponible.' : 'Semgrep unavailable.'}</strong>{' '}
          {isEs
            ? 'Los hallazgos de seguridad de estos informes pueden estar incompletos.'
            : 'Security findings in these reports may be incomplete.'}
        </div>
      )}

      {/* Reports List */}
      {reports.length === 0 ? (
        <div className="rounded-xl p-12 text-center"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--muted-foreground)' }}
        >
          <p>{t.get('reportsView.emptyState', 'Generate reports from the Export tab.')}</p>
        </div>
      ) : (
        <div className="rounded-xl overflow-x-auto border animate-in fade-in duration-300" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <table className="w-full min-w-[640px] text-xs text-left">
            <thead className="text-[10px] uppercase font-bold tracking-wider border-b" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}>
              <tr>
                <th className="px-5 py-3">{isEs ? 'Nombre del Informe' : 'Report Name'}</th>
                <th className="px-5 py-3">{isEs ? 'Formato' : 'Format'}</th>
                <th className="px-5 py-3">{isEs ? 'Fecha de Generación' : 'Generated Date'}</th>
                <th className="px-5 py-3">{isEs ? 'Tamaño' : 'Size'}</th>
                <th className="px-5 py-3 text-right">{isEs ? 'Acciones' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
              {reports.map((rep) => (
                <tr key={rep.id} className="hover:bg-[var(--surface-muted)] transition-colors" style={{ color: 'var(--foreground)' }}>
                  <td className="px-5 py-3.5 font-medium">{rep.name}</td>
                  <td className="px-5 py-3.5">
                    <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase" style={{
                      background: rep.format === 'PDF' ? 'color-mix(in oklch, var(--coral) 12%, transparent)' : rep.format === 'CSV' ? 'color-mix(in oklch, var(--emerald) 12%, transparent)' : 'color-mix(in oklch, var(--violet) 12%, transparent)',
                      color: rep.format === 'PDF' ? 'color-mix(in oklch, var(--coral) 82%, var(--foreground))' : rep.format === 'CSV' ? 'color-mix(in oklch, var(--emerald) 82%, var(--foreground))' : 'color-mix(in oklch, var(--violet) 82%, var(--foreground))'
                    }}>
                      {rep.format}
                    </span>
                  </td>
                  <td className="px-5 py-3.5" style={{ color: 'var(--muted-foreground)' }}>{rep.date}</td>
                  <td className="px-5 py-3.5" style={{ color: 'var(--muted-foreground)' }}>{rep.size}</td>
                  <td className="px-5 py-3.5 text-right space-x-2">
                    <button
                      onClick={async () => {
                        const activeProjectName = model?.project_name || projectId || 'project';
                        try {
                          if (rep.format === 'PDF') {
                            const blob = await api.exportPDF(projectId || 'default', 'audit', model);
                            downloadBlob(blob, `${activeProjectName}-${rep.id}.pdf`);
                          } else if (rep.format === 'CSV') {
                            const csvContent = buildCSV(model!, activeProjectName);
                            downloadBlob(new Blob([csvContent], { type: 'text/csv' }), `${activeProjectName}-${rep.id}.csv`);
                          } else {
                            downloadBlob(
                              new Blob([JSON.stringify(model || {}, null, 2)], { type: 'application/json' }),
                              `${activeProjectName}-${rep.id}.json`
                            );
                          }
                        } catch (e) {
                          console.error(e);
                        }
                      }}
                      className="text-[var(--violet)] hover:underline font-semibold"
                    >
                      {isEs ? 'Descargar' : 'Download'}
                    </button>
                    <span className="text-[var(--border)]">|</span>
                    <button
                      onClick={() => {
                        saveReports(reports.filter(r => r.id !== rep.id));
                      }}
                      className="text-[var(--coral)] hover:underline font-semibold"
                    >
                      {isEs ? 'Eliminar' : 'Delete'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* New Report Modal */}
      {showNewModal && (() => {
        const activeSections = selectedTemplate ? selectedTemplate.sections : ['Score Summary', 'Key Findings', 'KPIs', 'Recommendations'];
        
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0" style={{ backgroundColor: 'rgb(0 0 0 / 0.5)' }} onClick={() => { setShowNewModal(false); setSelectedTemplate(null); }} />
            <div className="relative w-full max-w-3xl rounded-xl p-6 shadow-2xl flex flex-col md:flex-row gap-5"
              style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              
              {/* Config Form Column */}
              <div className="flex-1 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold" style={{ color: 'var(--foreground)' }}>
                    {selectedTemplate ? (isEs ? `Nuevo: ${selectedTemplate.name}` : `New: ${selectedTemplate.name}`) : t.get('reportsView.customReport', 'Generate Custom Report')}
                  </h3>
                  <button onClick={() => { setShowNewModal(false); setSelectedTemplate(null); }}
                    className="p-1 rounded-lg transition-colors hover:bg-surface-muted md:hidden" style={{ color: 'var(--muted-foreground)' }}>
                    <X size={16} />
                  </button>
                </div>

                <div>
                  <label className="text-xs font-semibold mb-1.5 block text-[var(--muted-foreground)]">{t.get('reportsView.reportName', 'Report Name')}</label>
                  <input 
                    type="text" 
                    defaultValue={selectedTemplate ? `${selectedTemplate.name} - ${new Date().toLocaleDateString()}` : (isEs ? "Informe de Auditoría Personalizado" : "Custom Audit Report")}
                    className="w-full px-3 py-2 rounded-lg text-xs outline-none border bg-[var(--surface-muted)]"
                    style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }} 
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold mb-1.5 block text-[var(--muted-foreground)]">{t.get('reportsView.dateRange', 'Date Range')}</label>
                    <select className="w-full px-3 py-2 rounded-lg text-xs outline-none border bg-[var(--surface-muted)]" style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}>
                      <option value="last-7">{isEs ? 'Últimos 7 días' : 'Last 7 Days'}</option>
                      <option value="last-30">{isEs ? 'Últimos 30 días' : 'Last 30 Days'}</option>
                      <option value="last-90">{isEs ? 'Últimos 90 días' : 'Last 90 Days'}</option>
                      <option value="custom">{t.get('reportsView.customRange', 'Custom Range')}</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-semibold mb-1.5 block text-[var(--muted-foreground)]">{t.get('reportsView.schedule', 'Schedule')}</label>
                    <select className="w-full px-3 py-2 rounded-lg text-xs outline-none border bg-[var(--surface-muted)]" style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}>
                      <option value="one-off">{t.get('reportsView.oneOff', 'One-off Report')}</option>
                      <option value="weekly">{t.get('reportsView.weekly', 'Weekly Recurring')}</option>
                      <option value="monthly">{t.get('reportsView.monthly', 'Monthly Recurring')}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold mb-1.5 block text-[var(--muted-foreground)]">{t.get('reportsView.recipientEmails', 'Recipient Emails')}</label>
                  <div className="flex flex-wrap gap-1.5 p-2 rounded-lg border bg-[var(--surface-muted)]" style={{ borderColor: 'var(--border)' }}>
                    <span className="text-[10px] bg-[var(--surface)] px-1.5 py-0.5 rounded border flex items-center gap-1">
                      admin@apkg.local <X size={10} className="cursor-pointer" />
                    </span>
                    <span className="text-[10px] bg-[var(--surface)] px-1.5 py-0.5 rounded border flex items-center gap-1">
                      security@apkg.local <X size={10} className="cursor-pointer" />
                    </span>
                    <input 
                      type="text" 
                      placeholder={isEs ? "Añadir email..." : "Add email..."} 
                      className="bg-transparent outline-none text-xs flex-1 min-w-[60px]"
                      style={{ color: 'var(--foreground)' }}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold mb-1.5 block text-[var(--muted-foreground)]">{t.get('reportsView.includeSections', 'Include Sections')}</label>
                  <div className="grid grid-cols-2 gap-2 p-3 rounded-lg border bg-[var(--surface-muted)]" style={{ borderColor: 'var(--border)' }}>
                    {activeSections.map((s: string, i: number) => (
                      <label key={i} className="flex items-center gap-2 text-xs cursor-pointer select-none" style={{ color: 'var(--foreground)' }}>
                        <input type="checkbox" defaultChecked className="rounded text-[var(--violet)] focus:ring-0" />
                        {s}
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
                  <button onClick={() => { setShowNewModal(false); setSelectedTemplate(null); }}
                    className="px-3 py-2 rounded-lg text-xs transition-colors hover:bg-surface-muted"
                    style={{ color: 'var(--muted-foreground)' }}>
                    {t.get('reportsView.cancel', 'Cancel')}
                  </button>
                  <button onClick={handleGenerateReport}
                    disabled={generating}
                    className="px-4 py-2 rounded-lg text-xs font-semibold text-white transition-all hover:brightness-110 bg-[var(--violet-solid)] disabled:opacity-50">
                    {generating ? t.get('reportsView.generating', 'Generating...') : t.get('reportsView.generateReport', 'Generate Report')}
                  </button>
                </div>
              </div>

              {/* Live Preview Column */}
              <div className="w-full md:w-64 border-l pl-5 flex flex-col justify-between hidden md:flex" style={{ borderColor: 'var(--border)' }}>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[0.12em] block mb-3 text-[var(--muted-foreground)]">
                    {t.get('reportsView.livePreview', 'Template Live Preview')}
                  </span>
                  
                  {/* Minified PDF Layout Preview */}
                  <div className="rounded-xl border p-4 bg-[var(--surface-muted)] space-y-3 relative shadow-inner aspect-[3/4] flex flex-col justify-between" style={{ borderColor: 'var(--border)' }}>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: 'var(--border)' }}>
                        <div className="h-3 w-16 bg-slate-350 dark:bg-slate-700 rounded animate-pulse" />
                        <div className="h-3.5 w-6 bg-[var(--violet-solid)] rounded" />
                      </div>
                      <div className="h-2 w-full bg-slate-300 dark:bg-slate-700 rounded" />
                      <div className="h-2 w-[80%] bg-slate-300 dark:bg-slate-700 rounded" />
                      <div className="h-2 w-[90%] bg-slate-300 dark:bg-slate-700 rounded" />
                    </div>

                    <div className="space-y-1 border-t pt-2" style={{ borderColor: 'var(--border)' }}>
                      <div className="h-1.5 w-full bg-slate-200 dark:bg-slate-800 rounded" />
                      <div className="h-1.5 w-12 bg-slate-200 dark:bg-slate-800 rounded" />
                    </div>

                    <div className="text-[9px] text-[var(--muted-foreground)] font-mono text-center select-none pt-2 border-t" style={{ borderColor: 'var(--border)' }}>
                      {t.replace(t.get('reportsView.page', 'PAGE {current} OF {total}'), { current: 1, total: 3 })}
                    </div>
                  </div>
                </div>

                <div className="pt-4 text-center">
                  <span className="text-[10px] font-mono text-[var(--muted-foreground)] block">
                    {t.replace(t.get('reportsView.targetFormat', 'Target Format: {format}'), { format: selectedTemplate ? 'PDF Document' : 'Custom Output' })}
                  </span>
                </div>
              </div>

            </div>
          </div>
        );
      })()}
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
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  URL.revokeObjectURL(url);
  document.body.removeChild(a);
}


