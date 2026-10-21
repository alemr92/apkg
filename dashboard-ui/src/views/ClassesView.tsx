import { useMemo } from 'react';
import { useTranslation } from '@/hooks/useTranslation';
import type { AnalysisModel } from '@/types';

interface ClassesViewProps {
  model: AnalysisModel;
  onSelectEntity?: (entity: any) => void;
}

export function ClassesView({ model, onSelectEntity }: ClassesViewProps) {
  const { t } = useTranslation();
  
  const classes = useMemo(() => {
    const entities = model?.entities || {};
    const allClasses = [
      ...(entities.controllers || []),
      ...(entities.services || []),
      ...(entities.repositories || []),
      ...(entities.dtos || []),
    ];
    return allClasses.sort((a, b) => (b.complexity || 0) - (a.complexity || 0));
  }, [model]);

  const getTypeColor = (type: string) => {
    const colorMap: Record<string, { bg: string; text: string; border: string }> = {
      Controller: { bg: 'color-mix(in oklch, var(--sky) 10%, transparent)', text: 'var(--sky)', border: 'color-mix(in oklch, var(--sky) 30%, transparent)' },
      Service: { bg: 'color-mix(in oklch, var(--violet) 10%, transparent)', text: 'var(--violet)', border: 'color-mix(in oklch, var(--violet) 30%, transparent)' },
      Repository: { bg: 'color-mix(in oklch, var(--teal) 10%, transparent)', text: 'var(--teal)', border: 'color-mix(in oklch, var(--teal) 30%, transparent)' },
      DTO: { bg: 'color-mix(in oklch, var(--amber) 10%, transparent)', text: 'var(--amber)', border: 'color-mix(in oklch, var(--amber) 30%, transparent)' },
    };
    return colorMap[type] || { bg: 'color-mix(in oklch, var(--muted-foreground) 10%, transparent)', text: 'var(--muted-foreground)', border: 'color-mix(in oklch, var(--muted-foreground) 30%, transparent)' };
  };

  const getComplexityColor = (complexity: number) => {
    if (complexity >= 10) return 'var(--coral)';
    if (complexity >= 7) return 'var(--amber)';
    if (complexity >= 5) return 'var(--amber)';
    return 'var(--emerald)';
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold" style={{ color: 'var(--theme-text)' }}>
            {t.get('tabs.classes', 'Classes & Components')}
          </h2>
          <p className="mt-1" style={{ color: 'var(--theme-text-tertiary)' }}>
            {classes.length} {t.get('common.classesFound', 'classes found')}
          </p>
        </div>
      </div>

      <div className="rounded-lg border overflow-hidden" style={{
        backgroundColor: 'var(--theme-bg-secondary)',
        borderColor: 'var(--theme-border)'
      }}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{
                borderBottomColor: 'var(--theme-border)',
                borderBottomWidth: '1px',
                backgroundColor: 'var(--theme-bg-tertiary)'
              }}>
                <th className="px-6 py-3 text-left text-sm font-semibold" style={{ color: 'var(--theme-text)' }}>
                  {t.get('table.name', 'Name')}
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold" style={{ color: 'var(--theme-text)' }}>
                  {t.get('table.type', 'Type')}
                </th>
                <th className="px-6 py-3 text-center text-sm font-semibold" style={{ color: 'var(--theme-text)' }}>
                  {t.get('table.complexity', 'Complexity')}
                </th>
                <th className="px-6 py-3 text-center text-sm font-semibold" style={{ color: 'var(--theme-text)' }}>
                  {t.get('table.coupling', 'Coupling')}
                </th>
                <th className="px-6 py-3 text-center text-sm font-semibold" style={{ color: 'var(--theme-text)' }}>
                  {t.get('table.methods', 'Methods')}
                </th>
                <th className="px-6 py-3 text-left text-sm font-semibold" style={{ color: 'var(--theme-text)' }}>
                  {t.get('table.package', 'Package')}
                </th>
              </tr>
            </thead>
            <tbody style={{ borderTopColor: 'var(--theme-border)' }}>
              {classes.map((cls: any, idx: number) => {
                const typeColor = getTypeColor(cls.type || cls.stereotype);
                return (
                  <tr
                    key={idx}
                    onClick={() => onSelectEntity?.(cls)}
                    style={{
                      borderBottomColor: 'var(--theme-border)',
                      borderBottomWidth: '1px',
                      backgroundColor: 'transparent',
                      cursor: 'pointer',
                      transition: 'background-color 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--theme-bg-tertiary)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                  >
                    <td className="px-6 py-4">
                      <div className="font-medium" style={{ color: 'var(--theme-text)' }}>
                        {cls.name}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-block px-3 py-1 rounded-full border text-xs font-medium" style={{
                        backgroundColor: typeColor.bg,
                        color: typeColor.text,
                        borderColor: typeColor.border
                      }}>
                        {cls.type || cls.stereotype}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="font-semibold" style={{
                        color: getComplexityColor(cls.complexity || 0)
                      }}>
                        {cls.complexity || 0}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center" style={{ color: 'var(--theme-text-secondary)' }}>
                      {cls.coupling || 0}
                    </td>
                    <td className="px-6 py-4 text-center" style={{ color: 'var(--theme-text-secondary)' }}>
                      {cls.methods?.length || cls.methods || 0}
                    </td>
                    <td className="px-6 py-4 text-sm truncate" style={{ color: 'var(--theme-text-tertiary)' }}>
                      {cls.package}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
