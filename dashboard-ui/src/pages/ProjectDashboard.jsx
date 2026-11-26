import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MainLayout } from '../components/layout/MainLayout.jsx';
import { NewSidebar } from '../components/layout/NewSidebar.tsx';
import { NewTopbar } from '../components/layout/NewTopbar.tsx';
import { EntityDetailsPanel } from '../components/panels/EntityDetailsPanel.jsx';
import { OverviewDashboard } from '../components/views/OverviewDashboard.tsx';
import { ClassesView } from '../components/views/ClassesView.tsx';
import { RisksView } from '../components/views/RisksView.tsx';
import { ArchitectureView } from '../components/views/ArchitectureView.tsx';
import { ReportsView } from '../components/views/ReportsView.tsx';
import { TimelineView } from '../components/views/TimelineView.tsx';
import { ExportView } from '../components/views/ExportView.tsx';
import { ServicesView } from '../components/views/ServicesView.tsx';
import { ComplianceView } from '../components/views/ComplianceView.tsx';
import { AIInsightsView } from '../components/views/AIInsightsView.tsx';
import { SettingsView } from '../components/views/SettingsView.tsx';
import { CompareView } from '../components/views/CompareView.tsx';
import { useAnalysisModel } from '../hooks';
import { useDashboardStore } from '../state/dashboardStore';
import { useSearchStore } from '../state/searchStore';
import { useTranslation } from '../hooks/useTranslation';
import { PageTransition } from '../components/ui/PageTransition.tsx';
import { DashboardSkeleton } from '../components/ui/LoadingSkeleton.tsx';
import { ApplicationsView } from '../components/views/ApplicationsView.tsx';
import { InfrastructureView } from '../components/views/InfrastructureView.tsx';
import { TopologyView } from '../components/views/TopologyView.tsx';
import { ArchitectureExplorerView } from '../components/views/ArchitectureExplorerView.tsx';
import { IntegrationsView } from '../components/views/IntegrationsView.tsx';
import { NewProjectModal } from '../components/shared/NewProjectModal.jsx';

export default function ProjectDashboard() {
  const params = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const projectId = params.projectId || 'ecommerce-api';
  const snapshotId = params.snapshotId || 'latest';
  const section = params['*'] || 'overview';
  
  const { model, isLoading, runAnalysis, analysisStatus } = useAnalysisModel(projectId);
  const setSearchModel = useSearchStore((s) => s.setModel);
  const [activeTab, setActiveTab] = useState(section);
  const [selectedEntity, setSelectedEntity] = useState(null);

  // Register the open project model so the globally mounted command palette
  // can search its entities from any workspace route.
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

  // Sync URL section → activeTab & store
  useEffect(() => {
    if (section) {
      setActiveTab(section);
      setActiveSection(section);
      lastSyncedSection.current = section;
    }
  }, [section, setActiveSection]);

  // Sync storeActiveSection → URL (for programmatic navigations)
  useEffect(() => {
    if (storeActiveSection && storeActiveSection !== lastSyncedSection.current) {
      lastSyncedSection.current = storeActiveSection;
      navigate(`/project/${projectId}/snapshot/${snapshotId}/${storeActiveSection}`);
    }
  }, [storeActiveSection, navigate, projectId, snapshotId]);

  // Sync store selectedComponent -> local selectedEntity
  useEffect(() => {
    if (storeSelectedComponent !== selectedEntity) {
      setSelectedEntity(storeSelectedComponent);
    }
  }, [storeSelectedComponent]);

  // Sync local selectedEntity -> store selectedComponent
  useEffect(() => {
    if (selectedEntity !== storeSelectedComponent) {
      setStoreSelectedComponent(selectedEntity);
    }
  }, [selectedEntity]);

  // Sidebar content
  const sidebar = (
    <NewSidebar model={model} showHeader={false} />
  );

  // Topbar content
  const topbar = (
    <NewTopbar 
      git={model?.git} 
      model={model} 
      onRunAnalysis={runAnalysis} 
      analysisStatus={analysisStatus} 
    />
  );

  if (isLoading || !model) {
    const loadingMain = (
      <div className="w-full min-w-0 space-y-6 px-3 py-5 sm:px-6 sm:py-8" role="status" aria-live="polite">
        <div className="space-y-2">
          <div className="skeleton h-3 w-32" />
          <div className="skeleton h-9 w-72 max-w-full" />
          <div className="skeleton h-3 w-96 max-w-full" />
        </div>
        <div className="grid grid-cols-12 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton col-span-12 h-28 md:col-span-6 lg:col-span-4 xl:col-span-2" />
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
      <>
        <MainLayout 
          topbar={topbar}
          sidebar={sidebar}
          main={loadingMain}
          panel={null}
          panelOpen={false}
          onPanelClose={() => {}}
        />
      </>
    );
  }

  // Create a project entity object for selection
  const projectEntity = {
    name: model.project_name || t.get('projectDashboard.projectFallback'),
    type: 'project',
    package: model.project_name,
    file: t.get('projectDashboard.projectRoot'),
    methods_count: model.summary?.metrics?.methods_count || 0,
    properties_count: model.summary?.metrics?.properties_count || 0,
    dependencies_count: model.summary?.metrics?.dependencies_count || 0,
    used_by_count: model.summary?.metrics?.used_by_count || 0,
  };

  // Build summary from model for HeaderHero compatibility
  const summary = {
    projectName: model.project_name || t.get('projectDashboard.projectFallback'),
    score: {
      overall: Math.round(model.architecture_analysis?.score?.overall || model.summary?.archScore?.overall || 0),
      dimensions: {
        complexity: Math.round(
          typeof model.architecture_analysis?.score?.dimensions?.complexity === 'number'
            ? model.architecture_analysis.score.dimensions.complexity
            : model.architecture_analysis?.score?.dimensions?.complexity?.score
              || model.summary?.archScore?.dimensions?.complexity
              || 0
        ),
        coupling: Math.round(
          typeof model.architecture_analysis?.score?.dimensions?.coupling === 'number'
            ? model.architecture_analysis.score.dimensions.coupling
            : model.architecture_analysis?.score?.dimensions?.coupling?.score
              || model.summary?.archScore?.dimensions?.coupling
              || 0
        ),
        maintainability: Math.round(
          typeof model.architecture_analysis?.score?.dimensions?.maintainability === 'number'
            ? model.architecture_analysis.score.dimensions.maintainability
            : model.architecture_analysis?.score?.dimensions?.maintainability?.score
              || (typeof model.architecture_analysis?.score?.dimensions?.cohesion === 'number'
                ? model.architecture_analysis.score.dimensions.cohesion
                : model.architecture_analysis?.score?.dimensions?.cohesion?.score)
              || model.summary?.archScore?.dimensions?.maintainability
              || 0
        ),
        hotspots: Math.round(
          model.architecture_analysis?.score?.dimensions?.hotspots
            || model.summary?.archScore?.dimensions?.hotspots
            || 0
        ),
        criticalRisks: Math.round(
          model.architecture_analysis?.score?.dimensions?.criticalRisks
            || model.summary?.archScore?.dimensions?.criticalRisks
            || 0
        ),
      },
    },
    graph: {
      nodes: [],
      edges: [],
      hotspots: [],
    },
    smells: {},
    insights: [],
  };

  // Main content with tabs and scrollable area
  const main = (
    <div className="px-3 sm:px-6 md:px-8 py-4 sm:py-8 space-y-6 sm:space-y-8 w-full max-w-none min-w-0">
      {/* ════════ OVERVIEW ════════ */}
      {activeTab === 'overview' && (
        <PageTransition key="overview">
          <OverviewDashboard
            model={model}
            summary={summary}
          />
        </PageTransition>
      )}

      {/* ════════ ARCHITECTURE ════════ */}
      {activeTab === 'architecture' && (
        <PageTransition key="architecture">
          <ArchitectureView model={model} />
        </PageTransition>
      )}

      {/* ════════ APPLICATIONS ════════ */}
      {activeTab === 'applications' && (
        <PageTransition key="applications">
          <ApplicationsView model={model} />
        </PageTransition>
      )}

      {/* ════════ INFRASTRUCTURE ════════ */}
      {activeTab === 'infrastructure' && (
        <PageTransition key="infrastructure">
          <InfrastructureView model={model} />
        </PageTransition>
      )}

      {/* ════════ TOPOLOGY ════════ */}
      {activeTab === 'topology' && (
        <PageTransition key="topology">
          <TopologyView model={model} />
        </PageTransition>
      )}

      {/* ════════ ARCHITECTURE EXPLORER (C4 Views) ════════ */}
      {activeTab === 'architecture-explorer' && (
        <PageTransition key="architecture-explorer">
          <ArchitectureExplorerView model={model} />
        </PageTransition>
      )}

      {/* ════════ SERVICES ════════ */}
      {activeTab === 'services' && (
        <PageTransition key="services">
          <ServicesView model={model} />
        </PageTransition>
      )}

      {/* ════════ CLASSES ════════ */}
      {activeTab === 'classes' && (
        <PageTransition key="classes">
          <ClassesView model={model} onSelectEntity={setSelectedEntity} />
        </PageTransition>
      )}

      {/* ════════ RISKS ════════ */}
      {activeTab === 'risks' && (
        <PageTransition key="risks">
          <RisksView model={model} />
        </PageTransition>
      )}

      {/* ════════ COMPLIANCE ════════ */}
      {activeTab === 'compliance' && (
        <PageTransition key="compliance">
          <ComplianceView model={model} />
        </PageTransition>
      )}

      {/* ════════ AI INSIGHTS ════════ */}
      {activeTab === 'ai-insights' && (
        <PageTransition key="ai-insights">
          <AIInsightsView 
            model={model} 
            onRunAnalysis={runAnalysis} 
            analysisStatus={analysisStatus} 
          />
        </PageTransition>
      )}

      {/* ════════ REPORTS ════════ */}
      {activeTab === 'reports' && (
        <PageTransition key="reports">
          <ReportsView model={model} />
        </PageTransition>
      )}

      {/* ════════ TIMELINE ════════ */}
      {activeTab === 'timeline' && (
        <PageTransition key="timeline">
          <TimelineView model={model} />
        </PageTransition>
      )}

      {/* ════════ COMPARE ════════ */}
      {activeTab === 'compare' && (() => {
        const compA = sessionStorage.getItem('compareA') || 'v7';
        const compB = sessionStorage.getItem('compareB') || 'v6';
        return (
          <PageTransition key="compare">
            <CompareView versionA={compA} versionB={compB} model={model} />
          </PageTransition>
        );
      })()}

      {/* ════════ SETTINGS ════════ */}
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

      {/* ════════ EXPORT ════════ */}
      {activeTab === 'export' && (
        <PageTransition key="export">
          <ExportView projectName={model.project_name || projectId}
            projectId={projectId} model={model} summary={summary} />
        </PageTransition>
      )}
    </div>
  );

  // Right panel with entity details
  // Filter risks related to the selected entity
  const entityRisks = selectedEntity && model?.summary?.risks 
    ? model.summary.risks.filter((risk) => {
        // Check if risk component matches entity name or type
        const matchesName = selectedEntity.name && risk.component && 
                           risk.component.toLowerCase().includes(selectedEntity.name.toLowerCase());
        const matchesType = selectedEntity.stereotype && risk.component &&
                           risk.component.toLowerCase().includes(selectedEntity.stereotype.toLowerCase());
        return matchesName || matchesType;
      })
    : [];

  const panel = (
    <EntityDetailsPanel 
      entity={selectedEntity} 
      onClose={() => setSelectedEntity(null)}
      risks={entityRisks}
    />
  );

  return (
    <>
      <MainLayout 
        topbar={topbar}
        sidebar={sidebar}
        main={main}
        panel={selectedEntity ? panel : null}
        panelOpen={!!selectedEntity}
        onPanelClose={() => setSelectedEntity(null)}
      />
      {showImportModal && (
        <NewProjectModal 
          onClose={() => setShowImportModal(false)}
          onSuccess={(project) => {
            setShowImportModal(false);
            window.location.hash = `/project/${project.id}`;
            window.location.reload();
          }}
        />
      )}
    </>
  );
}
