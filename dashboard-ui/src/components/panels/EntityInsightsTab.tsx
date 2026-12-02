import { useState } from 'react';
import { useTranslation } from '@/hooks/useTranslation';
import { SeverityBadge } from '../ui/badge.tsx';

export interface EntityRiskMethod {
  name?: string;
  lineNumber?: number;
}

export interface EntityRiskItem {
  type?: string;
  severity?: string;
  component?: string;
  description?: string;
  recommendation?: string;
  codeSnippet?: string;
  methods?: Array<string | EntityRiskMethod>;
}

export function EntityInsightsTab({ risks = [] }: { risks: EntityRiskItem[] }) {
  const { t } = useTranslation();
  const [expandedRisks, setExpandedRisks] = useState<number[]>([]);

  if (!risks || risks.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>
          {t.get('risks.noRisks', 'No critical risks detected')}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p
        className="text-xs font-semibold uppercase tracking-wider mb-2"
        style={{ color: 'var(--muted-foreground)' }}
      >
        {t.get('risks.title', 'Identified Risks')} ({risks.length})
      </p>
      {risks.map((risk, idx) => {
        const isExpanded = expandedRisks.includes(idx);
        const sev = (risk.severity || '').toLowerCase();
        const badgeSeverity = (
          ['critical', 'error', 'high', 'info', 'low', 'medium', 'ok', 'success', 'warning'].includes(sev)
            ? sev
            : 'info'
        ) as 'critical' | 'error' | 'high' | 'info' | 'low' | 'medium' | 'ok' | 'success' | 'warning';

        return (
          <div
            key={idx}
            className="overflow-hidden rounded-xl"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
          >
            <button
              type="button"
              onClick={() =>
                setExpandedRisks((prev) =>
                  prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
                )
              }
              className="w-full p-4 text-left transition-colors hover:opacity-80 flex items-center justify-between gap-2"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>
                    {risk.type}
                  </p>
                  <SeverityBadge severity={badgeSeverity} />
                </div>
                {risk.methods && risk.methods.length > 0 && (
                  <p className="text-xs mt-1" style={{ color: 'var(--muted-foreground)' }}>
                    {risk.methods.length} {t.get('risks.affectedMethods', 'methods affected')}
                  </p>
                )}
              </div>
              <span
                className="flex-shrink-0 transition-transform duration-200 text-xs"
                style={{
                  transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                  color: 'var(--muted-foreground)',
                }}
              >
                ▼
              </span>
            </button>

            {isExpanded && (
              <div className="border-t px-4 py-3 space-y-3" style={{ borderColor: 'var(--border)' }}>
                {risk.description && (
                  <div>
                    <p className="text-xs font-semibold mb-1" style={{ color: 'var(--muted-foreground)' }}>
                      {t.get('risks.description', 'Description')}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                      {risk.description}
                    </p>
                  </div>
                )}

                {risk.methods && risk.methods.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold mb-2" style={{ color: 'var(--muted-foreground)' }}>
                      {t.get('risks.affectedMethods', 'Affected Methods')} ({risk.methods.length})
                    </p>
                    <div className="space-y-1">
                      {risk.methods.map((method, midx) => {
                        const mn = typeof method === 'string' ? method : method?.name || 'Unknown';
                        const lineNum = typeof method === 'object' ? method?.lineNumber : undefined;
                        return (
                          <div
                            key={midx}
                            className="text-xs font-mono p-2 rounded-lg truncate"
                            style={{
                              background: 'var(--surface)',
                              border: '1px solid var(--border)',
                              borderLeft: '2px solid var(--violet)',
                              color: 'var(--violet)',
                            }}
                          >
                            <div className="truncate">{mn}</div>
                            {lineNum && (
                              <div style={{ color: 'var(--muted-foreground)' }}>Line: {lineNum}</div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {risk.codeSnippet && (
                  <div>
                    <p className="text-xs font-semibold mb-1" style={{ color: 'var(--muted-foreground)' }}>
                      {t.get('risks.codeSnippet', 'Code Snippet')}
                    </p>
                    <pre
                      className="text-xs font-mono p-3 rounded-xl overflow-x-auto max-h-[200px]"
                      style={{
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                        borderLeft: '3px solid var(--violet)',
                      }}
                    >
                      {risk.codeSnippet}
                    </pre>
                  </div>
                )}

                {risk.recommendation && (
                  <div>
                    <p className="text-xs font-semibold mb-1" style={{ color: 'var(--muted-foreground)' }}>
                      {t.get('risks.recommendation', 'Recommendation')}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>
                      {risk.recommendation}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
