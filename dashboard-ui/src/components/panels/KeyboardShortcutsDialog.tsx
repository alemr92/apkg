import { useEffect, useState } from 'react';
import { Keyboard, X } from 'lucide-react';
import { useDashboardStore } from '@/state/dashboardStore';

const SHORTCUTS: Array<{ keys: string[]; label: string }> = [
  { keys: ['Ctrl / ⌘', 'K'], label: 'Paleta de comandos y búsqueda global' },
  { keys: ['?'], label: 'Mostrar u ocultar atajos de teclado' },
  { keys: ['G', 'O'], label: 'Ir a Resumen (Overview)' },
  { keys: ['G', 'C'], label: 'Ir a Clases y entidades' },
  { keys: ['G', 'T'], label: 'Ir a Topología' },
  { keys: ['G', 'R'], label: 'Ir a Riesgos y smells' },
  { keys: ['G', 'A'], label: 'Ir a Arquitectura' },
  { keys: ['Esc'], label: 'Cerrar panel lateral o diálogo' },
];

const GO_TARGET: Record<string, string> = {
  o: 'overview',
  c: 'classes',
  t: 'topology',
  r: 'risks',
  a: 'architecture',
};

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

export function KeyboardShortcutsDialog() {
  const [open, setOpen] = useState(false);
  const setActiveSection = useDashboardStore((s) => s.setActiveSection);

  useEffect(() => {
    let awaitingGo = false;
    let goTimer: number | undefined;

    const onKeyDown = (event: KeyboardEvent) => {
      if (isEditableTarget(event.target)) return;

      if (event.key === '?' && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        setOpen((prev) => !prev);
        return;
      }

      if (event.key === 'Escape' && open) {
        setOpen(false);
        return;
      }

      const lower = event.key.toLowerCase();
      if (lower === 'g' && !event.ctrlKey && !event.metaKey && !event.altKey) {
        awaitingGo = true;
        window.clearTimeout(goTimer);
        goTimer = window.setTimeout(() => {
          awaitingGo = false;
        }, 900);
        return;
      }

      if (awaitingGo && GO_TARGET[lower]) {
        event.preventDefault();
        awaitingGo = false;
        window.clearTimeout(goTimer);
        setActiveSection(GO_TARGET[lower]);
        setOpen(false);
      } else {
        awaitingGo = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(goTimer);
    };
  }, [open, setActiveSection]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-dialog-title"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Keyboard size={16} className="text-[var(--gold)]" aria-hidden="true" />
            <h2
              id="shortcuts-dialog-title"
              className="text-sm font-semibold text-[var(--foreground)]"
            >
              Atajos de teclado
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Cerrar"
            className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--muted-foreground)] hover:bg-[var(--surface-muted)]"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>

        <ul className="space-y-2">
          {SHORTCUTS.map((item) => (
            <li
              key={item.label}
              className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs"
            >
              <span className="text-[var(--foreground)]">{item.label}</span>
              <span className="flex items-center gap-1 flex-shrink-0">
                {item.keys.map((k) => (
                  <kbd
                    key={k}
                    className="rounded border border-[var(--border-strong)] bg-[var(--surface)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--foreground)]"
                  >
                    {k}
                  </kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
