/**
 * Presentation config for ArchitectureView (FE-05 split).
 *
 * Extracted verbatim: tab/layer/dimension/entity-type metadata, the
 * numeric helpers, and the recharts Treemap cell renderer.
 */
import { useTranslation } from '@/hooks/useTranslation';

export const ARCH_TABS = [
  { id: 'layers', labelKey: 'architectureView.tabs.layers' },
  { id: 'modules', labelKey: 'architectureView.tabs.modules' },
  { id: 'dependencies', labelKey: 'architectureView.tabs.dependencies' },
  { id: 'hotspots', labelKey: 'architectureView.tabs.hotspots' },
] as const;

export type ArchTabId = (typeof ARCH_TABS)[number]['id'];

export const LAYER_META: Record<string, { labelKey: string; descriptionKey: string; color: string }> = {
  controllers: {
    labelKey: 'architectureView.layerMeta.controllers.label',
    descriptionKey: 'architectureView.layerMeta.controllers.description',
    color: 'var(--sky)',
  },
  services: {
    labelKey: 'architectureView.layerMeta.services.label',
    descriptionKey: 'architectureView.layerMeta.services.description',
    color: 'var(--gold)',
  },
  dtos: {
    labelKey: 'architectureView.layerMeta.dtos.label',
    descriptionKey: 'architectureView.layerMeta.dtos.description',
    color: 'var(--teal)',
  },
  repositories: {
    labelKey: 'architectureView.layerMeta.repositories.label',
    descriptionKey: 'architectureView.layerMeta.repositories.description',
    color: 'var(--rose)',
  },
};

export const DIMENSION_KEYS: Record<string, string> = {
  maintainability: 'architectureView.dimensions.maintainability',
  modularity: 'architectureView.dimensions.modularity',
  cohesion: 'architectureView.dimensions.cohesion',
  complexity: 'architectureView.dimensions.complexity',
  layering: 'architectureView.dimensions.layering',
  coupling: 'architectureView.dimensions.coupling',
};

export const ENTITY_TYPE_KEYS: Record<string, string> = {
  controllers: 'architectureView.types.controllers',
  services: 'architectureView.types.services',
  repositories: 'architectureView.types.repositories',
  dtos: 'architectureView.types.dtos',
  configs: 'architectureView.types.configs',
  mappers: 'architectureView.types.mappers',
  restcontroller: 'architectureView.types.restcontroller',
  service: 'architectureView.types.service',
  repository: 'architectureView.types.repository',
  class: 'architectureView.types.class',
  entity: 'architectureView.types.entity',
};

export function round(value: unknown) {
  const numeric = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(numeric) ? Math.round(numeric) : 0;
}

export function layerColor(score: number) {
  if (score >= 80) return 'var(--emerald)';
  if (score >= 60) return 'var(--gold)';
  if (score >= 40) return 'var(--coral)';
  return 'var(--rose)';
}

export function TreemapCell(props: any) {
  const { t } = useTranslation();
  const { x, y, width, height, name, size, payload } = props;
  const displayName = name || payload?.name || '';
  const displaySize = size ?? payload?.size ?? 0;
  const color = payload?.color || 'var(--gold)';
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill={color} stroke="var(--surface)" strokeWidth={2} rx={6} />
      {width > 60 && height > 34 && (
        <>
          <text x={x + width / 2} y={y + height / 2 - 3} textAnchor="middle" fill="#07110f" fontSize={11} fontWeight={700}>
            {displayName}
          </text>
          <text x={x + width / 2} y={y + height / 2 + 12} textAnchor="middle" fill="rgba(7,17,15,0.72)" fontSize={9}>
            {displaySize} {t.get(displaySize === 1 ? 'architectureView.entitiesOne' : 'architectureView.entitiesMany')}
          </text>
        </>
      )}
    </g>
  );
}
