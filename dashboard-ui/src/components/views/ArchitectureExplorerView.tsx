import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { ChevronLeft, Copy, Download, Map, RefreshCw, Sparkles, X } from 'lucide-react';
import { MermaidRenderer } from '../ui/MermaidRenderer';
import { EmptyState, PageHeader, PremiumCard, StatusPill } from '@/components/premium';
import { useTranslation } from '@/hooks/useTranslation';
import { api } from '@/lib/api';
import type { AnalysisModel } from '@/types';
import {
  buildLocalViewData,
  inStaticMode,
  isUmlView,
  projectNameOf,
  resolveNodeLabel,
  UML_VIEW_TITLES,
  VIEW_ORDER,
  VIEW_TITLE_KEYS,
  type ArchitectureViewData,
  type ViewInfo,
  type ViewNode,
} from './explorer/explorerTypes';
import { buildLocalDiagram, localizeDiagram } from './explorer/localDiagrams';
import { ExplorerNodeList } from './explorer/ExplorerNodeList';

export function ArchitectureExplorerView({ model: _model }: { model: AnalysisModel }) {
  const { t } = useTranslation();
  const [views, setViews] = useState<ViewInfo[]>([]);
  const [activeView, setActiveView] = useState<string>('landscape');
  const [viewData, setViewData] = useState<ArchitectureViewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<ViewNode | null>(null);
  const [exportFormat, setExportFormat] = useState<'mermaid' | 'plantuml'>('mermaid');
  const [exportedCode, setExportedCode] = useState<string | null>(null);
  const [showExport, setShowExport] = useState(false);
  const [drillStack, setDrillStack] = useState<string[]>([]);
  const [diagramCode, setDiagramCode] = useState<string | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const panRef = useRef({ x: 0, y: 0 });
  const zoomRef = useRef<number>(1);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [svgSize, setSvgSize] = useState<{ w: number; h: number } | null>(null);

  const fitToView = useCallback((svgW: number, svgH: number) => {
    const vp = viewportRef.current;
    if (!vp || svgW <= 0 || svgH <= 0) return;
    const vpW = vp.clientWidth || 800;
    const vpH = vp.clientHeight || 520;
    const padding = 32;
    const scaleX = (vpW - padding * 2) / svgW;
    const scaleY = (vpH - padding * 2) / svgH;
    const scale = Math.min(scaleX, scaleY, 2);
    const centeredX = (vpW - svgW * scale) / 2;
    const centeredY = (vpH - svgH * scale) / 2;
    zoomRef.current = scale;
    panRef.current = { x: centeredX, y: centeredY };
    setZoomScale(scale);
    setPan({ x: centeredX, y: centeredY });
  }, []);

  const handleDiagramRendered = useCallback(
    (w: number, h: number) => {
      setSvgSize({ w, h });
      fitToView(w, h);
    },
    [fitToView],
  );

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    setIsDragging(true);
    dragStart.current = { x: e.clientX - panRef.current.x, y: e.clientY - panRef.current.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    const newPan = { x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y };
    panRef.current = newPan;
    setPan(newPan);
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleWheel = (e: React.WheelEvent) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const factor = e.deltaY > 0 ? 0.9 : 1.1;
    const newScale = Math.min(4, Math.max(0.1, zoomRef.current * factor));
    const rect = viewportRef.current?.getBoundingClientRect();
    if (rect) {
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const newPanX = mouseX - (mouseX - panRef.current.x) * (newScale / zoomRef.current);
      const newPanY = mouseY - (mouseY - panRef.current.y) * (newScale / zoomRef.current);
      panRef.current = { x: newPanX, y: newPanY };
      setPan({ x: newPanX, y: newPanY });
    }
    zoomRef.current = newScale;
    setZoomScale(newScale);
  };

  const resetView = useCallback(() => {
    if (svgSize) {
      fitToView(svgSize.w, svgSize.h);
    } else {
      zoomRef.current = 1;
      panRef.current = { x: 0, y: 0 };
      setZoomScale(1);
      setPan({ x: 0, y: 0 });
    }
  }, [svgSize, fitToView]);

  const { projectId: routeProjectId } = useParams<{ projectId: string }>();
  const projectId = routeProjectId || '';

  useEffect(() => {
    if (inStaticMode()) {
      setViews(
        VIEW_ORDER.map((viewType) => ({
          type: viewType,
          title:
            UML_VIEW_TITLES[viewType]?.title ||
            (VIEW_TITLE_KEYS[viewType] ? t.get(VIEW_TITLE_KEYS[viewType]!) : viewType),
          description:
            UML_VIEW_TITLES[viewType]?.description || t.get('architectureExplorerView.staticGenerated'),
        })),
      );
      setActiveView('landscape');
      return;
    }
    api
      .listArchitectureViews(projectId)
      .then((res) => {
        const umlViews: ViewInfo[] = Object.entries(UML_VIEW_TITLES).map(([type, meta]) => ({
          type,
          title: meta.title,
          description: meta.description,
        }));
        const combined = [
          ...res.views,
          ...umlViews.filter((u) => !res.views.some((v) => v.type === u.type)),
        ];
        const sorted = combined.sort(
          (a, b) => VIEW_ORDER.indexOf(a.type) - VIEW_ORDER.indexOf(b.type),
        );
        setViews(sorted);
        if (sorted.length > 0 && sorted[0]) setActiveView(sorted[0].type);
      })
      .catch(() => {
        setViews(
          VIEW_ORDER.map((viewType) => ({
            type: viewType,
            title:
              UML_VIEW_TITLES[viewType]?.title ||
              (VIEW_TITLE_KEYS[viewType] ? t.get(VIEW_TITLE_KEYS[viewType]!) : viewType),
            description: UML_VIEW_TITLES[viewType]?.description || '',
          })),
        );
      });
  }, [projectId, t]);

  const loadView = useCallback(
    async (viewType: string) => {
      setLoading(true);
      setError(null);
      setSelectedNode(null);
      setExportedCode(null);
      setShowExport(false);
      setDrillStack([]);
      setDiagramCode(null);
      if (inStaticMode() || isUmlView(viewType)) {
        setViewData(buildLocalViewData(viewType, _model, t));
        setLoading(false);
        return;
      }
      try {
        const data = await api.getArchitectureView(projectId, viewType);
        setViewData(data);
      } catch (err: any) {
        if (_model && _model.entities) {
          setViewData(buildLocalViewData(viewType, _model, t));
        } else {
          setError(err.message || t.get('architectureExplorerView.errorLoad'));
          setViewData(null);
        }
      } finally {
        setLoading(false);
      }
    },
    [projectId, _model, t],
  );

  useEffect(() => {
    if (activeView) loadView(activeView);
  }, [activeView, loadView]);

  useEffect(() => {
    if (activeView) {
      setDiagramCode(null);
      setSvgSize(null);
      zoomRef.current = 1;
      panRef.current = { x: 0, y: 0 };
      setZoomScale(1);
      setPan({ x: 0, y: 0 });
      if (inStaticMode() || isUmlView(activeView) || activeView === 'landscape' || activeView === 'container') {
        setDiagramCode(buildLocalDiagram(activeView, _model, exportFormat, t));
        return;
      }
      api
        .exportArchitectureView(projectId, activeView, exportFormat)
        .then(setDiagramCode)
        .catch(() => setDiagramCode(buildLocalDiagram(activeView, _model, exportFormat, t)));
    }
  }, [activeView, exportFormat, projectId, _model, t]);

  const handleExport = async () => {
    if (!activeView) return;
    if (inStaticMode()) {
      setExportedCode(buildLocalDiagram(activeView, _model, exportFormat, t));
      setShowExport(true);
      return;
    }
    try {
      const code = await api.exportArchitectureView(projectId, activeView, exportFormat);
      setExportedCode(code);
      setShowExport(true);
    } catch (err: any) {
      setError(err.message || t.get('architectureExplorerView.errorExport'));
    }
  };

  useEffect(() => {
    if (showExport && activeView) {
      api
        .exportArchitectureView(projectId, activeView, exportFormat)
        .then(setExportedCode)
        .catch((err) => setError(err.message || t.get('architectureExplorerView.errorExport')));
    }
  }, [exportFormat, showExport, activeView, projectId, t]);

  const copyToClipboard = () => {
    if (exportedCode) navigator.clipboard.writeText(exportedCode);
  };

  const drillInto = (node: ViewNode) => {
    if (node.children && node.children.length > 0) {
      setDrillStack((prev) => [...prev, node.id]);
      setSelectedNode(node);
    }
  };

  const drillUp = () => {
    setDrillStack((prev) => {
      const next = [...prev];
      next.pop();
      return next;
    });
    setSelectedNode(null);
  };

  const visibleNodes = useMemo(() => {
    if (!viewData) return [];
    if (drillStack.length === 0) return viewData.nodes;
    const findNode = (nodes: ViewNode[], targetId: string): ViewNode | null => {
      for (const n of nodes) {
        if (n.id === targetId) return n;
        if (n.children) {
          const found = findNode(n.children, targetId);
          if (found) return found;
        }
      }
      return null;
    };
    let current = viewData.nodes;
    for (const id of drillStack) {
      const found = findNode(current, id);
      if (found && found.children && found.children.length > 0) current = found.children;
    }
    return current;
  }, [viewData, drillStack]);

  const activeTitle = VIEW_TITLE_KEYS[activeView]
    ? t.get(VIEW_TITLE_KEYS[activeView]!)
    : viewData?.title || activeView;
  const localizedDiagram = useMemo(
    () =>
      diagramCode
        ? localizeDiagram(
            diagramCode,
            projectNameOf(_model, t.get('architectureExplorerView.projectFallback')),
            t,
          )
        : null,
    [diagramCode, _model, t],
  );
  const localizedExport = useMemo(
    () =>
      exportedCode
        ? localizeDiagram(
            exportedCode,
            projectNameOf(_model, t.get('architectureExplorerView.projectFallback')),
            t,
          )
        : null,
    [exportedCode, _model, t],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.get('architectureExplorerView.eyebrow')}
        title={t.get('architectureExplorerView.title')}
        description={t.get('architectureExplorerView.description')}
        meta={
          <span className="text-xs text-[var(--muted-foreground)]">
            {projectNameOf(_model, t.get('architectureExplorerView.projectFallback'))} ·{' '}
            {t.replace(t.get('architectureExplorerView.metaViews'), { count: views.length })}
          </span>
        }
        actions={<StatusPill tone="teal">{t.get('architectureExplorerView.badge')}</StatusPill>}
      />

      <div
        className="flex w-fit max-w-full flex-wrap gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-1"
        role="tablist"
        aria-label={t.get('architectureExplorerView.tabsAria')}
      >
        {views.map((view) => (
          <button
            key={view.type}
            type="button"
            role="tab"
            aria-selected={activeView === view.type}
            onClick={() => setActiveView(view.type)}
            className="rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors"
            style={{
              background: activeView === view.type ? 'var(--surface)' : 'transparent',
              color: activeView === view.type ? 'var(--foreground)' : 'var(--muted-foreground)',
              boxShadow: activeView === view.type ? 'var(--shadow-card)' : 'none',
            }}
          >
            {VIEW_TITLE_KEYS[view.type] ? t.get(VIEW_TITLE_KEYS[view.type]!) : view.title}
          </button>
        ))}
      </div>

      {error && (
        <div
          className="rounded-xl border p-3 text-sm"
          style={{
            background: 'color-mix(in oklch, var(--coral) 10%, transparent)',
            borderColor: 'var(--coral)',
            color: 'var(--coral)',
          }}
        >
          {error}
        </div>
      )}

      {loading && (
        <PremiumCard className="p-12 text-center">
          <p className="text-sm text-[var(--muted-foreground)]">
            {t.get('architectureExplorerView.loading')}
          </p>
        </PremiumCard>
      )}

      {!loading && !viewData && !error && (
        <EmptyState
          title={t.get('architectureExplorerView.emptyTitle')}
          description={t.get('architectureExplorerView.emptyDescription')}
          icon={<Map size={20} aria-hidden="true" />}
        />
      )}

      {!loading && viewData && (
        <>
          <PremiumCard className="p-5">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-[var(--foreground)]">{activeTitle}</h2>
                <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                  {viewData.description || t.get('architectureExplorerView.fallbackDescription')}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {drillStack.length > 0 && (
                  <button
                    type="button"
                    onClick={drillUp}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1.5 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)]"
                  >
                    <ChevronLeft size={13} aria-hidden="true" />
                    {t.get('architectureExplorerView.back')}
                  </button>
                )}
                <select
                  aria-label={t.get('architectureExplorerView.exportFormatAria')}
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value as 'mermaid' | 'plantuml')}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
                >
                  <option value="mermaid">Mermaid</option>
                  <option value="plantuml">PlantUML</option>
                </select>
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--gold)] px-3 py-1.5 text-xs font-semibold text-[#07110f] transition-opacity hover:opacity-90"
                >
                  <Download size={13} aria-hidden="true" />
                  {t.get('architectureExplorerView.export')}
                </button>
              </div>
            </div>

            {exportFormat === 'mermaid' && diagramCode ? (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[var(--foreground)]">
                    {t.get('architectureExplorerView.diagramTitle')}
                  </h3>
                  <div className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1">
                    <button
                      type="button"
                      onClick={() => {
                        const newScale = Math.max(0.1, zoomRef.current / 1.25);
                        zoomRef.current = newScale;
                        setZoomScale(newScale);
                      }}
                      className="rounded px-2 py-0.5 text-[10px] font-bold text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                      title={t.get('architectureExplorerView.zoomOut')}
                      aria-label={t.get('architectureExplorerView.zoomOutAria')}
                    >
                      −
                    </button>
                    <span className="w-10 select-none text-center font-mono text-[10px] font-bold text-[var(--foreground)]">
                      {Math.round(zoomScale * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const newScale = Math.min(4, zoomRef.current * 1.25);
                        zoomRef.current = newScale;
                        setZoomScale(newScale);
                      }}
                      className="rounded px-2 py-0.5 text-[10px] font-bold text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                      title={t.get('architectureExplorerView.zoomIn')}
                      aria-label={t.get('architectureExplorerView.zoomInAria')}
                    >
                      +
                    </button>
                    <div className="mx-1 h-3 w-px bg-[var(--border)]" />
                    <button
                      type="button"
                      onClick={resetView}
                      className="rounded px-2 py-0.5 text-[10px] font-bold text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                      title={t.get('architectureExplorerView.fit')}
                    >
                      {t.get('architectureExplorerView.fit')}
                    </button>
                    <span
                      className="ml-1 select-none text-[9px] text-[var(--muted-foreground)]"
                      title={t.get('architectureExplorerView.dragHintTitle')}
                    >
                      {t.get('architectureExplorerView.dragHint')}
                    </span>
                  </div>
                </div>
                <div
                  ref={viewportRef}
                  className="rounded-lg border border-[var(--border)]"
                  style={{
                    overflow: 'hidden',
                    height: '560px',
                    position: 'relative',
                    cursor: isDragging ? 'grabbing' : 'grab',
                    userSelect: 'none',
                    background: 'var(--surface)',
                    backgroundImage:
                      'radial-gradient(circle, color-mix(in oklch, var(--border-strong) 45%, transparent) 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                  }}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  onWheel={handleWheel}
                >
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomScale})`,
                      transformOrigin: '0 0',
                      transition: isDragging ? 'none' : 'transform 0.1s ease-out',
                      willChange: 'transform',
                    }}
                  >
                    <MermaidRenderer code={localizedDiagram || diagramCode} onRenderComplete={handleDiagramRendered} exportable />
                  </div>
                  {!svgSize && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <span className="text-xs text-[var(--muted-foreground)]">
                        {t.get('architectureExplorerView.rendering')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ) : exportFormat === 'plantuml' && diagramCode ? (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
                <h3 className="mb-3 text-xs font-semibold text-[var(--foreground)]">
                  {t.get('architectureExplorerView.plantumlTitle')}
                </h3>
                <pre className="max-h-60 overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs text-[var(--foreground)]">
                  <code>{localizedDiagram || diagramCode}</code>
                </pre>
              </div>
            ) : null}


            <ExplorerNodeList
              model={_model}
              t={t}
              viewData={viewData}
              visibleNodes={visibleNodes}
              drillStack={drillStack}
              selectedNode={selectedNode}
              onDrillInto={drillInto}
            />
          </PremiumCard>

          {showExport && exportedCode && (
            <PremiumCard className="overflow-hidden p-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-2.5">
                <span className="text-xs font-semibold text-[var(--foreground)]">
                  {t.replace(t.get('architectureExplorerView.exportTitle'), {
                    format: exportFormat === 'mermaid' ? 'Mermaid' : 'PlantUML',
                  })}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowExport(false)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 text-xs text-[var(--foreground)]"
                  >
                    <X size={12} aria-hidden="true" />
                    {t.get('architectureExplorerView.close')}
                  </button>
                  <button
                    type="button"
                    onClick={copyToClipboard}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--gold)] px-2.5 py-1 text-xs font-semibold text-[#07110f]"
                  >
                    <Copy size={12} aria-hidden="true" />
                    {t.get('architectureExplorerView.copy')}
                  </button>
                </div>
              </div>
              {exportFormat === 'mermaid' && (
                <div className="border-b border-[var(--border)] p-4">
                  <MermaidRenderer code={localizedExport || exportedCode} />
                </div>
              )}
              <pre className="max-h-64 overflow-x-auto p-4 font-mono text-xs text-[var(--foreground)]">
                <code>{localizedExport || exportedCode}</code>
              </pre>
            </PremiumCard>
          )}
        </>
      )}
    </div>
  );
}
