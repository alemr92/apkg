# Roadmap de restauración e integración APKG v2 / v3

> Documento de trabajo basado en el análisis previo (`ANALISIS_EXHAUSTIVO_CHAT_Y_PLAN_DE_IMPLEMENTACION.md`),
> en el snapshot recuperado `recovered/apkg-proyecto(1)` (CHANGELOG hasta **2.6.0**) y en el estado real del
> repositorio a fecha de esta iteración.

## 1. Diagnóstico de partida

### 1.1 Qué hay ya en el repositorio

- Backend FastAPI con proyectos, análisis por worker, snapshots/timeline, git, IA, integraciones,
  vulnerabilidades, vistas C4 y exportadores.
- El snapshot recuperado y el repo actual comparten **la práctica totalidad de los módulos Python**
  (190 archivos): rutas, workspace, snapshots, IA, exportadores, parsers, scoring y tests.
- Existen ya en `dashboard-ui/src/views` once vistas del rediseño v2.6, pero **no están montadas**
  en `App.jsx`; además importan módulos inexistentes (`@/lib/api`, `@/types`, `@/hooks`, `lucide-react`…),
  por lo que hoy son código muerto que Vite ni siquiera compila.

### 1.2 Qué falta realmente

La brecha principal no es el motor de análisis, sino **la capa de producto**:

| Área | Estado actual | Recuperado v2.6 | Acción |
|------|---------------|-----------------|--------|
| Shell de aplicación | Dashboard único con scroll | Router Hash, Project Hub, layout con sidebar/topbar | Restaurar |
| Proyectos | Sin selector ni alta desde UI | `ProjectHub`, `ProjectsPage`, `NewProjectModal` | Restaurar |
| Navegación | 12 anclas | 14 secciones + páginas globales | Restaurar |
| IA | Endpoint `/ai/chat` y `/refactor` | `AIInsightsView` con chat, refactor y toasts | Montar |
| Timeline | Endpoints + vista aislada | `TimelineView` + `useTimeline` | Montar |
| Export PDF | 3 exportadores ReportLab | Exportadores Playwright de auditoría/técnico/onboarding + selector agrupado | Portar con fallback |
| Settings / integraciones | Rutas backend aisladas | `SettingsView`, `SettingsPage`, `IntegrationsPage` | Restaurar |
| Topología / C4 / Servicios | Endpoints + componentes sueltos | Vistas completas con React Flow / Cytoscape | Restaurar |
| i18n | Store con `locale` sin catálogo | `translations.ts` ES/EN + hook | Restaurar |
| Estado global | Store mínimo | Store con tema, acento, sidebar móvil, modal y búsqueda | Ampliar |
| Búsqueda global | No expuesta | `Ctrl+K` + `GlobalSearchDialog` | Restaurar |
| Backend | Algunos módulos son versiones anteriores | Mejoras v2.4–v2.6 | Portar selectivamente |

### 1.3 Riesgos detectados

1. El snapshot recuperado está **aplanado**: las rutas originales se deducen por imports.
2. Mezcla app principal, `examples/spring-security`, `examples/ecommerce-api`, NestJS de ejemplo y
   artefactos compilados (`*.js.descarga`, CSS, `.class`). No se copiará nada de esas carpetas.
3. Hay cambios locales valiosos sin commit (fixes de normalización, export CSV/JSON, Mermaid,
   scroll de secciones). **No se sobrescribirán**; se integrarán o se mantendrán.
4. El lockfile apunta a un registro privado (`inditex.jfrog.io`), lo que rompe instalaciones externas.
5. `playwright` no está declarado en dependencias; los exportadores HTML→PDF necesitan fallback.
6. El build actual inlinea todo el bundle (`inlineDynamicImports`), incompatible con el code-splitting
   del shell recuperado. Se ajustará la configuración sin romper el HTML autocontenido.

## 2. Fases

### Fase 0 — Inventario y red de seguridad

- [x] Guardar análisis normativo en Markdown.
- [x] Inventariar el snapshot recuperado (729 archivos) y separar app / ejemplos / artefactos.
- [x] Comparar módulos Python por hash normalizado.
- [x] Comparar vistas y componentes frontend por hash normalizado.
- [x] Documentar este roadmap.
- [ ] Baseline de tests backend y build frontend reproducible.

**Aceptación:** documento revisable, sin tocar código de producción.

### Fase 1 — Infraestructura del frontend recuperado

- [ ] Añadir dependencias reales del shell v2.6 al `package.json`.
- [ ] Regenerar `package-lock.json` contra el registro público de npm.
- [ ] Configurar alias `@/*` en Vite y resolución de extensiones TS/TSX.
- [ ] Restaurar tipos (`src/types/index.ts`), cliente API, store ampliado, hooks e i18n.
- [ ] Restaurar utilidades UI (`utils`, `badge`, `dialog`, `sheet`, `tabs`, `command`, transiciones).
- [ ] Mantener los fixes locales del store, exportación y normalización.

**Aceptación:** `vite build` compila el nuevo shell sin módulos sin resolver.

### Fase 2 — Shell, navegación y proyecto activo

- [ ] Montar `HashRouter` con rutas globales y de proyecto/snapshot.
- [ ] Restaurar `WorkspaceLayout`, `MainLayout`, `NewSidebar`, `NewTopbar`.
- [ ] Restaurar `ProjectHub`, `ProjectsPage`, `ProjectDashboard`.
- [ ] Enlazar todas las vistas recuperadas en la navegación.
- [ ] Mantener el dashboard clásico accesible como vista legacy/fallback.
- [ ] Soportar modo estático usando el `model.json` embebido por el pipeline.

**Aceptación:** desde `/` se puede abrir un proyecto y navegar por las 14 secciones sin errores de consola
provocados por imports o rutas.

### Fase 3 — Vistas y acciones de producto

- [ ] Overview, Architecture, Applications, Infrastructure, Topology.
- [ ] Services + detalle de servicio, Classes, Risks, Compliance.
- [ ] AI Insights con chat, refactor y notificaciones no bloqueantes.
- [ ] Timeline con snapshots y comparación.
- [ ] Reports, Export, Settings, Integrations y búsqueda global `Ctrl+K`.
- [ ] Drawer de entidad y panel de foco conectados al store.

**Aceptación:** cada sección renderiza con modelo real o vacío controlado; ninguna acción crítica
usa `alert()` como feedback principal.

### Fase 4 — Backend recuperado pendiente

- [ ] Portar mejoras de `pipeline.py` (exportación agrupada y artefactos).
- [ ] Portar `summary_json_exporter.py` y `insight_generator.py` con tests de regresión.
- [ ] Portar `python_parser.py`, `stack_detector.py`, `analyzer.py` y `architecture_scorer.py`
      preservando compatibilidad con los 991 tests existentes.
- [ ] Integrar exportadores PDF Playwright de auditoría/técnico/onboarding **con fallback ReportLab**
      cuando Playwright o Chromium no estén disponibles.
- [ ] Exponer en API las capacidades que aún no tengan ruta (si falta alguna).
- [ ] Añadir tests para refactor IA, snapshots, timeline y exportadores.

**Aceptación:** `pytest` en verde; análisis y exportación funcionan sin conexión a CDN ni navegador.

### Fase 5 — Calidad, accesibilidad y release

- [ ] Eliminar dependencias no declaradas y warnings de build.
- [ ] Smoke test E2E del shell (hub → proyecto → secciones → export).
- [ ] Revisar responsive, teclado, contraste y estados vacíos.
- [ ] Actualizar `README`, `CHANGELOG` y versión del proyecto.
- [ ] Commit por bloque verificado; sin push salvo petición expresa.

**Aceptación:** build reproducible, tests verdes, documentación coherente y commits atómicos.

## 3. Matriz de trazabilidad recuperado → destino

| Recuperado | Destino propuesto | Fase |
|------------|-------------------|------|
| `App.tsx` | `dashboard-ui/src/WorkspaceApp.tsx` | 2 |
| `ProjectHub.tsx`, `ProjectsPage.tsx` | `src/pages/` | 2 |
| `ProjectDashboard.jsx`, `ServiceDetailPage.tsx` | `src/pages/` | 2 |
| `ReportsPage.tsx`, `IntegrationsPage.tsx`, `SettingsPage.tsx` | `src/pages/` | 2/3 |
| `WorkspaceLayout.tsx`, `MainLayout.jsx`, `NewSidebar.tsx`, `NewTopbar.tsx` | `src/components/layout/` | 2 |
| `OverviewDashboard.tsx` y widgets | `src/components/views/`, `src/components/widgets/` | 3 |
| Vistas actuales en `src/views` | `src/components/views/` | 3 |
| `EntityDetailsPanel.jsx`, `FocusModePanel.jsx`, `ExportReportPanel.tsx` | `src/components/panels/` | 3 |
| `GlobalSearchDialog.tsx`, `NewProjectModal.jsx`, `GraphControls.jsx` | `src/components/shared/` o `panels/` | 3 |
| `CytoscapeGraph.tsx`, `TopologyCard.tsx`, `TrendsChart.tsx`, `AnalysisTimeline.tsx` | `src/components/charts/` | 3 |
| `api.ts`, `staticMode.ts`, `reportExporter.ts`, `animations.ts`, `utils.ts` | `src/lib/` | 1 |
| `index.ts` (tipos) | `src/types/index.ts` | 1 |
| `useAnalysisModel`, `useTimeline`, `useTranslation`, `useGlobalSearch` | `src/hooks/` | 1 |
| `translations.ts` | `src/i18n/translations.ts` | 1 |
| `dashboardStore.ts`, `searchStore.ts` | `src/state/` | 1 |
| `pdf_audit_report_exporter.py`, `pdf_technical_report_exporter.py` | `apkg/exporters/` con fallback | 4 |
| Resto de módulos Python ya presentes | Revisión diferencial, no copia masiva | 4 |

## 4. Criterios de “recuperado” frente a “reinventado”

Se considera restaurado un elemento cuando:

1. existe en la ruta que esperan sus imports reales,
2. se compila en el build,
3. está accesible desde la navegación o una ruta,
4. consume datos reales del backend o muestra un estado vacío explícito,
5. no duplica lógica ya presente en el repo,
6. queda cubierto por test o smoke test cuando es crítico.

No se copiarán:

- `examples/**` del bundle aplanado,
- artefactos `.descarga`, `.class`, CSS generados, `*.d.ts` de proyectos ajenos,
- conversaciones personales (`ChatGPT-*`) como si fueran especificaciones,
- configuraciones NestJS/TypeORM de ejemplo.

## 5. Orden de commits previsto

1. `docs(recovery): add restoration roadmap and inventory`
2. `build(ui): restore v2.6 frontend dependencies and aliases`
3. `feat(ui): restore workspace shell and project navigation`
4. `feat(ui): expose recovered analysis views and actions`
5. `feat(export): restore modern PDF exporters with safe fallback`
6. `fix(core): port recovered parser/pipeline improvements`
7. `test(recovery): cover restored endpoints, exporters and UI smoke`
8. `docs(release): refresh changelog and validation report`

Cada commit debe pasar, como mínimo, el test/build del área que toca. Los commits no se publican.
