import { useState, type ClipboardEvent, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowUp, Check, Folder, FolderGit2, FolderOpen, X } from 'lucide-react';
import { api } from '@/lib/api';
import { ModalPortal } from '@/components/ui/ModalPortal';
import { useTranslation } from '@/hooks/useTranslation';

type CreatedProject = Awaited<ReturnType<typeof api.createProject>>;

export interface NewProjectModalProps {
  onClose: () => void;
  onSuccess: (project: CreatedProject) => void;
}

function folderBaseName(dirPath: string): string {
  const parts = dirPath.replace(/\\/g, '/').split('/').filter(Boolean);
  return parts[parts.length - 1] || '';
}

export function NewProjectModal({ onClose, onSuccess }: NewProjectModalProps) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [path, setPath] = useState('');
  const [browserOpen, setBrowserOpen] = useState(false);
  const [browsePath, setBrowsePath] = useState('');
  const [parentPath, setParentPath] = useState<string | null>(null);
  const [dirs, setDirs] = useState<Array<{ name: string; path: string; is_repo: boolean }>>([]);
  const [browseLoading, setBrowseLoading] = useState(false);
  const [browseError, setBrowseError] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: api.createProject,
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      onSuccess(project);
    },
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !path.trim()) return;
    createMutation.mutate({ name: name.trim(), path: path.trim() });
  };

  const loadDirectory = async (targetPath = '') => {
    setBrowseLoading(true);
    setBrowseError(null);
    try {
      const res = await api.browseDirectory(targetPath);
      setBrowsePath(res.current_path);
      setParentPath(res.parent_path);
      setDirs(res.directories);
      setBrowserOpen(true);
    } catch (err) {
      setBrowseError(err instanceof Error ? err.message : 'No se pudo explorar el directorio');
    } finally {
      setBrowseLoading(false);
    }
  };

  const selectDirectory = (dirPath: string) => {
    setPath(dirPath);
    if (!name.trim()) {
      const base = folderBaseName(dirPath);
      if (base) setName(base);
    }
    setBrowserOpen(false);
  };

  const handlePathPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const input = e.currentTarget;
    setTimeout(() => {
      const pastedPath = input.value;
      if (!name && pastedPath) {
        const base = folderBaseName(pastedPath);
        if (base) setName(base);
      }
    }, 10);
  };

  return (
    <ModalPortal isOpen={true} onClose={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.get('newProjectModal.title')}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        style={{ backgroundColor: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)' }}
      >
        <div
          className="glass-panel w-full max-w-lg overflow-hidden shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          <div
            className="flex items-center justify-between p-6 border-b"
            style={{ borderColor: 'var(--glass-border)' }}
          >
            <h2 className="text-lg font-bold" style={{ color: 'var(--theme-text)' }}>
              {t.get('projectModal.title', 'New Project')}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost h-10 w-10 p-0"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div>
              <label
                htmlFor="project-name"
                className="block text-sm font-medium mb-1.5"
                style={{ color: 'var(--theme-text-secondary)' }}
              >
                {t.get('projectModal.nameLabel', 'Project Name')}{' '}
                <span className="text-[var(--color-danger)]">*</span>
              </label>
              <input
                id="project-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="my-awesome-api"
                className="input-field"
                required
                autoFocus
              />
            </div>

            <div>
              <label
                htmlFor="project-path"
                className="block text-sm font-medium mb-1.5"
                style={{ color: 'var(--theme-text-secondary)' }}
              >
                {t.get('projectModal.pathLabel', 'Absolute Path')}{' '}
                <span className="text-[var(--color-danger)]">*</span>
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Folder
                    className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5"
                    style={{ color: 'var(--theme-text-tertiary)' }}
                  />
                  <input
                    id="project-path"
                    type="text"
                    value={path}
                    onChange={(e) => setPath(e.target.value)}
                    placeholder="C:\dev\my-project"
                    onPaste={handlePathPaste}
                    className="input-field pl-10"
                    required
                  />
                </div>
                <button
                  type="button"
                  onClick={() => (browserOpen ? setBrowserOpen(false) : loadDirectory(path))}
                  className="btn-primary px-4 py-2.5 shrink-0"
                  title="Explorar carpetas del equipo"
                >
                  <FolderOpen className="h-5 w-5" />
                  <span className="hidden sm:inline">
                    {t.get('projectModal.browse', 'Browse')}
                  </span>
                </button>
              </div>
              <p className="mt-2 text-xs" style={{ color: 'var(--theme-text-tertiary)' }}>
                {t.get('projectModal.pathTip', 'Tip: select a folder to auto-fill both fields.')}
              </p>
            </div>

            {browserOpen && (
              <div
                className="rounded-xl border p-3 space-y-2"
                style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-mono text-[var(--muted-foreground)]" title={browsePath}>
                    {browsePath || 'Equipo'}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {parentPath && (
                      <button
                        type="button"
                        onClick={() => loadDirectory(parentPath)}
                        className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[11px] hover:border-[var(--border-strong)]"
                      >
                        <ArrowUp size={12} aria-hidden="true" />
                        Subir
                      </button>
                    )}
                    {browsePath && (
                      <button
                        type="button"
                        onClick={() => selectDirectory(browsePath)}
                        className="inline-flex items-center gap-1 rounded-md bg-[var(--gold)] px-2.5 py-1 text-[11px] font-semibold text-[#07110f]"
                      >
                        <Check size={12} aria-hidden="true" />
                        Usar esta
                      </button>
                    )}
                  </div>
                </div>

                {browseError && (
                  <p className="text-xs text-[var(--coral)]">{browseError}</p>
                )}

                <div className="max-h-44 overflow-y-auto space-y-1 pr-1">
                  {browseLoading ? (
                    <p className="py-4 text-center text-xs text-[var(--muted-foreground)]">
                      Cargando carpetas...
                    </p>
                  ) : dirs.length === 0 ? (
                    <p className="py-4 text-center text-xs text-[var(--muted-foreground)]">
                      Sin subcarpetas visibles.
                    </p>
                  ) : (
                    dirs.map((dir) => (
                      <div
                        key={dir.path}
                        className="flex items-center justify-between gap-2 rounded-lg border border-transparent px-2 py-1.5 text-xs hover:border-[var(--border)] hover:bg-[var(--surface)]"
                      >
                        <button
                          type="button"
                          onClick={() => loadDirectory(dir.path)}
                          className="flex min-w-0 flex-1 items-center gap-2 text-left"
                        >
                          {dir.is_repo ? (
                            <FolderGit2 size={14} className="shrink-0 text-[var(--emerald)]" />
                          ) : (
                            <Folder size={14} className="shrink-0 text-[var(--muted-foreground)]" />
                          )}
                          <span className="truncate text-[var(--foreground)]">{dir.name}</span>
                          {dir.is_repo && (
                            <span className="rounded bg-[var(--surface-muted)] px-1.5 py-0.5 text-[9px] font-semibold uppercase text-[var(--emerald)]">
                              Repo
                            </span>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => selectDirectory(dir.path)}
                          className="shrink-0 rounded border border-[var(--border)] px-2 py-0.5 text-[10px] font-semibold text-[var(--foreground)] hover:border-[var(--border-strong)]"
                        >
                          Elegir
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}

            {createMutation.error && (
              <div
                className="p-3 rounded-xl"
                style={{
                  backgroundColor: 'rgba(239,68,68,0.1)',
                  border: '1px solid rgba(239,68,68,0.2)',
                }}
              >
                <p className="text-sm" style={{ color: 'var(--color-danger)' }}>
                  {createMutation.error instanceof Error
                    ? createMutation.error.message
                    : String(createMutation.error)}
                </p>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn-ghost px-4 py-2">
                {t.get('common.cancel', 'Cancel')}
              </button>
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="btn-primary px-6 py-2.5"
              >
                {createMutation.isPending ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {t.get('projectModal.registering', 'Registering...')}
                  </span>
                ) : (
                  t.get('projectModal.register', 'Register')
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </ModalPortal>
  );
}
