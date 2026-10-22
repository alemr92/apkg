import React, { useState } from 'react';
import {
  FunnelIcon,
  XMarkIcon,
  AdjustmentsHorizontalIcon,
} from '@heroicons/react/24/outline';
import { useDashboardStore } from '../../state/dashboardStore';

/**
 * Focus Mode Filter Component
 * Allows filtering by module/package, component type, and risk level
 */
export function FocusMode({ model }) {
  const [isOpen, setIsOpen] = useState(false);
  const focusModule = useDashboardStore((state) => state.focusModule);
  const setFocusModule = useDashboardStore((state) => state.setFocusModule);
  const filters = useDashboardStore((state) => state.filters);
  const setFilters = useDashboardStore((state) => state.setFilters);

  // Extract unique modules/packages
  const modules = React.useMemo(() => {
    const allClasses = [
      ...(model?.entities?.controllers || []),
      ...(model?.entities?.services || []),
      ...(model?.entities?.repositories || []),
    ];
    
    const packages = new Set();
    allClasses.forEach(cls => {
      if (cls.package) {
        packages.add(cls.package);
      }
    });
    
    return Array.from(packages).sort();
  }, [model]);

  const componentTypes = [
    { value: 'controller', label: 'Controllers', color: 'primary' },
    { value: 'service', label: 'Services', color: 'success' },
    { value: 'repository', label: 'Repositories', color: 'warning' },
    { value: 'dto', label: 'DTOs', color: 'info' },
  ];

  const riskLevels = [
    { value: 'high', label: 'High Risk', color: 'danger' },
    { value: 'medium', label: 'Medium Risk', color: 'warning' },
    { value: 'low', label: 'Low Risk', color: 'success' },
  ];

  const activeFilterCount = [
    focusModule,
    filters.componentType,
    filters.riskLevel,
  ].filter(Boolean).length;

  const clearAllFilters = () => {
    setFocusModule(null);
    setFilters({ componentType: null, riskLevel: null });
  };

  return (
    <div className="relative">
      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          btn-secondary flex items-center gap-2
          ${activeFilterCount > 0 ? 'ring-2 ring-primary-500' : ''}
        `}
      >
        <AdjustmentsHorizontalIcon className="h-5 w-5" />
        <span>Focus Mode</span>
        {activeFilterCount > 0 && (
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-xs font-bold text-white">
            {activeFilterCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute right-0 top-full mt-2 z-50 w-96 animate-fade-in-down">
            <div className="rounded-xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4 py-3">
                <div className="flex items-center gap-2">
                  <FunnelIcon className="h-5 w-5 text-slate-600 dark:text-slate-400" />
                  <h3 className="font-semibold text-slate-900 dark:text-white">
                    Focus Filters
                  </h3>
                </div>
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearAllFilters}
                    className="text-xs font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400"
                  >
                    Clear all
                  </button>
                )}
              </div>

              {/* Filters */}
              <div className="max-h-96 overflow-y-auto p-4 space-y-6">
                {/* Module/Package Filter */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Filter by Package
                  </label>
                  <select
                    aria-label="Focus module"
                    value={focusModule || ''}
                    onChange={(e) => setFocusModule(e.target.value || null)}
                    className="input-field"
                  >
                    <option value="">All Packages</option>
                    {modules.map(module => (
                      <option key={module} value={module}>
                        {module}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Component Type Filter */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Component Type
                  </label>
                  <div className="space-y-2">
                    {componentTypes.map(type => (
                      <label
                        key={type.value}
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                      >
                        <input
                          type="radio"
                          name="componentType"
                          value={type.value}
                          checked={filters.componentType === type.value}
                          onChange={(e) => setFilters({ componentType: e.target.value })}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500"
                        />
                        <span className={`badge badge-${type.color} flex-shrink-0`}>
                          {type.label}
                        </span>
                      </label>
                    ))}
                    {filters.componentType && (
                      <button
                        onClick={() => setFilters({ componentType: null })}
                        className="w-full text-left px-3 py-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      >
                        Show all types
                      </button>
                    )}
                  </div>
                </div>

                {/* Risk Level Filter */}
                <div>
                  <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Risk Level
                  </label>
                  <div className="space-y-2">
                    {riskLevels.map(risk => (
                      <label
                        key={risk.value}
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                      >
                        <input
                          type="radio"
                          name="riskLevel"
                          value={risk.value}
                          checked={filters.riskLevel === risk.value}
                          onChange={(e) => setFilters({ riskLevel: e.target.value })}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500"
                        />
                        <span className={`badge badge-${risk.color} flex-shrink-0`}>
                          {risk.label}
                        </span>
                      </label>
                    ))}
                    {filters.riskLevel && (
                      <button
                        onClick={() => setFilters({ riskLevel: null })}
                        className="w-full text-left px-3 py-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
                      >
                        Show all levels
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
