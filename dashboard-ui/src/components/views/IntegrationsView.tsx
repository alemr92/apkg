import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Bell, CheckCircle2, Cpu, FileText, GitBranch, GitFork, Loader2, Webhook, XCircle } from 'lucide-react';
import { PageHeader, PremiumCard, StatusPill } from '@/components/premium';

const INTEGRATION_META = [
  {
    id: 'github',
    name: 'GitHub',
    icon: GitFork,
    color: 'var(--gold)',
    description: 'Almacena un token verificado de GitHub. El análisis por push no está implementado en esta versión.',
  },
  {
    id: 'gitlab',
    name: 'GitLab',
    icon: GitBranch,
    color: 'var(--sky)',
    description: 'Solo almacenamiento de credenciales. No existe un worker de sincronización con GitLab.',
  },
  {
    id: 'slack',
    name: 'Slack',
    icon: Bell,
    color: 'var(--teal)',
    description: 'Almacena un webhook verificado de Slack. APKG todavía no envía notificaciones automáticas.',
  },
  {
    id: 'webhook',
    name: 'Webhooks',
    icon: Webhook,
    color: 'var(--rose)',
    description: 'No hay un worker de entrega de webhooks salientes implementado en esta versión.',
  },
];

function CapabilityGroup({
  title,
  entries,
}: {
  title: string;
  entries: Array<{ id: string; name: string; available: boolean; detail: string }>;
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
              {entry.available ? 'Disponible' : 'No disponible'}
            </StatusPill>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function IntegrationsView() {
  const queryClient = useQueryClient();
  const isStatic = sessionStorage.getItem('isStaticMode') === 'true';

  const { data: integrationsData, isLoading } = useQuery({
    queryKey: ['integrations'],
    queryFn: () => api.getIntegrations(),
    staleTime: 15_000,
    enabled: !isStatic,
  });

  const { data: capabilities, isLoading: capabilitiesLoading } = useQuery({
    queryKey: ['capabilities'],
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
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['integrations'] }),
  });

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Sistema"
        title="Integraciones"
        description="Estado de las credenciales reportado por la API. Esta pantalla no ejecuta sincronizaciones."
        actions={<StatusPill tone="neutral">Solo credenciales</StatusPill>}
      />

      {isStatic && (
        <PremiumCard className="p-4 text-xs text-[var(--muted-foreground)]">
          Modo informe estático: las integraciones son de solo lectura hasta conectar un backend.
        </PremiumCard>
      )}

      <PremiumCard className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Cpu size={16} className="text-[var(--teal)]" aria-hidden="true" />
            <h2 className="text-sm font-semibold text-[var(--foreground)]">Capacidades del entorno</h2>
          </div>
          {capabilities && (
            <StatusPill tone={capabilities.pdf_renderer === 'modern' ? 'emerald' : 'gold'}>
              PDF: {capabilities.pdf_renderer === 'modern' ? 'moderno' : 'ReportLab'}
            </StatusPill>
          )}
        </div>
        <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
          Detección real de analizadores y renderizadores opcionales en el servidor. Las capacidades no disponibles se
          declaran en la UI y no se simulan.
        </p>
        {capabilitiesLoading ? (
          <p className="py-2 text-xs text-[var(--muted-foreground)]">Consultando capacidades…</p>
        ) : capabilities ? (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <CapabilityGroup title="Analizadores" entries={capabilities.analyzers} />
            <CapabilityGroup title="Renderizadores" entries={capabilities.renderers} />
          </div>
        ) : (
          <p className="py-2 text-xs text-[var(--muted-foreground)]">
            No se pudieron consultar las capacidades del backend.
          </p>
        )}
        {capabilities && (
          <p className="flex items-center gap-1.5 text-[10px] text-[var(--faint-foreground)]">
            <FileText size={12} aria-hidden="true" />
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
                      <Loader2 size={19} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Icon size={19} aria-hidden="true" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-sm font-semibold text-[var(--foreground)]">{meta.name}</h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
                      {meta.description}
                    </p>
                  </div>
                </div>
                <span className="flex-shrink-0">
                  {connected ? (
                    <CheckCircle2 size={16} className="text-[var(--emerald)]" aria-label="Conectado" />
                  ) : (
                    <XCircle size={16} className="text-[var(--muted-foreground)]" aria-label="No configurado" />
                  )}
                </span>
              </div>
              <button
                type="button"
                disabled={loading || isStatic || !connected}
                onClick={() => mutation.mutate(meta.id)}
                className="w-full rounded-lg border border-[var(--border)] py-2 text-xs font-semibold text-[var(--muted-foreground)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--foreground)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? 'Eliminando…' : connected ? 'Eliminar credencial' : 'No configurado'}
              </button>
            </PremiumCard>
          );
        })}
      </div>

      <PremiumCard className="p-4 text-xs leading-relaxed text-[var(--muted-foreground)]">
        Las credenciales de GitHub, Slack y Jira pueden configurarse a través de la API. GitLab y la entrega de
        webhooks no están implementados. Almacenar una credencial no equivale a una sincronización activa, y no hay
        ningún worker de integración en segundo plano en esta versión.
      </PremiumCard>

      {isLoading && (
        <p className="py-6 text-center text-xs text-[var(--muted-foreground)]">Cargando integraciones…</p>
      )}
    </div>
  );
}
