import { useEffect, useRef, useState } from 'react';
import { DiagramExportControls } from '@/components/ui/DiagramExportControls';
import {
  downloadNodeAsPng,
  downloadSvgElement,
  sanitizeFilename,
} from '@/lib/diagramExport';

interface MermaidRendererProps {
  code: string;
  /** Called after the SVG renders with its natural pixel dimensions */
  onRenderComplete?: (width: number, height: number) => void;
  /** Force a theme; defaults to the current document theme. */
  theme?: 'dark' | 'light';
  /** Show SVG/PNG download controls above the diagram. */
  exportable?: boolean;
  /** Base filename (without extension) for exports. */
  filename?: string;
}

const DARK_VARIABLES = {
  background: '#0b1a18',
  primaryColor: '#13312d',
  primaryTextColor: '#f7f4ee',
  primaryBorderColor: '#5eead4',
  secondaryColor: '#1a2b28',
  secondaryTextColor: '#f7f4ee',
  secondaryBorderColor: 'rgba(255,255,255,0.18)',
  tertiaryColor: '#0f2320',
  tertiaryTextColor: '#f7f4ee',
  tertiaryBorderColor: 'rgba(255,255,255,0.14)',
  lineColor: '#8fa19c',
  textColor: '#f7f4ee',
  mainBkg: '#13312d',
  nodeBorder: '#5eead4',
  clusterBkg: '#0f2320',
  clusterBorder: 'rgba(255,255,255,0.14)',
  titleColor: '#f7f4ee',
  edgeLabelBackground: '#0b1a18',
  nodeTextColor: '#f7f4ee',
  actorBkg: '#13312d',
  actorBorder: '#5eead4',
  actorTextColor: '#f7f4ee',
  signalColor: '#8fa19c',
  signalTextColor: '#f7f4ee',
  labelBoxBkgColor: '#13312d',
  labelBoxBorderColor: '#5eead4',
  labelTextColor: '#f7f4ee',
  loopTextColor: '#f7f4ee',
  noteBkgColor: '#1a2b28',
  noteTextColor: '#f7f4ee',
  noteBorderColor: 'rgba(255,255,255,0.18)',
};

const LIGHT_VARIABLES = {
  background: '#ffffff',
  primaryColor: '#eef7f4',
  primaryTextColor: '#10201d',
  primaryBorderColor: '#0f766e',
  secondaryColor: '#f5f7f6',
  secondaryTextColor: '#10201d',
  secondaryBorderColor: '#d7dedb',
  tertiaryColor: '#f7f8f8',
  tertiaryTextColor: '#10201d',
  tertiaryBorderColor: '#e2e7e5',
  lineColor: '#5d6f6a',
  textColor: '#10201d',
  mainBkg: '#eef7f4',
  nodeBorder: '#0f766e',
  clusterBkg: '#f7f8f8',
  clusterBorder: '#d7dedb',
  titleColor: '#10201d',
  edgeLabelBackground: '#ffffff',
  nodeTextColor: '#10201d',
};

export function MermaidRenderer({
  code,
  onRenderComplete,
  theme,
  exportable = false,
  filename = 'diagram',
}: MermaidRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [svgReady, setSvgReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const render = async () => {
      if (!containerRef.current) return;
      setError(null);
      setSvgReady(false);
      containerRef.current.innerHTML = '';
      try {
        const mermaid = await import('mermaid');
        const isLight =
          theme === 'light' ||
          (theme === undefined && document.documentElement.classList.contains('light'));
        mermaid.default.initialize({
          startOnLoad: false,
          theme: 'base',
          securityLevel: 'loose',
          fontFamily: 'Inter, system-ui, sans-serif',
          themeVariables: isLight ? LIGHT_VARIABLES : DARK_VARIABLES,
        });
        const { svg } = await mermaid.default.render('mermaid-' + Math.random().toString(36).slice(2), code);
        if (!cancelled && containerRef.current) {
          containerRef.current.innerHTML = svg;
          const svgEl = containerRef.current.querySelector('svg');
          if (svgEl) {
            svgEl.removeAttribute('style');
            svgEl.style.display = 'block';

            // Read dimensions from width/height attrs or viewBox
            let w = 0;
            let h = 0;
            const wAttr = svgEl.getAttribute('width');
            const hAttr = svgEl.getAttribute('height');
            if (wAttr && hAttr) {
              w = parseFloat(wAttr);
              h = parseFloat(hAttr);
            }
            if ((!w || !h)) {
              const vb = svgEl.getAttribute('viewBox');
              if (vb) {
                const parts = vb.trim().split(/[\s,]+/);
                if (parts.length === 4) {
                  w = parseFloat(parts[2]);
                  h = parseFloat(parts[3]);
                }
              }
            }
            // Ensure SVG renders at its natural pixel size
            if (w > 0) svgEl.style.width = w + 'px';
            if (h > 0) svgEl.style.height = h + 'px';

            // Notify parent with natural dimensions
            if (onRenderComplete && w > 0 && h > 0) {
              onRenderComplete(w, h);
            }
            setSvgReady(true);
          }
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err.message || 'Failed to render diagram');
        }
      }
    };
    render();
    return () => { cancelled = true; };
  }, [code, theme]);

  const downloadSvg = () => {
    const svg = containerRef.current?.querySelector('svg');
    if (!svg) throw new Error('diagram-not-ready');
    if (!downloadSvgElement(svg, sanitizeFilename(filename))) {
      throw new Error('svg-not-measurable');
    }
  };

  const downloadPng = async () => {
    await downloadNodeAsPng(containerRef.current, filename);
  };

  if (error) {
    return (
      <div className="p-3 rounded text-xs font-mono" style={{ background: 'color-mix(in oklch, var(--coral) 8%, transparent)', border: '1px solid var(--coral)', color: 'var(--coral)' }}>
        {error}
      </div>
    );
  }

  return (
    <div className="relative">
      {exportable && svgReady && (
        <DiagramExportControls
          onExportSvg={downloadSvg}
          onExportPng={downloadPng}
          className="absolute right-2 top-2 z-10"
        />
      )}
      <div ref={containerRef} />
    </div>
  );
}
