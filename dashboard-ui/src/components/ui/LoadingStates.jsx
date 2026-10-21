import React from 'react';
import { ArrowPathIcon, InboxIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';

/**
 * Loading State Component with spinner
 */
export function LoadingState({ message = 'Loading...', size = 'md' }) {
  const sizeClasses = {
    sm: 'h-8 w-8',
    md: 'h-12 w-12',
    lg: 'h-16 w-16',
  };

  return (
    <div className="flex flex-col items-center justify-center p-12">
      <ArrowPathIcon className={`${sizeClasses[size]} animate-spin text-primary-600 dark:text-primary-400 mb-4`} />
      <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">
        {message}
      </p>
    </div>
  );
}

/**
 * Empty State Component with icon and message
 */
export function EmptyState({ 
  icon: Icon = InboxIcon,
  title = 'No data',
  message = 'There is no data to display',
  action,
  actionLabel,
}) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
        <Icon className="h-8 w-8 text-slate-400 dark:text-slate-600" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
        {title}
      </h3>
      <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mb-6">
        {message}
      </p>
      {action && actionLabel && (
        <button onClick={action} className="btn-primary">
          {actionLabel}
        </button>
      )}
    </div>
  );
}

/**
 * Error State Component
 */
export function ErrorState({ 
  title = 'Something went wrong',
  message = 'An error occurred while loading the data',
  onRetry,
}) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-danger-100 dark:bg-danger-900/30">
        <ExclamationCircleIcon className="h-8 w-8 text-danger-600 dark:text-danger-400" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
        {title}
      </h3>
      <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mb-6">
        {message}
      </p>
      {onRetry && (
        <button onClick={onRetry} className="btn-primary">
          Try Again
        </button>
      )}
    </div>
  );
}

/**
 * Skeleton Loader Component
 */
export function Skeleton({ className = '', variant = 'text' }) {
  const variants = {
    text: 'h-4 w-full',
    title: 'h-8 w-3/4',
    circle: 'h-12 w-12 rounded-full',
    rect: 'h-24 w-full',
  };

  return (
    <div className={`skeleton ${variants[variant]} ${className}`} />
  );
}

/**
 * Card Skeleton Loader
 */
export function CardSkeleton({ count = 1 }) {
  return (
    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="modern-card p-6 space-y-3">
          <div className="flex items-center justify-between">
            <Skeleton variant="text" className="w-24" />
            <Skeleton variant="circle" className="h-10 w-10" />
          </div>
          <Skeleton variant="title" />
          <Skeleton variant="text" className="w-16" />
        </div>
      ))}
    </div>
  );
}

/**
 * Table Skeleton Loader
 */
export function TableSkeleton({ rows = 5, cols = 4 }) {
  return (
    <div className="modern-card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
              {Array.from({ length: cols }).map((_, i) => (
                <th key={i} className="px-4 py-3">
                  <Skeleton className="w-20 h-3" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }).map((_, rowIdx) => (
              <tr key={rowIdx} className="border-b border-slate-200 dark:border-slate-800">
                {Array.from({ length: cols }).map((_, colIdx) => (
                  <td key={colIdx} className="px-4 py-3">
                    <Skeleton />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
