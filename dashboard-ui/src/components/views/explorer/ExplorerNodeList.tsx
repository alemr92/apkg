import { useMemo, useState, type KeyboardEvent } from 'react';
import type { AnalysisModel } from '@/types';
import {
  getNodeColor,
  METRIC_LABEL_KEYS,
  resolveNodeLabel,
  TYPE_LABEL_KEYS,
  type ArchitectureViewData,
  type Translator,
  type ViewNode,
} from './explorerTypes';

interface ExplorerNodeListProps {
  model: AnalysisModel;
  t: Translator;
  viewData: ArchitectureViewData;
  visibleNodes: ViewNode[];
  drillStack: string[];
  selectedNode: ViewNode | null;
  onDrillInto: (node: ViewNode) => void;
}

export function ExplorerNodeList({
  model: _model,
  t,
  viewData,
  visibleNodes,
  drillStack,
  selectedNode,
  onDrillInto: drillInto,
}: ExplorerNodeListProps) {
  // UX27-05: filterable legend — chips for the node types actually
  // present in this level, with counts; clicking the active chip clears.
  const [typeFilter, setTypeFilter] = useState<string>('');
  const typeCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const node of visibleNodes) counts.set(node.type, (counts.get(node.type) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [visibleNodes]);
  const shownNodes = typeFilter
    ? visibleNodes.filter((node) => node.type === typeFilter)
    : visibleNodes;

  // UX27-05: arrow-key navigation across node buttons (roving focus).
  const handleNodeKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const container = event.currentTarget.closest('[data-node-list]');
    if (!container) return;
    const buttons = Array.from(
      container.querySelectorAll<HTMLButtonElement>('[data-node-button]'),
    );
    const nextIndex =
      event.key === 'ArrowDown'
        ? Math.min(index + 1, buttons.length - 1)
        : Math.max(index - 1, 0);
    buttons[nextIndex]?.focus();
  };

  return (
    <>
            {drillStack.length > 0 && selectedNode && (
              <div className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3">
                <p className="text-xs font-semibold text-[var(--gold)]">
                  {t.replace(t.get('architectureExplorerView.exploring'), {
                    name: resolveNodeLabel(selectedNode, _model, t),
                  })}
                </p>
                {selectedNode.description && (
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    {typeof selectedNode.description === 'object' && selectedNode.description !== null
                      ? (selectedNode.description as any).summary || ''
                      : String(selectedNode.description)}
                  </p>
                )}
                {selectedNode.metrics && Object.keys(selectedNode.metrics).length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-3">
                    {Object.entries(selectedNode.metrics).map(([key, value]) => (
                      <span key={key} className="text-[10px] text-[var(--muted-foreground)]">
                        {METRIC_LABEL_KEYS[key] ? t.get(METRIC_LABEL_KEYS[key]!) : key}:{' '}
                        <strong className="text-[var(--foreground)]">{String(value)}</strong>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {typeCounts.length > 1 && (
              <div className="mt-4 flex flex-wrap items-center gap-1.5" role="group" aria-label={t.get('architectureExplorerView.legendFilter')}>
                <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">
                  {t.get('architectureExplorerView.legendFilter')}
                </span>
                <button
                  type="button"
                  aria-pressed={typeFilter === ''}
                  onClick={() => setTypeFilter('')}
                  className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] font-semibold text-[var(--foreground)]"
                  style={typeFilter === '' ? { background: 'var(--surface-muted)', borderColor: 'var(--border-strong)' } : undefined}
                >
                  {t.get('architectureExplorerView.legendAll')} ({visibleNodes.length})
                </button>
                {typeCounts.map(([type, count]) => {
                  const color = getNodeColor(type);
                  const active = typeFilter === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTypeFilter(active ? '' : type)}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] font-semibold text-[var(--foreground)]"
                      style={active ? { background: `color-mix(in oklch, ${color} 18%, transparent)`, borderColor: color } : undefined}
                    >
                      <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: color }} />
                      {TYPE_LABEL_KEYS[type] ? t.get(TYPE_LABEL_KEYS[type]!) : type} ({count})
                    </button>
                  );
                })}
              </div>
            )}

            <div className="mt-4 space-y-1.5" data-node-list role="list">
              {shownNodes.length === 0 ? (
                <p className="py-4 text-center text-sm text-[var(--muted-foreground)]">
                  {t.get(
                    typeFilter
                      ? 'architectureExplorerView.noFilteredElements'
                      : 'architectureExplorerView.noElements',
                  )}
                </p>
              ) : (
                shownNodes.map((node, index) => {
                  const label = resolveNodeLabel(node, _model, t);
                  const color = getNodeColor(node.type);
                  return (
                    <button
                      key={node.id}
                      type="button"
                      data-node-button
                      onClick={() => drillInto(node)}
                      onKeyDown={(e) => handleNodeKeyDown(e, index)}
                      className="flex w-full items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-2.5 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)]"
                      style={{ borderLeft: `3px solid ${color}` }}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-sm font-semibold text-[var(--foreground)]">
                            {label}
                          </span>
                          <span
                            className="rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase"
                            style={{
                              background: `color-mix(in oklch, ${color} 18%, transparent)`,
                              color,
                            }}
                          >
                            {TYPE_LABEL_KEYS[node.type] ? t.get(TYPE_LABEL_KEYS[node.type]!) : node.type}
                          </span>
                          {node.children && node.children.length > 0 && (
                            <span className="text-[9px] text-[var(--muted-foreground)]">
                              {t.replace(
                                t.get(
                                  node.children.length === 1
                                    ? 'architectureExplorerView.childrenCountSingular'
                                    : 'architectureExplorerView.childrenCount',
                                ),
                                { count: node.children.length },
                              )}
                            </span>
                          )}
                        </div>
                        {node.description && (
                          <p className="mt-0.5 truncate text-[10px] text-[var(--muted-foreground)]">
                            {typeof node.description === 'object' && node.description !== null
                              ? (node.description as any).summary || ''
                              : String(node.description)}
                          </p>
                        )}
                        {node.technology && (
                          <span className="text-[9px] font-mono text-[var(--faint-foreground)]">
                            {node.technology}
                          </span>
                        )}
                      </div>
                      {node.metrics && Object.keys(node.metrics).length > 0 && (
                        <div className="flex flex-shrink-0 gap-2">
                          {Object.entries(node.metrics)
                            .slice(0, 3)
                            .map(([key, value]) => (
                              <div key={key} className="text-center">
                                <span className="text-[10px] font-bold tabular-nums text-[var(--foreground)]">
                                  {typeof value === 'number' ? Math.round(value as number) : String(value)}
                                </span>
                                <span className="block text-[8px] uppercase text-[var(--muted-foreground)]">
                                  {METRIC_LABEL_KEYS[key] ? t.get(METRIC_LABEL_KEYS[key]!) : key}
                                </span>
                              </div>
                            ))}
                        </div>
                      )}
                      {node.children && node.children.length > 0 && (
                        <span className="text-[10px] text-[var(--muted-foreground)]">›</span>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {viewData.edges.length > 0 && (
              <div className="mt-5">
                <h3 className="mb-2 text-xs font-semibold text-[var(--foreground)]">
                  {t.replace(t.get('architectureExplorerView.relations'), {
                    count: viewData.edges.length,
                  })}
                </h3>
                <div className="max-h-40 space-y-1 overflow-y-auto pr-1">
                  {viewData.edges.map((edge, index) => (
                    <div
                      key={`${edge.source}-${edge.target}-${index}`}
                      className="flex flex-wrap items-center gap-2 rounded border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1 text-[11px]"
                    >
                      <span className="font-semibold text-[var(--foreground)]">{edge.source}</span>
                      <span style={{ color: edge.type === 'cycle' ? 'var(--coral)' : 'var(--muted-foreground)' }}>
                        {edge.type === 'cycle' ? '⟳' : '→'}
                      </span>
                      <span className="font-semibold text-[var(--foreground)]">{edge.target}</span>
                      {edge.label && (
                        <span className="ml-1 text-[9px] text-[var(--muted-foreground)]">({edge.label})</span>
                      )}
                      {edge.type === 'violation' && (
                        <span className="ml-auto text-[9px] font-bold text-[var(--coral)]">
                          {t.get('architectureExplorerView.violation')}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {viewData.properties && Object.keys(viewData.properties).length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {Object.entries(viewData.properties).map(([key, value]) => (
                  <div
                    key={key}
                    className="rounded border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1 text-[10px]"
                  >
                    <span className="text-[var(--muted-foreground)]">{key}: </span>
                    <strong className="text-[var(--foreground)]">{String(value)}</strong>
                  </div>
                ))}
              </div>
            )}
    </>
  );
}
