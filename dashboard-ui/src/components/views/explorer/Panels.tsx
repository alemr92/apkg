/**
 * Presentational panels for ArchitectureExplorerView (FE-05 split).
 *
 * Extracted verbatim: the interactive diagram viewport (zoom controls,
 * pan/wheel/drag handlers stay in the view), the PlantUML block, the
 * export preview card, and the tabs/error/loading chrome. View loading
 * and diagram building stay in ArchitectureExplorerView.
 */
import type { RefObject } from 'react';
import { ChevronLeft, Copy, Download, Map, X } from 'lucide-react';
import { MermaidRenderer } from '../../ui/MermaidRenderer';
import { EmptyState, PremiumCard } from '@/components/premium';
import { useTranslation } from '@/hooks/useTranslation';
import { VIEW_TITLE_KEYS, type ViewInfo } from './explorerTypes';

type Translator = ReturnType<typeof useTranslation>['t'];

interface ViewTabsProps {
  t: Translator;
  views: ViewInfo[];
  activeView: string;
  onSelect: (type: string) => void;
}

export function ViewTabs({ t, views, activeView, onSelect }: ViewTabsProps) {
  return (
    <div
      className="flex w-fit max-w-full flex-wrap gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-1"
      role="tablist"
      aria-label={t.get('architectureExplorerView.tabsAria')}
    >
      {views.map((view) => (
        <button
          key={view.type}
          type="button"
          role="tab"
          aria-selected={activeView === view.type}
          onClick={() => onSelect(view.type)}
          className="rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors"
          style={{
            background: activeView === view.type ? 'var(--surface)' : 'transparent',
            color: activeView === view.type ? 'var(--foreground)' : 'var(--muted-foreground)',
            boxShadow: activeView === view.type ? 'var(--shadow-card)' : 'none',
          }}
        >
          {VIEW_TITLE_KEYS[view.type] ? t.get(VIEW_TITLE_KEYS[view.type]!) : view.title}
        </button>
      ))}
    </div>
  );
}

export function ExplorerStatus({ t, error, loading, hasData }: { t: Translator; error: string | null; loading: boolean; hasData: boolean }) {
  return (
    <>
      {error && (
        <div
          className="rounded-xl border p-3 text-sm"
          style={{
            background: 'color-mix(in oklch, var(--coral) 10%, transparent)',
            borderColor: 'var(--coral)',
            color: 'var(--coral)',
          }}
        >
          {error}
        </div>
      )}

      {loading && (
        <PremiumCard className="p-12 text-center">
          <p className="text-sm text-[var(--muted-foreground)]">
            {t.get('architectureExplorerView.loading')}
          </p>
        </PremiumCard>
      )}

      {!loading && !hasData && !error && (
        <EmptyState
          title={t.get('architectureExplorerView.emptyTitle')}
          description={t.get('architectureExplorerView.emptyDescription')}
          icon={<Map size={20} aria-hidden="true" />}
        />
      )}
    </>
  );
}

interface DiagramHeaderProps {
  t: Translator;
  title: string;
  description: string;
  canGoBack: boolean;
  onBack: () => void;
  exportFormat: 'mermaid' | 'plantuml';
  onExportFormatChange: (format: 'mermaid' | 'plantuml') => void;
  onExport: () => void;
}

export function DiagramHeader({
  t,
  title,
  description,
  canGoBack,
  onBack,
  exportFormat,
  onExportFormatChange,
  onExport,
}: DiagramHeaderProps) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h2 className="text-base font-semibold text-[var(--foreground)]">{title}</h2>
        <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">{description}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {canGoBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1.5 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)]"
          >
            <ChevronLeft size={13} aria-hidden="true" />
            {t.get('architectureExplorerView.back')}
          </button>
        )}
        <select
          aria-label={t.get('architectureExplorerView.exportFormatAria')}
          value={exportFormat}
          onChange={(e) => onExportFormatChange(e.target.value as 'mermaid' | 'plantuml')}
          className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
        >
          <option value="mermaid">Mermaid</option>
          <option value="plantuml">PlantUML</option>
        </select>
        <button
          type="button"
          onClick={onExport}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--gold)] px-3 py-1.5 text-xs font-semibold text-[#07110f] transition-opacity hover:opacity-90"
        >
          <Download size={13} aria-hidden="true" />
          {t.get('architectureExplorerView.export')}
        </button>
      </div>
    </div>
  );
}

interface DiagramViewportProps {
  t: Translator;
  code: string;
  zoomScale: number;
  pan: { x: number; y: number };
  isDragging: boolean;
  hasSvgSize: boolean;
  viewportRef: RefObject<HTMLDivElement | null>;
  onZoomOut: () => void;
  onZoomIn: () => void;
  onReset: () => void;
  onMouseDown: (e: React.MouseEvent) => void;
  onMouseMove: (e: React.MouseEvent) => void;
  onMouseUp: () => void;
  onWheel: (e: React.WheelEvent) => void;
  onRendered: (w: number, h: number) => void;
}

export function DiagramViewport({
  t,
  code,
  zoomScale,
  pan,
  isDragging,
  hasSvgSize,
  viewportRef,
  onZoomOut,
  onZoomIn,
  onReset,
  onMouseDown,
  onMouseMove,
  onMouseUp,
  onWheel,
  onRendered,
}: DiagramViewportProps) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-semibold text-[var(--foreground)]">
          {t.get('architectureExplorerView.diagramTitle')}
        </h3>
        <div className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1">
          <button
            type="button"
            onClick={onZoomOut}
            className="rounded px-2 py-0.5 text-[10px] font-bold text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
            title={t.get('architectureExplorerView.zoomOut')}
            aria-label={t.get('architectureExplorerView.zoomOutAria')}
          >
            −
          </button>
          <span className="w-10 select-none text-center font-mono text-[10px] font-bold text-[var(--foreground)]">
            {Math.round(zoomScale * 100)}%
          </span>
          <button
            type="button"
            onClick={onZoomIn}
            className="rounded px-2 py-0.5 text-[10px] font-bold text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
            title={t.get('architectureExplorerView.zoomIn')}
            aria-label={t.get('architectureExplorerView.zoomInAria')}
          >
            +
          </button>
          <div className="mx-1 h-3 w-px bg-[var(--border)]" />
          <button
            type="button"
            onClick={onReset}
            className="rounded px-2 py-0.5 text-[10px] font-bold text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
            title={t.get('architectureExplorerView.fit')}
          >
            {t.get('architectureExplorerView.fit')}
          </button>
          <span
            className="ml-1 select-none text-[9px] text-[var(--muted-foreground)]"
            title={t.get('architectureExplorerView.dragHintTitle')}
          >
            {t.get('architectureExplorerView.dragHint')}
          </span>
        </div>
      </div>
      <div
        ref={viewportRef}
        className="rounded-lg border border-[var(--border)]"
        style={{
          overflow: 'hidden',
          height: '560px',
          position: 'relative',
          cursor: isDragging ? 'grabbing' : 'grab',
          userSelect: 'none',
          background: 'var(--surface)',
          backgroundImage:
            'radial-gradient(circle, color-mix(in oklch, var(--border-strong) 45%, transparent) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onWheel={onWheel}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomScale})`,
            transformOrigin: '0 0',
            transition: isDragging ? 'none' : 'transform 0.1s ease-out',
            willChange: 'transform',
          }}
        >
          <MermaidRenderer code={code} onRenderComplete={onRendered} exportable />
        </div>
        {!hasSvgSize && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="text-xs text-[var(--muted-foreground)]">
              {t.get('architectureExplorerView.rendering')}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export function PlantUmlBlock({ t, code }: { t: Translator; code: string }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
      <h3 className="mb-3 text-xs font-semibold text-[var(--foreground)]">
        {t.get('architectureExplorerView.plantumlTitle')}
      </h3>
      <pre className="max-h-60 overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs text-[var(--foreground)]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

interface ExportPreviewProps {
  t: Translator;
  format: 'mermaid' | 'plantuml';
  code: string;
  onClose: () => void;
  onCopy: () => void;
}

export function ExportPreview({ t, format, code, onClose, onCopy }: ExportPreviewProps) {
  return (
    <PremiumCard className="overflow-hidden p-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-2.5">
        <span className="text-xs font-semibold text-[var(--foreground)]">
          {t.replace(t.get('architectureExplorerView.exportTitle'), {
            format: format === 'mermaid' ? 'Mermaid' : 'PlantUML',
          })}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 text-xs text-[var(--foreground)]"
          >
            <X size={12} aria-hidden="true" />
            {t.get('architectureExplorerView.close')}
          </button>
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex items-center gap-1 rounded-lg bg-[var(--gold)] px-2.5 py-1 text-xs font-semibold text-[#07110f]"
          >
            <Copy size={12} aria-hidden="true" />
            {t.get('architectureExplorerView.copy')}
          </button>
        </div>
      </div>
      {format === 'mermaid' && (
        <div className="border-b border-[var(--border)] p-4">
          <MermaidRenderer code={code} />
        </div>
      )}
      <pre className="max-h-64 overflow-x-auto p-4 font-mono text-xs text-[var(--foreground)]">
        <code>{code}</code>
      </pre>
    </PremiumCard>
  );
}
