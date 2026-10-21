/**
 * Small layout helpers used by the recovered React Flow workspace.
 *
 * The original recovery bundle referenced this module but the file was not
 * included.  These implementations keep the graph views functional without
 * pulling in a heavy layout dependency.
 */
import type { Edge, Node } from 'reactflow';

type LayoutNode = Node & { position: { x: number; y: number } };

function nodeWidth(node: Node): number {
  return Number(node.width || node.style?.width || 220);
}

function nodeHeight(node: Node): number {
  return Number(node.height || node.style?.height || 72);
}

/** Simple top-down layered layout. */
export function getLayoutedElements(
  nodes: Node[],
  edges: Edge[],
  direction: 'TB' | 'LR' = 'TB',
): { nodes: LayoutNode[]; edges: Edge[] } {
  const incoming = new Map<string, number>();
  const outgoing = new Map<string, string[]>();

  nodes.forEach((node) => {
    incoming.set(node.id, 0);
    outgoing.set(node.id, []);
  });

  edges.forEach((edge) => {
    incoming.set(edge.target, (incoming.get(edge.target) || 0) + 1);
    outgoing.get(edge.source)?.push(edge.target);
  });

  const levels = new Map<string, number>();
  const queue: string[] = [];
  nodes.forEach((node) => {
    if ((incoming.get(node.id) || 0) === 0) {
      levels.set(node.id, 0);
      queue.push(node.id);
    }
  });

  // Cycles / disconnected components still need a level.
  nodes.forEach((node) => {
    if (!levels.has(node.id)) levels.set(node.id, 0);
  });

  while (queue.length > 0) {
    const id = queue.shift() as string;
    const level = levels.get(id) || 0;
    (outgoing.get(id) || []).forEach((target) => {
      const next = Math.max(levels.get(target) || 0, level + 1);
      if (next !== levels.get(target)) {
        levels.set(target, next);
        queue.push(target);
      }
    });
  }

  const grouped = new Map<number, Node[]>();
  nodes.forEach((node) => {
    const level = levels.get(node.id) || 0;
    const bucket = grouped.get(level) || [];
    bucket.push(node);
    grouped.set(level, bucket);
  });

  const layouted: LayoutNode[] = [];
  const gapX = 60;
  const gapY = 90;
  const maxWidth = Math.max(800, ...Array.from(grouped.values()).map((bucket) => bucket.length * 280));

  Array.from(grouped.entries())
    .sort(([a], [b]) => a - b)
    .forEach(([level, bucket]) => {
      const rowWidth = bucket.length * 280;
      bucket.forEach((node, index) => {
        const x = direction === 'TB'
          ? (maxWidth - rowWidth) / 2 + index * 280
          : level * 320;
        const y = direction === 'TB'
          ? level * (nodeHeight(node) + gapY)
          : (maxWidth - rowWidth) / 2 + index * (nodeWidth(node) + gapX);
        layouted.push({ ...node, position: { x, y } });
      });
    });

  return { nodes: layouted, edges };
}

/** Group nodes by architecture layer (controller, service, repository…). */
export function getLayerBasedLayout(nodes: Node[]): LayoutNode[] {
  const layerOrder: Record<string, number> = {
    controller: 0,
    ctrl: 0,
    api: 1,
    service: 2,
    svc: 2,
    repository: 3,
    repo: 3,
    database: 4,
    db: 4,
    config: 5,
    dto: 6,
    entity: 6,
  };

  const buckets = new Map<number, Node[]>();
  nodes.forEach((node) => {
    const raw = String(node.data?.layer || node.data?.type || node.type || '').toLowerCase();
    const key = Object.keys(layerOrder).find((candidate) => raw.includes(candidate));
    const level = key ? layerOrder[key] : 7;
    const bucket = buckets.get(level) || [];
    bucket.push(node);
    buckets.set(level, bucket);
  });

  const result: LayoutNode[] = [];
  Array.from(buckets.entries())
    .sort(([a], [b]) => a - b)
    .forEach(([level, bucket]) => {
      bucket.forEach((node, index) => {
        result.push({
          ...node,
          position: {
            x: index * (nodeWidth(node) + 60),
            y: level * (nodeHeight(node) + 90),
          },
        });
      });
    });
  return result;
}

/** Lightweight force-ish layout using a deterministic spiral. */
export function getForceDirectedLayout(nodes: Node[], _edges: Edge[] = []): LayoutNode[] {
  const centerX = 500;
  const centerY = 400;
  const radiusStep = 150;
  return nodes.map((node, index) => {
    const radius = 180 + Math.floor(index / 8) * radiusStep;
    const angle = (index % 8) * (Math.PI / 4) + Math.floor(index / 8) * 0.4;
    return {
      ...node,
      position: {
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius,
      },
    };
  });
}
