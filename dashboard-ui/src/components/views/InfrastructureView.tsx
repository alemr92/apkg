import { Server, Database, Boxes, Info } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import type { AnalysisModel } from '@/types';

interface InfrastructureViewProps {
  model?: AnalysisModel;
}

interface DetectableTech {
  label: string;
  values: string[];
  icon: typeof Server;
}

/**
 * Static technology inventory.
 *
 * APKG is a source-code analyzer. It does not collect CPU, memory, request
 * rates, replica health, or cluster status. The previous version of this view
 * displayed hardcoded infrastructure metrics as if they were live telemetry.
 * This version only shows what is actually present in the persisted model.
 */
export function InfrastructureView({ model }: InfrastructureViewProps) {
  const { t } = useTranslation();
  const stack = (model as any)?.technology_stack || {};

  const groups: DetectableTech[] = [
    { label: t.get('infrastructureView.platforms', 'Platforms'), values: stack.platforms || [], icon: Server },
    { label: t.get('infrastructureView.frameworks', 'Frameworks'), values: stack.frameworks || [], icon: Boxes },
    { label: t.get('infrastructureView.libraries', 'Libraries'), values: stack.libraries || [], icon: Database },
    { label: t.get('infrastructureView.patterns', 'Detected patterns'), values: stack.patterns || [], icon: Boxes },
  ].filter((group) => group.values.length > 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2.5" style={{ color: 'var(--foreground)' }}>
          <Server className="h-6 w-6 text-[var(--violet)]" />
          <span>{t.get('infrastructureView.title', 'Infrastructure & Services Stack')}</span>
        </h2>
        <p className="mt-1 text-sm" style={{ color: 'var(--muted-foreground)' }}>
          {t.get(
            'infrastructureView.subtitle',
            'Technology inventory detected from source code. Runtime health is not collected by APKG.',
          )}
        </p>
      </div>

      <div
        className="rounded-xl border p-4 flex items-start gap-3"
        style={{
          background: 'color-mix(in oklch, var(--amber) 8%, var(--surface))',
          borderColor: 'color-mix(in oklch, var(--amber) 30%, var(--border))',
        }}
      >
        <Info className="h-5 w-5 flex-shrink-0 mt-0.5" style={{ color: 'var(--amber)' }} />
        <div className="text-xs leading-relaxed" style={{ color: 'var(--muted-foreground)' }}>
          <p className="font-semibold" style={{ color: 'var(--foreground)' }}>
            {t.get('infrastructureView.noTelemetryTitle', 'No runtime telemetry')}
          </p>
          <p>
            {t.get(
              'infrastructureView.noTelemetryBody',
              'APKG performs deterministic static analysis. It cannot report CPU load, memory usage, active connections, latency, replica health, or cluster status without a separate monitoring integration.',
            )}
          </p>
        </div>
      </div>

      {groups.length === 0 ? (
        <div
          className="rounded-xl border p-8 text-center text-sm"
          style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
        >
          {t.get(
            'infrastructureView.empty',
            'No technology stack was detected in this analysis model.',
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {groups.map((group) => {
            const Icon = group.icon;
            return (
              <div
                key={group.label}
                className="rounded-xl border p-5"
                style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <Icon className="h-4 w-4" style={{ color: 'var(--violet)' }} />
                  <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>
                    {group.label}
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {group.values.map((value: string) => (
                    <span
                      key={value}
                      className="rounded-lg border px-2.5 py-1 text-xs font-semibold"
                      style={{
                        background: 'var(--surface-muted)',
                        borderColor: 'var(--border)',
                        color: 'var(--foreground)',
                      }}
                    >
                      {value}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
