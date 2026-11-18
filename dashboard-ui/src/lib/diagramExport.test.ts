import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  computeFlowBounds,
  downloadDataUrl,
  downloadSvgElement,
  downloadSvgSource,
  measureFlowNodeBoxes,
  sanitizeFilename,
  svgElementToSnapshot,
  triggerDownload,
} from './diagramExport';

function createSvg(width?: string, height?: string, viewBox?: string) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  if (width) svg.setAttribute('width', width);
  if (height) svg.setAttribute('height', height);
  if (viewBox) svg.setAttribute('viewBox', viewBox);
  document.body.appendChild(svg);
  return svg;
}

function mockDownloadEnvironment() {
  const createObjectURL = vi.fn(() => 'blob:mock');
  const revokeObjectURL = vi.fn();
  Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createObjectURL });
  Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revokeObjectURL });
  const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  return { createObjectURL, revokeObjectURL, click };
}

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

describe('diagramExport', () => {
  it('sanitizes filenames without inventing an extension', () => {
    expect(sanitizeFilename('  Topología C4 / sistema  ')).toBe('Topolog-a-C4-sistema');
    expect(sanitizeFilename('')).toBe('diagram');
    expect(sanitizeFilename('a.b_c-d')).toBe('a.b_c-d');
  });

  it('serializes an SVG element with explicit dimensions', () => {
    const svg = createSvg('320', '180', '0 0 320 180');
    const snapshot = svgElementToSnapshot(svg);

    expect(snapshot).not.toBeNull();
    expect(snapshot?.width).toBe(320);
    expect(snapshot?.height).toBe(180);
    expect(snapshot?.source).toContain('xmlns="http://www.w3.org/2000/svg"');
    expect(snapshot?.source).toContain('width="320"');
    expect(snapshot?.source).toContain('height="180"');
  });

  it('falls back to the viewBox when width and height are missing', () => {
    const svg = createSvg(undefined, undefined, '0 0 640 480');
    const snapshot = svgElementToSnapshot(svg);

    expect(snapshot?.width).toBe(640);
    expect(snapshot?.height).toBe(480);
  });

  it('returns null when the SVG has no measurable size', () => {
    const svg = createSvg();
    expect(svgElementToSnapshot(svg)).toBeNull();
  });

  it('downloads SVG sources and elements through a blob anchor', () => {
    const { createObjectURL, revokeObjectURL, click } = mockDownloadEnvironment();

    downloadSvgSource('<svg />', 'architecture');
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(click).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock');

    const svg = createSvg('100', '50');
    expect(downloadSvgElement(svg, 'topology')).toBe(true);
    expect(click).toHaveBeenCalledTimes(2);
  });

  it('reports an unmeasurable SVG element instead of downloading an empty file', () => {
    mockDownloadEnvironment();
    const svg = createSvg();
    expect(downloadSvgElement(svg, 'empty')).toBe(false);
  });

  it('rejects a data URL that cannot be fetched', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
    } as Response);
    await expect(downloadDataUrl('data:image/png;base64,', 'graph')).rejects.toThrow(
      'data-url-unavailable',
    );
    fetchSpy.mockRestore();
  });

  it('downloads a data URL blob with the matching extension', async () => {
    const { click } = mockDownloadEnvironment();
    const blob = new Blob(['png'], { type: 'image/png' });
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      blob: async () => blob,
    } as Response);

    await downloadDataUrl('data:image/png;base64,abc', 'graph');
    expect(click).toHaveBeenCalledTimes(1);
  });

  it('measures rendered React Flow nodes and ignores unmeasured ones', () => {
    const container = document.createElement('div');
    const measured = document.createElement('div');
    measured.className = 'react-flow__node';
    measured.style.transform = 'translate(30px, 40px)';
    Object.defineProperty(measured, 'offsetWidth', { value: 180 });
    Object.defineProperty(measured, 'offsetHeight', { value: 60 });

    const hidden = document.createElement('div');
    hidden.className = 'react-flow__node';
    hidden.style.transform = 'translate(0px, 0px)';

    container.append(measured, hidden);

    expect(measureFlowNodeBoxes(container)).toEqual([
      { x: 30, y: 40, width: 180, height: 60 },
    ]);
    expect(measureFlowNodeBoxes(null)).toEqual([]);
  });

  it('computes export bounds with padding and returns null for empty graphs', () => {
    const bounds = computeFlowBounds(
      [
        { x: 10, y: 20, width: 100, height: 50 },
        { x: 200, y: 120, width: 80, height: 40 },
      ],
      10,
    );

    expect(bounds).toEqual({ x: 0, y: 10, width: 290, height: 160 });
    expect(computeFlowBounds([], 10)).toBeNull();
  });

  it('refuses to export an unmeasured React Flow graph', async () => {
    const { downloadFlowAsPng } = await import('./diagramExport');
    await expect(downloadFlowAsPng(null, 'graph')).rejects.toThrow('graph-not-ready');
    await expect(downloadFlowAsPng(document.createElement('div'), 'graph')).rejects.toThrow(
      'graph-not-ready',
    );
  });

  it('uses a theme-aware background', async () => {
    const { themeBackground } = await import('./diagramExport');
    document.documentElement.classList.remove('light');
    expect(themeBackground()).toBe('#0b1a18');
    document.documentElement.classList.add('light');
    expect(themeBackground()).toBe('#ffffff');
    document.documentElement.classList.remove('light');
  });

  it('downloads a blob and revokes the object URL', () => {
    const { createObjectURL, revokeObjectURL, click } = mockDownloadEnvironment();
    triggerDownload(new Blob(['x'], { type: 'text/plain' }), 'file.txt');
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(click).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledTimes(1);
  });
});
