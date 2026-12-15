import { useState, useEffect, useMemo, useRef, lazy, Suspense } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Entity } from '@/types';
import { MainLayout } from '../components/layout/MainLayout';
import { NewSidebar } from '../components/layout/NewSidebar.tsx';
import { NewTopbar } from '../components/layout/NewTopbar.tsx';
import { EntityDetailsPanel } from '../components/panels/EntityDetailsPanel';
import { OverviewDashboard } from '../components/views/OverviewDashboard.tsx';
import { ClassesView } from '../components/views/ClassesView.tsx';
import { RisksView } from '../components/views/RisksView.tsx';
import { useAnalysisModel } from '../hooks';
import { useViewState } from '../hooks/useViewState';
import { ViewFiltersProvider } from '../hooks/useViewFilters';
import { useDashboardStore } from '../state/dashboardStore';
import { useSearchStore } from '../state/searchStore';
import { useTranslation } from '../hooks/useTranslation';
import { PageTransition } from '../components/ui/PageTransition.tsx';
import { KeyboardShortcutsDialog } from '../components/panels/KeyboardShortcutsDialog';
import { EmptyState, ErrorState, LoadingState, RouteErrorBoundary } from '../components/shared/RouteState';

const ArchitectureView = lazy(() => import('../components/views/ArchitectureView.tsx').then((m) => ({ default: m.ArchitectureView })));
const ReportsView = lazy(() => import('../components/views/ReportsView.tsx').then((m) => ({ default: m.ReportsView })));
const TimelineView = lazy(() => import('../components/views/TimelineView.tsx').then((m) => ({ default: m.TimelineView })));
const ExportView = lazy(() => import('../components/views/ExportView.tsx').then((m) => ({ default: m.ExportView })));
const ServicesView = lazy(() => import('../components/views/ServicesView.tsx').then((m) => ({ default: m.ServicesView })));
const ComplianceView = lazy(() => import('../components/views/ComplianceView.tsx').then((m) => ({ default: m.ComplianceView })));
const AIInsightsView = lazy(() => import('../components/views/AIInsightsView.tsx').then((m) => ({ default: m.AIInsightsView })));
const SettingsView = lazy(() => import('../components/views/SettingsView.tsx').then((m) => ({ default: m.SettingsView })));
const CompareView = lazy(() => import('../components/views/CompareView.tsx').then((m) => ({ default: m.CompareView })));
const ApplicationsView = lazy(() => import('../components/views/ApplicationsView.tsx').then((m) => ({ default: m.ApplicationsView })));
const InfrastructureView = lazy(() => import('../components/views/InfrastructureView.tsx').then((m) => ({ default: m.InfrastructureView })));
const TopologyView = lazy(() => import('../components/views/TopologyView.tsx').then((m) => ({ default: m.TopologyView })));
const ArchitectureExplorerView = lazy(() => import('../components/views/ArchitectureExplorerView.tsx').then((m) => ({ default: m.ArchitectureExplorerView })));
const IntegrationsView = lazy(() => import('../components/views/IntegrationsView.tsx').then((m) => ({ default: m.IntegrationsView })));

function readDimensionScore(value: unknown, fallback = 0): number {
  if (typeof value === 'number') return value;
  if (value && typeof value === 'object' && 'score' in value) {
    const score = (value as { score?: unknown }).score;
    if (typeof score === 'number') return score;
  }
  return fallback;
}

export default function ProjectDashboard() {
  const params = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const projectId = params.projectId || 'ecommerce-api';
  const snapshotId = params.snapshotId || 'latest';
  const section = params['*'] || 'overview';

  const { model, isLoading, error, runAnalysis, analysisStatus, progress, reload } = useAnalysisModel(projectId);
  const [loadTimedOut, setLoadTimedOut] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setLoadTimedOut(false);
      return;
    }
    const timer = window.setTimeout(() => setLoadTimedOut(true), 15000);
    return () => window.clearTimeout(timer);
  }, [isLoading, projectId]);
  const setSearchModel = useSearchStore((s) => s.setModel);
  const [activeTab, setActiveTab] = useState(section);
  const { state: viewState, setViewState } = useViewState();
  const [selectedEntity, setSelectedEntity] = useState<Entity | null>(null);

  // PROD-06: deep links — `?finding=Entity` / `?finding=Entity:42` open the
  // entity (and honour `?tab=` for the detail panel). Entity names cannot
  // contain ':', so the optional suffix is unambiguous.
  const findingTarget = useMemo(() => {
    const raw = viewState.finding || '';
    if (!raw) return null;
    const separator = raw.lastIndexOf(':');
    if (separator > 0) {
      const line = Number(raw.slice(separator + 1));
      if (Number.isInteger(line) && line > 0) {
        return { entityName: raw.slice(0, separator), line };
      }
    }
    return { entityName: raw, line: null as number | null };
  }, [viewState.finding]);

  useEffect(() => {
    const targetName = findingTarget?.entityName || viewState.entity;
    if (!model || !targetName) return;
    if (selectedEntity && selectedEntity.name === targetName) {
      return;
    }
    const universalClasses = (model as { universal?: { classes?: Entity[] } }).universal?.classes || [];
    const allClasses = [
      ...universalClasses,
      ...(model.entities?.controllers || []),
      ...(model.entities?.services || []),
      ...(model.entities?.repositories || []),
      ...(model.entities?.dtos || []),
    ] as Entity[];
    const found = allClasses.find((c) => c.name === targetName);
    if (found) setSelectedEntity(found);
  }, [model, viewState.entity, findingTarget, selectedEntity]);

  useEffect(() => {
    const nextEntity = selectedEntity ? selectedEntity.name : '';
    if (nextEntity !== viewState.entity) {
      setViewState({ entity: nextEntity });
    }
  }, [selectedEntity, viewState.entity, setViewState]);

  useEffect(() => {
    setSearchModel(model ?? null);
    return () => setSearchModel(null);
  }, [model, setSearchModel]);

  const storeActiveSection = useDashboardStore((s) => s.activeSection);
  const setActiveSection = useDashboardStore((s) => s.setActiveSection);
  const storeSelectedComponent = useDashboardStore((s) => s.selectedComponent);
  const setStoreSelectedComponent = useDashboardStore((s) => s.setSelectedComponent);
  const showImportModal = useDashboardStore((s) => s.showImportModal);
  const setShowImportModal = useDashboardStore((s) => s.setShowImportModal);

  const lastSyncedSection = useRef(section);

  useEffect(() => {
    if (section) {
      setActiveTab(section);
      setActiveSection(section);
      lastSyncedSection.current = section;
    }
  }, [section, setActiveSection]);

  useEffect(() => {
    if (storeActiveSection && storeActiveSection !== lastSyncedSection.current) {
      lastSyncedSection.current = storeActiveSection;
      navigate(`/project/${projectId}/snapshot/${snapshotId}/${storeActiveSection}`);
    }
  }, [storeActiveSection, navigate, projectId, snapshotId]);

  useEffect(() => {
    if (storeSelectedComponent !== selectedEntity) {
      setSelectedEntity(storeSelectedComponent);
    }
  }, [storeSelectedComponent, selectedEntity]);

  useEffect(() => {
    if (selectedEntity !== storeSelectedComponent) {
      setStoreSelectedComponent(selectedEntity);
    }
  }, [selectedEntity, storeSelectedComponent, setStoreSelectedComponent]);

  const sidebar = <NewSidebar model={model ?? undefined} showHeader={false} />;

  const gitInfo = (model as { git?: Record<string, unknown> } | null)?.git;
  const topbar = (
    <NewTopbar
      git={gitInfo}
      model={model ?? undefined}
      onRunAnalysis={runAnalysis}
      analysisStatus={analysisStatus}
      analysisProgress={progress}
    />
  );

  if (error || loadTimedOut) {
    return (
      <MainLayout
        topbar={topbar}
        sidebar={sidebar}
        main={
          <div className="mx-auto max-w-2xl px-4 py-12">
            <ErrorState
              title={loadTimedOut ? t.get('routeState.timeoutTitle') : t.get('routeState.errorTitle')}
              message={loadTimedOut ? t.get('routeState.timeoutDescription') : (error?.message || t.get('routeState.errorDescription'))}
              onRetry={() => {
                setLoadTimedOut(false);
                reload();
              }}
            />
          </div>
        }
        panel={null}
        panelOpen={false}
        onPanelClose={() => {}}
      />
    );
  }

  if (!isLoading && !model) {
    return (
      <MainLayout
        topbar={topbar}
        sidebar={sidebar}
        main={
          <div className="mx-auto max-w-2xl px-4 py-12">
            <EmptyState
              unknownLabel={t.get('routeState.unknownValue')}
              action={
                <button
                  type="button"
                  onClick={runAnalysis}
                  className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                  style={{ background: 'var(--primary)' }}
                >
                  {t.get('routeState.retry')}
                </button>
              }
            />
          </div>
        }
        panel={null}
        panelOpen={false}
        onPanelClose={() => {}}
      />
    );
  }

  if (isLoading || !model) {
    const loadingMain = (
      <div
        className="w-full min-w-0 space-y-6 px-3 py-5 sm:px-6 sm:py-8"
        role="status"
        aria-live="polite"
      >
        <div className="space-y-2">
          <div className="skeleton h-3 w-32" />
          <div className="skeleton h-9 w-72 max-w-full" />
          <div className="skeleton h-3 w-96 max-w-full" />
        </div>
        <div className="grid grid-cols-12 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="skeleton col-span-12 h-28 md:col-span-6 lg:col-span-4 xl:col-span-2"
            />
          ))}
        </div>
        <div className="grid grid-cols-12 gap-4">
          <div className="skeleton col-span-12 h-96 lg:col-span-8" />
          <div className="skeleton col-span-12 h-96 lg:col-span-4" />
        </div>
        <span className="sr-only">{t.get('projectDashboard.loadingAnalysis')}</span>
      </div>
    );

    return (
      <MainLayout
        topbar={topbar}
        sidebar={sidebar}
        main={loadingMain}
        panel={null}
        panelOpen={false}
        onPanelClose={() => {}}
      />
    );
  }

  const dims = model.architecture_analysis?.score?.dimensions;
  const legacyDims = model.summary?.archScore?.dimensions;
  const summary = {
    projectName: model.project_name || t.get('projectDashboard.projectFallback'),
    score: {
      overall: Math.round(
        model.architecture_analysis?.score?.overall || model.summary?.archScore?.overall || 0,
      ),
      grade: (['A', 'B', 'C', 'D', 'F'].includes(model.architecture_analysis?.score?.grade || '')
        ? model.architecture_analysis?.score?.grade
        : 'C') as 'A' | 'B' | 'C' | 'D' | 'F',
      dimensions: {
        complexity: Math.round(
          readDimensionScore(dims?.complexity, readDimensionScore(legacyDims?.complexity, 0)),
        ),
        coupling: Math.round(
          readDimensionScore(dims?.coupling, readDimensionScore(legacyDims?.coupling, 0)),
        ),
        maintainability: Math.round(
          readDimensionScore(
            dims?.maintainability,
            readDimensionScore(
              dims?.cohesion,
              readDimensionScore(legacyDims?.maintainability, 0),
            ),
          ),
        ),
        hotspots: Math.round(
          readDimensionScore(dims?.hotspots, readDimensionScore(legacyDims?.hotspots, 0)),
        ),
        criticalRisks: Math.round(
          readDimensionScore(
            dims?.criticalRisks,
            readDimensionScore(legacyDims?.criticalRisks, 0),
          ),
        ),
      },
    },
    graph: {
      nodeTotal: 0,
      edgeTotal: 0,
      density: 0,
      cycleCount: 0,
      nodes: [],
      edges: [],
      hotspots: [],
    },
    smells: {
      total_smells: 0,
      by_severity: { critical: 0, high: 0, medium: 0, low: 0, info: 0 },
      by_type: {
        god_class: 0,
        fat_controller: 0,
        fat_service: 0,
        long_method: 0,
        cyclic_dependency: 0,
        layer_violation: 0,
        tight_coupling: 0,
        data_class: 0,
        feature_envy: 0,
        lazy_class: 0,
      },
      allDetected: [],
    },
    insights: [],
  };

  const main = (
    <ViewFiltersProvider>
    <div className="px-3 sm:px-6 md:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8 w-full max-w-none min-w-0">
      {activeTab === 'overview' && (
        <PageTransition key="overview">
          <OverviewDashboard model={model} summary={summary} />
        </PageTransition>
      )}
      {activeTab === 'architecture' && (
        <PageTransition key="architecture">
          <ArchitectureView model={model} />
        </PageTransition>
      )}
      {activeTab === 'applications' && (
        <PageTransition key="applications">
          <ApplicationsView model={model} />
        </PageTransition>
      )}
      {activeTab === 'infrastructure' && (
        <PageTransition key="infrastructure">
          <InfrastructureView model={model} />
        </PageTransition>
      )}
      {activeTab === 'topology' && (
        <PageTransition key="topology">
          <TopologyView model={model} />
        </PageTransition>
      )}
      {activeTab === 'architecture-explorer' && (
        <PageTransition key="architecture-explorer">
          <ArchitectureExplorerView model={model} />
        </PageTransition>
      )}
      {activeTab === 'services' && (
        <PageTransition key="services">
          <ServicesView model={model} />
        </PageTransition>
      )}
      {activeTab === 'classes' && (
        <PageTransition key="classes">
          <ClassesView model={model} projectId={projectId} onSelectEntity={setSelectedEntity} />
        </PageTransition>
      )}
      {activeTab === 'risks' && (
        <PageTransition key="risks">
          <RisksView model={model} />
        </PageTransition>
      )}
      {activeTab === 'compliance' && (
        <PageTransition key="compliance">
          <ComplianceView model={model} />
        </PageTransition>
      )}
      {activeTab === 'ai-insights' && (
        <PageTransition key="ai-insights">
          <AIInsightsView
            model={model}
            onRunAnalysis={runAnalysis}
            analysisStatus={analysisStatus}
          />
        </PageTransition>
      )}
      {activeTab === 'reports' && (
        <PageTransition key="reports">
          <ReportsView model={model} />
        </PageTransition>
      )}
      {activeTab === 'timeline' && (
        <PageTransition key="timeline">
          <TimelineView model={model} />
        </PageTransition>
      )}
      {activeTab === 'compare' &&
        (() => {
          const compA = sessionStorage.getItem('compareA') || 'v7';
          const compB = sessionStorage.getItem('compareB') || 'v6';
          return (
            <PageTransition key="compare">
              <CompareView versionA={compA} versionB={compB} model={model} />
            </PageTransition>
          );
        })()}
      {activeTab === 'integrations' && (
        <PageTransition key="integrations">
          <IntegrationsView />
        </PageTransition>
      )}
      {activeTab === 'settings' && (
        <PageTransition key="settings">
          <SettingsView />
        </PageTransition>
      )}
      {activeTab === 'export' && (
        <PageTransition key="export">
          <ExportView
            projectName={model.project_name || projectId}
            projectId={projectId}
            model={model}
            summary={summary}
          />
        </PageTransition>
      )}
      {/* QA fix: legacy section aliases + visible fallback (never a blank page). */}
      {activeTab === 'health' && (
        <PageTransition key="compliance-alias">
          <ComplianceView model={model} />
        </PageTransition>
      )}
      {activeTab === 'home' && (
        <PageTransition key="overview-alias">
          <OverviewDashboard model={model} summary={summary} />
        </PageTransition>
      )}
      {![
        'overview', 'architecture', 'applications', 'infrastructure', 'topology',
        'architecture-explorer', 'services', 'classes', 'risks', 'compliance',
        'ai-insights', 'reports', 'timeline', 'compare', 'integrations',
        'settings', 'export', 'health', 'home',
      ].includes(activeTab) && (
        <PageTransition key="unknown-section">
          <EmptyState
            title={t.get('routeState.unknownSectionTitle')}
            description={t.replace(t.get('routeState.unknownSectionDescription'), { section: activeTab })}
            unknownLabel={t.get('routeState.unknownValue')}
            action={
              <button
                type="button"
                onClick={() => navigate(`/project/${projectId}/snapshot/${snapshotId}/overview`)}
                className="rounded-lg px-3 py-1.5 text-xs font-semibold text-white"
                style={{ background: 'var(--primary)' }}
              >
                {t.get('routeState.backToOverview')}
              </button>
            }
          />
        </PageTransition>
      )}
    </div>
    </ViewFiltersProvider>
  );

  const entityRisks =
    selectedEntity && Array.isArray(model?.summary?.risks)
      ? model.summary.risks.filter((risk: { component?: string }) => {
          const matchesName =
            selectedEntity.name &&
            risk.component &&
            risk.component.toLowerCase().includes(selectedEntity.name.toLowerCase());
          const matchesType =
            selectedEntity.stereotype &&
            risk.component &&
            risk.component.toLowerCase().includes(selectedEntity.stereotype.toLowerCase());
          return Boolean(matchesName || matchesType);
        })
      : [];

  const panel = (
    <EntityDetailsPanel
      projectId={projectId}
      entity={selectedEntity}
      onClose={() => setSelectedEntity(null)}
      risks={entityRisks}
      initialTab={viewState.tab || undefined}
      findingLine={findingTarget?.line ?? undefined}
    />
  );

  return (
    <>
      <MainLayout
        topbar={topbar}
        sidebar={sidebar}
        main={
          <RouteErrorBoundary resetKey={activeTab} onRetry={reload}>
            <Suspense fallback={<LoadingState label={t.get('workspace.loading')} />}>
              {main}
            </Suspense>
          </RouteErrorBoundary>
        }
        panel={selectedEntity ? panel : null}
        panelOpen={Boolean(selectedEntity)}
        onPanelClose={() => setSelectedEntity(null)}
      />
      <KeyboardShortcutsDialog />
    </>
  );
}
