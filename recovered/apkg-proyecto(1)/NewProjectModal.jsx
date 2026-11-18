import React, { useState, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { X, Folder, FolderOpen } from 'lucide-react';
import { ModalPortal } from '@/components/ui/ModalPortal';
import { useTranslation } from '@/hooks/useTranslation';

export function NewProjectModal({ onClose, onSuccess }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [path, setPath] = useState('');
  const fileInputRef = useRef(null);

  const createMutation = useMutation({
    mutationFn: api.createProject,
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      onSuccess(project);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !path.trim()) return;
    createMutation.mutate({ name: name.trim(), path: path.trim() });
  };

  const handleBrowseClick = async () => {
    if (window.electronAPI && window.electronAPI.selectDirectory) {
      try {
        const result = await window.electronAPI.selectDirectory();
        if (!result.canceled) {
          if (result.path) setPath(result.path);
          if (result.name && !name) setName(result.name);
          return;
        }
      } catch (err) {
        console.error('Error using Electron directory picker:', err);
      }
      return;
    }
    if ('showDirectoryPicker' in window) {
      try {
        const dirHandle = await window.showDirectoryPicker();
        const folderName = dirHandle.name;
        if (!name && folderName) setName(folderName);
        setTimeout(() => {
          const pathInput = document.getElementById('project-path');
          if (pathInput && !path) {
            pathInput.focus();
            pathInput.placeholder = `Paste the full path for "${folderName}" here`;
          }
        }, 100);
        return;
      } catch (err) {
        if (err.name !== 'AbortError') console.error('Error selecting directory:', err);
      }
    }
    fileInputRef.current?.click();
  };

  const handleFolderSelect = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const firstFile = files[0];
    const relativePath = firstFile.webkitRelativePath || '';
    let absolutePath = '';
    if (firstFile.path) {
      const filePath = firstFile.path;
      const lastSlash = Math.max(filePath.lastIndexOf('/'), filePath.lastIndexOf('\\'));
      if (lastSlash > 0) absolutePath = filePath.substring(0, lastSlash);
    }
    if (!absolutePath && relativePath) {
      const parts = relativePath.split('/');
      const folderName = parts[0];
      if (!name && folderName) setName(folderName);
      setTimeout(() => {
        const pathInput = document.getElementById('project-path');
        if (pathInput && !path) {
          pathInput.focus();
          pathInput.placeholder = `Paste the path for "${folderName}" here (Ctrl+V)`;
        }
      }, 100);
    }
    if (absolutePath) {
      setPath(absolutePath);
      if (!name) {
        const pathParts = absolutePath.replace(/\\/g, '/').split('/');
        const lastPart = pathParts[pathParts.length - 1];
        if (lastPart) setName(lastPart);
      }
    }
  };

  return (
    <ModalPortal isOpen={true}>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" style={{ backgroundColor: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)' }}>
        <div className="glass-panel w-full max-w-md overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between p-6 border-b" style={{ borderColor: 'var(--glass-border)' }}>
            <h2 className="text-lg font-bold" style={{ color: 'var(--theme-text)' }}>{t.get('projectModal.title', 'New Project')}</h2>
            <button onClick={onClose} className="btn-ghost h-10 w-10 p-0" aria-label="Close">
              <X className="h-5 w-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            <div>
              <label htmlFor="project-name" className="block text-sm font-medium mb-1.5" style={{ color: 'var(--theme-text-secondary)' }}>
                {t.get('projectModal.nameLabel', 'Project Name')} <span className="text-[var(--color-danger)]">*</span>
              </label>
              <input
                id="project-name" type="text" value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="my-awesome-api"
                className="input-field" required autoFocus
              />
            </div>

            <div>
              <label htmlFor="project-path" className="block text-sm font-medium mb-1.5" style={{ color: 'var(--theme-text-secondary)' }}>
                {t.get('projectModal.pathLabel', 'Absolute Path')} <span className="text-[var(--color-danger)]">*</span>
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Folder className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5" style={{ color: 'var(--theme-text-tertiary)' }} />
                  <input
                    id="project-path" type="text" value={path}
                    onChange={(e) => setPath(e.target.value)}
                    placeholder="C:\dev\my-project"
                    onPaste={(e) => {
                      setTimeout(() => {
                        const pastedPath = e.target.value;
                        if (!name && pastedPath) {
                          const parts = pastedPath.replace(/\\/g, '/').split('/');
                          const last = parts[parts.length - 1];
                          if (last) setName(last);
                        }
                      }, 10);
                    }}
                    className="input-field pl-10" required
                  />
                </div>
                <button type="button" onClick={handleBrowseClick}
                  className="btn-primary px-4 py-2.5 shrink-0" title="Browse folder"
                >
                  <FolderOpen className="h-5 w-5" />
                  <span className="hidden sm:inline">{t.get('projectModal.browse', 'Browse')}</span>
                </button>
              </div>
              <input ref={fileInputRef} type="file" webkitdirectory="" directory="" multiple onChange={handleFolderSelect} className="hidden" aria-hidden="true" />
              <p className="mt-2 text-xs" style={{ color: 'var(--theme-text-tertiary)' }}>
                {t.get('projectModal.pathTip', 'Tip: select a folder to auto-fill both fields.')}
              </p>
            </div>

            {createMutation.error && (
              <div className="p-3 rounded-xl" style={{ backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
                <p className="text-sm" style={{ color: 'var(--color-danger)' }}>{createMutation.error.message}</p>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn-ghost px-4 py-2">
                {t.get('common.cancel', 'Cancel')}
              </button>
              <button type="submit" disabled={createMutation.isPending} className="btn-primary px-6 py-2.5">
                {createMutation.isPending ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {t.get('projectModal.registering', 'Registering...')}
                  </span>
                ) : t.get('projectModal.register', 'Register')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </ModalPortal>
  );
}
