import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Activity, ShieldAlert, Sparkles, Code, GitBranch, Cpu, Compass, Layout } from 'lucide-react';
import cytoscape from 'cytoscape';
import { useAnalysisModel } from '../hooks';
import { useDashboardStore } from '../state/dashboardStore';
import { useTranslation } from '../hooks/useTranslation';
import { PageTransition } from '../components/ui/PageTransition';
// @ts-ignore
import { MainLayout } from '../components/layout/MainLayout.jsx';
// @ts-ignore
import { NewSidebar } from '../components/layout/NewSidebar.tsx';
// @ts-ignore
import { NewTopbar } from '../components/layout/NewTopbar.tsx';

const LAYER_STYLES = {
  controller: { bg: '#dbeafe', border: '#2563eb', font: '#1e3a8a', shape: 'roundrectangle' },
  ctrl: { bg: '#dbeafe', border: '#2563eb', font: '#1e3a8a', shape: 'roundrectangle' },
  service: { bg: '#ede9fe', border: '#7c3aed', font: '#4c1d95', shape: 'roundrectangle' },
  svc: { bg: '#ede9fe', border: '#7c3aed', font: '#4c1d95', shape: 'roundrectangle' },
  repository: { bg: '#d1fae5', border: '#059669', font: '#064e3b', shape: 'barrel' },
  repo: { bg: '#d1fae5', border: '#059669', font: '#064e3b', shape: 'barrel' },
  dto: { bg: '#fef3c7', border: '#f59e0b', font: '#78350f', shape: 'ellipse' },
  db: { bg: '#fee2e2', border: '#ef4444', font: '#991b1b', shape: 'hexagon' },
  kafka: { bg: '#ffedd5', border: '#f97316', font: '#7c2d12', shape: 'diamond' },
  external: { bg: '#f1f5f9', border: '#64748b', font: '#0f172a', shape: 'octagon' },
};

export function ServiceDetailPage() {
  const { projectId = 'ecommerce-api', serviceId } = useParams<{ projectId?: string; serviceId: string }>();
  const { model, isLoading, runAnalysis, analysisStatus } = useAnalysisModel(projectId);
  const { t } = useTranslation();
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<any>(null);
  const setActiveSection = useDashboardStore((s) => s.setActiveSection);

  const [selectedMethod, setSelectedMethod] = useState<any>(null);
  const [showDepsModal, setShowDepsModal] = useState(false);
  const [showComplexityModal, setShowComplexityModal] = useState(false);
  const heatmapRef = useRef<HTMLDivElement>(null);

  // Find the selected service across all categories
  const service = useMemo(() => {
    if (!model?.entities || !serviceId) return null;
    const raw = (model.entities as unknown) as Record<string, any[]>;
    for (const key of Object.keys(raw)) {
      const items = Array.isArray(raw[key]) ? raw[key] : [];
      const found = items.find(e => e.name === serviceId);
      if (found) {
        return { ...found, _category: key };
      }
    }
    return null;
  }, [model, serviceId]);

  // Methods list using only the values the analysis model actually provides.
  // Missing metrics stay null and render as an em dash instead of an invented number.
  const methods = useMemo(() => {
    if (!service?.methods) return [];
    return service.methods.map((m: any, idx: number) => {
      const isObject = typeof m === 'object' && m !== null;
      const name = typeof m === 'string' ? m : m.name || `method_${idx}`;

      let complexity: number | null = null;
      if (isObject && m.complexity !== undefined && m.complexity !== null) {
        if (typeof m.complexity === 'object') {
          const cc = m.complexity.cyclomatic_complexity;
          complexity = Number.isFinite(Number(cc)) ? Number(cc) : null;
        } else {
          complexity = Number.isFinite(Number(m.complexity)) ? Number(m.complexity) : null;
        }
      }

      const visibility = isObject && m.visibility ? m.visibility : null;

      let loc: number | null = null;
      if (
        isObject &&
        m.source_span &&
        Number.isFinite(Number(m.source_span.start_line)) &&
        Number.isFinite(Number(m.source_span.end_line))
      ) {
        loc = Number(m.source_span.end_line) - Number(m.source_span.start_line) + 1;
      } else if (isObject && Number.isFinite(Number(m.loc))) {
        loc = Number(m.loc);
      }

      return { name, complexity, visibility, loc, raw: isObject ? m : null };
    });
  }, [service]);

  const maxComplexity = useMemo(() => {
    const known = methods
      .map((m: { complexity: number | null }) => m.complexity)
      .filter((value: number | null): value is number => value !== null);
    return known.length > 0 ? Math.max(...known) : null;
  }, [methods]);

  const complexityColor = (value: number | null) => {
    if (value === null) return 'var(--muted-foreground)';
    if (value > 8) return 'var(--coral)';
    if (value > 4) return 'var(--amber)';
    return 'var(--emerald)';
  };

  const complexityRating = (value: number | null) => {
    if (value === null) return t.get('serviceDetail.ratingUnknown');
    if (value > 8) return t.get('serviceDetail.ratingHigh');
    if (value > 4) return t.get('serviceDetail.ratingModerate');
    return t.get('serviceDetail.ratingOptimal');
  };

  // Set initial selected method
  useEffect(() => {
    if (methods.length > 0 && !selectedMethod) {
      setSelectedMethod(methods[0]);
    }
  }, [methods, selectedMethod]);

  // Calculate local neighbors graph data
  const { nodes, edges } = useMemo(() => {
    if (!model || !service) return { nodes: [], edges: [] };

    const nodesList: any[] = [];
    const edgesList: any[] = [];

    // Central node
    nodesList.push({
      data: {
        id: service.name,
        label: service.name,
        layer: service.stereotype || 'service',
        isCentral: true,
      }
    });

    const raw = (model.entities as unknown) as Record<string, any[]>;

    // Incoming nodes & edges
    for (const key of Object.keys(raw)) {
      const items = Array.isArray(raw[key]) ? raw[key] : [];
      items.forEach(e => {
        if (e.name !== service.name && e.dependencies?.includes(service.name)) {
          if (!nodesList.some(n => n.data.id === e.name)) {
            nodesList.push({
              data: {
                id: e.name,
                label: e.name,
                layer: e.stereotype || 'controller',
                isIncoming: true,
              }
            });
          }
          edgesList.push({
            data: {
              id: `edge-${e.name}-${service.name}`,
              source: e.name,
              target: service.name,
            }
          });
        }
      });
    }

    // Outgoing nodes & edges
    const deps = service.dependencies || [];
    deps.forEach((depName: string) => {
      if (depName !== service.name) {
        if (!nodesList.some(n => n.data.id === depName)) {
          let depStereotype = 'repository';
          for (const key of Object.keys(raw)) {
            const items = Array.isArray(raw[key]) ? raw[key] : [];
            const found = items.find(e => e.name === depName);
            if (found) {
              depStereotype = found.stereotype || 'service';
              break;
            }
          }

          nodesList.push({
            data: {
              id: depName,
              label: depName,
              layer: depStereotype,
              isOutgoing: true,
            }
          });
        }
        edgesList.push({
          data: {
            id: `edge-${service.name}-${depName}`,
            source: service.name,
            target: depName,
          }
        });
      }
    });

    return { nodes: nodesList, edges: edgesList };
  }, [model, service]);

  // Initialize Cytoscape neighbors graph
  useEffect(() => {
    if (!containerRef.current || nodes.length === 0) return;

    if (cyRef.current) {
      cyRef.current.destroy();
      cyRef.current = null;
    }

    // Calculate layout coordinates for center, left (incoming), right (outgoing)
    const centralNodes = nodes.filter(n => n.data.isCentral);
    const incomingNodes = nodes.filter(n => n.data.isIncoming);
    const outgoingNodes = nodes.filter(n => n.data.isOutgoing);

    const containerHeight = containerRef.current.clientHeight || 300;
    const centerY = containerHeight / 2;

    const elements = [
      ...centralNodes.map(n => ({ ...n, position: { x: 300, y: centerY } })),
      ...incomingNodes.map((n, i) => {
        const step = incomingNodes.length > 1 ? (containerHeight - 80) / (incomingNodes.length - 1) : 0;
        const y = incomingNodes.length > 1 ? 40 + i * step : centerY;
        return { ...n, position: { x: 100, y } };
      }),
      ...outgoingNodes.map((n, i) => {
        const step = outgoingNodes.length > 1 ? (containerHeight - 80) / (outgoingNodes.length - 1) : 0;
        const y = outgoingNodes.length > 1 ? 40 + i * step : centerY;
        return { ...n, position: { x: 500, y } };
      }),
      ...edges
    ];

    cyRef.current = cytoscape({
      container: containerRef.current,
      elements: elements,
      style: [
        {
          selector: 'node',
          style: {
            'label': 'data(label)',
            'text-valign': 'center',
            'text-halign': 'center',
            'font-size': '10px',
            'font-family': 'ui-monospace, monospace',
            'font-weight': 'bold',
            'width': '100px',
            'height': '35px',
            'padding': '6px',
            'background-color': (ele: any) => {
              const layer = ele.data('layer') as keyof typeof LAYER_STYLES;
              return LAYER_STYLES[layer]?.bg || '#f1f5f9';
            },
            'border-width': (ele: any) => ele.data('isCentral') ? '3px' : '1.5px',
            'border-color': (ele: any) => {
              if (ele.data('isCentral')) return 'var(--violet)';
              const layer = ele.data('layer') as keyof typeof LAYER_STYLES;
              return LAYER_STYLES[layer]?.border || '#64748b';
            },
            'color': (ele: any) => {
              const layer = ele.data('layer') as keyof typeof LAYER_STYLES;
              return LAYER_STYLES[layer]?.font || '#0f172a';
            },
            'shape': 'roundrectangle',
          }
        },
        {
          selector: 'edge',
          style: {
            'width': 2,
            'line-color': '#94a3b8',
            'target-arrow-shape': 'triangle',
            'target-arrow-color': '#94a3b8',
            'curve-style': 'bezier',
          }
        }
      ],
      layout: { name: 'preset' },
      userZoomingEnabled: false,
      userPanningEnabled: false,
      boxSelectionEnabled: false,
    });

    return () => {
      if (cyRef.current) {
        cyRef.current.destroy();
        cyRef.current = null;
      }
    };
  }, [nodes, edges]);

  const sidebar = (
    <NewSidebar model={model || undefined} showHeader={false} />
  );

  const topbar = (
    <NewTopbar
      git={(model as any)?.git}
      model={model || undefined}
      onRunAnalysis={runAnalysis}
      analysisStatus={analysisStatus}
    />
  );

  if (isLoading) {
    return (
      <MainLayout
        topbar={topbar}
        sidebar={sidebar}
        main={
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-[var(--violet)] border-t-transparent"></div>
          </div>
        }
        panel={null}
        panelOpen={false}
        onPanelClose={() => {}}
      />
    );
  }

  if (!service) {
    return (
      <MainLayout
        topbar={topbar}
        sidebar={sidebar}
        main={
          <div className="p-8 text-center space-y-4">
            <p className="text-sm text-[var(--muted-foreground)]">{t.get('serviceDetail.serviceNotFound')}</p>
            <button
              onClick={() => navigate(`/project/${projectId}`)}
              className="px-4 py-2 bg-[var(--violet-solid)] text-white rounded-lg text-xs font-semibold"
            >
              {t.get('serviceDetail.backToDashboard')}
            </button>
          </div>
        }
        panel={null}
        panelOpen={false}
        onPanelClose={() => {}}
      />
    );
  }

  const goBack = () => {
    setActiveSection('services');
    navigate(`/project/${projectId}`);
  };

  const coupling = service.coupling_metrics;
  const cohesionLevel = service.cohesion_metrics?.cohesion_level;
  const primaryIntent = service.method_summary?.primary_intent;
  const overviewText = service.summary || service.auto_description || null;

  const mainContent = (
    <PageTransition>
      <div className="px-3 sm:px-6 md:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8 w-full max-w-none min-w-0 text-[var(--foreground)]">
        {/* Navigation / Header */}
        <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-3">
            <button
              onClick={goBack}
              aria-label={t.get('serviceDetail.backToDashboard')}
              className="p-1.5 rounded-lg border hover:bg-[var(--surface-muted)] transition-colors"
              style={{ borderColor: 'var(--border)' }}
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold">{service.name}</h1>
                <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[var(--violet-solid)] text-white">
                  {service.stereotype || service._category || t.get('serviceDetail.component')}
                </span>
              </div>
              <p className="text-xs text-[var(--muted-foreground)] mt-0.5">
                {t.get('serviceDetail.file')}:{' '}
                <code className="font-mono">
                  {service.file_path || service.file || t.get('serviceDetail.noData')}
                </code>
              </p>
            </div>
          </div>
        </div>

        {/* Top Grid: Metrics & Cytoscape Graph */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Metrics & Service overview */}
          <div className="lg:col-span-5 space-y-6 flex flex-col justify-between">
            <div className="grid grid-cols-3 gap-3">
              <button
                onClick={() => heatmapRef.current?.scrollIntoView({ behavior: 'smooth' })}
                className="p-4 rounded-xl border text-left transition-all hover:scale-[1.02] hover:bg-[var(--surface-muted)] cursor-pointer"
                style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-card)' }}
              >
                <Activity className="text-[var(--sky)] mb-2" size={18} />
                <p className="text-2xl font-bold tabular-nums">{methods.length}</p>
                <p className="text-[10px] uppercase font-bold text-[var(--muted-foreground)]">
                  {t.get('serviceDetail.methods')}
                </p>
              </button>
              <button
                onClick={() => setShowDepsModal(true)}
                className="p-4 rounded-xl border text-left transition-all hover:scale-[1.02] hover:bg-[var(--surface-muted)] cursor-pointer"
                style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-card)' }}
              >
                <GitBranch className="text-[var(--teal)] mb-2" size={18} />
                <p className="text-2xl font-bold tabular-nums">{service.dependencies?.length || 0}</p>
                <p className="text-[10px] uppercase font-bold text-[var(--muted-foreground)]">
                  {t.get('serviceDetail.outboundDeps')}
                </p>
              </button>
              <button
                onClick={() => setShowComplexityModal(true)}
                className="p-4 rounded-xl border text-left transition-all hover:scale-[1.02] hover:bg-[var(--surface-muted)] cursor-pointer"
                style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-card)' }}
              >
                <Cpu className="text-[var(--violet)] mb-2" size={18} />
                <p className="text-2xl font-bold tabular-nums">
                  {maxComplexity === null ? t.get('serviceDetail.noData') : maxComplexity}
                </p>
                <p className="text-[10px] uppercase font-bold text-[var(--muted-foreground)]">
                  {t.get('serviceDetail.complexity')}
                </p>
              </button>
            </div>

            {/* Real service overview */}
            <div
              className="p-5 rounded-xl border flex-1 mt-4 space-y-4"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-card)' }}
            >
              <div className="flex items-center gap-2 text-[var(--violet)] font-bold text-xs">
                <Sparkles size={16} />
                <span>{t.get('serviceDetail.overviewTitle')}</span>
              </div>
              <div className="space-y-3 text-xs leading-relaxed">
                {overviewText ? (
                  <p>{overviewText}</p>
                ) : (
                  <p className="text-[var(--muted-foreground)]">{t.get('serviceDetail.overviewEmpty')}</p>
                )}
                {service.responsibility && (
                  <div className="p-3 rounded-lg bg-[var(--surface-muted)] border" style={{ borderColor: 'var(--border)' }}>
                    <p className="font-semibold text-[var(--foreground)] mb-1">
                      {t.get('serviceDetail.responsibility')}
                    </p>
                    <span className="text-[var(--muted-foreground)]">{service.responsibility}</span>
                  </div>
                )}
                {(coupling || cohesionLevel || primaryIntent) && (
                  <div className="grid grid-cols-2 gap-2">
                    {coupling && Number.isFinite(Number(coupling.fan_in)) && (
                      <div className="p-2.5 rounded-lg bg-[var(--surface-muted)] border" style={{ borderColor: 'var(--border)' }}>
                        <p className="text-[9px] uppercase font-bold text-[var(--muted-foreground)]">
                          {t.get('serviceDetail.fanIn')}
                        </p>
                        <p className="text-sm font-bold tabular-nums">{coupling.fan_in}</p>
                      </div>
                    )}
                    {coupling && Number.isFinite(Number(coupling.fan_out)) && (
                      <div className="p-2.5 rounded-lg bg-[var(--surface-muted)] border" style={{ borderColor: 'var(--border)' }}>
                        <p className="text-[9px] uppercase font-bold text-[var(--muted-foreground)]">
                          {t.get('serviceDetail.fanOut')}
                        </p>
                        <p className="text-sm font-bold tabular-nums">{coupling.fan_out}</p>
                      </div>
                    )}
                    {cohesionLevel && (
                      <div className="p-2.5 rounded-lg bg-[var(--surface-muted)] border" style={{ borderColor: 'var(--border)' }}>
                        <p className="text-[9px] uppercase font-bold text-[var(--muted-foreground)]">
                          {t.get('serviceDetail.cohesion')}
                        </p>
                        <p className="text-sm font-bold capitalize">{cohesionLevel}</p>
                      </div>
                    )}
                    {primaryIntent && (
                      <div className="p-2.5 rounded-lg bg-[var(--surface-muted)] border" style={{ borderColor: 'var(--border)' }}>
                        <p className="text-[9px] uppercase font-bold text-[var(--muted-foreground)]">
                          {t.get('serviceDetail.primaryIntent')}
                        </p>
                        <p className="text-sm font-bold">{primaryIntent}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Local Cytoscape Neighbors Diagram */}
          <div
            className="lg:col-span-7 rounded-xl border p-5 flex flex-col justify-between"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-card)' }}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--muted-foreground)] flex items-center gap-1.5">
                  <Compass size={14} /> {t.get('serviceDetail.neighborsTitle')}
                </h3>
                <span className="text-[10px] text-[var(--muted-foreground)] font-mono">
                  {t.get('serviceDetail.interactiveView')}
                </span>
              </div>
            </div>
            <div ref={containerRef} className="h-64 w-full bg-[var(--surface-muted)] rounded-lg relative overflow-hidden" />
          </div>
        </div>

        {/* Bottom Grid: Heatmap & Selected Method Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Method Complexity Heatmap Grid */}
          <div
            ref={heatmapRef}
            className="lg:col-span-7 rounded-xl border p-5 space-y-4"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-card)' }}
          >
            <div>
              <h3 className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--muted-foreground)] flex items-center gap-1.5">
                <Layout size={14} /> {t.get('serviceDetail.heatmapTitle')}
              </h3>
              <p className="text-[10px] text-[var(--muted-foreground)] mt-1">
                {t.get('serviceDetail.heatmapHint')}
              </p>
            </div>

            {/* Heatmap Layout */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {methods.map((method: any, idx: number) => {
                const color = complexityColor(method.complexity);
                const bg =
                  method.complexity === null
                    ? 'var(--surface-muted)'
                    : method.complexity > 8
                      ? 'rgba(239, 68, 68, 0.08)'
                      : method.complexity > 4
                        ? 'rgba(245, 158, 11, 0.08)'
                        : 'rgba(16, 185, 129, 0.08)';
                const isSelected = selectedMethod?.name === method.name;

                return (
                  <button
                    key={idx}
                    onClick={() => setSelectedMethod(method)}
                    className="p-3 rounded-lg border text-left flex flex-col justify-between transition-all hover:scale-[1.02]"
                    style={{
                      background: isSelected ? 'var(--surface-muted)' : bg,
                      borderColor: isSelected ? 'var(--violet)' : `color-mix(in oklch, ${color} 30%, transparent)`,
                      boxShadow: isSelected ? '0 0 0 1px var(--violet)' : 'none',
                    }}
                  >
                    <span className="font-mono text-xs truncate w-full text-[var(--foreground)] font-semibold mb-2">
                      {method.name}
                    </span>
                    <div className="flex items-center justify-between w-full">
                      <span className="text-[9px] uppercase font-bold text-[var(--muted-foreground)]">
                        {t.get('serviceDetail.cc')}
                      </span>
                      <span className="text-[10px] font-bold font-mono" style={{ color }}>
                        {method.complexity === null ? t.get('serviceDetail.noData') : method.complexity}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Method Detail card */}
          <div
            className="lg:col-span-5 rounded-xl border p-5 flex flex-col justify-between"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-card)' }}
          >
            {selectedMethod ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--muted-foreground)] flex items-center gap-1.5">
                    <Code size={14} /> {t.get('serviceDetail.methodAnalysis')}
                  </h3>
                  <span className="text-[10px] font-mono font-bold uppercase px-1.5 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--muted-foreground)]">
                    {selectedMethod.visibility || t.get('serviceDetail.noData')}
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-mono font-bold break-all text-[var(--foreground)]">{selectedMethod.name}</h4>
                  <p className="text-[10px] text-[var(--muted-foreground)] mt-0.5">
                    {t.replace(t.get('serviceDetail.complexityRating'), {
                      rating: complexityRating(selectedMethod.complexity),
                    })}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-lg bg-[var(--surface-muted)] border" style={{ borderColor: 'var(--border)' }}>
                    <p className="text-lg font-bold font-mono tabular-nums">
                      {selectedMethod.complexity === null ? t.get('serviceDetail.noData') : selectedMethod.complexity}
                    </p>
                    <p className="text-[9px] uppercase font-bold text-[var(--muted-foreground)]">
                      {t.get('serviceDetail.cyclomaticComplexity')}
                    </p>
                  </div>
                  <div className="p-3 rounded-lg bg-[var(--surface-muted)] border" style={{ borderColor: 'var(--border)' }}>
                    <p className="text-lg font-bold font-mono tabular-nums">
                      {selectedMethod.loc === null ? t.get('serviceDetail.noData') : selectedMethod.loc}
                    </p>
                    <p className="text-[9px] uppercase font-bold text-[var(--muted-foreground)]">
                      {t.get('serviceDetail.linesOfCode')}
                    </p>
                  </div>
                </div>

                {selectedMethod.raw?.description?.summary && (
                  <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                    {selectedMethod.raw.description.summary}
                  </p>
                )}

                <div className="space-y-2 pt-2">
                  <span className="text-[10px] uppercase font-bold text-[var(--muted-foreground)]">
                    {t.get('serviceDetail.sourceTitle')}
                  </span>
                  <div className="rounded-lg border p-3 bg-[var(--surface-muted)] border-[var(--border)] text-xs leading-relaxed text-[var(--muted-foreground)]">
                    {t.get('serviceDetail.sourceNotEmbedded')}
                    {selectedMethod.raw?.source_span && (
                      <p className="mt-2 font-mono text-[10px]">
                        L{selectedMethod.raw.source_span.start_line}–L{selectedMethod.raw.source_span.end_line}
                      </p>
                    )}
                  </div>
                </div>

                {selectedMethod.complexity !== null && selectedMethod.complexity > 8 && (
                  <div className="p-3 rounded-lg bg-red-500/5 border border-red-500/10 flex items-start gap-2 text-xs">
                    <ShieldAlert size={14} className="text-[var(--coral)] mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-semibold text-[var(--foreground)]">
                        {t.get('serviceDetail.highComplexityAlert')}
                      </span>{' '}
                      {t.get('serviceDetail.highComplexityAdvice')}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-[var(--muted-foreground)]">
                {t.get('serviceDetail.selectMethod')}
              </div>
            )}
          </div>
        </div>

        {/* Outbound Deps Modal */}
        {showDepsModal && (
          <div
            onClick={() => setShowDepsModal(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in duration-200 text-left"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
            >
              <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-2">
                  <GitBranch className="text-[var(--teal)]" size={18} />
                  <h3 className="text-sm font-bold uppercase tracking-wider">
                    {t.get('serviceDetail.outboundDepsTitle')}
                  </h3>
                </div>
                <button
                  onClick={() => setShowDepsModal(false)}
                  aria-label={t.get('serviceDetail.close')}
                  className="text-xs font-bold px-2.5 py-1 rounded bg-[var(--surface-muted)] hover:bg-[var(--border)] transition-colors"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-3 text-xs leading-relaxed">
                <p>{t.get('serviceDetail.outboundDepsWhat')}</p>
                <p>{t.get('serviceDetail.outboundDepsRisk')}</p>

                <div className="pt-2">
                  <p className="font-bold mb-2 uppercase tracking-wide text-[10px] text-[var(--muted-foreground)]">
                    {t.replace(t.get('serviceDetail.outboundDepsList'), {
                      count: service.dependencies?.length || 0,
                    })}
                  </p>
                  {service.dependencies && service.dependencies.length > 0 ? (
                    <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto">
                      {service.dependencies.map((dep: string, i: number) => (
                        <div key={i} className="flex items-center gap-2 rounded-lg p-2 bg-[var(--surface-muted)] border" style={{ borderColor: 'var(--border)' }}>
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--teal)]" />
                          <span className="font-mono text-xs truncate">{dep}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="italic text-[var(--muted-foreground)]">{t.get('serviceDetail.outboundDepsEmpty')}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Complexity Modal */}
        {showComplexityModal && (
          <div
            onClick={() => setShowComplexityModal(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 text-left"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-2xl border p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in duration-200"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
            >
              <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-2">
                  <Cpu className="text-[var(--violet)]" size={18} />
                  <h3 className="text-sm font-bold uppercase tracking-wider">
                    {t.get('serviceDetail.complexityTitle')}
                  </h3>
                </div>
                <button
                  onClick={() => setShowComplexityModal(false)}
                  aria-label={t.get('serviceDetail.close')}
                  className="text-xs font-bold px-2.5 py-1 rounded bg-[var(--surface-muted)] hover:bg-[var(--border)] transition-colors"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-3 text-xs leading-relaxed">
                <p>{t.get('serviceDetail.complexityWhat')}</p>
                <p>{t.get('serviceDetail.complexityHow')}</p>

                <div className="grid grid-cols-3 gap-2 p-2.5 rounded-lg bg-[var(--surface-muted)] border text-center" style={{ borderColor: 'var(--border)' }}>
                  <div>
                    <span className="font-bold text-[var(--emerald)] text-sm">1 - 4</span>
                    <p className="text-[9px] uppercase font-bold text-[var(--muted-foreground)]">
                      {t.get('serviceDetail.optimal')}
                    </p>
                  </div>
                  <div>
                    <span className="font-bold text-[var(--amber)] text-sm">5 - 8</span>
                    <p className="text-[9px] uppercase font-bold text-[var(--muted-foreground)]">
                      {t.get('serviceDetail.moderate')}
                    </p>
                  </div>
                  <div>
                    <span className="font-bold text-[var(--coral)] text-sm">9+</span>
                    <p className="text-[9px] uppercase font-bold text-[var(--muted-foreground)]">
                      {t.get('serviceDetail.critical')}
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <p className="font-bold mb-2 uppercase tracking-wide text-[10px] text-[var(--muted-foreground)]">
                    {t.get('serviceDetail.methodSummary')}
                  </p>
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {methods.map((m: any, i: number) => (
                      <div key={i} className="flex justify-between items-center rounded-lg p-2 bg-[var(--surface-muted)] border" style={{ borderColor: 'var(--border)' }}>
                        <span className="font-mono text-xs truncate">{m.name}</span>
                        <span className="font-bold font-mono text-xs" style={{ color: complexityColor(m.complexity) }}>
                          {t.get('serviceDetail.cc')}: {m.complexity === null ? t.get('serviceDetail.noData') : m.complexity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  );

  return (
    <MainLayout
      topbar={topbar}
      sidebar={sidebar}
      main={mainContent}
      panel={null}
      panelOpen={false}
      onPanelClose={() => {}}
    />
  );
}
