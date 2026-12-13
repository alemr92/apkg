/**
 * ReactFlow node renderer for ServicesView graph mode (FE-05 split).
 */
import { useTranslation } from '@/hooks/useTranslation';
import { riskColor, type RiskLevel } from './config';

interface ServiceNodeData {
  label?: string;
  status?: RiskLevel;
  color?: string;
}

export function ServiceGraphNode({ data }: { data?: ServiceNodeData }) {
  const { t } = useTranslation();
  const color = data?.color || 'var(--gold)';
  return (
    <div
      className="cursor-pointer rounded-xl border-2 bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] shadow-md transition-shadow hover:shadow-lg"
      style={{ borderColor: color }}
    >
      <div className="flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: riskColor(data?.status || 'none') }} />
        {data?.label || t.get('servicesView.componentFallback')}
      </div>
    </div>
  );
}

export const serviceNodeTypes = { serviceNode: ServiceGraphNode };
