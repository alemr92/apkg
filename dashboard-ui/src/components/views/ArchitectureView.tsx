import { useState, useMemo } from 'react';
import { Treemap, ResponsiveContainer } from 'recharts';
import type { AnalysisModel } from '@/types';
import { DataTable2026 } from '../ui/DataTable2026';
import { useDashboardStore } from '@/state/dashboardStore';

interface ArchitectureViewProps {
  model: AnalysisModel;
}

const TABS = [
  { id: 'layers', label: 'Layers' },
  { id: 'modules', label: 'Modules' },
  { id: 'dependencies', label: 'Dependencies' },
  { id: 'hotspots', label: 'Hotspots' },
];



function getScoreColor(score: number) {
  if (score >= 85) return 'var(--violet)';
  if (score >= 75) return 'var(--teal)';
  if (score >= 65) return 'var(--amber)';
  return 'var(--coral)';
}

function TreemapCell(props: any) {
  const { x, y, width, height, name, size, score, payload } = props;
  const displayName = name || payload?.name || '';
  const displaySize = size || payload?.size || 0;
  const displayScore = score !== undefined ? score : (payload?.score !== undefined ? payload.score : 70);
  const fillColor = getScoreColor(displayScore);
  return (
    <g>
      <rect x={x} y={y} width={width} height={height}
        fill={fillColor}
        stroke="var(--surface)"
        strokeWidth={2}
        rx={4}
      />
      {width > 40 && height > 30 && (
        <>
          <text x={x + width / 2} y={y + height / 2 - 4}
            textAnchor="middle" fill="#fff" fontSize={11} fontWeight={600}>
            {displayName}
          </text>
          <text x={x + width / 2} y={y + height / 2 + 12}
            textAnchor="middle" fill="rgba(255,255,255,0.7)" fontSize={9}>
            {displaySize} LOC · {displayScore}%
          </text>
        </>
      )}
    </g>
  );
}

export function ArchitectureView({ model }: ArchitectureViewProps) {
  const [activeTab, setActiveTab] = useState('layers');
  const [showViolations, setShowViolations] = useState(true);
  const setSelectedComponent = useDashboardStore((s) => s.setSelectedComponent);

  const archAnalysis = model?.architecture_analysis;

  const layers = useMemo(() => {
    const entities = model?.entities || {};
    return {
      controllers: entities.controllers || [],
      services: entities.services || [],
      dtos: entities.dtos || [],
      repositories: entities.repositories || [],
    };
  }, [model]);

  const layerRules = useMemo(() => {
    const dims = archAnalysis?.score?.dimensions;
    if (!dims) return [];
    return Object.entries(dims).map(([key, val], idx) => ({
      id: idx,
      rule: `${key.charAt(0).toUpperCase() + key.slice(1)} layer score: ${typeof val === 'number' ? val : (val as any)?.score || 'N/A'}`,
      pass: typeof val === 'number' ? val >= 70 : ((val as any)?.score || 0) >= 70,
    }));
  }, [archAnalysis]);

  const activeViolations = useMemo(() => {
    const smells = archAnalysis?.smells?.summary?.allDetected;
    if (!smells) return [];
    return smells.map((s: any, i: number) => ({
      ruleId: i,
      file: s.entity || 'Unknown',
      line: 0,
      desc: s.description || `${s.smell_type} detected in ${s.entity}`,
      fromLayer: '',
      toLayer: '',
    }));
  }, [archAnalysis]);

  const treemapData = useMemo(() => {
    const entities = model?.entities || {};
    const types = ['controllers', 'services', 'repositories', 'dtos', 'configs', 'mappers'];
    const data: { name: string; size: number; score: number }[] = [];
    for (const t of types) {
      const items = (entities as any)[t] || [];
      if (items.length > 0) {
        data.push({ name: t, size: items.length * 100, score: 70 });
      }
    }
    return data.length > 0 ? data : [];
  }, [model]);

  const dependencyMatrix = useMemo(() => {
    const entities = model?.entities || {};
    const keys = ['controllers', 'services', 'repositories', 'dtos'];
    return keys.filter(k => (entities as any)[k]?.length > 0);
  }, [model]);

  const classToLayerMap = useMemo(() => {
    const map: Record<string, string> = {};
    const entities = model?.entities || {};
    for (const key of ['controllers', 'services', 'repositories', 'dtos']) {
      const items = (entities as any)[key] || [];
      items.forEach((item: any) => {
        if (item.name) {
          map[item.name] = key;
        }
      });
    }
    return map;
  }, [model]);

  const dependencies = useMemo(() => {
    const deps: Record<string, Record<string, string>> = {};
    const entities = model?.entities || {};
    const keys = ['controllers', 'services', 'repositories', 'dtos'];

    keys.forEach(r => {
      deps[r] = {};
      keys.forEach(c => {
        deps[r]![c] = '';
      });
    });

    for (const key of keys) {
      const items = (entities as any)[key] || [];
      items.forEach((item: any) => {
        const itemDeps = item.dependencies || [];
        itemDeps.forEach((dep: string) => {
          const targetLayer = classToLayerMap[dep];
          if (targetLayer) {
            let status = 'emerald';
            if (key === 'repositories' && (targetLayer === 'controllers' || targetLayer === 'services')) {
              status = 'coral';
            } else if (key === 'services' && targetLayer === 'controllers') {
              status = 'coral';
            } else if (key === 'dtos' && (targetLayer === 'controllers' || targetLayer === 'services' || targetLayer === 'repositories')) {
              status = 'coral';
            } else if (key === targetLayer) {
              status = 'amber';
            }
            if (!deps[key]) deps[key] = {};
            deps[key]![targetLayer] = status;
          }
        });
      });
    }
    return deps;
  }, [model, classToLayerMap]);

  const hotspots = useMemo(() => {
    const list = archAnalysis?.hotspots || archAnalysis?.graph?.hotspots || [];
    if (Array.isArray(list)) {
      return list.map((h: any) => ({
        path: h.file_path || h.name || h.file || 'Unknown',
        changes: h.changes || h.metrics?.changes || h.commits || h.changes_90d || 0,
        complexity: h.complexity || h.metrics?.complexity || h.cyclomatic_complexity || 0,
        authors: h.authors || h.metrics?.authors || h.author_count || 1,
        risk: h.severity === 'critical' || h.risk === 'high' || (h.hotspot_score && h.hotspot_score > 5) ? 'high' : h.severity === 'medium' ? 'medium' : 'low',
      }));
    }
    return [];
  }, [archAnalysis]);

  const handleViolationClick = (filePath: string) => {
    const fileName = filePath.split('/').pop()?.replace('.ts', '').replace('.java', '');
    if (!fileName) return;
    const allEntities = [
      ...(layers.controllers),
      ...(layers.services),
      ...(layers.repositories),
      ...(layers.dtos),
    ];
    const found = allEntities.find(e => e.name.toLowerCase() === fileName.toLowerCase());
    if (found) {
      setSelectedComponent(found);
    } else {
      setSelectedComponent({
        name: fileName,
        stereotype: 'unknown',
        file_path: filePath,
        methods: [],
      } as any);
    }
  };

  if (!archAnalysis && !Object.keys(model?.entities || {}).some(k => (model?.entities as any)[k]?.length > 0)) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold" style={{ color: 'var(--foreground)' }}>Architecture</h2>
          <span className="text-xs font-mono" style={{ color: 'var(--muted-foreground)' }}>
            {model?.project_name || 'ecommerce-api'} / {model?.metadata?.version || model?.summary?.archScore?.grade || 'N/A'}
          </span>
        </div>
        <div className="rounded-xl p-12 text-center"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--muted-foreground)' }}
        >
          <p>Architecture analysis data will appear here after analysis.</p>
        </div>
      </div>
    );
  }

  const hotspotColumns = [
    { key: 'path', label: 'File Path', sortable: true, render: (row: any) => (
      <button onClick={() => handleViolationClick(row.path)}
        className="text-xs font-mono hover:underline text-left" style={{ color: 'var(--foreground)' }}>
        {row.path}
      </button>
    )},
    { key: 'changes', label: 'Changes 90d', sortable: true },
    { key: 'complexity', label: 'Complexity', sortable: true },
    { key: 'authors', label: 'Authors', sortable: true },
    { key: 'risk', label: 'Risk', sortable: true, render: (row: any) => {
      const color = row.risk === 'high' ? 'var(--coral)' : row.risk === 'medium' ? 'var(--amber)' : 'var(--emerald)';
      return (
        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase"
          style={{ background: `color-mix(in oklch, ${color} 15%, transparent)`, color }}>
          {row.risk}
        </span>
      );
    }},
  ];

  const renderLayers = () => (
    <div className="grid grid-cols-12 gap-4">
      <div className="col-span-12 lg:col-span-8">
        <div className="space-y-4">
          <div className="rounded-xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--sky)' }} />
              <span className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>Presentation Layer (API)</span>
              <span className="text-xs ml-auto tabular-nums" style={{ color: 'var(--muted-foreground)' }}>{layers.controllers.length} controllers</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {layers.controllers.length > 0 ? layers.controllers.map((c: any, i: number) => (
                <span key={i} className="text-xs px-2 py-1 rounded-lg font-mono border"
                  style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--foreground)' }}>
                  {c.name}
                </span>
              )) : (
                <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>No controllers</span>
              )}
            </div>
          </div>

          <div className="rounded-xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--violet-solid)' }} />
              <span className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>Application Layer (Services)</span>
              <span className="text-xs ml-auto tabular-nums" style={{ color: 'var(--muted-foreground)' }}>{layers.services.length} services</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {layers.services.length > 0 ? layers.services.map((s: any, i: number) => (
                <span key={i} className="text-xs px-2 py-1 rounded-lg font-mono border"
                  style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--foreground)' }}>
                  {s.name}
                </span>
              )) : (
                <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>No services</span>
              )}
            </div>
          </div>

          <div className="rounded-xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--emerald)' }} />
              <span className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>Domain Layer (DTOs & Models)</span>
              <span className="text-xs ml-auto tabular-nums" style={{ color: 'var(--muted-foreground)' }}>{layers.dtos.length} DTOs</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {layers.dtos.length > 0 ? layers.dtos.map((d: any, i: number) => (
                <span key={i} className="text-xs px-2 py-1 rounded-lg font-mono border"
                  style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--foreground)' }}>
                  {d.name}
                </span>
              )) : (
                <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>No DTOs</span>
              )}
            </div>
          </div>

          <div className="rounded-xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-2.5 h-2.5 rounded-full" style={{ background: 'var(--teal)' }} />
              <span className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>Infrastructure Layer (Data Access)</span>
              <span className="text-xs ml-auto tabular-nums" style={{ color: 'var(--muted-foreground)' }}>{layers.repositories.length} repositories</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {layers.repositories.length > 0 ? layers.repositories.map((r: any, i: number) => (
                <span key={i} className="text-xs px-2 py-1 rounded-lg font-mono border"
                  style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--foreground)' }}>
                  {r.name}
                </span>
              )) : (
                <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>No repositories</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sidebar - Layer Rules & Violations */}
      <div className="col-span-12 lg:col-span-4 space-y-4">
        <div className="rounded-xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
          <h3 className="text-xs font-semibold uppercase tracking-[0.1em] mb-4" style={{ color: 'var(--muted-foreground)' }}>
            Layer Rules
          </h3>
          <div className="space-y-3">
            {layerRules.length > 0 ? layerRules.map((lr) => (
              <div key={lr.id} className="flex items-center gap-2 text-xs">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}
                  className="flex-shrink-0" style={{ color: lr.pass ? 'var(--emerald)' : 'var(--coral)' }}>
                  {lr.pass
                    ? <path d="M20 6L9 17l-5-5" />
                    : <><path d="M18 6L6 18M6 6l12 12" /></>
                  }
                </svg>
                <span className="truncate" style={{ color: 'var(--foreground)' }} title={lr.rule}>{lr.rule}</span>
              </div>
            )) : (
              <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>No layer rules defined.</p>
            )}
          </div>
        </div>

        <div className="rounded-xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
          <button onClick={() => setShowViolations(!showViolations)}
            className="flex items-center justify-between w-full mb-3 focus:outline-none">
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em]" style={{ color: 'var(--muted-foreground)' }}>
              Detected Violations ({activeViolations.length})
            </h3>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}
              style={{ color: 'var(--muted-foreground)', transform: showViolations ? 'rotate(180deg)' : 'none', transition: 'transform 200ms' }}>
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
          {showViolations && (
            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {activeViolations.length > 0 ? (
                activeViolations.map((v, i) => (
                  <div key={i} className="p-3 rounded-lg border text-xs" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <button
                        onClick={() => handleViolationClick(v.file)}
                        className="font-mono font-semibold hover:underline truncate text-left"
                        style={{ color: 'var(--coral)' }}
                      >
                        {v.file.split('/').pop()}
                      </button>
                      <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-[var(--surface)] border text-[var(--muted-foreground)]">
                        Violation
                      </span>
                    </div>
                    <p style={{ color: 'var(--foreground)' }}>{v.desc}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-center py-4" style={{ color: 'var(--muted-foreground)' }}>
                  No violations detected.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const renderModules = () => (
    treemapData.length === 0 ? (
      <div className="rounded-xl p-12 text-center"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--muted-foreground)' }}
      >
        <p>No module data available.</p>
      </div>
    ) : (
    <div className="grid grid-cols-12 gap-4">
      <div className="col-span-12 lg:col-span-8 rounded-xl p-5"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
        <h3 className="text-xs font-semibold uppercase tracking-[0.1em] mb-3" style={{ color: 'var(--muted-foreground)' }}>
          Module Size (LOC) — colored by Architecture Score
        </h3>
        <ResponsiveContainer width="100%" height={400}>
          <Treemap
            data={treemapData}
            dataKey="size"
            aspectRatio={4 / 3}
            stroke="var(--surface)"
            fill="var(--violet)"
            content={<TreemapCell />}
          />
        </ResponsiveContainer>
      </div>
      <div className="col-span-12 lg:col-span-4 space-y-2 max-h-[460px] overflow-y-auto pr-1">
        {treemapData.map((m) => {
          const scoreColor = getScoreColor(m.score);
          return (
            <div key={m.name} className="flex items-center gap-3 rounded-xl p-3 border transition-colors hover:bg-slate-50 dark:hover:bg-slate-900"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
              <div className="w-3 h-3 rounded-sm flex-shrink-0" style={{ background: scoreColor }} />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold" style={{ color: 'var(--foreground)' }}>{m.name}</p>
                <p className="text-[10px]" style={{ color: 'var(--muted-foreground)' }}>
                  {m.size} entities · Score: <span className="font-bold" style={{ color: scoreColor }}>{m.score}%</span>
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
    )
  );

  const renderDependencies = () => (
    dependencyMatrix.length === 0 ? (
      <div className="rounded-xl p-12 text-center"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--muted-foreground)' }}
      >
        <p>No dependency data available.</p>
      </div>
    ) : (
    <div className="rounded-xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
      <h3 className="text-xs font-semibold uppercase tracking-[0.1em] mb-4" style={{ color: 'var(--muted-foreground)' }}>
        Dependency Matrix
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-xs" style={{ borderCollapse: 'separate', borderSpacing: '4px' }}>
          <thead>
            <tr>
              <th className="p-1.5 text-left font-semibold" style={{ color: 'var(--muted-foreground)' }}>From \ To</th>
              {dependencyMatrix.map((col) => (
                <th key={col} className="p-1.5 text-center font-semibold" style={{ color: 'var(--muted-foreground)' }}>{col.slice(0, 5)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dependencyMatrix.map((row) => {
              const deps = dependencies[row] || {};
              return (
                <tr key={row}>
                  <td className="p-1.5 font-medium" style={{ color: 'var(--foreground)' }}>{row}</td>
                  {dependencyMatrix.map((col) => {
                    const status = deps[col];
                    if (!status) {
                      return (
                        <td key={col} className="p-1.5 text-center">
                          <div className="w-7 h-7 rounded-md mx-auto transition-colors border border-transparent hover:border-slate-300 dark:hover:border-slate-700"
                            style={{ background: 'var(--surface-muted)' }}
                            title={`${row} has no dependency on ${col}`}
                          />
                        </td>
                      );
                    }
                    const color = status === 'emerald' ? 'var(--emerald)' : status === 'amber' ? 'var(--amber)' : 'var(--coral)';
                    return (
                      <td key={col} className="p-1.5 text-center">
                        <div className="w-7 h-7 rounded-md mx-auto transition-all cursor-pointer transform hover:scale-105"
                          style={{
                            background: color,
                            boxShadow: `0 1px 3px color-mix(in oklch, ${color} 30%, transparent)`
                          }}
                          title={`${row} → ${col} coupling is ${status}`}
                        />
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex gap-3 mt-4 flex-wrap">
        {[
          { label: 'Healthy', color: 'var(--emerald)' },
          { label: 'High coupling', color: 'var(--amber)' },
          { label: 'Violation', color: 'var(--coral)' },
          { label: 'No dependency', color: 'var(--surface-muted)' },
        ].map((l) => (
          <div key={l.label} className="flex items-center gap-1.5">
            <div className="w-3.5 h-3.5 rounded" style={{ background: l.color }} />
            <span className="text-[10px]" style={{ color: 'var(--muted-foreground)' }}>{l.label}</span>
          </div>
        ))}
      </div>
    </div>
    )
  );

  const renderHotspots = () => (
    <div className="rounded-xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
      <div className="p-4 pb-0">
        <h3 className="text-xs font-semibold uppercase tracking-[0.1em]" style={{ color: 'var(--muted-foreground)' }}>
          Hotspots — Files with most changes & complexity
        </h3>
      </div>
      <DataTable2026
        data={hotspots}
        columns={hotspotColumns}
        defaultSort={{ key: 'changes', dir: 'desc' }}
      />
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <h2 className="text-lg font-bold" style={{ color: 'var(--foreground)' }}>Architecture</h2>
        <span className="text-xs font-mono" style={{ color: 'var(--muted-foreground)' }}>
          {model?.project_name || 'ecommerce-api'} / {model?.metadata?.version || model?.summary?.archScore?.grade || 'N/A'}
        </span>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 rounded-xl p-1" style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)', width: 'fit-content' }}>
        {TABS.map((tab) => (
          <button key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="px-4 py-2 rounded-lg text-xs font-semibold transition-all"
            style={{
              background: activeTab === tab.id ? 'var(--surface)' : 'transparent',
              color: activeTab === tab.id ? 'var(--foreground)' : 'var(--muted-foreground)',
              boxShadow: activeTab === tab.id ? 'var(--shadow-card)' : 'none',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'layers' && renderLayers()}
      {activeTab === 'modules' && renderModules()}
      {activeTab === 'dependencies' && renderDependencies()}
      {activeTab === 'hotspots' && renderHotspots()}
    </div>
  );
}
