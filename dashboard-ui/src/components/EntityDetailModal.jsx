import React, { useState } from 'react';
import {
  XMarkIcon,
  ExclamationTriangleIcon,
  LightBulbIcon,
  CodeBracketSquareIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  ChevronRightIcon,
  CircleStackIcon,
  CubeIcon,
  CheckBadgeIcon,
} from '@heroicons/react/24/outline';
import { useDashboardStore } from '../state/dashboardStore';
import { getUICopy } from '../lib/uiCopy';

// ─── Navigation helper ────────────────────────────────────────────────

function findEntityByName(model, name) {
  if (!model) return null;
  return [
    ...(model.entities?.controllers || []),
    ...(model.entities?.services || []),
    ...(model.entities?.repositories || []),
    ...(model.entities?.dtos || []),
  ].find((e) => e.name === name) || null;
}

// ─── Layer badge ──────────────────────────────────────────────────────────────

const TYPE_STYLES = {
  controller: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/30 dark:text-blue-300 dark:border-blue-800',
  service: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/30 dark:text-violet-300 dark:border-violet-800',
  repository: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800',
  dto: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
};

const TYPE_LABELS = { controller: 'Controller', service: 'Service', repository: 'Repository', dto: 'DTO' };

function TypeBadge({ type }) {
  const cls = TYPE_STYLES[type] || TYPE_STYLES.dto;
  return (
    <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.1em] ${cls}`}>
      {TYPE_LABELS[type] || type}
    </span>
  );
}

function ConfidenceBadge({ value }) {
  const tone =
    value >= 90
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-800'
      : value >= 70
      ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800'
      : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-300 dark:border-red-800';
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-semibold ${tone}`}>
      <CheckBadgeIcon className="mr-1 h-3 w-3" />
      {value}%
    </span>
  );
}

// ─── Block wrapper ────────────────────────────────────────────────────────────

function Block({ title, icon: Icon, children, accent }) {
  const accentBorder = accent === 'warning' ? 'border-amber-200 dark:border-amber-900/60' : 'border-slate-200 dark:border-slate-800';
  const accentBg = accent === 'warning' ? 'bg-amber-50/60 dark:bg-amber-950/10' : 'bg-slate-50 dark:bg-slate-950/40';
  return (
    <div className={`rounded-2xl border p-4 ${accentBorder} ${accentBg}`}>
      <div className="mb-3 flex items-center gap-2">
        {Icon && <Icon className="h-4 w-4 flex-shrink-0 text-slate-500 dark:text-slate-400" />}
        <h4 className="text-sm font-semibold text-slate-900 dark:text-white">{title}</h4>
      </div>
      {children}
    </div>
  );
}

// ─── Finding row ──────────────────────────────────────────────────────────────

function FindingRow({ finding }) {
  const isRisk = finding.kind === 'riesgo';
  return (
    <div className="flex items-start gap-2 py-1.5 text-sm border-b border-slate-100 last:border-0 dark:border-slate-800/60">
      {isRisk ? (
        <ExclamationTriangleIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500" />
      ) : (
        <LightBulbIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-violet-500" />
      )}
      <span className="text-slate-700 dark:text-slate-300">{finding.message}</span>
    </div>
  );
}

// ─── Method row ───────────────────────────────────────────────────────────────

const HTTP_COLORS = {
  GET: 'text-emerald-700 bg-emerald-50 dark:text-emerald-300 dark:bg-emerald-950/30',
  POST: 'text-blue-700 bg-blue-50 dark:text-blue-300 dark:bg-blue-950/30',
  PUT: 'text-amber-700 bg-amber-50 dark:text-amber-300 dark:bg-amber-950/30',
  DELETE: 'text-red-700 bg-red-50 dark:text-red-300 dark:bg-red-950/30',
};

function MethodRow({ method }) {
  const cls = HTTP_COLORS[method.httpMethod] || 'text-slate-600 bg-slate-100 dark:text-slate-400 dark:bg-slate-800';
  return (
    <div className="flex items-start gap-3 py-1.5 text-sm border-b border-slate-100 last:border-0 dark:border-slate-800/60">
      <span className={`mt-0.5 inline-flex shrink-0 rounded-md px-1.5 py-0.5 text-xs font-bold ${cls}`}>
        {method.httpMethod || 'fn'}
      </span>
      <div className="min-w-0">
        <p className="font-medium text-slate-900 dark:text-white">{method.name}</p>
        {method.description ? (
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{method.description}</p>
        ) : null}
      </div>
    </div>
  );
}

// ─── Dependency chip ──────────────────────────────────────────────────────────

function DepChip({ name, dir, onClick }) {
  const isNav = !!onClick;
  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition ${
        isNav
          ? 'cursor-pointer border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/30 dark:text-indigo-300 dark:hover:bg-indigo-900/40'
          : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
      }`}
    >
      {dir === 'out' ? (
        <ArrowRightIcon className="h-3 w-3 text-slate-400" />
      ) : (
        <ArrowLeftIcon className="h-3 w-3 text-slate-400" />
      )}
      <span className="truncate max-w-[12rem]">{name}</span>
      {isNav && <ChevronRightIcon className="h-3 w-3 ml-0.5 text-indigo-400" />}
    </div>
  );
}

// ─── Main modal ───────────────────────────────────────────────────────────────

export function EntityDetailModal({ entity: initialEntity, model, summary, onClose }) {
  const [navStack, setNavStack] = useState([initialEntity]);
  const entity = navStack[navStack.length - 1];

  function navigateTo(name) {
    const found = findEntityByName(model, name);
    if (found) setNavStack((s) => [...s, found]);
  }
  function navigateBack() {
    setNavStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  }

  const locale = useDashboardStore((state) => state.locale);
  const copy = getUICopy(locale);

  if (!entity) return null;

  const em = copy.entityModal || {};
  const entityInsight = summary?.entityInsights?.find((e) => e.name === entity.name);
  const findings = entityInsight?.findings || [];
  const methodCount = entity.methods?.length || 0;
  const depCount = entity.dependencies?.length || 0;
  const usedByCount = entity.usedBy?.length || 0;

  // Find smells from summary for this entity
  const activeSmells = [];
  if (summary?.smells) {
    const { fatControllers, fatServices, godClasses, unstableEntities, otherHeavy } = summary.smells;
    const allSmellLists = [
      { list: fatControllers, label: 'Fat Controller' },
      { list: fatServices, label: 'Fat Service' },
      { list: godClasses, label: 'God Class' },
      { list: unstableEntities, label: 'Unstable Entity' },
      { list: otherHeavy, label: 'Heavy Class' },
    ];
    for (const { list, label } of allSmellLists) {
      if (Array.isArray(list) && list.some((s) => (s.name || s) === entity.name)) {
        activeSmells.push(label);
      }
    }
  }

  return (
    <div
      className="app-modal-overlay fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="app-modal w-full max-w-3xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ── Breadcrumb nav when drilling down ── */}
        {navStack.length > 1 && (
          <div className="flex items-center gap-2 border-b border-slate-100 px-6 py-3 dark:border-slate-800">
            <button
              onClick={navigateBack}
              className="flex items-center gap-1.5 text-sm text-indigo-600 transition hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-200"
            >
              <ArrowLeftIcon className="h-3.5 w-3.5" />
              {navStack[navStack.length - 2].name}
            </button>
            <ChevronRightIcon className="h-3.5 w-3.5 text-slate-400" />
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{entity.name}</span>
          </div>
        )}
        {/* ── Header ── */}
        <div className="app-modal__header flex items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <TypeBadge type={entity.type} />
              <ConfidenceBadge value={entity.confidence} />
              {entity.transactional && (
                <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-300 dark:border-indigo-800">
                  @Transactional
                </span>
              )}
              {activeSmells.map((s) => (
                <span key={s} className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-800">
                  {s}
                </span>
              ))}
            </div>
            <h3 className="app-modal__title">{entity.name}</h3>
            <p className="app-modal__meta">
              {entity.file || '—'}
              {entity.line ? ` · línea ${entity.line}` : ''}
            </p>
          </div>
          <button
            onClick={onClose}
            className="tabler-icon-button shrink-0 rounded-xl p-2 text-slate-500 transition hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* ── Stats row ── */}
        <div className="grid grid-cols-3 gap-3 px-6 py-4 border-b border-slate-100 dark:border-slate-800">
          <div className="text-center">
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{methodCount}</p>
            <p className="text-xs text-slate-500">{em.methods || 'Métodos'}</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{depCount}</p>
            <p className="text-xs text-slate-500">{em.dependsOn || 'Depende de'}</p>
          </div>
          <div className="text-center">
            <p className="text-2xl font-bold text-slate-900 dark:text-white">{usedByCount}</p>
            <p className="text-xs text-slate-500">{em.usedBy || 'Usado por'}</p>
          </div>
        </div>

        {/* ── Body ── */}
        <div className="app-modal__body grid gap-4 sm:grid-cols-2">

          {/* Findings (full-width if present) */}
          {findings.length > 0 && (
            <div className="sm:col-span-2">
              <Block
                title={`${em.findings || 'Hallazgos detectados'} (${findings.length})`}
                icon={ExclamationTriangleIcon}
                accent="warning"
              >
                {findings.map((f, i) => (
                  <FindingRow key={i} finding={f} />
                ))}
              </Block>
            </div>
          )}

          {/* Methods */}
          <Block title={`${em.methods || 'Métodos'} (${methodCount})`} icon={CodeBracketSquareIcon}>
            {methodCount > 0 ? (
              <div className="max-h-52 overflow-y-auto">
                {entity.methods.map((m, i) => (
                  <MethodRow key={i} method={m} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400">—</p>
            )}
          </Block>

          {/* Dependencies */}
          <Block title={em.dependsOn || 'Depende de'} icon={ArrowRightIcon}>
            {depCount > 0 ? (
              <div className="flex flex-wrap gap-2">
                {entity.dependencies.map((name) => (
                  <DepChip
                    key={name}
                    name={name}
                    dir="out"
                    onClick={findEntityByName(model, name) ? () => navigateTo(name) : undefined}
                  />
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-400">Sin dependencias detectadas</p>
            )}
          </Block>

          {/* Used by */}
          {usedByCount > 0 && (
            <Block title={em.usedBy || 'Usado por'} icon={ArrowLeftIcon}>
              <div className="flex flex-wrap gap-2">
                {entity.usedBy.map((name) => (
                  <DepChip
                    key={name}
                    name={name}
                    dir="in"
                    onClick={findEntityByName(model, name) ? () => navigateTo(name) : undefined}
                  />
                ))}
              </div>
            </Block>
          )}

          {/* Annotation + base path */}
          {entity.annotation && (
            <Block title={em.annotations || 'Anotación / rol'} icon={CubeIcon}>
              <code className="text-sm font-mono text-violet-700 dark:text-violet-300">
                {entity.annotation}
              </code>
              {entity.basePath ? (
                <p className="mt-2 text-sm text-slate-500">
                  Base path:{' '}
                  <code className="text-slate-700 dark:text-slate-200">{entity.basePath}</code>
                </p>
              ) : null}
              {entity.isImpl && entity.interfaceName ? (
                <p className="mt-2 text-sm text-slate-500">
                  Impl de:{' '}
                  <span className={entity.interfaceExists ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500'}>
                    {entity.interfaceName}
                    {entity.interfaceExists ? ' ✓' : ' (no detectada)'}
                  </span>
                </p>
              ) : null}
            </Block>
          )}

          {/* Repository entity */}
          {entity.type === 'repository' && entity.entity && (
            <Block title={em.entity || 'Entidad gestionada'} icon={CircleStackIcon}>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{entity.entity}</p>
              {entity.customMethods?.length > 0 && (
                <div className="mt-2">
                  <p className="text-xs text-slate-500 mb-1">{em.customMethods || 'Query methods'}</p>
                  <ul className="space-y-1">
                    {entity.customMethods.map((m, i) => (
                      <li key={i} className="text-xs text-slate-700 dark:text-slate-300 font-mono">{m}</li>
                    ))}
                  </ul>
                </div>
              )}
            </Block>
          )}
        </div>
      </div>
    </div>
  );
}
