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
    <div className="detail-row">
      <span className="detail-row__label">{label}</span>
      <span className="detail-row__value">{value}</span>
    </div>
  );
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
            <DetailList label="Tipo" value={method.httpMethod || method.signature?.split(' ')[0] || 'METHOD'} />
            <DetailList label="Path / signature" value={method.path || method.signature} />
            <DetailList label="Seguridad" value={method.security || 'None'} />
          </DetailBlock>
          <DetailBlock title={copy.methodModal.execution}>
            <DetailList label="Parámetros" value={method.params?.join(' | ') || '—'} />
            <DetailList label="Return" value={method.returnType || 'void'} />
            <DetailList label="Exceptions" value={method.throwsList?.join(', ') || '—'} />
            <DetailList label="Annotations" value={method.annotations?.join(', ') || '—'} />
          </DetailBlock>
          <DetailBlock title={copy.methodModal.relations}>
            <DetailList label="Calls" value={method.calls?.join(', ') || '—'} />
          </DetailBlock>
          <DetailBlock title={copy.methodModal.notes}>
            <DetailList label="Source" value="src/main/java/..." />
            <DetailList label="Javadoc" value="If available, show here" />
            <DetailList label="Last modified" value="From metadata when present" />
          </DetailBlock>
        </div>
      </div>
    </div>
  );
}