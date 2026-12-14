import type { MouseEvent, ReactNode } from 'react';
import { ArrowUpRight, FolderGit2 } from 'lucide-react';
import type { Project } from '@/lib/api';
import { useTranslation } from '@/hooks/useTranslation';
import { PremiumCard } from '@/components/premium';

/**
 * UX27-01/02 shared project card ("cristal cálido operativo").
 *
 * One card for the Hub desk and the project selector: no per-project
 * halos, real metrics only (`—` when the API has no value), full keyboard
 * activation, and optional trailing actions (rename / re-run / delete)
 * that stop propagation so they never open the project by accident.
 */

export interface ProjectCardMetric {
  label: string;
  value: ReactNode;
  color: string;
}

export interface ProjectCardProps {
  project: Project;
  onOpen: (project: Project) => void;
  actions?: ReactNode;
  /** Locale-aware date formatter; omit to render the raw ISO day. */
  formatDate?: (iso: string) => string;
  /** Text shown when the API reports no language (surface-specific copy). */
  missingLanguageLabel?: string;
  /** Bulk selection (selector page only); omit to hide the checkbox. */
  selected?: boolean;
  onToggleSelected?: (project: Project, selected: boolean) => void;
}

function numeric(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.round(parsed) : null;
}

export function ProjectCard({ project, onOpen, actions, formatDate, missingLanguageLabel, selected, onToggleSelected }: ProjectCardProps) {
  const { t } = useTranslation();

  const hasAnalysis = project.has_model !== false;
  const score = hasAnalysis ? numeric(project.score) : null;
  const smells = hasAnalysis ? numeric(project.smells_count) : null;
  const classes = hasAnalysis ? numeric(project.classes_count) : null;
  const healthColor =
    score === null
      ? 'var(--muted-foreground)'
      : score >= 85
        ? 'var(--emerald)'
        : score >= 70
          ? 'var(--gold)'
          : 'var(--coral)';

  const metrics: ProjectCardMetric[] = [
    { label: t.get('projectHub.health'), value: score === null ? '—' : `${score}%`, color: healthColor },
    { label: t.get('projectHub.risks'), value: smells ?? '—', color: 'var(--coral)' },
    { label: t.get('projectHub.classes'), value: classes ?? '—', color: 'var(--teal)' },
  ];

  const lastAnalysisAt = project.last_analysis_at;

  return (
    <PremiumCard
      as="article"
      interactive
      className="flex min-h-[212px] cursor-pointer flex-col justify-between gap-4 p-5"
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpen(project)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpen(project);
          }
        }}
        className="flex h-full flex-col justify-between gap-4 rounded-lg focus-visible:outline-none"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            {onToggleSelected && (
              <input
                type="checkbox"
                checked={Boolean(selected)}
                onChange={(e) => onToggleSelected(project, e.target.checked)}
                onClick={(e) => e.stopPropagation()}
                aria-label={`${t.get('projectsPage.selectProject')}: ${project.name}`}
                className="h-4 w-4 flex-shrink-0 accent-[var(--primary)]"
              />
            )}
            <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--teal)]">
              <FolderGit2 size={17} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold text-[var(--foreground)]">{project.name}</h3>
              <p className="mt-0.5 truncate text-[11px] text-[var(--muted-foreground)]" title={project.path}>
                {project.path || t.get('projectHub.pathMissing')}
              </p>
            </div>
          </div>
          {actions}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-2 text-center"
            >
              <p className="text-sm font-semibold tabular-nums" style={{ color: metric.color }}>
                {metric.value}
              </p>
              <p className="mt-0.5 text-[9px] font-medium tracking-[0.01em] text-[var(--faint-foreground)]">
                {metric.label}
              </p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border)] pt-3">
          <span className="flex items-center gap-1.5 text-[10px] text-[var(--muted-foreground)]">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: healthColor }} aria-hidden="true" />
            {project.language || missingLanguageLabel || t.get('projectHub.languageMissing')}
            <span aria-hidden="true">·</span>
            {lastAnalysisAt
              ? formatDate
                ? formatDate(lastAnalysisAt)
                : new Date(lastAnalysisAt).toLocaleDateString()
              : t.get('projectHub.noAnalysis')}
          </span>
          <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[var(--primary)]">
            {t.get('projectHub.open')}
            <ArrowUpRight size={12} aria-hidden="true" />
          </span>
        </div>
      </div>
    </PremiumCard>
  );
}

/** Stop-propagation wrapper for card trailing actions. */
export function ProjectCardActions({ children }: { children: ReactNode }) {
  const stop = (e: MouseEvent) => e.stopPropagation();
  return (
    <div
      className="flex items-center gap-1"
      onClick={stop}
      onKeyDown={(e) => {
        // Inner buttons handle their own keys; never let Space bubble
        // into the card activator below.
        if (e.key === ' ' || e.key === 'Enter') e.stopPropagation();
      }}
    >
      {children}
    </div>
  );
}
