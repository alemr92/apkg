import React from 'react';
import { FolderOpen, Trash2, Clock, BarChart3, ArrowRight } from 'lucide-react';

export function ProjectCard({ project, onOpen, onDelete, isActive }) {
  const formatDate = (dateStr) => {
    if (!dateStr) return 'Nunca';
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getGradeStyle = (grade) => {
    const styles = {
      A: { color: 'var(--violet)', bg: 'color-mix(in oklch, var(--violet) 12%, transparent)', border: 'color-mix(in oklch, var(--violet) 25%, transparent)' },
      B: { color: 'var(--sky)', bg: 'color-mix(in oklch, var(--sky) 12%, transparent)', border: 'color-mix(in oklch, var(--sky) 25%, transparent)' },
      C: { color: 'var(--teal)', bg: 'color-mix(in oklch, var(--teal) 12%, transparent)', border: 'color-mix(in oklch, var(--teal) 25%, transparent)' },
      D: { color: 'var(--amber)', bg: 'color-mix(in oklch, var(--amber) 12%, transparent)', border: 'color-mix(in oklch, var(--amber) 25%, transparent)' },
      F: { color: 'var(--coral)', bg: 'color-mix(in oklch, var(--coral) 12%, transparent)', border: 'color-mix(in oklch, var(--coral) 25%, transparent)' },
    };
    return styles[grade] || { color: 'var(--muted-foreground)', bg: 'var(--surface-muted)', border: 'var(--border)' };
  };

  const gradeStyle = getGradeStyle(project.grade);

  return (
    <div 
      className={`group relative rounded-2xl border overflow-hidden transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 ${isActive ? 'ring-2 ring-[var(--violet)]' : ''}`}
      style={{
        background: 'var(--surface)',
        borderColor: isActive ? 'var(--violet)' : 'var(--border)',
        boxShadow: isActive ? '0 0 24px color-mix(in oklch, var(--violet) 20%, transparent)' : 'var(--shadow-card)',
      }}
    >
      {/* Subtle hover gradient */}
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none duration-500"
        style={{
          background: 'radial-gradient(circle at top right, color-mix(in oklch, var(--violet) 8%, transparent), transparent 70%)',
        }}
      />
      
      {/* Header */}
      <div className="relative p-6 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h3 
              className="text-lg font-bold truncate group-hover:text-[var(--violet)] transition-colors"
              style={{ color: 'var(--foreground)' }}
            >
              {project.name}
            </h3>
            <p 
              className="mt-1.5 text-xs truncate font-mono" 
              title={project.path}
              style={{ color: 'var(--muted-foreground)' }}
            >
              {project.path}
            </p>
          </div>
          {project.grade && (
            <span 
              className="ml-2 inline-flex items-center px-3 py-1.5 rounded-xl text-sm font-black border select-none"
              style={{
                color: gradeStyle.color,
                background: gradeStyle.bg,
                borderColor: gradeStyle.border,
              }}
            >
              {project.grade}
            </span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="relative p-6 space-y-4">
        {project.has_model ? (
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Score', value: project.score ? project.score.toFixed(1) : 'N/A' },
              { label: 'Classes', value: project.classes_count || 0 },
              { label: 'Endpoints', value: project.endpoints_count || 0 },
              { label: 'Smells', value: project.smells_count || 0 },
            ].map((stat) => (
              <div 
                key={stat.label} 
                className="rounded-xl p-3.5 border transition-all duration-300 hover:border-[var(--border-strong)]"
                style={{
                  background: 'var(--surface-muted)',
                  borderColor: 'var(--border)',
                }}
              >
                <div className="text-[10px] uppercase tracking-wider mb-1 font-bold" style={{ color: 'var(--muted-foreground)' }}>
                  {stat.label}
                </div>
                <div className="text-xl font-extrabold" style={{ color: 'var(--foreground)' }}>
                  {stat.value}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div 
            className="text-center py-10 rounded-xl border border-dashed flex flex-col items-center justify-center gap-2"
            style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
          >
            <BarChart3 className="h-10 w-10 text-[var(--muted-foreground)] opacity-40" />
            <p className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Sin análisis disponible</p>
          </div>
        )}

        {/* Last Analysis */}
        <div className="pt-2 flex items-center text-[10px] font-medium" style={{ color: 'var(--muted-foreground)' }}>
          <Clock className="h-3.5 w-3.5 mr-1.5 flex-shrink-0" />
          <span>Último análisis: {formatDate(project.last_analysis_at)}</span>
        </div>
      </div>

      {/* Actions */}
      <div 
        className="relative px-6 py-4 border-t flex items-center justify-between gap-3"
        style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}
      >
        <button
          onClick={() => onOpen(project.id)}
          className="btn-primary py-2 px-4 text-xs font-bold shadow-md flex items-center gap-1.5 group/btn"
        >
          <FolderOpen className="h-3.5 w-3.5" />
          <span>Abrir</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover/btn:translate-x-1" />
        </button>
        {onDelete && (
          <button
            onClick={() => onDelete(project.id)}
            className="flex items-center gap-1 px-3 py-2 text-xs font-semibold text-[var(--coral)] hover:bg-[color-mix(in oklch,var(--coral)_10%,transparent)] rounded-xl transition-colors"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Eliminar</span>
          </button>
        )}
      </div>
    </div>
  );
}
