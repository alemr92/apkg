import { ChevronDown, FileCode2 } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

export interface FindingProvenanceProps {
  analyzer?: string | null;
  version?: string | null;
  rule?: string | null;
  file?: string | null;
  startLine?: number | null;
  endLine?: number | null;
  defaultOpen?: boolean;
}

export function FindingProvenance({
  analyzer,
  version,
  rule,
  file,
  startLine,
  endLine,
  defaultOpen = false,
}: FindingProvenanceProps) {
  const { t } = useTranslation();
  const unknown = t.get('routeState.unknownValue');

  const linesLabel =
    startLine && startLine > 0
      ? endLine && endLine >= startLine
        ? `${startLine}–${endLine}`
        : `${startLine}`
      : unknown;

  return (
    <details
      open={defaultOpen}
      data-testid="finding-provenance"
      className="group rounded-lg border border-[var(--border)] bg-[var(--surface-muted)]"
    >
      <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2 text-xs font-semibold text-[var(--foreground)]">
        <span className="inline-flex items-center gap-1.5">
          <FileCode2 size={13} aria-hidden="true" className="text-[var(--primary)]" />
          {t.get('topbar.provenanceTitle')}
        </span>
        <ChevronDown
          size={14}
          aria-hidden="true"
          className="text-[var(--muted-foreground)] transition-transform group-open:rotate-180"
        />
      </summary>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5 border-t border-[var(--border)] px-3 py-2.5 text-xs">
        <dt className="text-[var(--muted-foreground)]">{t.get('topbar.provenanceAnalyzer')}</dt>
        <dd className="font-mono text-[var(--foreground)]">{analyzer || unknown}</dd>

        <dt className="text-[var(--muted-foreground)]">{t.get('topbar.provenanceVersion')}</dt>
        <dd className="font-mono text-[var(--foreground)]">{version || unknown}</dd>

        <dt className="text-[var(--muted-foreground)]">{t.get('topbar.provenanceRule')}</dt>
        <dd className="font-mono text-[var(--foreground)]">{rule || unknown}</dd>

        <dt className="text-[var(--muted-foreground)]">{t.get('topbar.provenanceFile')}</dt>
        <dd className="break-all font-mono text-[var(--foreground)]">{file || unknown}</dd>

        <dt className="text-[var(--muted-foreground)]">{t.get('topbar.provenanceLines')}</dt>
        <dd className="font-mono text-[var(--foreground)]">{linesLabel}</dd>
      </dl>
    </details>
  );
}
