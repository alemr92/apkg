import React, { useRef, useEffect, useCallback } from 'react';
import { Network } from 'vis-network';

// ─── Color palette (light bg) ────────────────────────────────────────────────
const LAYER = {
  ctrl: { bg: '#dbeafe', border: '#2563eb', font: '#1e3a8a', shape: 'box' },
  svc:  { bg: '#ede9fe', border: '#7c3aed', font: '#4c1d95', shape: 'box' },
  repo: { bg: '#d1fae5', border: '#059669', font: '#064e3b', shape: 'database' },
  dto:  { bg: '#f1f5f9', border: '#64748b', font: '#334155', shape: 'ellipse' },
};

// ─── Helpers ─────────────────────────────────────────────────────────────────
function findEntityByName(model, name) {
  return [
    ...(model?.entities?.controllers || []),
    ...(model?.entities?.services    || []),
    ...(model?.entities?.repositories || []),
    ...(model?.entities?.dtos        || []),
  ].find((e) => e.name === name) || null;
}

function buildGraphData(model, focusModule, summary) {
  const calls   = model?.relations?.calls || [];
  const layerOf = {};
  for (const e of (model?.entities?.controllers  || [])) layerOf[e.name] = 'ctrl';
  for (const e of (model?.entities?.services     || [])) layerOf[e.name] = 'svc';
  for (const e of (model?.entities?.repositories || [])) layerOf[e.name] = 'repo';
  for (const e of (model?.entities?.dtos         || [])) layerOf[e.name] = 'dto';

  // Build violation lookup from insights
  const violations = new Set();
  if (summary?.insights) {
    for (const insight of summary.insights) {
      if (insight.category === 'layer_violation' && insight.affectedEntities?.length >= 2) {
        // Mark edge between first two affected entities as violation
        violations.add(`${insight.affectedEntities[0]}→${insight.affectedEntities[1]}`);
        violations.add(`${insight.affectedEntities[1]}→${insight.affectedEntities[0]}`);
      }
    }
  }

  // Focus filter: include module entities + direct neighbors
  let allowed = null;
  if (focusModule && summary?.moduleMap?.length) {
    const mod = summary.moduleMap.find((m) => m.module === focusModule);
    if (mod?.entities?.length) {
      allowed = new Set(mod.entities.map((e) => e.name));
      for (const c of calls) {
        if (allowed.has(c.from) && layerOf[c.to])  allowed.add(c.to);
        if (allowed.has(c.to)  && layerOf[c.from]) allowed.add(c.from);
      }
    }
  }

  // Compute connection degree (only non-DTO nodes)
  const degree = {};
  for (const c of calls) {
    if (!layerOf[c.from] || !layerOf[c.to]) continue;
    if (allowed && (!allowed.has(c.from) || !allowed.has(c.to))) continue;
    degree[c.from] = (degree[c.from] || 0) + 1;
    degree[c.to]   = (degree[c.to]   || 0) + 1;
  }
  if (Object.keys(degree).length === 0) return { nodes: [], edges: [] };

  const maxNodes = allowed ? Math.min(24, allowed.size + 4) : 18;
  const topNodes = new Set(
    Object.entries(degree)
      .sort(([, a], [, b]) => b - a)
      .slice(0, maxNodes)
      .map(([name]) => name),
  );

  // Build vis-network node objects
  const nodes = [];
  for (const name of topNodes) {
    const layer   = layerOf[name] || 'svc';
    const palette = LAYER[layer];
    const entity  = findEntityByName({ entities: model?.entities || {} }, name);
    const conf    = entity ? Math.round((entity.confidence || 0) * 100) : '?';
    const file    = entity?.file ? entity.file.split(/[/\\]/).pop() : '';
    nodes.push({
      id:    name,
      label: name.length > 22 ? `${name.slice(0, 20)}…` : name,
      title: `<b>${name}</b><br/>${file ? file + '<br/>' : ''}confianza: ${conf}%`,
      shape: palette.shape,
      color: {
        background: palette.bg,
        border:     palette.border,
        highlight:  { background: palette.border, border: palette.border },
        hover:      { background: palette.bg,     border: palette.border },
      },
      font:        { color: palette.font, size: 11, face: 'ui-monospace, monospace' },
      borderWidth: 1.5,
      margin:      { top: 6, bottom: 6, left: 8, right: 8 },
    });
  }

  // Build edges (dedup, max 30)
  const seen  = new Set();
  const edges = [];
  for (const c of calls) {
    if (!topNodes.has(c.from) || !topNodes.has(c.to)) continue;
    const key = `${c.from}→${c.to}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const isViolation = violations.has(key);
    edges.push({
      from:   c.from,
      to:     c.to,
      arrows: 'to',
      color:  isViolation
        ? { color: '#ef4444', opacity: 0.9 }
        : { color: '#94a3b8', opacity: 0.65 },
      width:  isViolation ? 2.5 : 1,
      dashes: isViolation ? [6, 4] : false,
      smooth: { type: 'cubicBezier', forceDirection: 'vertical', roundness: 0.3 },
      title:  isViolation ? '⚠️ Violación de capa' : undefined,
    });
    if (edges.length >= 30) break;
  }

  return { nodes, edges };
}

// ─── vis-network options ─────────────────────────────────────────────────────
const VIS_OPTIONS = {
  layout: {
    improvedLayout: true,
    hierarchical: {
      enabled:        true,
      direction:      'UD',
      sortMethod:     'hubsize',
      levelSeparation: 90,
      nodeSpacing:    130,
    },
  },
  physics:     { enabled: false },
  interaction: { hover: true, tooltipDelay: 150, zoomView: true, dragView: true, navigationButtons: false },
  nodes:       { borderWidthSelected: 2.5 },
};

// ─── Component ───────────────────────────────────────────────────────────────
export function DependencyGraph({ model, focusModule, summary, onOpenEntity }) {
  const containerRef = useRef(null);
  const networkRef   = useRef(null);

  const getData = useCallback(
    () => buildGraphData(model, focusModule, summary),
    [model, focusModule, summary],
  );

  useEffect(() => {
    if (!containerRef.current) return;
    const { nodes, edges } = getData();
    if (nodes.length === 0) return;

    // Destroy previous instance
    if (networkRef.current) {
      networkRef.current.destroy();
      networkRef.current = null;
    }

    const network = new Network(containerRef.current, { nodes, edges }, VIS_OPTIONS);

    // Click on a node → open EntityDetailModal
    network.on('click', (params) => {
      if (params.nodes.length > 0 && onOpenEntity) {
        const name   = params.nodes[0];
        const entity = findEntityByName(model, name);
        if (entity) onOpenEntity(entity);
      }
    });

    // Cursor hint
    network.on('hoverNode', () => {
      if (containerRef.current) containerRef.current.style.cursor = 'pointer';
    });
    network.on('blurNode', () => {
      if (containerRef.current) containerRef.current.style.cursor = 'default';
    });

    networkRef.current = network;
    return () => {
      network.destroy();
      networkRef.current = null;
    };
  }, [getData, model, onOpenEntity]);

  const { nodes } = getData();
  if (nodes.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 text-sm text-slate-400" style={{ height: 220 }}>
        Sin datos de dependencias en el modelo
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-950/20"
      style={{ height: 340, width: '100%' }}
    />
  );
}
