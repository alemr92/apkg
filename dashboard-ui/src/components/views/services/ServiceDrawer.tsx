/**
 * Service detail drawer for ServicesView (FE-05 split).
 *
 * Extracted verbatim: summary/endpoints/dependencies/detail tabs for a
 * selected service. Selection state stays in ServicesView.
 */
import { Share2 } from 'lucide-react';
import { Drawer2026, DrawerSection } from '../../ui/Drawer2026.tsx';
import { StatusPill } from '@/components/premium';
import {
  DRAWER_TABS,
  displayType,
  entityLoc,
  riskLabel,
  type RiskLevel,
  type ServiceDependency,
  type ServiceEndpoint,
  type ServiceEntity,
} from './config';

interface ServiceDrawerProps {
  t: {
    get: (key: string, fallback?: string) => string;
    replace: (text: string, vars: Record<string, string | number>) => string;
  };
  service: ServiceEntity | null;
  tab: number;
  onTabChange: (index: number) => void;
  onClose: () => void;
  getRisk: (entity: ServiceEntity) => RiskLevel;
}

export function ServiceDrawer({ t, service, tab, onTabChange, onClose, getRisk }: ServiceDrawerProps) {
  return (
    <Drawer2026 open={!!service} onClose={onClose} title={service?.name || t.get('servicesView.componentFallback')} width={520}>
      {service && (
        <div className="flex h-full flex-col">
          <div className="mb-4 flex w-fit gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-0.5">
            {DRAWER_TABS.map((tabKey, index) => (
              <button
                key={tabKey}
                type="button"
                onClick={() => onTabChange(index)}
                className="rounded px-3 py-1.5 text-[11px] font-semibold transition-colors"
                style={{
                  background: tab === index ? 'var(--surface)' : 'transparent',
                  color: tab === index ? 'var(--foreground)' : 'var(--muted-foreground)',
                  boxShadow: tab === index ? 'var(--shadow-card)' : 'none',
                }}
              >
                {t.get(`servicesView.tabs.${tabKey}`)}
              </button>
            ))}
          </div>

          {tab === 0 && (
            <div className="space-y-4">
              <DrawerSection label={t.get('servicesView.typeLabel')}>
                <span className="text-sm font-medium text-[var(--gold)]">
                  {displayType(service, t.get)}
                </span>
              </DrawerSection>
              <DrawerSection label={t.get('servicesView.riskLabel')}>
                <StatusPill tone={getRisk(service) === 'high' ? 'coral' : getRisk(service) === 'medium' ? 'gold' : getRisk(service) === 'low' ? 'teal' : 'neutral'}>
                  {riskLabel(getRisk(service), t.get)}
                </StatusPill>
              </DrawerSection>
              <DrawerSection label={t.get('servicesView.metricsLabel')}>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: service.methods?.length || 0, label: t.get('servicesView.metricLabels.methods'), color: 'var(--sky)' },
                    { value: service.dependencies?.length || 0, label: t.get('servicesView.metricLabels.dependencies'), color: 'var(--teal)' },
                    { value: entityLoc(service), label: t.get('servicesView.metricLabels.loc'), color: 'var(--gold)' },
                    { value: service.fields?.length || 0, label: t.get('servicesView.metricLabels.fields'), color: 'var(--rose)' },
                  ].map((metric) => (
                    <div key={metric.label} className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-center">
                      <p className="text-lg font-semibold tabular-nums" style={{ color: metric.color }}>
                        {metric.value}
                      </p>
                      <p className="text-[10px] text-[var(--muted-foreground)]">{metric.label}</p>
                    </div>
                  ))}
                </div>
              </DrawerSection>
              {service.package && (
                <DrawerSection label={t.get('servicesView.packageLabel')}>
                  <p className="break-all font-mono text-xs text-[var(--foreground)]">{service.package}</p>
                </DrawerSection>
              )}
            </div>
          )}

          {tab === 1 && (
            <div>
              {(service.endpoints?.length ?? 0) > 0 ? (
                <div className="space-y-1.5">
                  {(service.endpoints ?? []).map((endpoint: ServiceEndpoint, index: number) => {
                    const method = (endpoint.method || endpoint.httpMethod || endpoint.http_method || 'GET').toUpperCase();
                    const methodColor =
                      method === 'GET'
                        ? 'var(--emerald)'
                        : method === 'POST'
                          ? 'var(--sky)'
                          : method === 'PUT'
                            ? 'var(--gold)'
                            : method === 'DELETE'
                              ? 'var(--coral)'
                              : 'var(--muted-foreground)';
                    return (
                      <div
                        key={index}
                        className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-2 text-xs"
                      >
                        <span
                          className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold"
                          style={{ background: `color-mix(in oklch, ${methodColor} 15%, transparent)`, color: methodColor }}
                        >
                          {method}
                        </span>
                        <span className="font-mono text-[var(--foreground)]">{endpoint.path || endpoint.route || '/'}</span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-[var(--muted-foreground)]">{t.get('servicesView.noEndpoints')}</p>
              )}
            </div>
          )}

          {tab === 2 && (
            <div>
              {(service.dependencies?.length ?? 0) > 0 ? (
                <div className="space-y-1.5">
                  {(service.dependencies ?? []).map((dependency: string | ServiceDependency, index: number) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-2 font-mono text-xs text-[var(--foreground)]"
                    >
                      <Share2 size={12} className="text-[var(--gold)]" aria-hidden="true" />
                      {typeof dependency === 'string' ? dependency : dependency.name || '—'}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-[var(--muted-foreground)]">{t.get('servicesView.noDependencies')}</p>
              )}
            </div>
          )}

          {tab === 3 && (
            <div className="space-y-4">
              <DrawerSection label={t.get('servicesView.couplingMetrics')}>
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-center">
                    <p className="text-lg font-semibold tabular-nums text-[var(--sky)]">
                      {service.coupling_metrics?.fan_in ?? 0}
                    </p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">Fan-in</p>
                  </div>
                  <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-center">
                    <p className="text-lg font-semibold tabular-nums text-[var(--rose)]">
                      {service.coupling_metrics?.fan_out ?? 0}
                    </p>
                    <p className="text-[10px] text-[var(--muted-foreground)]">Fan-out</p>
                  </div>
                </div>
              </DrawerSection>
              <DrawerSection label={t.get('servicesView.metricLabels.methods')}>
                {service.methods?.length > 0 ? (
                  <div className="space-y-1">
                    {service.methods.slice(0, 12).map((method, index: number) => {
                      const rawMethod = method as { name?: string; lines_of_code?: number; loc?: number };
                      const name = typeof method === 'string' ? method : rawMethod.name || t.replace(t.get('servicesView.methodFallback'), { index });
                      const loc = typeof method === 'object' ? rawMethod.lines_of_code ?? rawMethod.loc : undefined;
                      return (
                        <div
                          key={index}
                          className="flex items-center justify-between rounded border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1 text-xs"
                        >
                          <span className="font-mono text-[var(--foreground)]">{name}</span>
                          {loc !== undefined && <span className="tabular-nums text-[var(--muted-foreground)]">{loc} LOC</span>}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-[var(--muted-foreground)]">{t.get('servicesView.noMethodDetail')}</p>
                )}
              </DrawerSection>
            </div>
          )}
        </div>
      )}
    </Drawer2026>
  );
}
