import React from 'react';
import {
  HomeIcon,
  ChartBarIcon,
  CubeIcon,
  ShieldExclamationIcon,
  DocumentChartBarIcon,
  Cog6ToothIcon,
  SparklesIcon,
  BoltIcon,
  RocketLaunchIcon,
} from '@heroicons/react/24/outline';
import { useDashboardStore } from '../../state/dashboardStore';

const navigationSections = [
  {
    title: 'Overview',
    items: [
      { id: 'home', label: 'Dashboard', icon: HomeIcon, badge: null },
      { id: 'score', label: 'Health Score', icon: SparklesIcon, badge: null },
      { id: 'risks', label: 'Risks & Smells', icon: ShieldExclamationIcon, badge: 'alert' },
    ],
  },
  {
    title: 'Analysis',
    items: [
      { id: 'architecture', label: 'Architecture', icon: CubeIcon, badge: null },
      { id: 'advanced-metrics', label: 'Metrics', icon: ChartBarIcon, badge: 'new' },
      { id: 'sequences', label: 'Sequences', icon: BoltIcon, badge: 'new' },
      { id: 'performance', label: 'Performance', icon: RocketLaunchIcon, badge: 'new' },
    ],
  },
  {
    title: 'Components',
    items: [
      { id: 'controllers', label: 'Controllers', icon: DocumentChartBarIcon, badge: null },
      { id: 'services', label: 'Services', icon: DocumentChartBarIcon, badge: null },
      { id: 'repositories', label: 'Repositories', icon: DocumentChartBarIcon, badge: null },
      { id: 'dtos', label: 'DTOs', icon: DocumentChartBarIcon, badge: null },
    ],
  },
];

export function ModernSidebar({ model, summary, onClose }) {
  const activeSection = useDashboardStore((state) => state.activeSection);
  const setActiveSection = useDashboardStore((state) => state.setActiveSection);

  const handleNavigation = (sectionId) => {
    setActiveSection(sectionId);
    if (onClose) onClose();
    
    // Scroll to section
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const projectName = model?.metadata?.project_name || 'APKG Project';
  const componentTotal = (model?.entities?.controllers?.length || 0) +
                      (model?.entities?.services?.length || 0) +
                      (model?.entities?.repositories?.length || 0) +
                      (model?.entities?.dtos?.length || 0);
  const architectureNodes = summary?.score?.signals?.nodes ?? summary?.architecture?.score?.signals?.nodes;
  const totalClasses = Number.isFinite(architectureNodes) ? architectureNodes : componentTotal;

  return (
    <div className="flex h-full flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
      {/* Logo & Project Info */}
      <div className="flex h-16 items-center gap-3 border-b border-slate-200 dark:border-slate-800 px-4">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-primary text-white font-bold text-lg shadow-glow">
          A
        </div>
        <div className="flex-1 min-w-0">
          <h1 className="text-sm font-bold text-slate-900 dark:text-white truncate">
            {projectName}
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {totalClasses} classes analyzed
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {navigationSections.map((section) => (
          <div key={section.title}>
            <h3 className="px-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
              {section.title}
            </h3>
            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeSection === item.id;
                
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNavigation(item.id)}
                    className={`
                      group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200
                      ${isActive 
                        ? 'bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-400' 
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }
                    `}
                  >
                    <Icon className={`h-5 w-5 flex-shrink-0 ${isActive ? 'text-primary-600 dark:text-primary-500' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`} />
                    <span className="flex-1 text-left">{item.label}</span>
                    {item.badge === 'new' && (
                      <span className="badge badge-info text-[10px] px-1.5 py-0">NEW</span>
                    )}
                    {item.badge === 'alert' && (
                      <span className="flex h-2 w-2 rounded-full bg-danger-500"></span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-slate-200 dark:border-slate-800 p-4">
        <button className="group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200">
          <Cog6ToothIcon className="h-5 w-5 text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300" />
          <span>Settings</span>
        </button>
      </div>
    </div>
  );
}
