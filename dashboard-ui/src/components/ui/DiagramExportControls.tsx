import { useState } from 'react';
import { Download, Image as ImageIcon } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

type ExportKind = 'svg' | 'png';

export interface DiagramExportControlsProps {
  /** Download the diagram as SVG. Omit when the surface cannot produce vector output. */
  onExportSvg?: () => void | Promise<void>;
  /** Download the diagram as PNG. Omit when the surface cannot produce raster output. */
  onExportPng?: () => void | Promise<void>;
  /** Honest explanation shown when the SVG button is disabled. */
  svgUnavailableReason?: string;
  /** Honest explanation shown when the PNG button is disabled. */
  pngUnavailableReason?: string;
  className?: string;
}

const BUTTON_CLASS =
  'inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-1.5 py-1 text-[10px] font-semibold text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)] disabled:cursor-not-allowed disabled:opacity-50';

export function DiagramExportControls({
  onExportSvg,
  onExportPng,
  svgUnavailableReason,
  pngUnavailableReason,
  className = '',
}: DiagramExportControlsProps) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState<ExportKind | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (kind: ExportKind, handler?: () => void | Promise<void>) => {
    if (!handler || busy) return;
    setError(null);
    setBusy(kind);
    try {
      await handler();
    } catch {
      setError(t.get('diagramExport.error'));
    } finally {
      setBusy(null);
    }
  };

  const svgTitle = onExportSvg
    ? t.get('diagramExport.downloadSvg')
    : svgUnavailableReason || t.get('diagramExport.svgUnavailable');
  const pngTitle = onExportPng
    ? t.get('diagramExport.downloadPng')
    : pngUnavailableReason || t.get('diagramExport.pngUnavailable');

  return (
    <div className={`flex flex-col items-end gap-1 ${className}`.trim()}>
      <div
        role="group"
        aria-label={t.get('diagramExport.ariaGroup')}
        aria-busy={busy !== null}
        className="flex gap-1"
      >
        <button
          type="button"
          onClick={() => run('svg', onExportSvg)}
          disabled={!onExportSvg || busy !== null}
          title={svgTitle}
          aria-label={svgTitle}
          className={BUTTON_CLASS}
        >
          <Download size={12} aria-hidden="true" />
          <span aria-hidden="true">SVG</span>
        </button>
        <button
          type="button"
          onClick={() => run('png', onExportPng)}
          disabled={!onExportPng || busy !== null}
          title={pngTitle}
          aria-label={pngTitle}
          className={BUTTON_CLASS}
        >
          <ImageIcon size={12} aria-hidden="true" />
          <span aria-hidden="true">PNG</span>
        </button>
      </div>
      {error && (
        <p role="alert" className="text-[10px] font-medium" style={{ color: 'var(--coral)' }}>
          {error}
        </p>
      )}
    </div>
  );
}
