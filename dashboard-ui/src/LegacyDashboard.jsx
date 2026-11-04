import React, { useEffect, useMemo, useRef, useState } from 'react';
import { apkgModel } from './generated/apkg-model';
import { apkgSummary } from './generated/apkg-summary';
import { apkgComparison } from './generated/apkg-comparison';
import { loadAnalysisModel, normalizeAnalysisModel } from './lib/analysis';
import { normalizeSummary } from './lib/summary';
import { useDashboardStore } from './state/dashboardStore';
import { Layout } from './components/Layout';
import { ModernHero } from './components/ModernHero';
import { DashboardSections } from './components/DashboardSections';
import { ChartsSection } from './components/ChartsSection';
import { ArchitectureSection } from './components/ArchitectureSection';
import { ComparisonSection } from './components/ComparisonSection';
import { RisksPanel } from './components/RisksPanel';
import { ArchitectureScorePanel } from './components/ArchitectureScorePanel';
import { MethodDetailModal } from './components/MethodDetailModal';
import { EntityDetailModal } from './components/EntityDetailModal';
import AdvancedMetricsPanel from './components/AdvancedMetricsPanel';
import SequenceDiagramsPanel from './components/SequenceDiagramsPanel';
import PerformanceHintsPanel from './components/PerformanceHintsPanel';
import { FocusMode } from './components/ui';

function DashboardShell() {
  const theme = useDashboardStore((state) => state.theme);
  const activeSection = useDashboardStore((state) => state.activeSection);
  const selectedMethod = useDashboardStore((state) => state.selectedMethod);
  const setSelectedMethod = useDashboardStore((state) => state.setSelectedMethod);
  const selectedComponent = useDashboardStore((state) => state.selectedComponent);
  const setSelectedComponent = useDashboardStore((state) => state.setSelectedComponent);
  const setAnalysisData = useDashboardStore((state) => state.setAnalysisData);
  const [model, setModel] = useState(normalizeAnalysisModel({}));
  const summary = useMemo(() => normalizeSummary(apkgSummary) || normalizeSummary({}), []);
  const comparison = useMemo(() => apkgComparison, []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const isInitialSectionRender = useRef(true);

  useEffect(() => {
    const controller = new AbortController();
    loadAnalysisModel({ inlineModel: apkgModel, signal: controller.signal })
      .then((nextModel) => {
        setModel(normalizeAnalysisModel(nextModel));
        setAnalysisData(nextModel);
      })
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : String(loadError)))
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.classList.toggle('light', theme !== 'dark');
  }, [theme]);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }
    if (isInitialSectionRender.current) {
      isInitialSectionRender.current = false;
      return;
    }
    const target = document.getElementById(activeSection);
    if (!target) {
      return;
    }
    window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [activeSection]);

  const sectionIds = useMemo(() => ['home', 'risks', 'score', 'architecture', 'comparison', 'advanced-metrics', 'sequences', 'performance', 'controllers', 'services', 'repositories', 'dtos'], []);

  return (
    <Layout model={model} summary={summary} loading={loading} error={error} sectionIds={sectionIds} theme={theme}>
      {/* Focus Mode Filter (sticky toolbar) */}
      <div className="sticky top-16 z-30 -mt-6 mb-6 flex justify-end">
        <FocusMode model={model} />
      </div>
      
      {/* Modern Hero Section with KPI Cards */}
      <div id="home">
        <ModernHero model={model} summary={summary} />
      </div>
      
      <RisksPanel model={model} summary={summary} onOpenEntity={setSelectedComponent} />
      <ArchitectureScorePanel model={model} summary={summary} />
      <ChartsSection model={model} summary={summary} onOpenEntity={setSelectedComponent} />
      <ArchitectureSection model={model} summary={summary} onOpenEntity={setSelectedComponent} />
      {comparison && <ComparisonSection comparison={comparison} />}
      <div id="advanced-metrics">
        <AdvancedMetricsPanel />
      </div>
      <div id="sequences">
        <SequenceDiagramsPanel />
      </div>
      <div id="performance">
        <PerformanceHintsPanel />
      </div>
      <DashboardSections model={model} summary={summary} onOpenEntity={setSelectedComponent} />
      {selectedMethod ? <MethodDetailModal method={selectedMethod} onClose={() => setSelectedMethod(null)} /> : null}
      {selectedComponent ? <EntityDetailModal key={selectedComponent.name} entity={selectedComponent} model={model} summary={summary} onClose={() => setSelectedComponent(null)} /> : null}
    </Layout>
  );
}

export default DashboardShell;
