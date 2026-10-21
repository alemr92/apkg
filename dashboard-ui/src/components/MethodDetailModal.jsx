import React from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { useDashboardStore } from '../state/dashboardStore';
import { getUICopy } from '../lib/uiCopy';

function DetailBlock({ title, children }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/40">
      <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">{title}</h4>
      {children}
    </div>
  );
}

function DetailList({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-6 border-b border-slate-100 py-2 last:border-0 dark:border-slate-800/60">
      <span className="shrink-0 text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</span>
      <span className="break-all text-right text-sm text-slate-800 dark:text-slate-200">{value || '—'}</span>
    </div>
  );
}

function formatParams(params) {
  return (params || [])
    .map((param) => (typeof param === 'string' ? param : [param.type, param.name].filter(Boolean).join(' ')))
    .filter(Boolean)
    .join(', ');
}

export function MethodDetailModal({ method, onClose }) {
  const locale = useDashboardStore((state) => state.locale);
  const copy = getUICopy(locale);

  if (!method) {
    return null;
  }

  return (
    <div className="app-modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="app-modal w-full">
        <div className="app-modal__header">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-sky-500">{copy.methodModal.title}</p>
            <h3 className="app-modal__title mt-1">{method.name}</h3>
            <p className="app-modal__meta">{method.description}</p>
          </div>
          <button onClick={onClose} className="tabler-icon-button rounded-xl p-2 text-slate-500 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white">
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="app-modal__body grid gap-4 lg:grid-cols-2">
          <DetailBlock title={copy.methodModal.general}>
            <DetailList label="Nombre" value={method.name} />
            <DetailList label="Tipo" value={method.httpMethod || 'METHOD'} />
            <DetailList label="Path / signature" value={method.path || method.signature} />
            <DetailList label="Seguridad" value={method.security || 'None'} />
          </DetailBlock>
          <DetailBlock title={copy.methodModal.execution}>
            <DetailList label="Parámetros" value={formatParams(method.params)} />
            <DetailList label="Return" value={method.returnType} />
            <DetailList label="Exceptions" value={(method.throwsList || method.throws || []).join(', ')} />
            <DetailList label="Annotations" value={(method.annotations || []).join(', ')} />
          </DetailBlock>
          <DetailBlock title={copy.methodModal.relations}>
            <DetailList label="Calls" value={(method.calls || []).join(', ')} />
          </DetailBlock>
          <DetailBlock title={copy.methodModal.notes}>
            <DetailList label="Archivo" value={method.file} />
            <DetailList label="Línea" value={method.line} />
            <DetailList label="Complejidad" value={method.complexity?.cyclomatic_complexity ?? method.complexity?.cognitive_complexity} />
            <DetailList label="Pureza" value={method.purity?.purity_level} />
          </DetailBlock>
        </div>
      </div>
    </div>
  );
}