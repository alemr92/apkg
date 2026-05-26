/**
 * APKG Dashboard - Reusable UI Components
 * 
 * Shared components that follow the design system tokens.
 * Import these instead of creating one-off components.
 */

import React from 'react';
import { colors, spacing, borderRadius, shadows, transitions } from '../../lib/design-tokens';

// ─── Card Component ───────────────────────────────────────────────────────────

export function Card({ children, className = '', variant = 'default', padding = 'base', hover = false }) {
  const variants = {
    default: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800',
    elevated: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-lg',
    ghost: 'bg-slate-50 dark:bg-slate-900/50 border border-slate-200/50 dark:border-slate-800/50',
  };

  const paddings = {
    none: '',
    sm: 'p-3',
    base: 'p-4',
    lg: 'p-6',
    xl: 'p-8',
  };

  return (
    <div
      className={`rounded-2xl ${variants[variant]} ${paddings[padding]} ${hover ? 'transition-all hover:shadow-md hover:scale-[1.01]' : ''} ${className}`}
    >
      {children}
    </div>
  );
}

// ─── Panel Component (with header) ────────────────────────────────────────────

export function Panel({ icon: Icon, title, subtitle, badge, children, className = '' }) {
  return (
    <Card className={className}>
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="flex-1 space-y-1">
          {Icon && (
            <div className="mb-2 inline-flex rounded-lg bg-gradient-to-br from-blue-500 to-indigo-500 p-2 shadow-md">
              <Icon className="h-5 w-5 text-white" />
            </div>
          )}
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
          {subtitle && <p className="text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>}
        </div>
        {badge && <div>{badge}</div>}
      </div>
      <div>{children}</div>
    </Card>
  );
}

// ─── Badge Component ──────────────────────────────────────────────────────────

export function Badge({ children, variant = 'default', size = 'base' }) {
  const variants = {
    default: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
    primary: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300',
    success: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
    warning: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
    error: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
    info: 'bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-[10px]',
    base: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm',
  };

  return (
    <span className={`inline-flex items-center rounded-full font-semibold ${variants[variant]} ${sizes[size]}`}>
      {children}
    </span>
  );
}

// ─── Button Component ─────────────────────────────────────────────────────────

export function Button({ children, variant = 'primary', size = 'base', onClick, disabled = false, className = '' }) {
  const variants = {
    primary: 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg hover:shadow-xl',
    secondary: 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700 shadow-sm hover:shadow-md',
    ghost: 'bg-transparent text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800',
    danger: 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg hover:shadow-xl',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    base: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all hover:scale-105 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
}

// ─── Stat Card ────────────────────────────────────────────────────────────────

export function StatCard({ label, value, hint, trend, icon: Icon, color = colors.brand.primary }) {
  return (
    <Card hover className="group">
      <div className="flex items-start justify-between">
        {Icon && (
          <div className="rounded-lg p-2 shadow-md" style={{ background: color }}>
            <Icon className="h-5 w-5 text-white" />
          </div>
        )}
        {trend && (
          <div className={`text-xs font-semibold ${trend > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="mt-3">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </p>
        <p className="mt-1 text-3xl font-black text-slate-900 dark:text-white">
          {value}
        </p>
        {hint && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {hint}
          </p>
        )}
      </div>
    </Card>
  );
}

// ─── Progress Bar ─────────────────────────────────────────────────────────────

export function ProgressBar({ value, max = 100, color = colors.brand.primary, label, showValue = true }) {
  const percentage = Math.min((value / max) * 100, 100);
  
  return (
    <div className="space-y-1">
      {label && (
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-slate-700 dark:text-slate-300">{label}</span>
          {showValue && (
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              {value}{max === 100 ? '%' : `/${max}`}
            </span>
          )}
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${percentage}%`,
            background: color,
          }}
        />
      </div>
    </div>
  );
}

// ─── Score Circle ─────────────────────────────────────────────────────────────

export function ScoreCircle({ value, size = 'base', showGrade = false, grade }) {
  const sizes = {
    sm: { circle: 'h-16 w-16', text: 'text-xl', sub: 'text-[10px]' },
    base: { circle: 'h-24 w-24', text: 'text-3xl', sub: 'text-xs' },
    lg: { circle: 'h-32 w-32', text: 'text-4xl', sub: 'text-sm' },
    xl: { circle: 'h-48 w-48', text: 'text-5xl', sub: 'text-base' },
  };

  const scoreColor = value >= 85 ? colors.score.excellent : value >= 70 ? colors.score.good : value >= 55 ? colors.score.moderate : colors.score.poor;
  const sizeClass = sizes[size];

  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`relative flex ${sizeClass.circle} items-center justify-center rounded-full p-1 shadow-xl`}
        style={{
          background: `linear-gradient(135deg, ${scoreColor.from}, ${scoreColor.to})`,
        }}
      >
        <div className="flex h-full w-full items-center justify-center rounded-full bg-white dark:bg-slate-900">
          <div className="text-center">
            <div className={`font-black ${sizeClass.text}`} style={{ color: scoreColor.text }}>
              {Math.round(value)}
            </div>
            <div className={`font-semibold text-slate-500 dark:text-slate-400 ${sizeClass.sub}`}>
              / 100
            </div>
          </div>
        </div>
      </div>
      {showGrade && grade && (
        <div className="rounded-full bg-white px-4 py-1 shadow-md ring-1 ring-slate-900/5 dark:bg-slate-800 dark:ring-white/10">
          <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Grade</span>
          <span className="ml-2 text-lg font-black" style={{ color: scoreColor.text }}>
            {grade}
          </span>
        </div>
      )}
    </div>
  );
}

// ─── Empty State ──────────────────────────────────────────────────────────────

export function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-8 py-16 text-center dark:border-slate-700 dark:bg-slate-900/50">
      {Icon && <Icon className="h-12 w-12 text-slate-300 dark:text-slate-600" />}
      <div>
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">{title}</p>
        {description && (
          <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">{description}</p>
        )}
      </div>
    </div>
  );
}

// ─── Loading Spinner ──────────────────────────────────────────────────────────

export function LoadingSpinner({ size = 'base' }) {
  const sizes = {
    sm: 'h-4 w-4',
    base: 'h-8 w-8',
    lg: 'h-12 w-12',
  };

  return (
    <div className={`${sizes[size]} animate-spin rounded-full border-2 border-slate-200 border-t-blue-600 dark:border-slate-700 dark:border-t-blue-400`} />
  );
}

// ─── Tooltip Wrapper ──────────────────────────────────────────────────────────

export function Tooltip({ children, content, position = 'top' }) {
  const positions = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  return (
    <div className="group relative inline-flex">
      {children}
      <div className={`pointer-events-none absolute ${positions[position]} z-50 hidden whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white shadow-xl group-hover:block dark:bg-slate-100 dark:text-slate-900`}>
        {content}
      </div>
    </div>
  );
}
