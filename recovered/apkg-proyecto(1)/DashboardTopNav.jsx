import React from 'react';
import { useTranslation } from '@/hooks/useTranslation';

export function TopNavigation({ activeTab = 'overview', onTabChange }) {
  const { t } = useTranslation();
  
  const tabs = [
    { id: 'overview', label: t.get('tabs.overview', 'Overview') },
    { id: 'architecture', label: t.get('tabs.architecture', 'Architecture') },
    { id: 'classes', label: t.get('tabs.classes', 'Classes') },
    { id: 'risks', label: t.get('tabs.risks', 'Risks') },
    { id: 'reports', label: t.get('tabs.reports', 'Reports') },
    { id: 'timeline', label: t.get('tabs.timeline', 'Timeline') },
    { id: 'export', label: t.get('tabs.export', 'Export') },
  ];

  return (
    <div className="sticky top-0 z-40 transition-colors" style={{
      backgroundColor: 'var(--theme-bg)',
      borderBottom: '1px solid var(--theme-border)'
    }}>
      <div className="flex items-center px-6 h-16 justify-around overflow-x-auto scrollbar-hide gap-1">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => onTabChange?.(tab.id)}
            className={`tab-pill ${activeTab === tab.id ? 'active' : ''}`}
          >
            {tab.icon && <tab.icon className="w-4 h-4 mr-1.5" />}
            {tab.label}
          </button>
        ))}
      </div>
    </div>
  );
}
