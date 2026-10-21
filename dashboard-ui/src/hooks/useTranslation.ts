/**
 * useTranslation Hook
 * Custom hook for accessing translations based on current locale
 */

import { useMemo } from 'react';
import { useDashboardStore } from '@/state/dashboardStore';
import { translations, Language } from '@/i18n/translations';

export function useTranslation() {
  const locale = useDashboardStore((state) => state.locale);
  
  const t = useMemo(() => {
    const lang = translations[locale as Language] || translations.es;

    // Helper function to get nested translation keys
    const get = (key: string, fallback: string = key): string => {
      try {
        // Support dot notation like "kpi.tooltips.complexity"
        const keys = key.split('.');
        let value: any = lang;
        
        for (const k of keys) {
          value = value[k];
          if (value === undefined) {
            return fallback;
          }
        }
        
        return typeof value === 'string' ? value : fallback;
      } catch {
        return fallback;
      }
    };

    // Helper function to replace placeholders
    const replace = (text: string, variables: Record<string, string | number>): string => {
      return Object.entries(variables).reduce((acc, [key, value]) => {
        return acc.replace(`{${key}}`, String(value));
      }, text);
    };

    return { get, replace };
  }, [locale]);

  return { t, locale };
}
