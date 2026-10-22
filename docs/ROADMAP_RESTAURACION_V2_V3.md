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
5. (resuelto) `playwright` está declarado en el extra `pdf-modern`; los exportadores HTML→PDF
   mantienen fallback ReportLab y Chromium ya está instalado en este entorno.
6. (decisión) Se mantiene `inlineDynamicImports` para que el HTML autocontenido siga funcionando;
   el aviso de tamaño de chunk es esperado.

## 2. Fases

### Fase 0 — Inventario y red de seguridad

- [x] Guardar análisis normativo en Markdown.
- [x] Inventariar el snapshot recuperado (729 archivos) y separar app / ejemplos / artefactos.
- [x] Comparar módulos Python por hash normalizado.
- [x] Comparar vistas y componentes frontend por hash normalizado.
- [x] Documentar este roadmap.
- [x] Baseline de tests backend y build frontend reproducible (1008 tests verdes, 4 skipped; build Vite correcto).

**Aceptación:** documento revisable, sin tocar código de producción.

### Fase 1 — Infraestructura del frontend recuperado

- [x] Añadir dependencias reales del shell v2.6 al `package.json`.
- [x] Regenerar `package-lock.json` contra el registro público de npm.
- [x] Configurar alias `@/*` en Vite y resolución de extensiones TS/TSX.
- [x] Restaurar tipos (`src/types/index.ts`), cliente API, store ampliado, hooks e i18n.
- [x] Restaurar utilidades UI (`utils`, `badge`, `dialog`, `sheet`, `tabs`, `command`, transiciones).
- [x] Mantener los fixes locales del store, exportación y normalización.

**Aceptación:** `vite build` compila el nuevo shell sin módulos sin resolver.

### Fase 2 — Shell, navegación y proyecto activo

- [x] Montar `HashRouter` con rutas globales y de proyecto/snapshot.
- [x] Restaurar `WorkspaceLayout`, `MainLayout`, `NewSidebar`, `NewTopbar`.
- [x] Restaurar `ProjectHub`, `ProjectsPage`, `ProjectDashboard`.
- [x] Enlazar todas las vistas recuperadas en la navegación.
- [x] Mantener el dashboard clásico accesible como vista legacy/fallback (`#/legacy`).
- [x] Soportar modo estático usando el `model.json` embebido por el pipeline.

**Aceptación:** desde `/` se puede abrir un proyecto y navegar por las 14 secciones sin errores de consola
provocados por imports o rutas.

### Fase 3 — Vistas y acciones de producto

- [x] Overview, Architecture, Applications, Infrastructure, Topology.
- [x] Services + detalle de servicio, Classes, Risks, Compliance.
- [x] AI Insights con chat, refactor y notificaciones no bloqueantes.
- [x] Timeline con snapshots y comparación.
- [x] Reports, Export, Settings, Integrations y búsqueda global `Ctrl+K`.
- [x] Drawer de entidad y panel de foco conectados al store.

**Aceptación:** cada sección renderiza con modelo real o vacío controlado; ninguna acción crítica
usa `alert()` como feedback principal.

### Fase 4 — Backend recuperado pendiente

- [x] Integrar cache, Git y Semgrep en `pipeline.py`, con flags para desactivarlos y compatibilidad
      con el parse cache existente.
- [x] Exportación agrupada y artefactos de `apkg/pipeline/__init__.py` (`_export_artifacts`); la
      preferencia de endpoints universales para lenguajes no Java también está restaurada.
- [x] Portar `summary_json_exporter.py` y `insight_generator.py` con tests de regresión.
- [x] Portar `python_parser.py`, `stack_detector.py`, `analyzer.py` y `architecture_scorer.py`
      preservando compatibilidad con los tests existentes.
- [x] Integrar exportadores PDF Playwright de auditoría/técnico **con fallback ReportLab**
      cuando Playwright o Chromium no estén disponibles.
- [x] Integrar el exportador PDF de onboarding (con fallback ReportLab) y el selector agrupado
      de exportación en la UI.
- [x] Exponer en API las capacidades que aún no tengan ruta (si falta alguna).
- [x] Completar tests de timeline y flujos UI; snapshots, IA y exportadores ya tienen cobertura backend.

**Aceptación:** `pytest` en verde; análisis y exportación funcionan sin conexión a CDN ni navegador.

### Fase 5 — Calidad, accesibilidad y release

- [x] Eliminar warnings de build no intencionados; queda el aviso esperado de chunk >2 MB por `inlineDynamicImports`.
- [x] Smoke test E2E del shell (hub → proyecto → 14 secciones → Integrations → `#/legacy`).
- [x] Revisar responsive, teclado, contraste y estados vacíos.
- [x] Actualizar `CHANGELOG` y versión del proyecto (README ya documenta los exportadores).
- [x] Commit por bloque verificado; sin push salvo petición expresa.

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

## 6. Estado de la restauraci?n

**?ltima validaci?n:** 22 de octubre de 2026.

- Backend: `1015 passed, 4 skipped` con `python -m pytest -q`.
- Frontend: `9 passed` con Vitest (`timeline`, `useTimeline` y `TimelineView`).
- Contrato API: `tests/test_api_contract.py` descubre las rutas de `apiFetch` y verifica que FastAPI las expone.
- Build: `vite build` correcto (5.424 m?dulos; CSS 138,40 kB; JS 6.450,94 kB). El aviso de chunk >2 MB es esperado por `inlineDynamicImports`.
- Lighthouse accessibility: `1.0` en hub, projects, overview, architecture, services, applications, infrastructure, topology, architecture explorer, risks, compliance, AI Insights, reports, integrations, timeline, settings, project settings, extensions y `#/legacy`.
- Responsive verificado a 390, 480, 768, 1024, 1062, 1280 y 1440 px; sin desbordamiento en topbar, Settings, Topology, Reports ni tablas legacy.
- Backend de desarrollo activo en `http://127.0.0.1:4200`; frontend en `http://127.0.0.1:5173`.
- Sin push al remoto.

Commits de esta iteraci?n:

1. `a2e40ba` docs: roadmap y gu?a de exportadores.
2. `72fe0b7` feat(ui): shell v2.6, router, Project Hub y vistas.
3. `ac65414` fix(engine): flechas Mermaid e import del endpoint doctor.
4. `a6df589` feat(exporters): PDF moderno opt-in con fallback ReportLab.
5. `59a4bba` feat(parser): rutas Flask/FastAPI y ViewSets DRF.
6. `ad0ec58` feat(export): SUMMARY.json con arquitectura enriquecida.
7. `a9716d2` feat(insights): saltos de capa y dependencias invertidas.
8. `52c2a08` feat(enrichment): stack Python/TypeScript.
9. `2a6096d` feat(analyzer): jerarqu?a, visibilidad y dependencias inyectadas.
10. `a5ac0b5` feat(scoring): m?tricas por entidad con fallback legacy.
11. `f124793` fix(export): campos cl?sicos en SUMMARY.json enriquecido.
12. `bb24c69` docs: estado de la restauraci?n.
13. `fc2d26d` feat(pipeline): cache, Git y Semgrep integrados.
14. `2d72dcb` feat(exporters): PDF de onboarding con fallback seguro.
15. `f322c9e` fix(ui): modo est?tico sin peticiones 404 al backend.
16. `6b7a41d` fix(ui): accesibilidad responsive y tests de recuperaci?n.
17. `docs(release)`: versi?n 2.6.0, CHANGELOG y roadmap (este commit).

Pendiente: ninguno dentro del alcance del roadmap de restauraci?n v2/v3.
