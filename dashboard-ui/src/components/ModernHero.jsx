import React from 'react';
import {
  CubeIcon,
  CircleStackIcon,
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  FireIcon,
  BoltIcon,
  ChartBarIcon,
  CodeBracketIcon,
} from '@heroicons/react/24/outline';
import { KPICard, KPIGrid } from './ui/KPICard';

export function ModernHero({ model, summary }) {
  // Extract metrics from model
  const controllers = model?.entities?.controllers || [];
  const services = model?.entities?.services || [];
  const repositories = model?.entities?.repositories || [];
  const dtos = model?.entities?.dtos || [];
  
  const componentTotal = controllers.length + services.length + repositories.length + dtos.length;
  const architectureNodes = summary?.score?.signals?.nodes ?? summary?.architecture?.score?.signals?.nodes;
  const totalClasses = Number.isFinite(architectureNodes) ? architectureNodes : componentTotal;
  const totalEndpoints = model?.endpoints?.length || controllers.reduce((acc, ctrl) => acc + (ctrl.endpoints?.length || 0), 0);
  const percentage = (value) => (componentTotal > 0 ? ((value / componentTotal) * 100).toFixed(0) : '0');
  
  // Score data
  const score = summary?.score || {};
  const scoreValue = typeof score.overall === 'number' ? score.overall : 0;
  const grade = score.grade || 'N/A';
  
  // Risks
  const smells = summary?.smells || {};
  const hotspots = summary?.hotspots || [];
  const graph = summary?.graph || {};
  const cycleCount = graph.cycleCount || 0;
  
  // Mock sparkline data (in real app, get from historical analysis)
  const classesSparkline = [32, 35, 38, 40, 42, 45, totalClasses];
  const endpointsSparkline = [18, 20, 22, 20, 21, 24, totalEndpoints];
  const scoreSparkline = [75, 76, 78, 80, 82, 85, scoreValue];
  
  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary-600 to-primary-800 p-8 text-white">
        <div className="absolute inset-0 bg-grid-pattern opacity-10" />
        <div className="relative z-10">
          <h1 className="text-4xl font-bold mb-2">
            Architecture Analysis
          </h1>
          <p className="text-primary-100 text-lg">
            {model?.metadata?.project_name || 'Spring REST Application'} {'\u2014'} Real-time Insights & Metrics
          </p>
        </div>
      </div>

      {/* Main KPIs Grid */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Key Metrics
        </h2>
        <KPIGrid cols={4}>
          <KPICard
            title="Total Classes"
            value={totalClasses}
            subtitle="Analyzed components"
            icon={CubeIcon}
            trend="up"
            trendValue="+12%"
            sparklineData={classesSparkline}
          />
          
          <KPICard
            title="REST Endpoints"
            value={totalEndpoints}
            subtitle="HTTP endpoints exposed"
            icon={BoltIcon}
            trend="up"
            trendValue="+8%"
            sparklineData={endpointsSparkline}
          />
          
          <KPICard
            title="Architecture Score"
            value={scoreValue}
            subtitle={`Grade: ${grade}`}
            icon={ShieldCheckIcon}
            variant={scoreValue >= 80 ? 'gradient-success' : scoreValue >= 60 ? 'gradient-warning' : 'gradient-danger'}
            trend={scoreValue >= 70 ? 'up' : 'down'}
            trendValue={scoreValue >= 70 ? '+5 pts' : '-3 pts'}
            sparklineData={scoreSparkline}
          />
          
          <KPICard
            title="Code Smells"
            value={smells.total || 0}
            subtitle="Issues detected"
            icon={ExclamationTriangleIcon}
            variant={smells.total === 0 ? 'gradient-success' : smells.total <= 5 ? 'default' : 'gradient-warning'}
            trend={smells.total === 0 ? 'neutral' : 'up'}
            trendValue={smells.total > 0 ? `${smells.total} found` : 'Clean'}
          />
        </KPIGrid>
      </div>

      {/* Component Breakdown */}
      <div>
        <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
          Component Distribution
        </h2>
        <KPIGrid cols={4}>
          <KPICard
            title="Controllers"
            value={controllers.length}
            subtitle={`${percentage(controllers.length)}% of total`}
            icon={CodeBracketIcon}
            trend="neutral"
          />
          
          <KPICard
            title="Services"
            value={services.length}
            subtitle={`${percentage(services.length)}% of total`}
            icon={CircleStackIcon}
            trend="neutral"
          />
          
          <KPICard
            title="Repositories"
            value={repositories.length}
            subtitle={`${percentage(repositories.length)}% of total`}
            icon={CircleStackIcon}
            trend="neutral"
          />
          
          <KPICard
            title="DTOs"
            value={dtos.length}
            subtitle={`${percentage(dtos.length)}% of total`}
            icon={ChartBarIcon}
            trend="neutral"
          />
        </KPIGrid>
      </div>

      {/* Risk Indicators */}
      {(hotspots.length > 0 || cycleCount > 0) && (
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Risk Indicators
          </h2>
          <KPIGrid cols={3}>
            <KPICard
              title="Hotspots"
              value={hotspots.length}
              subtitle="Critical components"
              icon={FireIcon}
              variant={hotspots.length > 5 ? 'gradient-danger' : hotspots.length > 0 ? 'gradient-warning' : 'gradient-success'}
              trend={hotspots.length > 0 ? 'up' : 'neutral'}
              trendValue={hotspots.length > 0 ? 'Attention needed' : 'All good'}
            />
            
            <KPICard
              title="Circular Dependencies"
              value={cycleCount}
              subtitle="Cycles detected"
              icon={BoltIcon}
              variant={cycleCount > 0 ? 'gradient-danger' : 'gradient-success'}
              trend={cycleCount > 0 ? 'up' : 'neutral'}
              trendValue={cycleCount > 0 ? 'Action required' : 'Clean'}
            />
            
            <KPICard
              title="High Coupling"
              value={smells.high_coupling || 0}
              subtitle="Tightly coupled classes"
              icon={ExclamationTriangleIcon}
              variant={(smells.high_coupling || 0) > 3 ? 'gradient-warning' : 'default'}
              trend={(smells.high_coupling || 0) > 0 ? 'up' : 'neutral'}
              trendValue={(smells.high_coupling || 0) > 0 ? 'Review needed' : 'Good'}
            />
          </KPIGrid>
        </div>
      )}
    </div>
  );
}
