import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';
import { useState } from 'react';
import { Bell, CheckCircle2, Cpu, FileText, GitFork, Loader2, Send, XCircle } from 'lucide-react';
import { PageHeader, PremiumCard, StatusPill } from '@/components/premium';
import { useTranslation } from '@/hooks/useTranslation';

// INT27-02/08: only integrations with a real backend are advertised.
// GitLab and generic outbound webhooks have none in this version, so
// their cards were removed instead of showing a permanent dead end.
const INTEGRATION_META = [
  {
    id: 'github',
    name: 'GitHub',
    icon: GitFork,
    color: 'var(--gold)',
    descriptionKey: 'integrationsView.github',
  },
  {
    id: 'slack',
    name: 'Slack',
    icon: Bell,
    color: 'var(--teal)',
    descriptionKey: 'integrationsView.slack',
  },
];

function CapabilityGroup({
  title,
  entries,
  availableLabel,
  unavailableLabel,
}: {
  title: string;
  entries: Array<{ id: string; name: string; available: boolean; detail: string }>;
  availableLabel: string;
  unavailableLabel: string;
}) {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-semibold text-[var(--foreground)]">{title}</h3>
      <ul className="space-y-2">
        {entries.map((entry) => (
          <li key={entry.id} className="flex items-start justify-between gap-3 border-b border-[var(--border)] pb-2 last:border-0 last:pb-0">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--foreground)]">{entry.name}</p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-[var(--muted-foreground)]">{entry.detail}</p>
            </div>
            <StatusPill tone={entry.available ? 'emerald' : 'neutral'}>
              {entry.available ? availableLabel : unavailableLabel}
            </StatusPill>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function IntegrationsView() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const isStatic = sessionStorage.getItem('isStaticMode') === 'true';

  const { data: integrationsData, isLoading } = useQuery({
    queryKey: queryKeys.integrations(),
    queryFn: () => api.getIntegrations(),
    staleTime: 15_000,
    enabled: !isStatic,
  });

  const { data: capabilities, isLoading: capabilitiesLoading } = useQuery({
    queryKey: queryKeys.capabilities(),
    queryFn: () => api.getCapabilities(),
    staleTime: 60_000,
    enabled: !isStatic,
    retry: false,
  });

  const connectedMap = new Map<string, boolean>();
  if (integrationsData?.integrations) {
    for (const integration of integrationsData.integrations) {
      connectedMap.set(integration.name?.toLowerCase(), integration.connected ?? true);
    }
  }

  // This screen can only remove stored credentials. It must not invent a
  // connection by posting a placeholder token, which used to make the UI show
  // "connected" without any working integration.
  const mutation = useMutation({
    mutationFn: async (id: string) => api.deleteIntegration(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.integrations() }),
  });

  // INT27-03: Slack test = explicit preview (dry-run) then one real
  // delivery. The button runs the dry-run first so the operator sees the
  // exact payload; only the second click confirms the send.
  const [slackStage, setSlackStage] = useState<'idle' | 'preview' | 'sent' | 'error'>('idle');
  const slackTest = useMutation({
    mutationFn: async () => {
      if (slackStage !== 'preview') {
        await api.notifySlack('APKG · mensaje de prueba de integración', true);
        return 'preview' as const;
      }
      await api.notifySlack('APKG · mensaje de prueba de integración', false);
      return 'sent' as const;
    },
    onSuccess: (stage) => setSlackStage(stage),
    onError: () => setSlackStage('error'),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.get('integrationsView.eyebrow')}
        title={t.get('integrationsView.title')}
        description={t.get('integrationsView.description')}
        actions={<StatusPill tone="neutral">{t.get('integrationsView.credentialsOnly')}</StatusPill>}
      />

      {isStatic && (
        <PremiumCard className="p-4 text-xs text-[var(--muted-foreground)]">
          {t.get('integrationsView.staticMode')}
        </PremiumCard>
      )}

      <PremiumCard className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cpu size={16} className="text-[var(--teal)]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[var(--foreground)]">{t.get('integrationsView.capabilitiesTitle')}</h2>
          </div>
          {capabilities && (
            <StatusPill tone={capabilities.pdf_renderer === 'modern' ? 'emerald' : 'gold'}>
              {capabilities.pdf_renderer === 'modern'
                ? t.get('integrationsView.pdfModern')
                : t.get('integrationsView.pdfReportlab')}
            </StatusPill>
          )}
        </div>
        <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
          {t.get('integrationsView.capabilitiesBody')}
        </p>
        {capabilitiesLoading ? (
          <p className="py-2 text-xs text-[var(--muted-foreground)]">{t.get('integrationsView.capabilitiesLoading')}</p>
        ) : capabilities ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <CapabilityGroup
              title={t.get('integrationsView.analyzers')}
              entries={capabilities.analyzers}
              availableLabel={t.get('integrationsView.available')}
              unavailableLabel={t.get('integrationsView.unavailable')}
            />
            <CapabilityGroup
              title={t.get('integrationsView.renderers')}
              entries={capabilities.renderers}
              availableLabel={t.get('integrationsView.available')}
              unavailableLabel={t.get('integrationsView.unavailable')}
            />
          </div>
        ) : (
          <p className="py-2 text-xs text-[var(--muted-foreground)]">
            {t.get('integrationsView.capabilitiesUnavailable')}
          </p>
        )}
        {capabilities && capabilities.languages && capabilities.languages.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              {t.get('integrationsView.languages')}
            </h3>
            <ul className="flex flex-wrap gap-2">
              {capabilities.languages.map((language) => (
                <li key={language.id}>
                  <StatusPill tone="neutral">
                    {language.id} · {language.extensions.join(' ')}
                  </StatusPill>
                </li>
              ))}
            </ul>
          </div>
        )}
        {capabilities && (
          <p className="flex items-center gap-1.5 text-[10px] text-[var(--faint-foreground)]">
            <FileText size={16} aria-hidden="true" />
            APKG {capabilities.apkg_version} · Python {capabilities.python_version}
          </p>
        )}
      </PremiumCard>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {INTEGRATION_META.map((meta) => {
          const Icon = meta.icon;
          const connected = connectedMap.get(meta.id) ?? false;
          const loading = mutation.isPending && mutation.variables === meta.id;
          return (
            <PremiumCard key={meta.id} className="flex flex-col gap-4 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl"
                    style={{ background: `color-mix(in oklch, ${meta.color} 12%, transparent)`, color: meta.color }}
                  >
                    {loading ? (
                      <Loader2 size={20} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Icon size={20} aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-[var(--foreground)]">{meta.name}</h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
                      {t.get(meta.descriptionKey)}
                    </p>
                  </div>
                </div>
                <span className="flex-shrink-0">
                  {connected ? (
                    <CheckCircle2
                      size={16}
                      className="text-[var(--emerald)]"
                      aria-label={t.get('integrationsView.connected')}
                    />
                  ) : (
                    <XCircle
                      size={16}
                      className="text-[var(--muted-foreground)]"
                      aria-label={t.get('integrationsView.notConfigured')}
                    />
                  )}
                </span>
              </div>
              {meta.id === 'slack' && (
                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={slackTest.isPending || isStatic || !connected}
                    onClick={() => slackTest.mutate()}
                    className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Send size={16} aria-hidden="true" />
                    {slackTest.isPending
                      ? t.get('integrationsView.slackSending')
                      : t.get('integrationsView.slackTest')}
                  </button>
                  {slackStage === 'preview' && (
                    <p className="text-[11px] text-[var(--muted-foreground)]" role="status">
                      {t.get('integrationsView.slackPreview')}
                    </p>
                  )}
                  {slackStage === 'sent' && (
                    <p className="text-[11px] font-semibold text-[var(--emerald)]" role="status">
                      {t.get('integrationsView.slackSent')}
                    </p>
                  )}
                  {slackStage === 'error' && (
                    <p className="text-[11px] font-semibold text-[var(--coral)]" role="alert">
                      {t.get('integrationsView.slackError')}
                    </p>
                  )}
                </div>
              )}
              <button
                type="button"
                disabled={loading || isStatic || !connected}
                onClick={() => mutation.mutate(meta.id)}
                className="w-full rounded-lg border border-[var(--border)] py-2 text-xs font-semibold text-[var(--muted-foreground)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--foreground)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading
                  ? t.get('integrationsView.removing')
                  : connected
                    ? t.get('integrationsView.removeCredential')
                    : t.get('integrationsView.notConfigured')}
              </button>
            </PremiumCard>
          );
        })}
      </div>

      <PremiumCard className="p-4 text-xs leading-relaxed text-[var(--muted-foreground)]">
        {t.get('integrationsView.footer')}
      </PremiumCard>

      {isLoading && (
        <p className="py-6 text-center text-xs text-[var(--muted-foreground)]">{t.get('integrationsView.loading')}</p>
      )}
    </div>
  );
}
