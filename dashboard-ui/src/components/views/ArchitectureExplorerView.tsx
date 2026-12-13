import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { PageHeader, PremiumCard, StatusPill } from '@/components/premium';
import { useTranslation } from '@/hooks/useTranslation';
import { api } from '@/lib/api';
import type { AnalysisModel } from '@/types';
import {
  buildLocalViewData,
  inStaticMode,
  isUmlView,
  projectNameOf,
  UML_VIEW_TITLES,
  VIEW_ORDER,
  VIEW_TITLE_KEYS,
  type ArchitectureViewData,
  type ViewInfo,
  type ViewNode,
} from './explorer/explorerTypes';
import { buildLocalDiagram, localizeDiagram } from './explorer/localDiagrams';
import { ExplorerNodeList } from './explorer/ExplorerNodeList';
import {
  DiagramHeader,
  DiagramViewport,
  ExplorerStatus,
  ExportPreview,
  PlantUmlBlock,
  ViewTabs,
} from './explorer/Panels';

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

      <ViewTabs t={t} views={views} activeView={activeView} onSelect={setActiveView} />

      <ExplorerStatus t={t} error={error} loading={loading} hasData={!!viewData} />

      {!loading && viewData && (
        <>
          <PremiumCard className="p-5">
            <DiagramHeader
              t={t}
              title={activeTitle}
              description={viewData.description || t.get('architectureExplorerView.fallbackDescription')}
              canGoBack={drillStack.length > 0}
              onBack={drillUp}
              exportFormat={exportFormat}
              onExportFormatChange={setExportFormat}
              onExport={() => void handleExport()}
            />

            {exportFormat === 'mermaid' && diagramCode ? (
              <DiagramViewport
                t={t}
                code={localizedDiagram || diagramCode}
                zoomScale={zoomScale}
                pan={pan}
                isDragging={isDragging}
                hasSvgSize={!!svgSize}
                viewportRef={viewportRef}
                onZoomOut={() => {
                  const newScale = Math.max(0.1, zoomRef.current / 1.25);
                  zoomRef.current = newScale;
                  setZoomScale(newScale);
                }}
                onZoomIn={() => {
                  const newScale = Math.min(4, zoomRef.current * 1.25);
                  zoomRef.current = newScale;
                  setZoomScale(newScale);
                }}
                onReset={resetView}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onWheel={handleWheel}
                onRendered={handleDiagramRendered}
              />
            ) : exportFormat === 'plantuml' && diagramCode ? (
              <PlantUmlBlock t={t} code={localizedDiagram || diagramCode} />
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
            <ExportPreview
              t={t}
              format={exportFormat}
              code={localizedExport || exportedCode}
              onClose={() => setShowExport(false)}
              onCopy={copyToClipboard}
            />
          )}
        </>
      )}
    </div>
  );
}
