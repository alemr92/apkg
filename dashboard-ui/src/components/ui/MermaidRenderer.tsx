import { useEffect, useRef, useState } from 'react';

interface MermaidRendererProps {
  code: string;
  /** Called after the SVG renders with its natural pixel dimensions */
  onRenderComplete?: (width: number, height: number) => void;
}

export function MermaidRenderer({ code, onRenderComplete }: MermaidRendererProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const render = async () => {
      if (!containerRef.current) return;
      setError(null);
      containerRef.current.innerHTML = '';
      try {
        const mermaid = await import('mermaid');
        mermaid.default.initialize({
          startOnLoad: false,
          theme: 'default',
          securityLevel: 'loose',
          fontFamily: 'system-ui, sans-serif',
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
  }, [code]);

  if (error) {
    return (
      <div className="p-3 rounded text-xs font-mono" style={{ background: 'color-mix(in oklch, var(--coral) 8%, transparent)', border: '1px solid var(--coral)', color: 'var(--coral)' }}>
        {error}
      </div>
    );
  }

  return <div ref={containerRef} />;
}
