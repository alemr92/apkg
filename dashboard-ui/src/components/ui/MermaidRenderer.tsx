import { useEffect, useRef, useState } from 'react';
import { Download, Image as ImageIcon } from 'lucide-react';

interface MermaidRendererProps {
  code: string;
  /** Called after the SVG renders with its natural pixel dimensions */
  onRenderComplete?: (width: number, height: number) => void;
  /** Force a theme; defaults to the current document theme. */
  theme?: 'dark' | 'light';
  /** Show SVG/PNG download controls above the diagram. */
  exportable?: boolean;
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

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function cloneSvg(svg: SVGSVGElement): { clone: SVGSVGElement; width: number; height: number } | null {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const box = svg.getBoundingClientRect();
  const viewBox = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/);
  const width =
    Number.parseFloat(svg.getAttribute('width') || '') ||
    (viewBox.length === 4 ? Number.parseFloat(viewBox[2]) : 0) ||
    box.width;
  const height =
    Number.parseFloat(svg.getAttribute('height') || '') ||
    (viewBox.length === 4 ? Number.parseFloat(viewBox[3]) : 0) ||
    box.height;
  if (!width || !height) return null;
  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  return { clone, width, height };
}

export function MermaidRenderer({ code, onRenderComplete, theme, exportable = false }: MermaidRendererProps) {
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
    if (!svg) return;
    const prepared = cloneSvg(svg);
    if (!prepared) return;
    const source = new XMLSerializer().serializeToString(prepared.clone);
    triggerDownload(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }), 'diagrama.svg');
  };

  const downloadPng = async () => {
    const svg = containerRef.current?.querySelector('svg');
    if (!svg) return;
    const prepared = cloneSvg(svg);
    if (!prepared) return;
    const source = new XMLSerializer().serializeToString(prepared.clone);
    const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }));
    try {
      const image = new Image();
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error('No se pudo rasterizar el diagrama.'));
        image.src = url;
      });
      const scale = 2;
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(prepared.width * scale));
      canvas.height = Math.max(1, Math.round(prepared.height * scale));
      const context = canvas.getContext('2d');
      if (!context) return;
      const isLight = document.documentElement.classList.contains('light');
      context.fillStyle = isLight ? '#ffffff' : '#0b1a18';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (blob) triggerDownload(blob, 'diagrama.png');
    } finally {
      URL.revokeObjectURL(url);
    }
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
        <div className="absolute right-2 top-2 z-10 flex gap-1">
          <button
            type="button"
            onClick={downloadSvg}
            title="Descargar SVG"
            aria-label="Descargar diagrama en SVG"
            className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-1.5 text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
          >
            <Download size={13} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={downloadPng}
            title="Descargar PNG"
            aria-label="Descargar diagrama en PNG"
            className="rounded-md border border-[var(--border)] bg-[var(--surface)] p-1.5 text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
          >
            <ImageIcon size={13} aria-hidden="true" />
          </button>
        </div>
      )}
      <div ref={containerRef} />
    </div>
  );
}
