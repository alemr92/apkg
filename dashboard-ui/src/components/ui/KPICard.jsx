import React, { useEffect, useState } from 'react';
import { ArrowUpIcon, ArrowDownIcon } from '@heroicons/react/24/solid';

/**
 * Modern KPI Card Component with animations and glassmorphism
 * @param {Object} props
 * @param {string} props.title - Card title
 * @param {number|string} props.value - Main KPI value  
 * @param {string} props.subtitle - Optional subtitle
 * @param {React.Component} props.icon - Heroicon component
 * @param {string} props.trend - 'up' | 'down' | 'neutral'
 * @param {string} props.trendValue - Trend percentage/value
 * @param {string} props.variant - 'default' | 'gradient-primary' | 'gradient-success' | 'gradient-warning' | 'gradient-danger'
 * @param {Array} props.sparklineData - Optional array of numbers for sparkline
 */
export function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  trendValue,
  variant = 'default',
  sparklineData,
  className = '',
}) {
  const [displayValue, setDisplayValue] = useState(0);
  const [isAnimating, setIsAnimating] = useState(true);

  // Animate number count-up effect
  useEffect(() => {
    if (typeof value !== 'number') {
      setDisplayValue(value);
      setIsAnimating(false);
      return;
    }

    setIsAnimating(true);
    const duration = 1000; // 1 second
    const steps = 30;
    const increment = value / steps;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      if (currentStep >= steps) {
        setDisplayValue(value);
        setIsAnimating(false);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(increment * currentStep));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value]);

  const variantStyles = {
    default: {
      card: 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800',
      icon: 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400',
      value: 'text-slate-900 dark:text-white',
      title: 'text-slate-600 dark:text-slate-400',
    },
    'gradient-primary': {
      card: 'bg-gradient-to-br from-primary-500 to-primary-700 text-white border-0',
      icon: 'bg-white/20 text-white',
      value: 'text-white',
      title: 'text-primary-100',
    },
    'gradient-success': {
      card: 'bg-gradient-to-br from-success-500 to-success-700 text-white border-0',
      icon: 'bg-white/20 text-white',
      value: 'text-white',
      title: 'text-success-100',
    },
    'gradient-warning': {
      card: 'bg-gradient-to-br from-warning-500 to-warning-700 text-white border-0',
      icon: 'bg-white/20 text-white',
      value: 'text-white',
      title: 'text-warning-100',
    },
    'gradient-danger': {
      card: 'bg-gradient-to-br from-danger-500 to-danger-700 text-white border-0',
      icon: 'bg-white/20 text-white',
      value: 'text-white',
      title: 'text-danger-100',
    },
  };

  const styles = variantStyles[variant];

  const trendConfig = {
    up: { icon: ArrowUpIcon, color: 'text-success-600', bg: 'bg-success-100' },
    down: { icon: ArrowDownIcon, color: 'text-danger-600', bg: 'bg-danger-100' },
    neutral: { icon: null, color: 'text-slate-600', bg: 'bg-slate-100' },
  };

  const trendStyle = trendConfig[trend] || trendConfig.neutral;
  const TrendIcon = trendStyle.icon;

  return (
    <div
      className={`
        modern-card group relative overflow-hidden p-6
        ${styles.card}
        ${className}
      `}
    >
      {/* Background Pattern (subtle) */}
      <div className="absolute inset-0 bg-grid-pattern opacity-5 pointer-events-none" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 min-w-0">
            <h3 className={`text-sm font-semibold ${styles.title} mb-1`}>
              {title}
            </h3>
            {subtitle && (
              <p className={`text-xs ${styles.title} opacity-75`}>{subtitle}</p>
            )}
          </div>

          {Icon && (
            <div className={`
              flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl
              ${styles.icon}
              transition-transform duration-300 group-hover:scale-110
            `}>
              <Icon className="h-6 w-6" />
            </div>
          )}
        </div>

        {/* Main Value */}
        <div className="mb-3">
          <div className={`
            text-3xl font-bold ${styles.value}
            ${isAnimating ? 'animate-count-up' : ''}
          `}>
            {displayValue}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between">
          {/* Trend Badge */}
          {trend && trendValue && (
            <div className={`
              inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-semibold
              ${variant.startsWith('gradient') ? 'bg-white/20 text-white' : `${trendStyle.bg} ${trendStyle.color}`}
            `}>
              {TrendIcon && <TrendIcon className="h-3 w-3" />}
              <span>{trendValue}</span>
            </div>
          )}

          {/* Sparkline Mini Chart */}
          {sparklineData && sparklineData.length > 0 && (
            <div className="flex-1 max-w-[100px] ml-auto">
              <Sparkline data={sparklineData} color={variant.startsWith('gradient') ? 'white' : 'primary'} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Simple Sparkline Chart Component
 */
function Sparkline({ data, color = 'primary' }) {
  if (!data || data.length === 0) return null;

  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const width = 100;
  const height = 30;

  const points = data.map((value, index) => {
    const x = (index / (data.length - 1)) * width;
    const y = height - ((value - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');

  const colorMap = {
    primary: 'stroke-primary-500',
    white: 'stroke-white',
    success: 'stroke-success-500',
    warning: 'stroke-warning-500',
    danger: 'stroke-danger-500',
  };

  const strokeColor = colorMap[color] || colorMap.primary;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto"
      preserveAspectRatio="none"
    >
      <polyline
        points={points}
        fill="none"
        className={`${strokeColor} opacity-75`}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * KPI Grid Container
 */
export function KPIGrid({ children, cols = 4 }) {
  const colsClass = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  };

  return (
    <div className={`grid gap-4 ${colsClass[cols] || colsClass[4]}`}>
      {children}
    </div>
  );
}
