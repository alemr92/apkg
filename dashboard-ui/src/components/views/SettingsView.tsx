import { useState, useEffect } from 'react';
import {
  CreditCard,
  GitBranch,
  Layout,
  MessageSquare,
  Moon,
  Puzzle,
  Shield,
  Sun,
  Terminal,
  User,
  Users,
  X,
} from 'lucide-react';
import { useDashboardStore } from '@/state/dashboardStore';
import { useTranslation } from '@/hooks/useTranslation';
import { api } from '@/lib/api';
import { PageHeader, PremiumCard, StatusPill } from '@/components/premium';

type SettingsTab =
  | 'profile'
  | 'team'
  | 'billing'
  | 'appearance'
  | 'api-keys'
  | 'notifications'
  | 'integrations';

const TAB_ICONS = {
  profile: User,
  team: Users,
  billing: CreditCard,
  appearance: Shield,
  'api-keys': Terminal,
  notifications: MessageSquare,
  integrations: Puzzle,
} as const;

const TABS: Array<{ id: SettingsTab; key: string }> = [
  { id: 'profile', key: 'settingsView.tabs.profile' },
  { id: 'team', key: 'settingsView.tabs.team' },
  { id: 'billing', key: 'settingsView.tabs.billing' },
  { id: 'appearance', key: 'settingsView.tabs.appearance' },
  { id: 'api-keys', key: 'settingsView.tabs.apiKeys' },
  { id: 'notifications', key: 'settingsView.tabs.notifications' },
  { id: 'integrations', key: 'settingsView.tabs.integrations' },
];

// Only providers with a real server-side validation routine are listed here.
const INTEGRATIONS_LIST = [
  { name: 'GitHub', icon: GitBranch, color: 'var(--gold)', connected: false },
  { name: 'Jira', icon: Layout, color: 'var(--sky)', connected: false },
  { name: 'Slack', icon: MessageSquare, color: 'var(--teal)', connected: false },
];

const ACCENT_COLORS = [
  { name: 'gold', key: 'settingsView.accent.gold' },
  { name: 'teal', key: 'settingsView.accent.teal' },
  { name: 'rose', key: 'settingsView.accent.rose' },
  { name: 'sky', key: 'settingsView.accent.sky' },
  { name: 'emerald', key: 'settingsView.accent.emerald' },
  { name: 'coral', key: 'settingsView.accent.coral' },
] as const;

const ACCENT_HEX = {
  dark: {
    gold: '#e9c46a',
    teal: '#5eead4',
    rose: '#f9a8d4',
    sky: '#93c5fd',
    emerald: '#6ee7b7',
    coral: '#f87171',
  },
  light: {
    gold: '#9a6f13',
    teal: '#0f766e',
    rose: '#b03a72',
    sky: '#1d4ed8',
    emerald: '#047857',
    coral: '#b42318',
  },
} as const;

function UnavailablePanel({ title, description }: { title: string; description: string }) {
  const { t } = useTranslation();
  return (
    <PremiumCard className="space-y-2 p-5">
      <div className="flex items-center gap-2">
        <StatusPill tone="neutral">{t.get('settingsView.unavailable')}</StatusPill>
      </div>
      <h3 className="text-sm font-semibold text-[var(--foreground)]">{title}</h3>
      <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">{description}</p>
    </PremiumCard>
  );
}

export function SettingsView() {
  const { t } = useTranslation();
  const theme = useDashboardStore((s) => s.theme);
  const setTheme = useDashboardStore((s) => s.setTheme);
  const accentColor = useDashboardStore((s) => s.accentColor);
  const setAccentColor = useDashboardStore((s) => s.setAccentColor);

  const [activeTab, setActiveTab] = useState<SettingsTab>('appearance');
  const [integrations, setIntegrations] = useState(INTEGRATIONS_LIST);
  const [font, setFont] = useState('Inter');

  const [showConnectModal, setShowConnectModal] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<any>(null);
  const [integrationToken, setIntegrationToken] = useState('');
  const [integrationUrl, setIntegrationUrl] = useState('');
  const [integrationEmail, setIntegrationEmail] = useState('');
  const [modalError, setModalError] = useState('');
  const [modalLoading, setModalLoading] = useState(false);

  const fetchIntegrations = async () => {
    try {
      const data = await api.getIntegrations();
      setIntegrations((prev) =>
        prev.map((localInt) => {
          const remote = data.integrations.find(
            (r: any) => r.name.toLowerCase() === localInt.name.toLowerCase(),
          );
          if (remote) {
            return {
              ...localInt,
              connected: remote.connected,
              token: remote.token,
              url: remote.url,
              email: remote.email,
            };
          }
          return localInt;
        }),
      );
    } catch (err) {
      console.error('No se pudieron cargar las integraciones', err);
    }
  };

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const handleToggleIntegration = async (name: string) => {
    const target = integrations.find((item) => item.name === name);
    if (!target) return;

    if (target.connected) {
      const message = t.replace(
        t.get('settingsView.disconnectConfirm', '¿Desconectar {name}? Se eliminará la credencial almacenada.'),
        { name },
      );
      if (window.confirm(message)) {
        try {
          await api.deleteIntegration(name);
          setIntegrations((prev) =>
            prev.map((item) =>
              item.name === name
                ? { ...item, connected: false, token: undefined, url: undefined, email: undefined }
                : item,
            ),
          );
        } catch (err: any) {
          window.alert(err.message || t.get('settingsView.disconnectFailed'));
        }
      }
    } else {
      setSelectedIntegration(target);
      setIntegrationToken('');
      setIntegrationUrl(name === 'Jira' ? 'https://your-domain.atlassian.net' : '');
      setIntegrationEmail('');
      setModalError('');
      setModalLoading(false);
      setShowConnectModal(true);
    }
  };

  const handleConnectSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedIntegration || !integrationToken.trim()) return;

    setModalLoading(true);
    setModalError('');

    try {
      await api.saveIntegration({
        name: selectedIntegration.name,
        token: integrationToken,
        url: selectedIntegration.name === 'Jira' ? integrationUrl : undefined,
        email: selectedIntegration.name === 'Jira' ? integrationEmail : undefined,
      });

      setIntegrations((prev) =>
        prev.map((item) => {
          if (item.name === selectedIntegration.name) {
            return {
              ...item,
              connected: true,
              url: selectedIntegration.name === 'Jira' ? integrationUrl : undefined,
              email: selectedIntegration.name === 'Jira' ? integrationEmail : undefined,
            };
          }
          return item;
        }),
      );
      setShowConnectModal(false);
    } catch (err: any) {
      setModalError(
        err.data?.detail ||
          err.message ||
          t.get('settingsView.verificationFailed'),
      );
    } finally {
      setModalLoading(false);
    }
  };

  const accentHex = ACCENT_HEX[theme === 'light' ? 'light' : 'dark'];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.get('settingsView.eyebrow')}
        title={t.get('settingsView.title')}
        description={t.get('settingsView.description')}
      />

      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        <nav
          aria-label={t.get('settingsView.sectionsAria')}
          className="flex w-full flex-shrink-0 gap-1 overflow-x-auto pb-1 lg:block lg:w-48 lg:pb-0"
        >
          {TABS.map((tab) => {
            const Icon = TAB_ICONS[tab.id];
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTab(tab.id)}
                className="flex w-auto flex-shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-4 py-2.5 text-left text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] lg:w-full"
                style={{
                  background: active ? 'color-mix(in oklch, var(--gold) 10%, transparent)' : 'transparent',
                  color: active ? 'var(--gold)' : 'var(--muted-foreground)',
                }}
              >
                <Icon aria-hidden="true" size={14} />
                {t.get(tab.key)}
              </button>
            );
          })}
        </nav>

        <div className="w-full min-w-0 max-w-2xl flex-1 space-y-6">
          {activeTab === 'profile' && (
            <UnavailablePanel
              title={t.get('settingsView.profileTitle')}
              description={t.get('settingsView.profileDescription')}
            />
          )}

          {activeTab === 'team' && (
            <UnavailablePanel
              title={t.get('settingsView.teamTitle')}
              description={t.get('settingsView.teamDescription')}
            />
          )}

          {activeTab === 'billing' && (
            <UnavailablePanel
              title={t.get('settingsView.billingTitle')}
              description={t.get('settingsView.billingDescription')}
            />
          )}

          {activeTab === 'appearance' && (
            <>
              <PremiumCard className="p-5">
                <h3 className="mb-1 text-sm font-semibold text-[var(--foreground)]">
                  {t.get('settingsView.themeTitle')}
                </h3>
                <p className="mb-4 text-xs text-[var(--muted-foreground)]">
                  {t.get('settingsView.themeDescription')}
                </p>
                <div className="flex gap-3">
                  {(['light', 'dark'] as const).map((value) => {
                    const active = theme === value;
                    const Icon = value === 'light' ? Sun : Moon;
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => {
                          setTheme(value);
                          document.documentElement.classList.toggle('dark', value === 'dark');
                          document.documentElement.classList.toggle('light', value === 'light');
                        }}
                        aria-pressed={active}
                        className="flex h-20 flex-1 items-center justify-center gap-2 rounded-xl text-sm font-semibold transition-colors"
                        style={{
                          background: active ? 'color-mix(in oklch, var(--gold) 10%, transparent)' : 'var(--surface-muted)',
                          border: active ? '2px solid var(--gold)' : '1px solid var(--border)',
                          color: active ? 'var(--gold)' : 'var(--muted-foreground)',
                        }}
                      >
                        <Icon size={16} aria-hidden="true" />
                        {value === 'light'
                          ? t.get('settingsView.light')
                          : t.get('settingsView.dark')}
                      </button>
                    );
                  })}
                </div>
              </PremiumCard>

              <PremiumCard className="p-5">
                <h3 className="mb-1 text-sm font-semibold text-[var(--foreground)]">
                  {t.get('settingsView.accentTitle')}
                </h3>
                <p className="mb-4 text-xs text-[var(--muted-foreground)]">
                  {t.get('settingsView.accentDescription')}
                </p>
                <div className="flex flex-wrap gap-3">
                  {ACCENT_COLORS.map((color) => {
                    const active = color.name === accentColor;
                    const value = accentHex[color.name as keyof typeof accentHex];
                    return (
                      <button
                        key={color.name}
                        type="button"
                        onClick={() => setAccentColor(color.name)}
                        aria-label={t.get(color.key)}
                        aria-pressed={active}
                        title={t.get(color.key)}
                        className="h-9 w-9 rounded-full transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)]"
                        style={{
                          background: value,
                          transform: active ? 'scale(1.15)' : 'scale(1)',
                          outline: active ? `3px solid color-mix(in oklch, ${value} 30%, transparent)` : 'none',
                          outlineOffset: '2px',
                        }}
                      />
                    );
                  })}
                </div>
              </PremiumCard>

              <PremiumCard className="p-5">
                <h3 className="mb-3 text-sm font-semibold text-[var(--foreground)]">
                  {t.get('settingsView.typographyTitle')}
                </h3>
                <div>
                  <label
                    htmlFor="settings-font-family"
                    className="mb-1 block text-xs font-semibold text-[var(--muted-foreground)]"
                  >
                    {t.get('settingsView.fontFamily')}
                  </label>
                  <select
                    id="settings-font-family"
                    value={font}
                    onChange={(event) => {
                      setFont(event.target.value);
                      document.body.style.fontFamily =
                        event.target.value === 'IBM Plex Sans'
                          ? '"IBM Plex Sans", sans-serif'
                          : event.target.value === 'Geist'
                            ? 'Geist, sans-serif'
                            : 'Inter, sans-serif';
                    }}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
                  >
                    <option value="Inter">Inter</option>
                    <option value="Geist">Geist</option>
                    <option value="IBM Plex Sans">IBM Plex Sans</option>
                  </select>
                </div>
              </PremiumCard>
            </>
          )}

          {activeTab === 'api-keys' && (
            <UnavailablePanel
              title={t.get('settingsView.apiKeysTitle')}
              description={t.get('settingsView.apiKeysDescription')}
            />
          )}

          {activeTab === 'notifications' && (
            <UnavailablePanel
              title={t.get('settingsView.notificationsTitle')}
              description={t.get('settingsView.notificationsDescription')}
            />
          )}

          {activeTab === 'integrations' && (
            <PremiumCard className="p-5">
              <h3 className="mb-1 text-sm font-semibold text-[var(--foreground)]">
                {t.get('settingsView.integrationsTitle')}
              </h3>
              <p className="mb-4 text-xs leading-relaxed text-[var(--muted-foreground)]">
                {t.get('settingsView.integrationsDescription')}
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {integrations.map((integration) => {
                  const Icon = integration.icon;
                  return (
                    <div
                      key={integration.name}
                      className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4"
                    >
                      <div
                        className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg"
                        style={{ background: `color-mix(in oklch, ${integration.color} 15%, transparent)` }}
                      >
                        <Icon size={18} style={{ color: integration.color }} aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[var(--foreground)]">{integration.name}</p>
                        <span
                          className="rounded-full px-1.5 py-0.5 text-[10px] font-semibold uppercase"
                          style={{
                            background: integration.connected
                              ? 'color-mix(in oklch, var(--emerald) 15%, transparent)'
                              : 'color-mix(in oklch, var(--muted-foreground) 15%, transparent)',
                            color: integration.connected ? 'var(--emerald)' : 'var(--muted-foreground)',
                          }}
                        >
                          {integration.connected
                            ? t.get('settingsView.connected')
                            : t.get('settingsView.notConnected')}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleIntegration(integration.name)}
                        className="rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors"
                        style={{
                          background: integration.connected
                            ? 'color-mix(in oklch, var(--coral) 12%, transparent)'
                            : 'var(--surface)',
                          color: integration.connected ? 'var(--coral)' : 'var(--foreground)',
                          borderColor: integration.connected
                            ? 'color-mix(in oklch, var(--coral) 20%, transparent)'
                            : 'var(--border)',
                        }}
                      >
                        {integration.connected
                          ? t.get('settingsView.disconnect')
                          : t.get('settingsView.connect')}
                      </button>
                    </div>
                  );
                })}
              </div>
            </PremiumCard>
          )}
        </div>
      </div>

      {showConnectModal && selectedIntegration && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="connect-integration-title"
        >
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowConnectModal(false)}
            aria-hidden="true"
          />
          <div className="relative w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-lg"
                  style={{ background: `color-mix(in oklch, ${selectedIntegration.color} 15%, transparent)` }}
                >
                  <selectedIntegration.icon
                    aria-hidden="true"
                    size={16}
                    style={{ color: selectedIntegration.color }}
                  />
                </div>
                <h3 id="connect-integration-title" className="text-sm font-semibold text-[var(--foreground)]">
                  {t.replace(t.get('settingsView.connectTitle', 'Conectar {name}'), {
                    name: selectedIntegration.name,
                  })}
                </h3>
              </div>
              <button
                type="button"
                aria-label={t.get('settingsView.closeDialog')}
                onClick={() => setShowConnectModal(false)}
                className="rounded p-1 text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
              >
                <X aria-hidden="true" size={16} />
              </button>
            </div>

            <form onSubmit={handleConnectSubmit} className="space-y-4">
              {modalError && (
                <div className="rounded-lg border border-[color-mix(in_oklch,var(--coral)_30%,transparent)] bg-[color-mix(in_oklch,var(--coral)_8%,transparent)] p-3 text-xs text-[var(--coral)]">
                  {modalError}
                </div>
              )}

              {selectedIntegration.name === 'Jira' && (
                <>
                  <div>
                    <label
                      htmlFor="integration-jira-url"
                      className="mb-1 block text-xs font-semibold text-[var(--muted-foreground)]"
                    >
                      {t.get('settingsView.jiraUrl')}
                    </label>
                    <input
                      id="integration-jira-url"
                      type="url"
                      required
                      value={integrationUrl}
                      onChange={(event) => setIntegrationUrl(event.target.value)}
                      placeholder="https://your-domain.atlassian.net"
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="integration-jira-email"
                      className="mb-1 block text-xs font-semibold text-[var(--muted-foreground)]"
                    >
                      {t.get('settingsView.jiraEmail')}
                    </label>
                    <input
                      id="integration-jira-email"
                      type="email"
                      required
                      value={integrationEmail}
                      onChange={(event) => setIntegrationEmail(event.target.value)}
                      placeholder="your-email@company.com"
                      className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
                    />
                  </div>
                </>
              )}

              <div>
                <label
                  htmlFor="integration-token"
                  className="mb-1 block text-xs font-semibold text-[var(--muted-foreground)]"
                >
                  {selectedIntegration.name === 'Slack'
                    ? t.get('settingsView.webhookUrl')
                    : t.get('settingsView.tokenLabel')}
                </label>
                <input
                  id="integration-token"
                  type="password"
                  required
                  value={integrationToken}
                  onChange={(event) => setIntegrationToken(event.target.value)}
                  placeholder={
                    selectedIntegration.name === 'Slack'
                      ? 'https://hooks.slack.com/services/...'
                      : t.get('settingsView.tokenPlaceholder')
                  }
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
                />
              </div>

              {selectedIntegration.name === 'GitHub' && (
                <p className="text-[10px] leading-relaxed text-[var(--muted-foreground)]">
                  {t.get('settingsView.githubMockNotice')}
                </p>
              )}

              <div className="mt-6 flex justify-end gap-2 border-t border-[var(--border)] pt-3">
                <button
                  type="button"
                  onClick={() => setShowConnectModal(false)}
                  disabled={modalLoading}
                  className="rounded-lg px-3 py-1.5 text-xs text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
                >
                  {t.get('settingsView.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={modalLoading || !integrationToken.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--gold)] px-4 py-1.5 text-xs font-semibold text-[#07110f] transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {modalLoading ? (
                    <>
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#07110f]/30 border-t-[#07110f]" />
                      {t.get('settingsView.connecting')}
                    </>
                  ) : (
                    t.get('settingsView.connectIntegration')
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
