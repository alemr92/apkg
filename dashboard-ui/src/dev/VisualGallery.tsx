import { type ReactNode } from 'react';
import { ArrowRight, Download, GitBranch, Layers3, RefreshCw, ShieldAlert } from 'lucide-react';
import { Badge, SeverityBadge } from '@/components/ui/badge';
import { DataTable2026 } from '@/components/ui/DataTable2026';
import { KpiCard2026 } from '@/components/ui/KpiCard2026';
import { Pagination } from '@/components/ui/Pagination';
import { ToastCard } from '@/components/ui/Toaster';
import { QualityGateCard } from '@/components/widgets/QualityGateCard';
import type { ToastItem } from '@/state/toastStore';

interface GallerySectionProps {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}

function GallerySection({ id, title, description, children }: GallerySectionProps) {
  return (
    <section
      data-visual-section={id}
      aria-labelledby={`gallery-${id}`}
      className="premium-card p-5"
    >
      <div className="mb-4">
        <p className="eyebrow">Sección</p>
        <h2 id={`gallery-${id}`} className="text-base font-semibold">
          {title}
        </h2>
        <p className="mt-0.5 text-[11px] text-[var(--muted-foreground)]">{description}</p>
      </div>
      {children}
    </section>
  );
}

const SERVICES = [
  { id: 'sys_OrderController', layer: 'Controller', loc: 42, smells: 1, risk: 'medium' },
  { id: 'sys_OrderService', layer: 'Service', loc: 128, smells: 3, risk: 'high' },
  { id: 'sys_OrderRepository', layer: 'Repository', loc: 64, smells: 0, risk: 'ok' },
  { id: 'sys_OrderMapper', layer: 'Mapper', loc: 31, smells: 1, risk: 'low' },
];

const SERVICE_COLUMNS = [
  { key: 'id', label: 'Servicio', sortable: true },
  { key: 'layer', label: 'Capa', sortable: true },
  { key: 'loc', label: 'LOC', sortable: true },
  { key: 'smells', label: 'Code smells', sortable: true },
  {
    key: 'risk',
    label: 'Riesgo',
    render: (row: (typeof SERVICES)[number]) => (
      <SeverityBadge severity={row.risk as 'ok' | 'low' | 'medium' | 'high'} />
    ),
  },
];

const TOASTS: ToastItem[] = [
  {
    id: 'gallery-success',
    title: 'Informe generado',
    description: 'PDF de onboarding listo para descargar.',
    tone: 'success',
    duration: 0,
  },
  {
    id: 'gallery-error',
    title: 'No se pudo programar el informe',
    description: 'El proyecto seleccionado no tiene snapshots.',
    tone: 'error',
    duration: 0,
  },
  {
    id: 'gallery-info',
    title: 'Análisis en curso',
    description: 'Los resultados aparecerán al terminar el job.',
    tone: 'info',
    duration: 0,
  },
];

/**
 * Deterministic gallery of design-system primitives.
 *
 * Only local, static data is used. No API, clock, animation or random value
 * can change the rendered output, so screenshots are stable.
 */
export function VisualGallery() {
  return (
    <main
      data-gallery-ready="true"
      className="min-h-screen p-6 sm:p-8"
      style={{ background: 'var(--background)', color: 'var(--foreground)' }}
    >
      <header className="mx-auto mb-6 max-w-5xl">
        <p className="eyebrow">APKG · Regresión visual</p>
        <h1 className="display-serif mt-1 text-3xl">Galería determinista</h1>
        <p className="mt-2 max-w-2xl text-xs leading-relaxed text-[var(--muted-foreground)]">
          Primitivas reales del producto con datos estáticos. Esta página solo existe en
          desarrollo y sirve como baseline para las capturas de Playwright.
        </p>
      </header>

      <div className="mx-auto grid max-w-5xl gap-5">
        <GallerySection
          id="buttons"
          title="Acciones"
          description="Jerarquía primaria, secundaria y fantasma con iconos."
        >
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" className="btn-primary">
              <Download size={15} aria-hidden="true" />
              Generar informe
            </button>
            <button type="button" className="btn-secondary">
              <RefreshCw size={15} aria-hidden="true" />
              Reanalizar
            </button>
            <button type="button" className="btn-ghost">
              Ver detalles
              <ArrowRight size={15} aria-hidden="true" />
            </button>
            <button type="button" className="btn-primary" disabled>
              No disponible
            </button>
          </div>
        </GallerySection>

        <GallerySection
          id="kpis"
          title="Indicadores"
          description="Tarjetas KPI con tono, pista y progreso real."
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard2026
              label="Salud técnica"
              value="78"
              unit="%"
              hint="+4 puntos desde el baseline"
              tone="emerald"
              progress={78}
            />
            <KpiCard2026
              label="Clases"
              value="146"
              hint="12 controladores · 34 servicios"
              tone="sky"
            />
            <KpiCard2026
              label="Code smells"
              value="23"
              hint="3 críticos requieren atención"
              tone="coral"
              progress={23}
            />
            <KpiCard2026
              label="Ciclos"
              value="0"
              hint="Sin dependencias circulares"
              tone="teal"
              progress={0}
            />
          </div>
        </GallerySection>

        <GallerySection
          id="badges"
          title="Severidades y etiquetas"
          description="Colores semánticos consistentes en tema oscuro."
        >
          <div className="flex flex-wrap items-center gap-2">
            <SeverityBadge severity="critical" />
            <SeverityBadge severity="high" />
            <SeverityBadge severity="medium" />
            <SeverityBadge severity="low" />
            <SeverityBadge severity="info" />
            <SeverityBadge severity="ok" />
            <Badge severity="warning">warning</Badge>
            <Badge severity="success">success</Badge>
            <Badge severity="error">error</Badge>
          </div>
        </GallerySection>

        <GallerySection
          id="table"
          title="Tabla de servicios"
          description="Cabeceras ordenables, celdas numéricas y badges."
        >
          <DataTable2026
            columns={SERVICE_COLUMNS}
            data={SERVICES}
            defaultSort={{ key: 'loc', dir: 'desc' }}
          />
        </GallerySection>

        <GallerySection
          id="pagination"
          title="Paginación"
          description="Rango visible, página actual y límites deshabilitados."
        >
          <div className="premium-card-flat overflow-hidden">
            <Pagination
              page={2}
              pageCount={4}
              total={42}
              startIndex={15}
              endIndex={28}
              onPageChange={() => undefined}
            />
          </div>
        </GallerySection>

        <GallerySection
          id="form"
          title="Formulario"
          description="Campo válido, ayuda contextual y error asociado."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block" htmlFor="gallery-score">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                Umbral de score
              </span>
              <input
                id="gallery-score"
                type="number"
                defaultValue={70}
                className="input-field"
                aria-describedby="gallery-score-help"
              />
              <span
                id="gallery-score-help"
                className="mt-1 block text-[11px] text-[var(--muted-foreground)]"
              >
                Se avisa cuando la salud técnica baja de este valor.
              </span>
            </label>

            <label className="block" htmlFor="gallery-interval">
              <span className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-[var(--muted-foreground)]">
                Intervalo (horas)
              </span>
              <input
                id="gallery-interval"
                type="number"
                defaultValue={0}
                className="input-field"
                aria-invalid="true"
                aria-describedby="gallery-interval-error"
              />
              <span
                id="gallery-interval-error"
                role="alert"
                className="mt-1 block text-[11px]"
                style={{ color: 'var(--coral)' }}
              >
                El intervalo debe ser al menos 1 hora.
              </span>
            </label>
          </div>
        </GallerySection>

        <GallerySection
          id="toasts"
          title="Notificaciones"
          description="Feedback transitorio con tono, descripción y cierre."
        >
          <div className="flex max-w-[380px] flex-col gap-2">
            {TOASTS.map((item) => (
              <ToastCard key={item.id} item={item} />
            ))}
          </div>
        </GallerySection>

        <GallerySection
          id="qualityGate"
          title="Quality Gate y Tendencia KPI"
          description="Evaluación determinista de umbrales, deuda técnica y sparkline."
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <QualityGateCard
              model={
                {
                  architecture_analysis: { score: { overall: 84 }, graph: { num_cycles: 0 } },
                  smell_analysis: { smells: [{ severity: 'medium' }] },
                } as any
              }
            />
            <KpiCard2026
              label="Tendencia histórica"
              value={84}
              unit="/100"
              hint="Últimos 5 snapshots"
              tone="emerald"
              delta={4}
              sparkline={[71, 74, 78, 80, 84]}
            />
          </div>
        </GallerySection>

        <GallerySection
          id="context"
          title="Contexto de análisis"
          description="Iconos y metadatos del proyecto abierto."
        >
          <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--muted-foreground)]">
            <span className="inline-flex items-center gap-1.5">
              <GitBranch size={14} aria-hidden="true" />
              main · 1dd7a12c
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Layers3 size={14} aria-hidden="true" />
              7 capas
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldAlert size={14} aria-hidden="true" />
              3 críticos
            </span>
          </div>
        </GallerySection>
      </div>
    </main>
  );
}
