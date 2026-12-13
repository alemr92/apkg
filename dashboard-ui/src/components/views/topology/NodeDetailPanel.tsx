/**
 * Selected-node detail panel for TopologyView (FE-05 split).
 *
 * Extracted verbatim: node header, LOC/method stats, blast-radius
 * simulator with impacted list, dependency chips, and the risks CTA.
 * Selection/blast state stays in TopologyView.
 */
import { Activity, Cpu, ShieldCheck, X } from 'lucide-react';
import { PremiumCard } from '@/components/premium';
import { useTranslation } from '@/hooks/useTranslation';
import { ACCENT_COLORS, type TopologyNode } from './graph';

interface NodeDetailPanelProps {
  node: TopologyNode;
  allNodes: TopologyNode[];
  blastRadiusActive: boolean;
  impactedNodes: TopologyNode[];
  blastHops: Map<string, number>;
  onClose: () => void;
  onToggleBlastRadius: () => void;
  onSelectNode: (id: string) => void;
  onViewRisks: () => void;
}

export function NodeDetailPanel({
  node,
  allNodes,
  blastRadiusActive,
  impactedNodes,
  blastHops,
  onClose,
  onToggleBlastRadius,
  onSelectNode,
  onViewRisks,
}: NodeDetailPanelProps) {
  const { t } = useTranslation();
  const accentColor = ACCENT_COLORS[node.accent];

  return (
    <PremiumCard className="flex w-[300px] flex-shrink-0 flex-col gap-5 overflow-y-auto p-5">
      <div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <span
              className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase"
              style={{
                backgroundColor: `color-mix(in oklch, ${accentColor} 12%, transparent)`,
                color: accentColor,
              }}
            >
              {t.get(`topologyView.types.${node.techKey}`)}
            </span>
            <h3 className="mt-2 break-words text-lg font-semibold text-[var(--foreground)]">
              {node.label}
            </h3>
          </div>
          <button
            type="button"
            aria-label={t.get('topologyView.closeNode')}
            onClick={onClose}
            className="rounded-lg p-1 text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-[var(--muted-foreground)]">
          {node.description ||
            t.replace(t.get('topologyView.componentFallback'), {
              type: t.get(`topologyView.types.${node.techKey}`),
            })}
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-2.5">
            <div className="flex items-center gap-1 text-[10px] font-semibold text-[var(--muted-foreground)]">
              <Activity size={12} aria-hidden="true" />
              <span>{t.get('topologyView.loadRatio')}</span>
            </div>
            <p className="mt-1 text-xs font-semibold text-[var(--foreground)]">
              {t.replace(t.get('topologyView.loc'), { count: node.loc })}
            </p>
          </div>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-2.5">
            <div className="flex items-center gap-1 text-[10px] font-semibold text-[var(--muted-foreground)]">
              <Cpu size={12} aria-hidden="true" />
              <span>{t.get('topologyView.latencyLabel')}</span>
            </div>
            <p className="mt-1 text-xs font-semibold text-[var(--foreground)]">
              {t.replace(t.get('topologyView.methods'), { count: node.methodCount })}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4 border-t border-[var(--border)] pt-4">
        <div>
          <button
            type="button"
            onClick={onToggleBlastRadius}
            aria-pressed={blastRadiusActive}
            className="flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition-colors"
            style={{
              borderColor: blastRadiusActive ? 'var(--coral)' : 'var(--border)',
              background: blastRadiusActive
                ? 'color-mix(in oklch, var(--coral) 12%, transparent)'
                : 'var(--surface-muted)',
              color: blastRadiusActive ? 'var(--coral)' : 'var(--foreground)',
            }}
          >
            <span>Simular Blast Radius</span>
            <span className="font-mono text-[11px] tabular-nums">
              {blastRadiusActive ? `${impactedNodes.length} impactados` : 'Off'}
            </span>
          </button>
          {blastRadiusActive && (
            <div className="mt-2 space-y-1">
              {impactedNodes.length > 0 ? (
                impactedNodes.slice(0, 8).map((imp) => (
                  <button
                    key={imp.id}
                    type="button"
                    onClick={() => onSelectNode(imp.id)}
                    className="flex w-full items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-left text-[11px] text-[var(--foreground)] hover:border-[var(--border-strong)]"
                  >
                    <span className="truncate">{imp.label}</span>
                    <span className="font-mono text-[10px] text-[var(--coral)]">
                      {blastHops.get(imp.id)} hop
                    </span>
                  </button>
                ))
              ) : (
                <p className="text-[11px] text-[var(--muted-foreground)]">
                  Sin dependientes transitivos entrantes.
                </p>
              )}
            </div>
          )}
        </div>

        <div>
          <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
            {t.get('topologyView.dependencies')}
          </h4>
          {node.dependencies.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {node.dependencies.map((depId) => {
                const depNode = allNodes.find((n) => n.id === depId);
                return (
                  <button
                    key={depId}
                    type="button"
                    onClick={() => onSelectNode(depId)}
                    className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[9px] font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)]"
                  >
                    {depNode ? depNode.label : depId}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="text-[10px] font-medium text-[var(--muted-foreground)]">
              {t.get('topologyView.noDependenciesRegistered')}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onViewRisks}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--gold)] px-3 py-2 text-xs font-semibold text-[#07110f] transition-opacity hover:opacity-90"
        >
          <ShieldCheck size={14} aria-hidden="true" />
          {t.get('topologyView.viewRisks')}
        </button>
      </div>
    </PremiumCard>
  );
}
