/**
 * ReactFlow node renderer for TopologyView (FE-05 split).
 *
 * Extracted verbatim: accent/blast-hop coloring, hidden handles, and
 * the compact node card. Graph building lives in ./graph.
 */
import { Handle, Position, type NodeProps } from 'reactflow';
import { useTranslation } from '@/hooks/useTranslation';
import { ACCENT_COLORS, type TopologyNode } from './graph';

export function TopologyNodeComponent({ data, selected }: NodeProps) {
  const node = data.node as TopologyNode;
  const blastHop = data.blastHop as number | undefined;
  const dimmed = Boolean(data.dimmed);
  const { t } = useTranslation();
  const accentColor =
    typeof blastHop === 'number' && blastHop > 0
      ? 'var(--coral)'
      : ACCENT_COLORS[node.accent] || 'var(--muted-foreground)';
  const Icon = node.icon;
  const techLabel = t.get(`topologyView.types.${node.techKey}`);

  return (
    <div
      className="relative group cursor-pointer transition-opacity"
      style={{ minWidth: '180px', opacity: dimmed ? 0.3 : 1 }}
    >
      <div className="relative flex items-center gap-3 rounded-2xl border px-4 py-3 transition-all"
        style={{
          background: 'color-mix(in oklch, var(--card) 70%, transparent)',
          borderColor: selected || (typeof blastHop === 'number' && blastHop > 0) ? accentColor : 'var(--border)',
          boxShadow: selected ? `0 0 0 1px ${accentColor}, 0 4px 16px rgba(0,0,0,0.06)` : '0 1px 2px rgba(0,0,0,0.04)',
        }}
      >
        <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'var(--secondary)' }}>
          <Icon size={16} style={{ color: accentColor }} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 truncate text-sm font-medium" style={{ color: 'var(--foreground)' }}>
            <span className="h-1.5 w-1.5 rounded-full flex-shrink-0" style={{ background: accentColor }} />
            {node.label}
          </div>
          <div className="truncate text-[10px] uppercase tracking-wide" style={{ color: 'var(--muted-foreground)' }}>
            {techLabel} · {t.replace(t.get('topologyView.loc'), { count: node.loc })}
          </div>
        </div>
        {typeof blastHop === 'number' && blastHop > 0 && (
          <span
            className="rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tabular-nums flex-shrink-0"
            style={{
              background: 'color-mix(in oklch, var(--coral) 16%, transparent)',
              color: 'var(--coral)',
            }}
          >
            {blastHop}h
          </span>
        )}
        <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
      </div>
    </div>
  );
}
