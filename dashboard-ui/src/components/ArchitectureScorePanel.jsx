import React, { useMemo } from 'react';
import {
  ChartBarIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  LightBulbIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import { RadialBarChart, RadialBar, ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

// ─── Constants ────────────────────────────────────────────────────────────────

const SCORE_THRESHOLDS = {
  excellent: 85,
  good: 70,
  moderate: 55,
  critical: 0,
};

const SCORE_LEVELS = {
  excellent: {
    label: 'Excelente',
    color: '#10b981',
    bg: 'bg-emerald-100 dark:bg-emerald-950/30',
    border: 'border-emerald-300 dark:border-emerald-800',
    text: 'text-emerald-700 dark:text-emerald-300',
    ring: 'ring-emerald-500/30',
    gradient: 'from-emerald-500 to-teal-500',
  },
  good: {
    label: 'Bueno',
    color: '#3b82f6',
    bg: 'bg-blue-100 dark:bg-blue-950/30',
    border: 'border-blue-300 dark:border-blue-800',
    text: 'text-blue-700 dark:text-blue-300',
    ring: 'ring-blue-500/30',
    gradient: 'from-blue-500 to-indigo-500',
  },
  moderate: {
    label: 'Moderado',
    color: '#f59e0b',
    bg: 'bg-amber-100 dark:bg-amber-950/30',
    border: 'border-amber-300 dark:border-amber-800',
    text: 'text-amber-700 dark:text-amber-300',
    ring: 'ring-amber-500/30',
    gradient: 'from-amber-500 to-orange-500',
  },
  critical: {
    label: 'Crítico',
    color: '#ef4444',
    bg: 'bg-red-100 dark:bg-red-950/30',
    border: 'border-red-300 dark:border-red-800',
    text: 'text-red-700 dark:text-red-300',
    ring: 'ring-red-500/30',
    gradient: 'from-red-500 to-rose-500',
  },
};

const DIMENSION_LABELS = {
  cohesion: 'Cohesión',
  coupling: 'Acoplamiento',
  complexity: 'Complejidad',
  modularity: 'Modularidad',
  maintainability: 'Mantenibilidad',
};

const DIMENSION_DESCRIPTIONS = {
  cohesion: 'Mide qué tan relacionadas están las responsabilidades dentro de cada módulo',
  coupling: 'Evalúa el grado de dependencia entre diferentes módulos',
  complexity: 'Analiza la complejidad ciclomática y estructural del código',
  modularity: 'Evalúa la separación en capas y módulos independientes',
  maintainability: 'Indica qué tan fácil es mantener y modificar el código',
};

// ─── Helper Functions ─────────────────────────────────────────────────────────

function getScoreLevel(score) {
  if (score >= SCORE_THRESHOLDS.excellent) return 'excellent';
  if (score >= SCORE_THRESHOLDS.good) return 'good';
  if (score >= SCORE_THRESHOLDS.moderate) return 'moderate';
  return 'critical';
}

function getScoreColor(score) {
  const level = getScoreLevel(score);
  return SCORE_LEVELS[level].color;
}

function getScoreGradient(score) {
  const level = getScoreLevel(score);
  return SCORE_LEVELS[level].gradient;
}

// ─── Score Gauge Component ────────────────────────────────────────────────────

function ScoreGauge({ score, grade, healthStatus }) {
  const level = getScoreLevel(score);
  const config = SCORE_LEVELS[level];
  
  const gaugeData = [
    {
      name: 'Score',
      value: score,
      fill: config.color,
    },
  ];
  
  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      {/* Radial Gauge */}
      <div className="relative">
        <div aria-hidden="true">
        <ResponsiveContainer width={280} height={280}>
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="70%"
            outerRadius="100%"
            barSize={20}
            data={gaugeData}
            startAngle={180}
            endAngle={0}
          >
            <RadialBar
              minAngle={15}
              background
              clockWise
              dataKey="value"
              cornerRadius={10}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        </div>
        
        {/* Center Score Display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className={`text-6xl font-black ${config.text}`}>
            {score.toFixed(0)}
          </div>
          <div className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">
            / 100
          </div>
        </div>
      </div>
      
      {/* Grade and Status */}
      <div className="text-center space-y-2">
        <div className={`inline-flex items-center gap-2 rounded-full bg-white px-6 py-2 shadow-lg ring-1 ring-slate-900/5 dark:bg-slate-800 dark:ring-white/10`}>
          <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">Grade</span>
          <span className={`text-3xl font-black ${config.text}`}>{grade || 'N/A'}</span>
        </div>
        
        <div className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 ${config.bg} ${config.border} border`}>
          <div className={`h-2 w-2 rounded-full ${config.text.replace('text-', 'bg-')}`} />
          <span className={`text-sm font-semibold ${config.text}`}>
            {healthStatus || config.label}
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── Dimension Breakdown Component ────────────────────────────────────────────

function DimensionCard({ name, value, description }) {
  const level = getScoreLevel(value);
  const config = SCORE_LEVELS[level];
  
  // Calculate bar width percentage
  const percentage = Math.min(100, Math.max(0, value));
  
  return (
    <div className={`rounded-xl border ${config.border} ${config.bg} p-4`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              {DIMENSION_LABELS[name] || name}
            </h4>
            <span className={`text-2xl font-black ${config.text}`}>
              {value.toFixed(0)}
            </span>
          </div>
          
          {/* Progress Bar */}
          <div className="relative h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${config.gradient} transition-all duration-500`}
              style={{ width: `${percentage}%` }}
            />
          </div>
          
          <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
            {description || DIMENSION_DESCRIPTIONS[name]}
          </p>
        </div>
      </div>
    </div>
  );
}

function DimensionsBreakdown({ dimensions }) {
  const dimensionEntries = useMemo(() => {
    if (!dimensions) return [];
    
    // Handle both formats:
    // 1. { cohesion: { score: 85, name: "Cohesion", ... }, ... }
    // 2. { cohesion: 85, coupling: 90, ... }
    return Object.entries(dimensions)
      .map(([key, value]) => {
        // If value is object with score property, extract it
        if (typeof value === 'object' && value !== null && 'score' in value) {
          return [key, value.score];
        }
        // If value is already a number, use it directly
        if (typeof value === 'number') {
          return [key, value];
        }
        return null;
      })
      .filter(entry => entry !== null)
      .sort(([, a], [, b]) => b - a); // Sort by value descending
  }, [dimensions]);
  
  if (dimensionEntries.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center dark:border-slate-800 dark:bg-slate-900/50">
        <p className="text-sm text-slate-600 dark:text-slate-400">
          No hay datos de dimensiones disponibles
        </p>
      </div>
    );
  }
  
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {dimensionEntries.map(([name, value]) => (
        <DimensionCard key={name} name={name} value={value} />
      ))}
    </div>
  );
}

// ─── Comparison Chart Component ───────────────────────────────────────────────

function ThresholdComparisonChart({ score }) {
  const data = [
    { name: 'Excelente', threshold: 85, color: SCORE_LEVELS.excellent.color },
    { name: 'Bueno', threshold: 70, color: SCORE_LEVELS.good.color },
    { name: 'Moderado', threshold: 55, color: SCORE_LEVELS.moderate.color },
    { name: 'Tu Score', threshold: score, color: getScoreColor(score), current: true },
  ].sort((a, b) => b.threshold - a.threshold);
  
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
        Comparación con Umbrales
      </h3>
      <ResponsiveContainer width="100%" height={250}>
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis type="number" domain={[0, 100]} />
          <YAxis dataKey="name" type="category" width={100} />
          <Tooltip />
          <Bar dataKey="threshold" fill="#8884d8">
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.color}
                opacity={entry.current ? 1 : 0.6}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Recommendations Component ────────────────────────────────────────────────

function RecommendationsSection({ recommendations }) {
  const topRecommendations = useMemo(() => {
    if (!recommendations || !Array.isArray(recommendations)) {
      return [];
    }
    
    // Sort by priority (high first) and take top 5
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return [...recommendations]
      .sort((a, b) => {
        const priorityA = priorityOrder[a.priority] ?? 99;
        const priorityB = priorityOrder[b.priority] ?? 99;
        return priorityA - priorityB;
      })
      .slice(0, 5);
  }, [recommendations]);
  
  if (topRecommendations.length === 0) {
    return null;
  }
  
  const priorityConfig = {
    high: { bg: 'bg-red-100 dark:bg-red-950/30', text: 'text-red-700 dark:text-red-300', badge: 'bg-red-600 text-white' },
    medium: { bg: 'bg-amber-100 dark:bg-amber-950/30', text: 'text-amber-700 dark:text-amber-300', badge: 'bg-amber-600 text-white' },
    low: { bg: 'bg-blue-100 dark:bg-blue-950/30', text: 'text-blue-700 dark:text-blue-300', badge: 'bg-blue-600 text-white' },
  };
  
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <LightBulbIcon className="h-5 w-5 text-amber-500" />
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Recomendaciones Prioritarias
        </h3>
      </div>
      
      <div className="space-y-3">
        {topRecommendations.map((rec, idx) => {
          const config = priorityConfig[rec.priority] || priorityConfig.medium;
          
          return (
            <div
              key={idx}
              className={`rounded-xl border ${config.bg} border-slate-300 p-4 dark:border-slate-700`}
            >
              <div className="flex items-start gap-3">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${config.badge}`}>
                      {rec.priority}
                    </span>
                    {rec.category && (
                      <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                        {rec.category}
                      </span>
                    )}
                  </div>
                  
                  <h4 className="font-semibold text-slate-900 dark:text-white">
                    {rec.title}
                  </h4>
                  
                  {rec.description && (
                    <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      {rec.description}
                    </p>
                  )}
                  
                  {rec.impact && (
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <ArrowTrendingUpIcon className="h-4 w-4" />
                      <span>Impacto estimado: {rec.impact}</span>
                    </div>
                  )}
                  
                  {rec.effort && (
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Esfuerzo: {rec.effort}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Score Trend Component ────────────────────────────────────────────────────

function ScoreTrend({ score, previousScore }) {
  if (previousScore === undefined || previousScore === null) {
    return null;
  }
  
  const diff = score - previousScore;
  const isImproving = diff > 0;
  const isStable = Math.abs(diff) < 1;
  
  const TrendIcon = isImproving ? ArrowTrendingUpIcon : ArrowTrendingDownIcon;
  const trendColor = isImproving
    ? 'text-emerald-700 dark:text-emerald-300'
    : isStable
    ? 'text-slate-600 dark:text-slate-400'
    : 'text-red-600 dark:text-red-400';
  
  const trendBg = isImproving
    ? 'bg-emerald-100 dark:bg-emerald-950/30'
    : isStable
    ? 'bg-slate-100 dark:bg-slate-900/30'
    : 'bg-red-100 dark:bg-red-950/30';
  
  return (
    <div className={`inline-flex items-center gap-2 rounded-full px-4 py-2 ${trendBg}`}>
      <TrendIcon className={`h-4 w-4 ${trendColor}`} />
      <span className={`text-sm font-semibold ${trendColor}`}>
        {isStable ? 'Estable' : `${diff > 0 ? '+' : ''}${diff.toFixed(1)} puntos`}
      </span>
    </div>
  );
}

// ─── Main Architecture Score Panel Component ──────────────────────────────────

export function ArchitectureScorePanel({ model, summary }) {
  const scoreData = useMemo(() => {
    // Try multiple sources for score data - model.architecture_score has complete data
    const architectureScore = model?.architecture_score || {};
    const summaryScore = summary?.score || summary?.architecture?.score || {};
    
    // Extract dimensions from architecture_score (complete format)
    const dimensions = architectureScore.dimensions || summaryScore.dimensions || summaryScore.subscores || {};
    
    return {
      overall: architectureScore.overall_score || architectureScore.overall || summaryScore.overall || 0,
      grade: architectureScore.overall_grade || architectureScore.grade || summaryScore.grade || 'N/A',
      healthStatus: architectureScore.health_status || summaryScore.severity || summaryScore.health_status || 'desconocida',
      dimensions: dimensions,
      previousScore: architectureScore.previous_score,
    };
  }, [model, summary]);
  
  const recommendations = useMemo(() => {
    // Get recommendations from multiple sources
    const recs = 
      model?.recommendations?.top ||
      model?.recommendations?.all_recommendations ||
      summary?.architecture?.recommendations ||
      [];
    
    return Array.isArray(recs) ? recs.slice(0, 5) : [];
  }, [model, summary]);
  
  return (
    <div id="score" className="space-y-6 scroll-mt-20">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 p-3 shadow-lg">
          <ShieldCheckIcon className="h-6 w-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">
            Architecture Health Score
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Evaluación integral de la calidad arquitectónica
          </p>
        </div>
      </div>
      
      {/* Main Score Display */}
      <div className="grid gap-6 lg:grid-cols-[auto_1fr]">
        {/* Left: Gauge */}
        <div className="flex justify-center rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <ScoreGauge
            score={scoreData.overall}
            grade={scoreData.grade}
            healthStatus={scoreData.healthStatus}
          />
        </div>
        
        {/* Right: Context and Trend */}
        <div className="space-y-6">
          {/* Trend */}
          {scoreData.previousScore !== undefined && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-300">
                Tendencia
              </h3>
              <ScoreTrend score={scoreData.overall} previousScore={scoreData.previousScore} />
            </div>
          )}
          
          {/* Threshold Comparison */}
          <ThresholdComparisonChart score={scoreData.overall} />
          
          {/* Quick Stats */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
              Interpretación
            </h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircleIcon className="h-5 w-5 flex-shrink-0 text-emerald-500" />
                <div className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {scoreData.overall >= 85 ? 'Excelente arquitectura' : 
                     scoreData.overall >= 70 ? 'Buena arquitectura' :
                     scoreData.overall >= 55 ? 'Arquitectura moderada' :
                     'Requiere mejoras significativas'}
                  </span>
                  <p className="mt-1">
                    {scoreData.overall >= 85
                      ? 'Tu código mantiene altos estándares de calidad arquitectónica.'
                      : scoreData.overall >= 70
                      ? 'La arquitectura es sólida, con oportunidades de optimización.'
                      : scoreData.overall >= 55
                      ? 'Hay áreas importantes que necesitan atención.'
                      : 'Se recomienda un refactoring arquitectónico prioritario.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Dimensions Breakdown */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Análisis por Dimensión
        </h3>
        <DimensionsBreakdown dimensions={scoreData.dimensions} />
      </div>
      
      {/* Recommendations */}
      {recommendations.length > 0 && (
        <RecommendationsSection recommendations={recommendations} />
      )}
    </div>
  );
}
