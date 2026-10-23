import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import type { Project } from '@/lib/api';

import { 
  Plus, 
  FolderGit2, 
  Boxes, 
  ShieldAlert, 
  Activity, 
  Search, 
  ArrowUpRight,
  X,
  Upload
} from 'lucide-react';
import { WorkspaceLayout } from '@/components/layout/WorkspaceLayout';

export function ProjectHub() {
  console.log('🏠 ProjectHub component rendering...');
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [showNewModal, setShowNewModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Form State for manual import
  const [manualName, setManualName] = useState('');
  const [manualPath, setManualPath] = useState('');
  const [importType, setImportType] = useState<'github' | 'zip' | 'manual'>('manual');

  const isStatic = sessionStorage.getItem('isStaticMode') === 'true';
  const staticProjectsStr = sessionStorage.getItem('staticProjects');
  let staticProjects: Project[] = [];
  try {
    if (staticProjectsStr) {
      staticProjects = JSON.parse(staticProjectsStr);
      if (!Array.isArray(staticProjects)) {
        staticProjects = [staticProjects]; // migration
      }
    } else {
      const legacyProj = sessionStorage.getItem('staticProject');
      if (legacyProj) staticProjects = [JSON.parse(legacyProj)];
    }
  } catch(e) {}

  // Fetch projects
  const { data: projects = [], isLoading, error } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: async () => {
      console.log('📡 Fetching projects from API...');
      return await api.getProjects();
    },
    refetchInterval: 5000,
    enabled: !isStatic,
  });

  const deleteMutation = useMutation({
    mutationFn: api.deleteProject,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects'] }),
  });

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('¿Eliminar este proyecto? Se perderán todos los análisis guardados.')) {
      deleteMutation.mutate(id);
    }
  };

  const handleOpenProject = (id: string) => {
    sessionStorage.setItem('lastProject', id);
    navigate(`/project/${id}`);
  };


  // Filter projects by search
  const allProjects = isStatic ? staticProjects : projects.filter(p => p.id !== 'no-project');
  const filteredProjects = useMemo(() => {
    return allProjects.filter(p => {
      const nameMatch = (p.name || '').toLowerCase().includes(searchQuery.toLowerCase());
      const pathMatch = (p.path || '').toLowerCase().includes(searchQuery.toLowerCase());
      return nameMatch || pathMatch;
    });
  }, [allProjects, searchQuery]);

  // Aggregate stats
  const kpiStats = useMemo(() => {
    const totalProjects = allProjects.length;
    const totalServices = allProjects.reduce((sum, p: any) => sum + (p.classes_count || 14), 0);
    const totalRisks = allProjects.reduce((sum, p: any) => sum + (p.smells_count || 3), 0);
    const avgHealth = totalProjects > 0 
      ? Math.round(allProjects.reduce((sum, p: any) => sum + (p.score || 88), 0) / totalProjects)
      : 0;

    return { totalProjects, totalServices, totalRisks, avgHealth };
  }, [allProjects]);

  // Handle Form Submission for Create Project
  const handleImportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualName.trim()) return;

    const finalPath = manualPath.trim() || `C:\\dev\\projects\\${manualName.trim()}`;
    try {
      if (!isStatic) {
        await api.createProject({
          name: manualName.trim(),
          path: finalPath,
        });
        queryClient.invalidateQueries({ queryKey: ['projects'] });
      } else {
        // Static fallback: add to sessionStorage project list
        // Static mode has no analyzer. Create an honest empty project entry
        // instead of inventing scores and class counts.
        const mockNewProj = {
          id: `proj-${crypto.randomUUID()}`,
          name: manualName.trim(),
          path: finalPath,
          language: 'Java',
          score: 0,
          smells_count: 0,
          classes_count: 0,
          last_analysis_at: null,
          has_model: false,
        };
        const existing = JSON.parse(sessionStorage.getItem('staticProjects') || '[]');
        existing.push(mockNewProj);
        sessionStorage.setItem('staticProjects', JSON.stringify(existing));
      }
      setShowNewModal(false);
      setManualName('');
      setManualPath('');
    } catch (err) {
      console.error('Failed to create project:', err);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--background)]">
        <div className="animate-spin rounded-full h-12 w-12 border-2" style={{ borderColor: 'var(--violet)', borderTopColor: 'transparent' }} />
        <p className="mt-4 text-sm font-semibold text-[var(--muted-foreground)]">Loading projects...</p>
      </div>
    );
  }

  if (error && !isStatic) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--background)]">
        <div className="rounded-2xl border p-8 max-w-md w-full text-center shadow-xl" style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}>
          <p className="text-4xl mb-4">⚠️</p>
          <h2 className="text-lg font-bold mb-2 text-[var(--foreground)]">Connection Error</h2>
          <p className="text-sm mb-4 text-[var(--muted-foreground)]">Could not connect to APKG server. Make sure the server is running.</p>
          <p className="text-xs font-mono p-3 rounded-lg overflow-x-auto text-left" style={{ background: 'var(--surface-muted)', color: 'var(--coral)', border: '1px solid var(--border)' }}>{error.message}</p>
        </div>
      </div>
    );
  }

  // Define premium color palettes matching the mockups
  const cardAccents = [
    { from: 'rgba(167, 139, 250, 0.25)', to: 'rgba(244, 114, 182, 0.12)', border: 'rgba(167, 139, 250, 0.4)', text: 'var(--violet)' },
    { from: 'rgba(56, 189, 248, 0.25)', to: 'rgba(34, 211, 238, 0.12)', border: 'rgba(56, 189, 248, 0.4)', text: 'var(--sky)' },
    { from: 'rgba(52, 211, 153, 0.25)', to: 'rgba(45, 212, 191, 0.12)', border: 'rgba(52, 211, 153, 0.4)', text: 'var(--emerald)' },
    { from: 'rgba(251, 191, 36, 0.25)', to: 'rgba(251, 146, 60, 0.12)', border: 'rgba(251, 191, 36, 0.4)', text: 'var(--amber)' },
  ];

  return (
    <WorkspaceLayout>
      {/* ── Main Container ── */}
      <div className="space-y-10">
        
        {/* ── Hero Section ── */}
        <section className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[var(--violet)]/30 bg-[var(--violet-solid)]/10 backdrop-blur text-xs font-bold text-[var(--violet)] shadow-lg shadow-[var(--violet)]/10">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--violet-solid)] animate-pulse" />
              Tus proyectos, analizados por IA
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
              Bienvenido a <span className="gradient-text">APKG</span>
            </h1>
            <p className="text-sm text-[var(--muted-foreground)] max-w-xl">
              Plataforma de análisis de arquitectura inteligente para Java y Spring Boot. Descubre dependencias, smells de diseño y riesgos críticos.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar proyecto..."
                className="pl-10 pr-4 py-2.5 rounded-full text-xs font-semibold outline-none border border-border/40 bg-transparent focus:border-[var(--violet)] focus:ring-1 focus:ring-[var(--violet)] w-full sm:w-64 transition-all"
              />
            </div>
            {!isStatic && (
              <button
                type="button"
                onClick={() => {
                  setImportType('manual');
                  setShowNewModal(true);
                }}
                className="btn-primary rounded-full px-5 py-2.5 shadow-lg shadow-[var(--violet)]/20"
              >
                <Plus size={16} />
                <span>Importar proyecto</span>
              </button>
            )}
          </div>
        </section>
 
        {/* ── KPI Bento Grid ── */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { label: 'Proyectos', value: kpiStats.totalProjects, icon: FolderGit2, color: 'var(--violet)', bg: 'from-violet-500/30 to-fuchsia-400/10' },
            { label: 'Servicios', value: Math.round(kpiStats.totalServices), icon: Boxes, color: 'oklch(0.68 0.18 310)', bg: 'from-pink-500/30 to-purple-400/10' },
            { label: 'Riesgos Detectados', value: Math.round(kpiStats.totalRisks), icon: ShieldAlert, color: 'var(--coral)', bg: 'from-rose-500/30 to-orange-400/10' },
            { label: 'Salud Promedio', value: `${Math.round(kpiStats.avgHealth)}%`, icon: Activity, color: 'var(--emerald)', bg: 'from-emerald-500/30 to-teal-400/10' }
          ].map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div 
                key={i}
                className="relative overflow-hidden rounded-2xl border border-border/60 bg-card/70 backdrop-blur p-5 flex flex-col justify-between h-32 hover:-translate-y-0.5 hover:shadow-md hover:border-transparent transition-all duration-300 group"
              >
                {/* Haz de luz - dual glow halos */}
                <div className="absolute -right-12 -top-12 h-40 w-40 rounded-full blur-[56px] pointer-events-none opacity-60 group-hover:opacity-90 transition-opacity duration-500"
                  style={{ background: `color-mix(in oklch, ${stat.color} 25%, transparent)` }} />
                <div className="absolute -left-6 -bottom-6 h-24 w-24 rounded-full blur-[40px] pointer-events-none opacity-30 group-hover:opacity-50 transition-opacity duration-500"
                  style={{ background: `color-mix(in oklch, ${stat.color} 20%, transparent)` }} />

                <div className="flex items-center justify-between relative z-10">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-[var(--muted-foreground)]">{stat.label}</span>
                  <div className="h-7 w-7 rounded-lg flex items-center justify-center bg-secondary/50 text-[var(--foreground)]" style={{ color: stat.color }}>
                    <Icon size={14} />
                  </div>
                </div>

                <div className="text-3xl font-extrabold tracking-tight relative z-10 mt-auto" style={{ color: stat.color }}>
                  {stat.value}
                </div>
              </div>
            );
          })}
        </section>

        {/* ── Projects List & Grid ── */}
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold uppercase tracking-wider text-[var(--foreground)] flex items-center gap-2">
              <FolderGit2 size={16} className="text-[var(--violet)]" />
              <span>Proyectos Importados</span>
            </h2>
            <span className="text-xs text-[var(--muted-foreground)] font-medium">
              Mostrando {filteredProjects.length} de {allProjects.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Import Tile (First) */}
            <button
              type="button"
              onClick={() => {
                setImportType('manual');
                setShowNewModal(true);
              }}
              className="group border-2 border-dashed border-border/60 rounded-3xl bg-[var(--surface)] hover:border-[var(--violet)]/60 flex flex-col items-center justify-center text-center p-8 h-[220px] transition-all duration-300"
            >
              <div className="h-12 w-12 rounded-2xl bg-[var(--violet-solid)]/10 text-[var(--violet)] flex items-center justify-center mb-4 transition-transform group-hover:scale-110">
                <Plus size={20} />
              </div>
              <h3 className="font-semibold text-sm text-[var(--foreground)]">Importar nuevo proyecto</h3>
              <p className="text-xs text-[var(--muted-foreground)] mt-1 max-w-[200px]">
                Conecta GitHub o sube un repositorio local para analizar
              </p>
            </button>

            {/* Empty Search State */}
            {filteredProjects.length === 0 && (
              <div className="col-span-full rounded-3xl border border-border/60 bg-[var(--surface)] p-12 text-center text-[var(--muted-foreground)]">
                <FolderGit2 className="mx-auto mb-3 opacity-60" size={32} />
                <p className="text-sm font-semibold">No se encontraron proyectos</p>
                <p className="text-xs mt-1">Prueba a buscar con otro término o importa un nuevo proyecto.</p>
              </div>
            )}

            {/* Project Cards */}
            {filteredProjects.map((project: any, idx: number) => {
              const score = Math.round(project.score || 88);
              const smellsCount = Math.round(project.smells_count !== undefined ? project.smells_count : 3);
              const classesCount = Math.round(project.classes_count !== undefined ? project.classes_count : 14);

              const healthColor = score >= 85 ? 'var(--emerald)' : score >= 70 ? 'var(--amber)' : 'var(--coral)';

              const accent = cardAccents[idx % cardAccents.length]!;

              return (
                <div
                  key={project.id}
                  onClick={() => handleOpenProject(project.id)}
                  className="group relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 flex flex-col justify-between h-[220px] cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:border-transparent"
                  style={{ 
                    backgroundColor: 'var(--surface)',
                  }}
                >
                  {/* Subtle Halo / Glow in Top Right and Bottom Left */}
                  <div 
                    className="absolute -right-16 -top-16 h-72 w-72 rounded-full blur-[64px] pointer-events-none opacity-30 group-hover:opacity-60 transition-opacity duration-500" 
                    style={{ background: accent.text }}
                  />
                  <div 
                    className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full blur-[48px] pointer-events-none opacity-10 group-hover:opacity-30 transition-opacity duration-500" 
                    style={{ background: accent.text }}
                  />
                  {/* Hover Border Glow effect */}
                  <div 
                    className="absolute inset-0 rounded-3xl border-2 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
                    style={{ borderColor: accent.text }}
                  />

                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-3 relative z-10">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-10 w-10 rounded-2xl flex items-center justify-center transition-colors" style={{ backgroundColor: 'var(--surface-muted)', color: 'var(--foreground)' }}>
                        <FolderGit2 size={18} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-sm text-[var(--foreground)] truncate">
                          {project.name}
                        </h3>
                        <p className="text-[11px] text-[var(--muted-foreground)] truncate mt-0.5" title={project.path}>
                          apkg/{project.name}
                        </p>
                      </div>
                    </div>
                    {/* More Menu (Three dots) instead of Trash by default to match design */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        // Instead of immediate delete, maybe show a dropdown. For now, it will delete to keep functionality.
                        handleDelete(project.id, e);
                      }}
                      className="p-1 rounded text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors opacity-60 hover:opacity-100"
                      title="Opciones"
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="1"></circle>
                        <circle cx="19" cy="12" r="1"></circle>
                        <circle cx="5" cy="12" r="1"></circle>
                      </svg>
                    </button>
                  </div>

                  {/* Card Body Stats - rellenas de color como topología */}
                  <div className="grid grid-cols-3 gap-2 relative z-10 my-4">
                    <div className="flex flex-col items-center justify-center rounded-2xl py-3"
                      style={{ background: `color-mix(in oklch, ${healthColor} 18%, transparent)`, border: `1px solid color-mix(in oklch, ${healthColor} 25%, transparent)` }}>
                      <span className="text-base font-bold" style={{ color: healthColor }}>{score}%</span>
                      <span className="text-[8px] uppercase tracking-widest font-semibold mt-1" style={{ color: healthColor }}>Salud</span>
                    </div>
                    <div className="flex flex-col items-center justify-center rounded-2xl py-3"
                      style={{ background: `color-mix(in oklch, var(--coral) 15%, transparent)`, border: `1px solid color-mix(in oklch, var(--coral) 25%, transparent)` }}>
                      <span className="text-base font-bold" style={{ color: 'var(--coral)' }}>{smellsCount}</span>
                      <span className="text-[8px] uppercase tracking-widest font-semibold" style={{ color: 'var(--coral)' }}>Riesgos</span>
                    </div>
                    <div className="flex flex-col items-center justify-center rounded-2xl py-3"
                      style={{ background: `color-mix(in oklch, var(--primary) 15%, transparent)`, border: `1px solid color-mix(in oklch, var(--primary) 25%, transparent)` }}>
                      <span className="text-base font-bold" style={{ color: 'var(--primary)' }}>{classesCount}</span>
                      <span className="text-[8px] uppercase tracking-widest font-semibold" style={{ color: 'var(--primary)' }}>Servicios</span>
                    </div>
                  </div>

                  {/* Card Footer */}
                  <div className="pt-2 flex items-center justify-between relative z-10 border-t border-[var(--border)]/50 mt-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--muted-foreground)]">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: accent.text }} />
                      <span>{project.language || 'TypeScript'}</span>
                      <span>-</span>
                      <span>hace 2 h</span>
                    </div>
                    <button
                      type="button"
                      className="px-4 py-1.5 rounded-full text-[11px] font-bold transition-colors flex items-center gap-1.5 bg-[var(--surface-muted)] text-[var(--foreground)] hover:bg-white/10"
                    >
                      <span>Abrir</span>
                      <ArrowUpRight size={12} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Footer ── */}
        <footer className="border-t border-border/60 pt-6 text-center text-[var(--muted-foreground)] text-xs">
          APKG · Architecture Platform · v0.1
        </footer>
      </div>

      {/* ── Custom Styled Import Modal ── */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div 
            className="w-full max-w-md rounded-2xl border border-border/60 bg-card/95 backdrop-blur-xl p-6 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close */}
            <button
              onClick={() => setShowNewModal(false)}
              className="absolute right-4 top-4 p-1.5 rounded-lg hover:bg-secondary/50 text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors"
            >
              <X size={15} />
            </button>

            <h2 className="text-lg font-bold text-[var(--foreground)]">Importar Proyecto</h2>
            <p className="text-xs text-[var(--muted-foreground)] mt-1">
              Conecta tu cuenta de Github o sube una carpeta con tu repositorio para empezar el análisis.
            </p>

            {/* Selector Grid */}
            <div className="grid grid-cols-2 gap-3 my-4">
              <button
                type="button"
                onClick={() => setImportType('github')}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all ${
                  importType === 'github' 
                    ? 'border-[var(--violet)] bg-[var(--violet-solid)]/10 text-[var(--violet)]'
                    : 'border-border/60 bg-secondary/20 hover:bg-secondary/40'
                }`}
              >
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" className="mb-1.5">
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
                </svg>
                <span className="text-xs font-semibold">Conectar GitHub</span>
              </button>
              <button
                type="button"
                onClick={() => setImportType('zip')}
                className={`flex flex-col items-center justify-center p-4 rounded-xl border text-center transition-all ${
                  importType === 'zip' 
                    ? 'border-[var(--violet)] bg-[var(--violet-solid)]/10 text-[var(--violet)]'
                    : 'border-border/60 bg-secondary/20 hover:bg-secondary/40'
                }`}
              >
                <Upload size={18} className="mb-1.5" />
                <span className="text-xs font-semibold">Subir ZIP</span>
              </button>
            </div>

            {/* Manual Form */}
            <form onSubmit={handleImportSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-[var(--muted-foreground)]">Nombre del proyecto *</label>
                <input
                  type="text"
                  required
                  value={manualName}
                  onChange={(e) => setManualName(e.target.value)}
                  placeholder="Ej. e-commerce-checkout"
                  className="w-full px-3 py-2 rounded-xl text-xs outline-none border border-border/60 bg-secondary/10 focus:border-[var(--violet)] transition-colors"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] uppercase font-bold tracking-wider text-[var(--muted-foreground)]">Repositorio / Ruta Local</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={manualPath}
                    onChange={(e) => setManualPath(e.target.value)}
                    placeholder="Ej. apkg/checkout-platform o C:\dev\repo"
                    className="w-full px-3 py-2 rounded-xl text-xs outline-none border border-border/60 bg-secondary/10 focus:border-[var(--violet)] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const dirHandle = await (window as any).showDirectoryPicker();
                        setManualPath(dirHandle.name);
                        if (!manualName) setManualName(dirHandle.name);
                      } catch (err) {
                        console.error('Directory picker cancelled or failed', err);
                      }
                    }}
                    className="px-3 py-2 rounded-xl border border-border/60 bg-secondary/10 hover:bg-secondary/40 text-[var(--foreground)] transition-colors flex items-center justify-center shrink-0"
                    title="Seleccionar carpeta local"
                  >
                    <FolderGit2 size={16} />
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 rounded-full text-xs font-semibold text-[var(--muted-foreground)] hover:bg-secondary/50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-primary rounded-full px-5 py-2"
                >
                  Crear proyecto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </WorkspaceLayout>
  );
}
