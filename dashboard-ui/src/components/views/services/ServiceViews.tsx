/**
 * Grid/table/graph renderers for ServicesView (FE-05 split).
 *
 * Presentational extracts: animated entity cards, the virtualized
 * table, and the ReactFlow graph. Filtering/state stays in ServicesView.
 */
import type { RefObject } from 'react';
import { motion } from 'framer-motion';
import { Server } from 'lucide-react';
import ReactFlow, { Background, BackgroundVariant, Controls, type Node, type Edge } from 'reactflow';
import 'reactflow/dist/style.css';
import { PremiumCard } from '@/components/premium';
import { DiagramExportControls } from '@/components/ui/DiagramExportControls';
import { downloadFlowAsPng } from '@/lib/diagramExport';
import {
  TABLE_HEADER_CLASS,
  TABLE_HEADERS,
  TABLE_ROW_HEIGHT,
  displayType,
  domainColor,
  entityLoc,
  itemVariants,
  riskColor,
  riskLabel,
  type RiskLevel,
  type ServiceEntity,
  type Translate,
} from './config';
import { serviceNodeTypes } from './ServiceGraphNode';

export interface VirtualWindow {
  start: number;
  end: number;
  topPadding: number;
  bottomPadding: number;
}

interface GridProps {
  t: { get: Translate; replace: (text: string, vars: Record<string, string | number>) => string };
  filtered: ServiceEntity[];
  getRisk: (entity: ServiceEntity) => RiskLevel;
  onSelect: (service: ServiceEntity) => void;
}

export function ServiceGrid({ t, filtered, getRisk, onSelect }: GridProps) {
  return (
    <motion.div
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      initial="hidden"
      animate="visible"
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.04 } } }}
    >
      {filtered.map((service: ServiceEntity, index: number) => {
        const risk = getRisk(service);
        const color = domainColor(index);
        return (
          <motion.button
            key={`${service.name || 'svc'}-${index}`}
            type="button"
            variants={itemVariants}
            onClick={() => onSelect(service)}
            className="premium-card flex flex-col gap-4 p-4 text-left transition-transform hover:-translate-y-0.5"
          >
            <div className="flex items-start gap-3">
              <div
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl"
                style={{ background: `color-mix(in oklch, ${color} 14%, transparent)`, color }}
              >
                <Server size={20} aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[var(--foreground)]">{service.name || t.get('servicesView.unnamed')}</p>
                <p className="text-[11px] text-[var(--muted-foreground)]">
                  {displayType(service, t.get)}
                </p>
              </div>
              <span className="text-[11px] font-semibold" style={{ color: riskColor(risk) }}>
                {riskLabel(risk, t.get)}
              </span>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted-foreground)]">
              <span>{t.replace(t.get('servicesView.methodsCount'), { count: service.methods?.length || 0 })}</span>
              <span>{t.replace(t.get('servicesView.dependenciesCount'), { count: service.dependencies?.length || 0 })}</span>
              {entityLoc(service) ? <span>{entityLoc(service)} LOC</span> : null}
            </div>
          </motion.button>
        );
      })}
    </motion.div>
  );
}

interface TableProps {
  t: { get: Translate };
  filtered: ServiceEntity[];
  density: 'comfortable' | 'compact';
  onDensityChange: (density: 'comfortable' | 'compact') => void;
  rowHeight: number;
  visibleRows: ServiceEntity[];
  tableWindow: VirtualWindow;
  scrollerRef: RefObject<HTMLDivElement | null>;
  onScrollTop: (value: number) => void;
  getRisk: (entity: ServiceEntity) => RiskLevel;
  onSelect: (service: ServiceEntity) => void;
}

export function ServiceTable({
  t,
  filtered,
  density,
  onDensityChange,
  rowHeight,
  visibleRows,
  tableWindow,
  scrollerRef,
  onScrollTop,
  getRisk,
  onSelect,
}: TableProps) {
  const cellPad = density === 'compact' ? 'px-2.5 py-1.5' : 'px-2.5 py-2.5 sm:px-4';
  return (
    <PremiumCard className="overflow-hidden">
      <div className="flex justify-end border-b border-[var(--border)] px-4 py-2">
        <button
          type="button"
          onClick={() => onDensityChange(density === 'comfortable' ? 'compact' : 'comfortable')}
          aria-pressed={density === 'compact'}
          className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] px-2 py-1 text-xs font-medium text-[var(--foreground)]"
        >
          {density === 'compact'
            ? t.get('dataTable.densityCompact')
            : t.get('dataTable.densityComfortable')}
        </button>
      </div>
      <div
        ref={scrollerRef}
        className="max-h-[520px] overflow-auto"
        onScroll={(event) => onScrollTop(event.currentTarget.scrollTop)}
      >
        <table
          className="w-full border-collapse text-xs"
          aria-rowcount={filtered.length + 1}
        >
          <thead className="sticky top-0 z-10" style={{ background: 'var(--surface)' }}>
            <tr className="border-b border-[var(--border)]">
              {TABLE_HEADERS.map((key) => (
                <th
                  key={key}
                  className={`px-2.5 py-2.5 text-left text-[11px] font-semibold text-[var(--muted-foreground)] sm:px-4 ${TABLE_HEADER_CLASS[key]}`}
                >
                  {t.get(`servicesView.tableHeaders.${key}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableWindow.topPadding > 0 && (
              <tr aria-hidden="true" style={{ height: tableWindow.topPadding }}>
                <td colSpan={6} style={{ padding: 0, border: 0 }} />
              </tr>
            )}
            {visibleRows.map((service: ServiceEntity, offset: number) => {
              const risk = getRisk(service);
              const rowIndex = tableWindow.start + offset;
              return (
                <tr
                  key={`${service._category || 'entity'}-${service.name || 'row'}-${rowIndex}`}
                  aria-rowindex={rowIndex + 2}
                  onClick={() => onSelect(service)}
                  style={{ height: rowHeight }}
                  className="cursor-pointer border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-muted)]"
                >
                  <td className={`whitespace-nowrap font-medium text-[var(--foreground)] ${cellPad}`}>{service.name}</td>
                  <td className={`hidden whitespace-nowrap text-[var(--muted-foreground)] sm:table-cell ${cellPad}`}>
                    {displayType(service, t.get)}
                  </td>
                  <td className={`hidden whitespace-nowrap tabular-nums text-[var(--muted-foreground)] sm:table-cell ${cellPad}`}>{service.methods?.length || 0}</td>
                  <td className={`hidden whitespace-nowrap tabular-nums text-[var(--muted-foreground)] md:table-cell ${cellPad}`}>
                    {service.dependencies?.length || 0}
                  </td>
                  <td className={`hidden whitespace-nowrap tabular-nums text-[var(--muted-foreground)] lg:table-cell ${cellPad}`}>{entityLoc(service)}</td>
                  <td className={`whitespace-nowrap font-semibold ${cellPad}`} style={{ color: riskColor(risk) }}>
                    {riskLabel(risk, t.get)}
                  </td>
                </tr>
              );
            })}
            {tableWindow.bottomPadding > 0 && (
              <tr aria-hidden="true" style={{ height: tableWindow.bottomPadding }}>
                <td colSpan={6} style={{ padding: 0, border: 0 }} />
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </PremiumCard>
  );
}

interface GraphProps {
  t: { get: Translate };
  graphNodes: Node[];
  graphEdges: Edge[];
  containerRef: RefObject<HTMLDivElement | null>;
  onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => void;
  onNodeSelect: (id: string) => void;
}

export function ServiceGraph({ t, graphNodes, graphEdges, containerRef, onKeyDown, onNodeSelect }: GraphProps) {
  return (
    <PremiumCard className="relative h-[520px] overflow-hidden p-0">
      <div className="absolute right-3 top-3 z-10">
        <DiagramExportControls
          onExportPng={() => downloadFlowAsPng(containerRef.current, 'services-graph')}
        />
      </div>
      <div
        ref={containerRef}
        className="h-full w-full"
        role="group"
        aria-label={t.get('servicesView.graphAria')}
        onKeyDown={onKeyDown}
      >
        <ReactFlow
          nodes={graphNodes}
          edges={graphEdges}
          nodeTypes={serviceNodeTypes}
          nodesFocusable
          edgesFocusable
          fitView
          onNodeClick={(_event, node) => onNodeSelect(node.id)}
          fitViewOptions={{ padding: 0.15 }}
          minZoom={0.3}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
        >
          <Controls showInteractive={false} />
          <Background variant={BackgroundVariant.Dots} gap={16} size={1} style={{ fill: 'var(--border)' }} />
        </ReactFlow>
      </div>
    </PremiumCard>
  );
}
