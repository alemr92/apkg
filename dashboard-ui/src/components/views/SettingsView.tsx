import { useState, useEffect } from 'react';
import { Globe, GitBranch, Layout, MessageSquare, Database, Code2, Bot, Cloud, Puzzle, Terminal, User, Users, CreditCard, Shield, X } from 'lucide-react';
import { useDashboardStore } from '@/state/dashboardStore';
import { useTranslation } from '@/hooks/useTranslation';
import { api } from '@/lib/api';

type SettingsTab = 'profile' | 'team' | 'billing' | 'appearance' | 'api-keys' | 'notifications' | 'integrations';

const TABS: { id: SettingsTab; label: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'team', label: 'Team' },
  { id: 'billing', label: 'Billing' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'api-keys', label: 'API Keys' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'integrations', label: 'Integrations' },
];

const INTEGRATIONS_LIST = [
  { name: 'GitHub', icon: GitBranch, color: '#24292f', connected: false },
  { name: 'GitLab', icon: Globe, color: '#fc6d26', connected: false },
  { name: 'Bitbucket', icon: Puzzle, color: '#0052cc', connected: false },
  { name: 'Jira', icon: Layout, color: '#0052cc', connected: false },
  { name: 'Linear', icon: Terminal, color: '#5e6ad2', connected: false },
  { name: 'Slack', icon: MessageSquare, color: '#4a154b', connected: false },
  { name: 'Datadog', icon: Cloud, color: '#632ca6', connected: false },
  { name: 'SonarQube', icon: Code2, color: '#4e9bcd', connected: false },
  { name: 'OpenAI', icon: Bot, color: '#10a37f', connected: false },
  { name: 'Anthropic', icon: Bot, color: '#5436d3', connected: false },
  { name: 'Terraform', icon: Database, color: '#7b42bc', connected: false },
];

const ACCENT_COLORS = [
  { name: 'violet', label: 'Violet' },
  { name: 'sky', label: 'Sky' },
  { name: 'teal', label: 'Teal' },
  { name: 'emerald', label: 'Emerald' },
  { name: 'amber', label: 'Amber' },
  { name: 'coral', label: 'Coral' },
];

interface ApiKey {
  name: string;
  key: string;
  created: string;
  lastUsed: string;
  scopes: string[];
}



export function SettingsView() {
  const { t } = useTranslation();
  const theme = useDashboardStore((s) => s.theme);
  const setTheme = useDashboardStore((s) => s.setTheme);
  const accentColor = useDashboardStore((s) => s.accentColor);
  const setAccentColor = useDashboardStore((s) => s.setAccentColor);

  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [integrations, setIntegrations] = useState(INTEGRATIONS_LIST);
  const [density, setDensity] = useState<'comfortable' | 'compact'>('comfortable');
  const [font, setFont] = useState('Inter');
  const [apiKeys, setApiKeys] = useState<ApiKey[]>([]);
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [newKeyScopes, setNewKeyScopes] = useState<string[]>(['read:analysis']);

  // Integration connect modal states
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<any>(null);
  const [integrationToken, setIntegrationToken] = useState('');
  const [integrationUrl, setIntegrationUrl] = useState('');
  const [integrationEmail, setIntegrationEmail] = useState('');
  const [modalError, setModalError] = useState('');
  const [modalLoading, setModalLoading] = useState(false);

  const [notifications, setNotifications] = useState<any[]>(() => {
    try {
      const saved = sessionStorage.getItem('notifications_channels');
      if (saved) return JSON.parse(saved);
    } catch {}

    return [
      { event: 'Critical Smell Detected', email: true, inApp: true, slack: false },
      { event: 'Weekly Architecture Report', email: true, inApp: false, slack: true },
      { event: 'Member Invited to Workspace', email: true, inApp: false, slack: false },
      { event: 'Analysis Completed successfully', email: false, inApp: true, slack: true },
    ];
  });

  const fetchIntegrations = async () => {
    try {
      const data = await api.getIntegrations();
      setIntegrations(prev => prev.map(localInt => {
        const remote = data.integrations.find((r: any) => r.name.toLowerCase() === localInt.name.toLowerCase());
        if (remote) {
          return {
            ...localInt,
            connected: remote.connected,
            token: remote.token,
            url: remote.url,
            email: remote.email
          };
        }
        return localInt;
      }));
    } catch (err) {
      console.error('Failed to load integrations', err);
    }
  };

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const handleToggleIntegration = async (name: string) => {
    const target = integrations.find(i => i.name === name);
    if (!target) return;

    if (target.connected) {
      // Disconnect
      if (confirm(`Are you sure you want to disconnect from ${name}?`)) {
        try {
          await api.deleteIntegration(name);
          setIntegrations(prev => prev.map(int => {
            if (int.name === name) {
              return { ...int, connected: false, token: undefined, url: undefined, email: undefined };
            }
            return int;
          }));
        } catch (err: any) {
          alert(err.message || 'Failed to disconnect integration');
        }
      }
    } else {
      // Connect
      setSelectedIntegration(target);
      setIntegrationToken('');
      setIntegrationUrl(name === 'Jira' ? 'https://your-domain.atlassian.net' : '');
      setIntegrationEmail('');
      setModalError('');
      setModalLoading(false);
      setShowConnectModal(true);
    }
  };

  const handleConnectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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

      // Update state and close modal
      setIntegrations(prev => prev.map(int => {
        if (int.name === selectedIntegration.name) {
          return {
            ...int,
            connected: true,
            url: selectedIntegration.name === 'Jira' ? integrationUrl : undefined,
            email: selectedIntegration.name === 'Jira' ? integrationEmail : undefined,
          };
        }
        return int;
      }));
      setShowConnectModal(false);
    } catch (err: any) {
      setModalError(err.data?.detail || err.message || 'Verification failed. Please check your credentials.');
    } finally {
      setModalLoading(false);
    }
  };

  const handleToggleNotification = (index: number, channel: 'email' | 'inApp' | 'slack') => {
    setNotifications(prev => {
      const next = prev.map((item, i) => {
        if (i === index) {
          return {
            ...item,
            [channel]: !item[channel]
          };
        }
        return item;
      });
      try {
        sessionStorage.setItem('notifications_channels', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleCreateApiKey = () => {
    if (!newKeyName.trim()) return;
    const newKey: ApiKey = {
      name: newKeyName,
      key: `apkg_${newKeyName.charAt(0).toLowerCase()}_********` + Math.random().toString(16).slice(2, 6),
      created: new Date().toISOString().slice(0, 10),
      lastUsed: 'Never',
      scopes: newKeyScopes,
    };
    setApiKeys(prev => [...prev, newKey]);
    setShowKeyModal(false);
    setNewKeyName('');
  };

  const handleRevokeKey = (name: string) => {
    setApiKeys(prev => prev.filter(k => k.name !== name));
  };

  const handleToggleScope = (scope: string) => {
    setNewKeyScopes(prev => 
      prev.includes(scope) ? prev.filter(s => s !== scope) : [...prev, scope]
    );
  };

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
      {/* Sidebar nav */}
      <nav
        aria-label="Settings sections"
        className="w-full lg:w-48 flex-shrink-0 flex lg:block gap-1 overflow-x-auto pb-1 lg:pb-0"
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-current={activeTab === tab.id ? 'page' : undefined}
            onClick={() => setActiveTab(tab.id)}
            className="w-auto lg:w-full flex-shrink-0 text-left px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--violet)]"
            style={{
              background: activeTab === tab.id ? 'color-mix(in oklch, var(--violet) 10%, transparent)' : 'transparent',
              color: activeTab === tab.id ? 'var(--violet)' : 'var(--muted-foreground)',
            }}
          >
            {tab.id === 'profile' && <User aria-hidden="true" size={14} />}
            {tab.id === 'team' && <Users aria-hidden="true" size={14} />}
            {tab.id === 'billing' && <CreditCard aria-hidden="true" size={14} />}
            {tab.id === 'appearance' && <Shield aria-hidden="true" size={14} />}
            {tab.id === 'api-keys' && <Terminal aria-hidden="true" size={14} />}
            {tab.id === 'notifications' && <MessageSquare aria-hidden="true" size={14} />}
            {tab.id === 'integrations' && <Puzzle aria-hidden="true" size={14} />}
            {tab.label}
          </button>
        ))}
      </nav>

      {/* Content */}
      <div className="w-full min-w-0 flex-1 max-w-2xl space-y-6">
        {/* PROFILE TAB */}
        {activeTab === 'profile' && (
          <div className="rounded-xl p-5 space-y-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
            <h3 className="text-sm font-semibold mb-1" style={{ color: 'var(--foreground)' }}>User Profile</h3>
            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Update your personal profile details</p>
            
            <div className="flex items-center gap-4 py-2">
              <div className="w-12 h-12 rounded-full bg-[var(--violet-solid)] text-white flex items-center justify-center font-bold text-lg shadow-sm">
                AM
              </div>
              <button className="px-3 py-1.5 rounded-lg border text-xs font-semibold" style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}>
                Upload Avatar
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="settings-profile-name" className="text-xs font-semibold mb-1 block" style={{ color: 'var(--muted-foreground)' }}>Name</label>
                <input id="settings-profile-name" type="text" defaultValue="Adrian Milan" className="w-full px-3 py-2 rounded-lg text-xs outline-none border bg-[var(--surface-muted)]" style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }} />
              </div>
              <div>
                <label htmlFor="settings-profile-email" className="text-xs font-semibold mb-1 block" style={{ color: 'var(--muted-foreground)' }}>Email</label>
                <input id="settings-profile-email" type="email" defaultValue="amilan@apkg.local" className="w-full px-3 py-2 rounded-lg text-xs outline-none border bg-[var(--surface-muted)]" style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }} />
              </div>
            </div>
            
            <div className="pt-3 border-t flex justify-end" style={{ borderColor: 'var(--border)' }}>
              <button className="px-4 py-2 rounded-lg text-xs font-semibold text-white bg-[var(--violet-solid)]">Save Changes</button>
            </div>
          </div>
        )}

        {/* TEAM TAB */}
        {activeTab === 'team' && (
          <div className="rounded-xl p-5 space-y-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
            <div className="flex flex-wrap justify-between items-center gap-3">
              <div>
                <h3 className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>Team Management</h3>
                <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Manage workspace collaborators</p>
              </div>
              <button type="button" className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-[var(--violet-solid)]">Invite Member</button>
            </div>

            <div className="space-y-2.5">
              {[
                { name: 'Adrian Milan', email: 'amilan@apkg.local', role: 'Owner' },
                { name: 'Alice Smith', email: 'alice@apkg.local', role: 'Developer' },
                { name: 'Bob Johnson', email: 'bob@apkg.local', role: 'Viewer' },
              ].map((m, i) => (
                <div key={i} className="flex justify-between items-center p-3 rounded-lg border bg-[var(--surface-muted)]" style={{ borderColor: 'var(--border)' }}>
                  <div>
                    <p className="text-xs font-semibold" style={{ color: 'var(--foreground)' }}>{m.name}</p>
                    <p className="text-[10px]" style={{ color: 'var(--muted-foreground)' }}>{m.email}</p>
                  </div>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded border" style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}>
                    {m.role}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* BILLING TAB */}
        {activeTab === 'billing' && (
          <div className="rounded-xl p-5 space-y-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
            <h3 className="text-sm font-semibold mb-1" style={{ color: 'var(--foreground)' }}>Plan & Billing</h3>
            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Manage subscription plan and payment methods</p>

            <div className="rounded-xl p-4 border flex flex-wrap justify-between items-center gap-3" style={{ borderColor: 'var(--border)', background: 'color-mix(in oklch, var(--violet) 5%, transparent)' }}>
              <div>
                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 bg-[var(--violet-solid)] text-white rounded mb-2 inline-block">PRO PLAN</span>
                <p className="text-sm font-bold" style={{ color: 'var(--foreground)' }}>$49 / month</p>
                <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Next billing date: July 9, 2026</p>
              </div>
              <button type="button" className="px-3 py-1.5 rounded-lg border text-xs font-semibold bg-[var(--surface)]" style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}>
                Upgrade Plan
              </button>
            </div>
          </div>
        )}

        {/* APPEARANCE TAB */}
        {activeTab === 'appearance' && (
          <>
            {/* Theme */}
            <div className="rounded-xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
              <h3 className="text-sm font-semibold mb-1" style={{ color: 'var(--foreground)' }}>{t.get('settings.themeTitle', 'Theme')}</h3>
              <p className="text-xs mb-4" style={{ color: 'var(--muted-foreground)' }}>{t.get('settings.themeDesc', 'Choose your preferred theme')}</p>
              <div className="flex gap-3">
                {(['light', 'dark'] as const).map((tVal) => (
                  <button
                    key={tVal}
                    onClick={() => {
                      setTheme(tVal);
                      document.documentElement.classList.toggle('dark', tVal === 'dark');
                    }}
                    className="flex-1 h-20 rounded-xl flex items-center justify-center text-sm font-semibold transition-all"
                    style={{
                      background: theme === tVal
                        ? `color-mix(in oklch, var(--violet) 10%, transparent)`
                        : 'var(--surface-muted)',
                      border: theme === tVal
                        ? '2px solid var(--violet)'
                        : '1px solid var(--border)',
                      color: theme === tVal ? 'var(--violet)' : 'var(--muted-foreground)',
                    }}
                  >
                    {tVal === 'light' ? t.get('settings.light', '☀ Light') : t.get('settings.dark', '🌙 Dark')}
                  </button>
                ))}
              </div>
            </div>

            {/* Accent color */}
            <div className="rounded-xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
              <h3 className="text-sm font-semibold mb-1" style={{ color: 'var(--foreground)' }}>{t.get('settings.accentTitle', 'Accent Color')}</h3>
              <p className="text-xs mb-4" style={{ color: 'var(--muted-foreground)' }}>{t.get('settings.accentDesc', 'Customize your accent color')}</p>
              <div className="flex gap-3">
                {ACCENT_COLORS.map((c) => {
                  const isActive = c.name === accentColor;
                  const colorMap = theme === 'dark' ? {
                    violet: '#7c83ff',
                    sky: '#38bdf8',
                    teal: '#2dd4bf',
                    emerald: '#34d399',
                    amber: '#fbbf24',
                    coral: '#f87171',
                  } : {
                    violet: '#6366f1',
                    sky: '#0284c7',
                    teal: '#0d9488',
                    emerald: '#059669',
                    amber: '#d97706',
                    coral: '#dc2626',
                  };
                  const colorVal = colorMap[c.name as keyof typeof colorMap];

                  return (
                    <button
                      key={c.name}
                      onClick={() => setAccentColor(c.name)}
                      className="w-9 h-9 rounded-full transition-all duration-150 hover:scale-110"
                      style={{
                        background: colorVal,
                        transform: isActive ? 'scale(1.15)' : 'scale(1)',
                        outline: isActive ? `3px solid color-mix(in oklch, ${colorVal} 30%, transparent)` : 'none',
                        outlineOffset: '2px',
                        boxShadow: isActive ? '0 4px 12px rgba(0,0,0,0.15)' : 'none',
                      }}
                      title={c.label}
                    />
                  );
                })}
              </div>
            </div>

            {/* Font & Density Selectors */}
            <div className="rounded-xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
              <h3 className="text-sm font-semibold mb-3" style={{ color: 'var(--foreground)' }}>Typography & Layout Density</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="settings-font-family" className="text-xs font-semibold mb-1 block" style={{ color: 'var(--muted-foreground)' }}>Font Family</label>
                  <select 
                    id="settings-font-family"
                    value={font} 
                    onChange={(e) => {
                      setFont(e.target.value);
                      document.body.style.fontFamily = e.target.value === 'IBM Plex Sans' ? '"IBM Plex Sans", sans-serif' : e.target.value === 'Geist' ? 'Geist, sans-serif' : 'Inter, sans-serif';
                    }}
                    className="w-full px-3 py-2 rounded-lg text-xs outline-none border bg-[var(--surface-muted)]" 
                    style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}
                  >
                    <option value="Inter">Inter (Default)</option>
                    <option value="Geist">Geist</option>
                    <option value="IBM Plex Sans">IBM Plex Sans</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold mb-1 block" style={{ color: 'var(--muted-foreground)' }}>Density</label>
                  <div className="flex gap-2">
                    {(['comfortable', 'compact'] as const).map((dVal) => (
                      <button
                        key={dVal}
                        onClick={() => setDensity(dVal)}
                        className={`flex-1 py-2 rounded-lg text-xs font-semibold border transition-all`}
                        style={{
                          background: density === dVal ? 'color-mix(in oklch, var(--violet) 8%, transparent)' : 'var(--surface-muted)',
                          borderColor: density === dVal ? 'var(--violet)' : 'var(--border)',
                          color: density === dVal ? 'var(--violet)' : 'var(--foreground)'
                        }}
                      >
                        {dVal.charAt(0).toUpperCase() + dVal.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* API KEYS TAB */}
        {activeTab === 'api-keys' && (
          <div className="rounded-xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)', overflow: 'hidden' }}>
            <div className="flex flex-wrap items-center justify-between gap-3 p-5 border-b" style={{ borderColor: 'var(--border)' }}>
              <div>
                <h3 className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>{t.get('settings.apiKeysTitle', 'API Keys')}</h3>
                <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>{t.get('settings.apiKeysDesc', 'Manage your API keys')}</p>
              </div>
              <button 
                type="button"
                onClick={() => setShowKeyModal(true)} 
                className="px-3 py-2 rounded-lg text-xs font-semibold text-white bg-[var(--violet-solid)]"
              >
                + Generate new key
              </button>
            </div>
            <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse">
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  {['Name', 'Key', 'Created', 'Last used', 'Scopes', ''].map((h, index) => (
                    <th key={index} className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--muted-foreground)' }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {apiKeys.map((k, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--surface-muted)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}>
                    <td className="px-4 py-3 text-sm font-medium" style={{ color: 'var(--foreground)' }}>{k.name}</td>
                    <td className="px-4 py-3 text-sm font-mono" style={{ color: 'var(--muted-foreground)' }}>{k.key}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: 'var(--muted-foreground)' }}>{k.created}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: 'var(--muted-foreground)' }}>{k.lastUsed}</td>
                    <td className="px-4 py-3 text-sm" style={{ color: 'var(--muted-foreground)' }}>{k.scopes.join(', ')}</td>
                    <td className="px-4 py-3 text-right">
                      <button onClick={() => handleRevokeKey(k.name)} className="text-xs font-semibold hover:underline mr-4" style={{ color: 'var(--coral)' }}>Revoke</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          </div>
        )}

        {/* INTEGRATIONS TAB */}
        {activeTab === 'integrations' && (
          <div className="rounded-xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
            <h3 className="text-sm font-semibold mb-1" style={{ color: 'var(--foreground)' }}>{t.get('settings.integrationsTitle', 'Integrations')}</h3>
            <p className="text-xs mb-4" style={{ color: 'var(--muted-foreground)' }}>{t.get('settings.integrationsDesc', 'Connect your tools and services')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {integrations.map((int) => {
                const Icon = int.icon;
                return (
                  <div key={int.name} className="flex items-center gap-3 rounded-xl p-4 transition-all hover:shadow-sm"
                    style={{ background: `color-mix(in oklch, ${int.color} 6%, transparent)`, border: '1px solid var(--border)' }}>
                    <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: `color-mix(in oklch, ${int.color} 15%, transparent)` }}>
                      <Icon size={18} style={{ color: int.color }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>{int.name}</p>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full uppercase"
                        style={{
                          background: int.connected
                            ? 'color-mix(in oklch, var(--emerald) 15%, transparent)'
                            : 'color-mix(in oklch, var(--muted-foreground) 15%, transparent)',
                          color: int.connected ? 'var(--emerald)' : 'var(--muted-foreground)',
                        }}
                      >
                        {int.connected ? t.get('settings.connected', 'Connected') : t.get('settings.notConnected', 'Not connected')}
                      </span>
                    </div>
                    <button 
                      onClick={() => handleToggleIntegration(int.name)}
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors border"
                      style={{
                        background: int.connected
                          ? 'color-mix(in oklch, var(--coral) 12%, transparent)'
                          : `color-mix(in oklch, ${int.color} 12%, transparent)`,
                        color: int.connected ? 'var(--coral)' : int.color,
                        borderColor: int.connected ? 'color-mix(in oklch, var(--coral) 20%, transparent)' : 'var(--border)',
                      }}>
                      {int.connected ? t.get('settings.disconnect', 'Disconnect') : t.get('settings.connect', 'Connect')}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* NOTIFICATIONS TAB */}
        {activeTab === 'notifications' && (
          <div className="rounded-xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
            <h3 className="text-sm font-semibold mb-1" style={{ color: 'var(--foreground)' }}>{t.get('settings.notificationsTitle', 'Notifications')}</h3>
            <p className="text-xs mb-4" style={{ color: 'var(--muted-foreground)' }}>{t.get('settings.notificationsDesc', 'Configure notification channels')}</p>
            <div className="space-y-3">
              {notifications.map((item, index) => {
                const getEventName = (evt: string) => {
                  if (evt.includes('Critical')) return t.get('settings.events.critical', evt);
                  if (evt.includes('Weekly')) return t.get('settings.events.weekly', evt);
                  if (evt.includes('Member')) return t.get('settings.events.member', evt);
                  if (evt.includes('Analysis')) return t.get('settings.events.completed', evt);
                  return evt;
                };

                return (
                  <div key={item.event} className="flex items-center justify-between py-2" style={{ borderBottom: '1px solid var(--border)' }}>
                    <span className="text-sm" style={{ color: 'var(--foreground)' }}>{getEventName(item.event)}</span>
                    <div className="flex gap-4">
                      {(['email', 'inApp', 'slack'] as const).map((ch) => (
                        <label key={ch} className="flex items-center gap-1.5 text-xs cursor-pointer select-none" style={{ color: 'var(--muted-foreground)' }}>
                          <input
                            type="checkbox"
                            checked={item[ch]}
                            onChange={() => handleToggleNotification(index, ch)}
                            className="w-3.5 h-3.5 rounded cursor-pointer"
                            style={{ accentColor: 'var(--violet)' }}
                          />
                          {ch === 'inApp' ? 'In-App' : ch.charAt(0).toUpperCase() + ch.slice(1)}
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* New API Key Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowKeyModal(false)} />
          <div className="relative w-full max-w-sm rounded-xl p-5 shadow-2xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>Generate New API Key</h3>
              <button type="button" aria-label="Close dialog" onClick={() => setShowKeyModal(false)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-[var(--muted-foreground)]">
                <X aria-hidden="true" size={16} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label htmlFor="new-api-key-name" className="text-xs font-semibold mb-1 block" style={{ color: 'var(--muted-foreground)' }}>Key Name</label>
                <input 
                  id="new-api-key-name"
                  type="text" 
                  value={newKeyName} 
                  onChange={(e) => setNewKeyName(e.target.value)} 
                  placeholder="e.g. CI/CD Scanner"
                  className="w-full px-3 py-2 rounded-lg text-xs outline-none border bg-[var(--surface-muted)]" 
                  style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}
                />
              </div>
              <div>
                <label className="text-xs font-semibold mb-2 block" style={{ color: 'var(--muted-foreground)' }}>Scopes</label>
                <div className="space-y-1.5 p-3 rounded-lg border bg-[var(--surface-muted)]" style={{ borderColor: 'var(--border)' }}>
                  {[
                    { id: 'read:analysis', label: 'Read Analysis Results' },
                    { id: 'write:export', label: 'Export Reports' },
                    { id: 'admin:all', label: 'Workspace Administrator' }
                  ].map((scope) => (
                    <label key={scope.id} className="flex items-center gap-2 text-xs cursor-pointer select-none" style={{ color: 'var(--foreground)' }}>
                      <input 
                        type="checkbox" 
                        checked={newKeyScopes.includes(scope.id)}
                        onChange={() => handleToggleScope(scope.id)}
                        className="rounded text-[var(--violet)] focus:ring-0" 
                      />
                      {scope.label}
                    </label>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-4 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
              <button type="button" onClick={() => setShowKeyModal(false)} className="px-3 py-1.5 rounded-lg text-xs hover:bg-[var(--surface-muted)] text-[var(--muted-foreground)]">
                Cancel
              </button>
              <button 
                type="button"
                onClick={handleCreateApiKey}
                disabled={!newKeyName.trim()}
                className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-[var(--violet-solid)] disabled:opacity-50"
              >
                Generate Key
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Connect Integration Modal */}
      {showConnectModal && selectedIntegration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity" onClick={() => setShowConnectModal(false)} />
          <div className="relative w-full max-w-md rounded-xl p-6 shadow-2xl transition-all scale-100" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: `color-mix(in oklch, ${selectedIntegration.color} 15%, transparent)` }}>
                  <selectedIntegration.icon aria-hidden="true" size={16} style={{ color: selectedIntegration.color }} />
                </div>
                <h3 className="text-sm font-semibold" style={{ color: 'var(--foreground)' }}>Connect to {selectedIntegration.name}</h3>
              </div>
              <button type="button" aria-label="Close dialog" onClick={() => setShowConnectModal(false)} className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-[var(--muted-foreground)]">
                <X aria-hidden="true" size={16} />
              </button>
            </div>
            
            <form onSubmit={handleConnectSubmit} className="space-y-4">
              {modalError && (
                <div className="text-xs p-3 rounded-lg border bg-[color-mix(in oklch, var(--coral) 8%, transparent)] border-[color-mix(in oklch, var(--coral) 30%, transparent)]" style={{ color: 'var(--coral)' }}>
                  {modalError}
                </div>
              )}

              {selectedIntegration.name === 'Jira' && (
                <>
                  <div>
                    <label htmlFor="integration-jira-url" className="text-xs font-semibold mb-1 block" style={{ color: 'var(--muted-foreground)' }}>Jira Server URL</label>
                    <input 
                      id="integration-jira-url"
                      type="url" 
                      required
                      value={integrationUrl} 
                      onChange={(e) => setIntegrationUrl(e.target.value)} 
                      placeholder="https://your-domain.atlassian.net"
                      className="w-full px-3 py-2 rounded-lg text-xs outline-none border bg-[var(--surface-muted)]" 
                      style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}
                    />
                  </div>
                  <div>
                    <label htmlFor="integration-jira-email" className="text-xs font-semibold mb-1 block" style={{ color: 'var(--muted-foreground)' }}>Email Address</label>
                    <input 
                      id="integration-jira-email"
                      type="email" 
                      required
                      value={integrationEmail} 
                      onChange={(e) => setIntegrationEmail(e.target.value)} 
                      placeholder="your-email@company.com"
                      className="w-full px-3 py-2 rounded-lg text-xs outline-none border bg-[var(--surface-muted)]" 
                      style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}
                    />
                  </div>
                </>
              )}

              <div>
                <label htmlFor="integration-token" className="text-xs font-semibold mb-1 block" style={{ color: 'var(--muted-foreground)' }}>
                  {selectedIntegration.name === 'Slack' ? 'Webhook URL' : 'API Token / Personal Access Token'}
                </label>
                <input 
                  id="integration-token"
                  type="password" 
                  required
                  value={integrationToken} 
                  onChange={(e) => setIntegrationToken(e.target.value)} 
                  placeholder={selectedIntegration.name === 'Slack' ? 'https://hooks.slack.com/services/...' : 'Enter your token'}
                  className="w-full px-3 py-2 rounded-lg text-xs outline-none border bg-[var(--surface-muted)]" 
                  style={{ borderColor: 'var(--border)', color: 'var(--foreground)' }}
                />
              </div>

              {selectedIntegration.name === 'GitHub' && (
                <p className="text-[10px]" style={{ color: 'var(--muted-foreground)' }}>
                  Tip: For testing locally, you can use a mock token starting with <code>apkg_mock_</code> (e.g. <code>apkg_mock_123456</code>).
                </p>
              )}

              <div className="flex justify-end gap-2 mt-6 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
                <button 
                  type="button" 
                  onClick={() => setShowConnectModal(false)} 
                  className="px-3 py-1.5 rounded-lg text-xs hover:bg-[var(--surface-muted)] text-[var(--muted-foreground)]"
                  disabled={modalLoading}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={modalLoading || !integrationToken.trim()}
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-[var(--violet-solid)] disabled:opacity-50 flex items-center gap-1.5"
                >
                  {modalLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Connecting...
                    </>
                  ) : 'Connect Integration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
