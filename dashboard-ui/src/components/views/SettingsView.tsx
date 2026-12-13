import { useState, useEffect } from 'react';
import { useDashboardStore } from '@/state/dashboardStore';
import { useTranslation } from '@/hooks/useTranslation';
import { APIError, api, type IntegrationInfo } from '@/lib/api';
import { PageHeader } from '@/components/premium';
import {
  INTEGRATIONS_LIST,
  type SettingsTab,
  AppearancePanel,
  ConnectIntegrationModal,
  IntegrationsPanel,
  SettingsNav,
  UnavailablePanel,
} from './settings/Panels';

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
  const [selectedIntegration, setSelectedIntegration] = useState<IntegrationInfo | null>(null);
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
            (r: IntegrationInfo) => r.name.toLowerCase() === localInt.name.toLowerCase(),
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
        } catch (err) {
          window.alert(err instanceof Error ? err.message : t.get('settingsView.disconnectFailed'));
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
    } catch (err) {
      setModalError(
        (err instanceof APIError ? err.data?.detail : undefined) ||
          (err instanceof Error ? err.message : undefined) ||
          t.get('settingsView.verificationFailed'),
      );
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.get('settingsView.eyebrow')}
        title={t.get('settingsView.title')}
        description={t.get('settingsView.description')}
      />

      <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
        <SettingsNav t={t} activeTab={activeTab} onSelectTab={setActiveTab} />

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
            <AppearancePanel
              t={t}
              theme={theme}
              onThemeChange={setTheme}
              accentColor={accentColor}
              onAccentChange={setAccentColor}
              font={font}
              onFontChange={setFont}
            />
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
            <IntegrationsPanel
              t={t}
              integrations={integrations}
              onToggleIntegration={(name) => void handleToggleIntegration(name)}
            />
          )}
        </div>
      </div>

      <ConnectIntegrationModal
        t={t}
        open={showConnectModal}
        integration={selectedIntegration}
        token={integrationToken}
        url={integrationUrl}
        email={integrationEmail}
        error={modalError}
        loading={modalLoading}
        onClose={() => setShowConnectModal(false)}
        onTokenChange={setIntegrationToken}
        onUrlChange={setIntegrationUrl}
        onEmailChange={setIntegrationEmail}
        onSubmit={(event) => void handleConnectSubmit(event)}
      />
    </div>
  );
}
