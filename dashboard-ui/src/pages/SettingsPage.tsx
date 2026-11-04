import { useState } from 'react';
import { useDashboardStore } from '@/state/dashboardStore';
import { Sun, Moon, Globe, User, Shield, Palette } from 'lucide-react';
import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout';

export function SettingsPage() {
  const theme = useDashboardStore((s) => s.theme);
  const setTheme = useDashboardStore((s) => s.setTheme);
  const locale = useDashboardStore((s) => s.locale);
  const setLocale = useDashboardStore((s) => s.setLocale);
  const [dark, setDark] = useState(theme === 'dark');

  const toggleTheme = () => {
    const nextDark = !dark;
    setDark(nextDark);
    setTheme(nextDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', nextDark);
    document.documentElement.classList.toggle('light', !nextDark);
    localStorage.setItem('apkg-theme', nextDark ? 'dark' : 'light');
  };

  const isFile = typeof window !== 'undefined' && window.location.protocol === 'file:';
  const sections = [
    {
      title: 'Workspace',
      icon: User,
      fields: [
        { label: 'Mode', value: isFile ? 'Static artifact' : 'Local server' },
        { label: 'Location', value: isFile ? 'Local file' : window.location.origin },
        { label: 'Sign-in', value: 'Not implemented' },
      ],
    },
    {
      title: 'Preferences',
      icon: Palette,
      fields: [
        { label: 'Theme', value: theme === 'dark' ? 'Dark' : 'Light', action: toggleTheme, icon: dark ? Sun : Moon },
        { label: 'Language', value: locale === 'es' ? 'Spanish' : 'English', action: () => setLocale(locale === 'es' ? 'en' : 'es'), icon: Globe },
      ],
    },
  ];

  return (
    <WorkspaceLayout>
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--foreground)]">Settings</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-1">
          Manage your workspace configuration
        </p>
      </div>

      <div className="space-y-6">
        {sections.map((section) => {
          const SectionIcon = section.icon;
          return (
            <div key={section.title} className="rounded-2xl border border-border/60 overflow-hidden"
              style={{ background: 'var(--surface)' }}>
              <div className="px-5 py-4 border-b border-border/60 flex items-center gap-2.5">
                <SectionIcon aria-hidden="true" size={15} style={{ color: 'var(--violet)' }} />
                <h2 className="text-sm font-bold text-[var(--foreground)]">{section.title}</h2>
              </div>
              <div className="divide-y divide-border/60">
                {section.fields.map((field) => (
                  <div key={field.label} className="flex items-center justify-between px-5 py-3.5">
                    <span className="text-sm text-[var(--foreground)]">{field.label}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-[var(--muted-foreground)]">{field.value}</span>
                      {'action' in field && (
                        <button
                          type="button"
                          aria-label={`Toggle ${field.label.toLowerCase()}`}
                          onClick={field.action}
                          className="p-1.5 rounded-lg hover:bg-[var(--surface-muted)] transition-colors"
                          style={{ color: 'var(--violet)' }}>
                          {'icon' in field ? <field.icon aria-hidden="true" size={15} /> : null}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl border border-border/60 p-5 text-center"
        style={{ background: 'var(--surface)' }}>
        <Shield size={20} className="mx-auto mb-2" style={{ color: 'var(--muted-foreground)' }} />
        <p className="text-xs text-[var(--muted-foreground)]">
          APKG Architecture Platform v2.6.0
        </p>
      </div>
    </div>
    </WorkspaceLayout>
  );
}
