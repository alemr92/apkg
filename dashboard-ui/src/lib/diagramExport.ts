/**
 * Shared helpers for exporting diagrams as SVG or PNG.
 *
 * Mermaid and Cytoscape expose vector sources, so they go through the SVG
 * path. React Flow renders HTML nodes, so it is measured from the DOM and
 * rasterized with html-to-image. Every helper returns or throws a plain
 * `Error` so callers can show an honest failure state instead of silently
 * downloading an empty file.
 */

export interface SvgSnapshot {
  source: string;
  width: number;
  height: number;
}

export interface FlowNodeBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FlowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

const DEFAULT_DARK_BACKGROUND = '#0b1a18';
const DEFAULT_LIGHT_BACKGROUND = '#ffffff';

/** Make a name safe for a download filename (no extension). */
export function sanitizeFilename(name: string): string {
  const cleaned = (name || '')
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'diagram';
}

/** Download a blob through a temporary anchor. */
export function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/** Background that matches the current document theme. */
export function themeBackground(): string {
  if (typeof document === 'undefined') return DEFAULT_DARK_BACKGROUND;
  return document.documentElement.classList.contains('light')
    ? DEFAULT_LIGHT_BACKGROUND
    : DEFAULT_DARK_BACKGROUND;
}

function parseLength(value: string | null): number {
  if (!value) return 0;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

function readViewBox(svg: SVGSVGElement): number[] {
  const raw = (svg.getAttribute('viewBox') || '').trim();
  if (!raw) return [];
  return raw.split(/[\s,]+/).map((part) => Number.parseFloat(part));
}

/** Serialize an SVG element with explicit width/height so rasterizers agree. */
export function svgElementToSnapshot(svg: SVGSVGElement): SvgSnapshot | null {
  if (!svg) return null;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');

  const viewBox = readViewBox(svg);
  const rect = typeof svg.getBoundingClientRect === 'function' ? svg.getBoundingClientRect() : null;
  const width =
    parseLength(svg.getAttribute('width')) ||
    (viewBox.length === 4 ? viewBox[2] : 0) ||
    rect?.width ||
    0;
  const height =
    parseLength(svg.getAttribute('height')) ||
    (viewBox.length === 4 ? viewBox[3] : 0) ||
    rect?.height ||
    0;
  if (!width || !height) return null;

  clone.setAttribute('width', String(width));
  clone.setAttribute('height', String(height));
  if (!clone.getAttribute('viewBox') && viewBox.length !== 4) {
    clone.setAttribute('viewBox', `0 0 ${width} ${height}`);
  }

  return {
    source: new XMLSerializer().serializeToString(clone),
    width,
    height,
  };
}

/** Download an already-serialized SVG source. */
export function downloadSvgSource(source: string, filename: string): void {
  triggerDownload(
    new Blob([source], { type: 'image/svg+xml;charset=utf-8' }),
    `${sanitizeFilename(filename)}.svg`,
  );
}

/** Download an SVG element. Returns false when it cannot be measured. */
export function downloadSvgElement(svg: SVGSVGElement, filename: string): boolean {
  const snapshot = svgElementToSnapshot(svg);
  if (!snapshot) return false;
  downloadSvgSource(snapshot.source, filename);
  return true;
}

export interface RasterizeOptions {
  scale?: number;
  background?: string;
}

/** Rasterize an SVG snapshot into a PNG blob. */
export async function rasterizeSvgSnapshot(
  snapshot: SvgSnapshot,
  options: RasterizeOptions = {},
): Promise<Blob> {
  const scale = options.scale ?? 2;
  const background = options.background ?? themeBackground();
  const url = URL.createObjectURL(
    new Blob([snapshot.source], { type: 'image/svg+xml;charset=utf-8' }),
  );

  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('svg-rasterization-failed'));
      image.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(snapshot.width * scale));
    canvas.height = Math.max(1, Math.round(snapshot.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('canvas-unavailable');

    context.fillStyle = background;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('png-encoding-failed');
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Download an SVG element as PNG. Throws when it cannot be measured or rasterized. */
export async function downloadPngFromSvgElement(
  svg: SVGSVGElement,
  filename: string,
  options?: RasterizeOptions,
): Promise<void> {
  const snapshot = svgElementToSnapshot(svg);
  if (!snapshot) throw new Error('svg-not-measurable');
  const blob = await rasterizeSvgSnapshot(snapshot, options);
  triggerDownload(blob, `${sanitizeFilename(filename)}.png`);
}

/** Download a data URL (used by Cytoscape's `cy.png()`). */
export async function downloadDataUrl(dataUrl: string, filename: string): Promise<void> {
  const response = await fetch(dataUrl);
  if (!response.ok) throw new Error('data-url-unavailable');
  const blob = await response.blob();
  const extension = blob.type.includes('svg') ? 'svg' : 'png';
  triggerDownload(blob, `${sanitizeFilename(filename)}.${extension}`);
}

/**
 * Rasterize any rendered DOM node (including HTML labels) into a PNG.
 * Used for Mermaid diagrams, whose labels live in <foreignObject> and cannot
 * always be drawn straight from the serialized SVG.
 */
export async function downloadNodeAsPng(
  node: HTMLElement | null,
  filename: string,
  options: { pixelRatio?: number; background?: string } = {},
): Promise<void> {
  if (!node) throw new Error('node-not-ready');
  const { toPng } = await import('html-to-image');
  const dataUrl = await toPng(node, {
    backgroundColor: options.background ?? themeBackground(),
    pixelRatio: options.pixelRatio ?? 2,
  });
  await downloadDataUrl(dataUrl, filename);
}

/** Measure the React Flow nodes that are currently rendered. */
export function measureFlowNodeBoxes(container: HTMLElement | null): FlowNodeBox[] {
  if (!container) return [];
  const nodes = Array.from(container.querySelectorAll<HTMLElement>('.react-flow__node'));
  const boxes: FlowNodeBox[] = [];
  nodes.forEach((node) => {
    const transform = node.style.transform || '';
    const match = /translate\(\s*(-?[\d.]+)px[,\s]+(-?[\d.]+)px\s*\)/.exec(transform);
    const x = match ? Number.parseFloat(match[1]) : 0;
    const y = match ? Number.parseFloat(match[2]) : 0;
    const width = node.offsetWidth;
    const height = node.offsetHeight;
    if (!width || !height) return;
    boxes.push({ x, y, width, height });
  });
  return boxes;
}

/** Compute the export bounds of a React Flow graph. */
export function computeFlowBounds(boxes: FlowNodeBox[], padding = 40): FlowBounds | null {
  if (!boxes.length) return null;
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  boxes.forEach((box) => {
    minX = Math.min(minX, box.x);
    minY = Math.min(minY, box.y);
    maxX = Math.max(maxX, box.x + box.width);
    maxY = Math.max(maxY, box.y + box.height);
  });

  if (!Number.isFinite(minX) || !Number.isFinite(minY)) return null;
  return {
    x: minX - padding,
    y: minY - padding,
    width: maxX - minX + padding * 2,
    height: maxY - minY + padding * 2,
  };
}

export interface FlowExportOptions {
  padding?: number;
  maxWidth?: number;
  maxHeight?: number;
  background?: string;
}

/**
 * Export a React Flow graph as PNG by fitting every rendered node into the
 * image. Throws `graph-not-ready` when the graph has not been measured yet.
 */
export async function downloadFlowAsPng(
  container: HTMLElement | null,
  filename: string,
  options: FlowExportOptions = {},
): Promise<void> {
  if (!container) throw new Error('graph-not-ready');
  const viewport = container.querySelector<HTMLElement>('.react-flow__viewport');
  const bounds = computeFlowBounds(measureFlowNodeBoxes(container), options.padding ?? 40);
  if (!viewport || !bounds) throw new Error('graph-not-ready');

  const maxWidth = options.maxWidth ?? 2400;
  const maxHeight = options.maxHeight ?? 1800;
  const zoom = Math.min(2, Math.max(0.1, Math.min(maxWidth / bounds.width, maxHeight / bounds.height)));
  const width = Math.max(1, Math.round(bounds.width * zoom));
  const height = Math.max(1, Math.round(bounds.height * zoom));

  const { toPng } = await import('html-to-image');
  const dataUrl = await toPng(viewport, {
    backgroundColor: options.background ?? themeBackground(),
    width,
    height,
    pixelRatio: 1,
    style: {
      width: `${width}px`,
      height: `${height}px`,
      transform: `translate(${-bounds.x * zoom}px, ${-bounds.y * zoom}px) scale(${zoom})`,
    },
  });
  await downloadDataUrl(dataUrl, filename);
}
