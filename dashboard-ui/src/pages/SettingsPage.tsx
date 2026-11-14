import { useDashboardStore } from '@/state/dashboardStore';
import { useTranslation } from '@/hooks/useTranslation';
import { Sun, Moon, Globe, User, Shield, Palette } from 'lucide-react';
import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout';

export function SettingsPage() {
  const theme = useDashboardStore((s) => s.theme);
  const setTheme = useDashboardStore((s) => s.setTheme);
  const locale = useDashboardStore((s) => s.locale);
  const setLocale = useDashboardStore((s) => s.setLocale);
  const { t } = useTranslation();

  const isDark = theme === 'dark';

  const toggleTheme = () => {
    const nextDark = !isDark;
    setTheme(nextDark ? 'dark' : 'light');
    document.documentElement.classList.toggle('dark', nextDark);
    document.documentElement.classList.toggle('light', !nextDark);
    localStorage.setItem('apkg-theme', nextDark ? 'dark' : 'light');
  };

  const isFile = typeof window !== 'undefined' && window.location.protocol === 'file:';
  const sections = [
    {
      title: t.get('settingsPage.workspace'),
      icon: User,
      fields: [
        {
          label: t.get('settingsPage.mode'),
          value: isFile ? t.get('settingsPage.staticArtifact') : t.get('settingsPage.localServer'),
        },
        {
          label: t.get('settingsPage.location'),
          value: isFile ? t.get('settingsPage.localFile') : window.location.origin,
        },
        { label: t.get('settingsPage.signIn'), value: t.get('settingsPage.notImplemented') },
      ],
    },
    {
      title: t.get('settingsPage.preferences'),
      icon: Palette,
      fields: [
        {
          label: t.get('settingsPage.theme'),
          value: isDark ? t.get('settingsPage.dark') : t.get('settingsPage.light'),
          action: toggleTheme,
          icon: isDark ? Sun : Moon,
        },
        {
          label: t.get('settingsPage.language'),
          value: locale === 'es' ? t.get('settingsPage.spanish') : t.get('settingsPage.english'),
          action: () => setLocale(locale === 'es' ? 'en' : 'es'),
          icon: Globe,
        },
      ],
    },
  ];

  return (
    <WorkspaceLayout>
    <div className="space-y-8 max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-[var(--foreground)]">
          {t.get('settingsPage.title')}
        </h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-1">
          {t.get('settingsPage.description')}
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
                          aria-label={t.replace(t.get('settingsPage.toggleAria'), { field: field.label })}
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
          {t.get('settingsPage.versionLabel')}
        </p>
      </div>
    </div>
    </WorkspaceLayout>
  );
}
