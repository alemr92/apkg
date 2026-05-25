import React, { useEffect, useId, useRef } from 'react';
import mermaid from 'mermaid';
import { useDashboardStore } from '../state/dashboardStore';

let mermaidInitialized = false;

function ensureMermaidInitialized(theme) {
  if (!mermaidInitialized) {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: theme === 'dark' ? 'dark' : 'neutral',
      darkMode: theme === 'dark',
    });
    mermaidInitialized = true;
    return;
  }

  mermaid.initialize({
    startOnLoad: false,
    securityLevel: 'strict',
    theme: theme === 'dark' ? 'dark' : 'neutral',
    darkMode: theme === 'dark',
  });
}

export function MermaidDiagram({ definition, className = '' }) {
  const theme = useDashboardStore((state) => state.theme);
  const containerRef = useRef(null);
  const instanceId = useId().replace(/:/g, '');

  useEffect(() => {
    let cancelled = false;
    ensureMermaidInitialized(theme);

    async function renderDiagram() {
      if (!containerRef.current) {
        return;
      }

      try {
        const { svg, bindFunctions } = await mermaid.render(`mermaid-${instanceId}`, definition);
        if (cancelled || !containerRef.current) {
          return;
        }
        containerRef.current.innerHTML = svg;
        if (typeof bindFunctions === 'function') {
          bindFunctions(containerRef.current);
        }
      } catch (error) {
        if (cancelled || !containerRef.current) {
          return;
        }
        const message = error instanceof Error ? error.message : 'Unable to render diagram.';
        containerRef.current.innerHTML = `<div class="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">${message}</div>`;
      }
    }

    renderDiagram();

    return () => {
      cancelled = true;
    };
  }, [definition, instanceId, theme]);

  return <div ref={containerRef} className={`mermaid-frame ${className}`} />;
}
