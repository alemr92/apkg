import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { GitFork, GitBranch, Bell, Webhook, CheckCircle2, XCircle, Loader2 } from 'lucide-react';

const INTEGRATION_META = [
  {
    id: 'github',
    name: 'GitHub',
    icon: GitFork,
    color: 'var(--violet)',
    description: 'Stores a verified GitHub token. Push-triggered analysis is not implemented in this build.',
  },
  {
    id: 'gitlab',
    name: 'GitLab',
    icon: GitBranch,
    color: 'var(--sky)',
    description: 'Credential storage only. No GitLab synchronization worker is implemented.',
  },
  {
    id: 'slack',
    name: 'Slack',
    icon: Bell,
    color: 'var(--emerald)',
    description: 'Stores a verified Slack webhook. APKG does not send notifications automatically yet.',
  },
  {
    id: 'webhook',
    name: 'Webhooks',
    icon: Webhook,
    color: 'var(--amber)',
    description: 'No outbound webhook delivery worker is implemented in this build.',
  },
];

export function IntegrationsView() {
  const queryClient = useQueryClient();
  const isStatic = sessionStorage.getItem('isStaticMode') === 'true';

  const { data: integrationsData, isLoading } = useQuery({
    queryKey: ['integrations'],
    queryFn: () => api.getIntegrations(),
    staleTime: 15_000,
    enabled: !isStatic,
  });

  const connectedMap = new Map<string, boolean>();
  if (integrationsData?.integrations) {
    for (const int of integrationsData.integrations) {
      connectedMap.set(int.name?.toLowerCase(), int.connected ?? true);
    }
  }

  // This screen can only remove stored credentials. It must not invent a
  // connection by posting a placeholder token, which used to make the UI show
  // "connected" without any working integration.
  const mutation = useMutation({
    mutationFn: async (id: string) => api.deleteIntegration(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['integrations'] }),
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--foreground)]">Integrations</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-1">
          Credential status reported by the API. This screen does not perform synchronization.
        </p>
      </div>

      {isStatic && (
        <div className="rounded-xl border border-[var(--border)] p-4 text-xs text-[var(--muted-foreground)]" style={{ background: 'var(--surface)' }}>
          Static report mode: integrations are read-only until a backend is connected.
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {INTEGRATION_META.map((meta) => {
          const Icon = meta.icon;
          const connected = connectedMap.get(meta.id) ?? false;
          const loading = mutation.isPending && mutation.variables?.id === meta.id;
          return (
            <div key={meta.id}
              className="rounded-2xl border border-border/60 p-5 flex flex-col gap-4 transition-all hover:shadow-md"
              style={{ background: 'var(--surface)' }}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl" style={{ background: `color-mix(in oklch, ${meta.color} 12%, transparent)` }}>
                    {loading ? <Loader2 size={20} className="animate-spin" style={{ color: meta.color }} /> : <Icon size={20} style={{ color: meta.color }} />}
                  </div>
                  <div>
                    <h2 className="font-bold text-sm text-[var(--foreground)]">{meta.name}</h2>
                    <p className="text-xs text-[var(--muted-foreground)] mt-0.5">{meta.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  {connected ? (
                    <CheckCircle2 size={16} className="text-[var(--emerald)]" />
                  ) : (
                    <XCircle size={16} className="text-[var(--muted-foreground)]" />
                  )}
                </div>
              </div>
              <button disabled={loading || isStatic || !connected}
                onClick={() => mutation.mutate(meta.id)}
                className={`w-full py-2 rounded-full text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                  connected
                    ? 'border border-border/60 text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)]'
                    : 'border border-border/60 text-[var(--muted-foreground)]'
                }`}>
                {loading ? 'Removing...' : connected ? 'Remove credential' : 'Not configured'}
              </button>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-[var(--border)] p-4 text-xs leading-relaxed text-[var(--muted-foreground)]" style={{ background: 'var(--surface)' }}>
        Credentials for GitHub, Slack, and Jira can be configured through the API. GitLab and
        webhook delivery are not implemented. Storing a credential is not the same as an active
        synchronization, and no background integration worker is running in this build.
      </div>

      {isLoading && (
        <div className="text-center py-8 text-xs text-[var(--muted-foreground)]">Loading integrations...</div>
      )}
    </div>
  );
}
