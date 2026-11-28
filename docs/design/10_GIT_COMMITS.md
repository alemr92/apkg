# 10 · Commits

**Rama:** `master`
**Política:** un commit por feature, Conventional Commits, sin push y sin cambios de remoto.
**Estado:** 49 mejoras aplicadas en commits independientes de producto, UI/UX, pruebas y documentación.

## 1. Secuencia

| # | Hash | Commit | Alcance | Cambios |
| --- | --- | --- | --- | --- |
| 1 | `133e8ec` | `feat(design): introduce premium design system tokens and primitives` | Tokens, primitivas, tipografía, overrides base | 5 archivos · +737 / −305 |
| 2 | `9f3ac37` | `feat(layout): unify the workspace shell and project navigation` | Shell global, sidebar, topbar, layouts | 10 archivos · +587 / −556 |
| 3 | `ccecf08` | `feat(welcome): redesign project selection as a premium welcome experience` | Bienvenida y selección de proyecto | 1 archivo · +567 / −330 |
| 4 | `7a23681` | `feat(dashboard): implement premium overview` | Vista general, charts, widgets, topología del overview | 18 archivos · +1310 / −932 |
| 5 | `5a277d2` | `feat(quality): redesign analysis, risks and recommendations views` | Clases, riesgos, salud, recomendaciones, timeline, integridad de datos | 11 archivos · +1648 / −1579 |
| 6 | `fd17b77` | `feat(architecture): redesign system, topology and C4 views` | Arquitectura, C4, topología, servicios, aplicaciones, infraestructura | 8 archivos · +1658 / −1470 |
| 7 | `2eeedc5` | `feat(delivery): redesign reports, exports and branch comparison` | Informes, exportación, comparación real de ramas | 3 archivos · +579 / −694 |
| 8 | `c127bf1` | `feat(workspace): localize navigation and redesign settings` | Ajustes, integraciones, navegación en español | 5 archivos · +607 / −593 |
| 9 | _(este commit)_ | `docs(design): add frontend redesign dossier and evidence` | Documentación 00–10 y capturas | dossier completo |

## 2. Verificación por hito

| Commit | Vitest | Build | Capturas | Notas |
| --- | --- | --- | --- | --- |
| `133e8ec` | — | — | — | Base del sistema |
| `9f3ac37` | — | — | — | Shell |
| `ccecf08` | — | — | 5 breakpoints | Sin login falso |
| `7a23681` | 16/16 | OK | 5 breakpoints + sección | Overview real |
| `5a277d2` | 16/16 | OK | 5 secciones | Integridad 62/68 |
| `fd17b77` | 16/16 | OK | 6 secciones | LOC desde `source_span` |
| `2eeedc5` | 16/16 | OK | 3 secciones | 3 PDF reales |
| `c127bf1` | 16/16 | OK | 2 secciones | Navegación ES |

La verificación final acumulada se ejecutó después del último commit de producto:

```text
Test Files  6 passed (6)
Tests       16 passed (16)
npm run build → OK
git diff --check → sin errores
```

## 3. Archivos deliberadamente excluidos

Estos archivos pertenecen al usuario o a trabajo previo y **no** se incluyeron en los commits:

- `propuestas/`
- `dashboards_examples/`
- `recovered/`
- `docs/recovery/`
- `APKG_REIMPLEMENTATION_GUIDE.md`

También se excluyeron los archivos generados:

- `dashboard-ui/src/generated/apkg-model.js`
- `dashboard-ui/src/generated/apkg-summary.js`

Ambos se anularon temporalmente para validar contra la API real y se restauraron con `git checkout --` antes de los commits.

## 4. Estado del repositorio

- `master` está por delante de `origin/master`; **no se hizo push**.
- No se ejecutaron `reset --hard`, `clean`, `checkout` de trabajo del usuario ni cambios de remoto.
- `git diff --check` no reporta errores de whitespace.

## 5. Commits posteriores al dossier

| Hash | Mensaje | Alcance |
| --- | --- | --- |
| `df07725` | `feat(workspace): allow forcing live API mode during development` | `VITE_APKG_FORCE_API=true` para probar la API real sin anular el modelo generado |
| `6d518cb` | `docs(product): add full application analysis and evolution roadmap` | `11_FULL_APP_ANALYSIS.md` y `12_EVOLUTION_ROADMAP.md` |
| `96a3dcf` | `docs(design): link product analysis and roadmap from dossier` | Enlaces desde el índice del dossier |
| `a6ebcc8` | `feat(pdf): prefer modern renderer with automatic ReportLab fallback` | PDF moderno por defecto y 12 pruebas de selección |
| `61e949d` | `feat(reports): persist report history in the browser and allow clearing it` | Historial en `localStorage` y acción de vaciado |
| `9e5eaaa` | `feat(capabilities): expose runtime analyzer and renderer availability` | `GET /api/capabilities` y matriz en Integraciones |
| `84dcd33` | `feat(diagrams): export Mermaid diagrams as SVG and PNG` | Descarga SVG/PNG en el explorador C4 |
| `4f5348c` | `perf(build): split stable vendor chunks and enforce a bundle budget` | Chunks de vendor y `check:bundle` |
| `d1848e8` | `ci: validate frontend and backend with bundle and API smoke checks` | Workflow de CI y `smoke:api` |
| `7fd1a8c` | `feat(compare): add real snapshot comparison alongside git branches` | Modo snapshots en `CompareView` |
| `e57be5b` | `feat(a11y): expose interactive graphs to keyboard and assistive tech` | Foco de nodos/aristas y etiquetas ARIA en topología y servicios |
| `13bc824` | `test(reports): extract and cover browser report history storage` | Helper `reportHistory.ts` y 7 pruebas |
| `e62e799` | `feat(tables): paginate large class and risk collections` | `usePagination`, `Pagination` y 4 pruebas |
| `4bed9fc` | `test(e2e): add Playwright smoke suite and optional workflow` | 3 rutas críticas, siembra de workspace y workflow `E2E` |
| `ab3b8ff` | `test(e2e): wait for report history before asserting the empty state` | Espera del estado vacío real antes de aseverar |
| `f3b23e0` | `refactor(ui): unify icons on lucide-react and fix focus mode` | 21 componentes migrados; `@heroicons/react` retirado |
| `2230439` | `feat(pdf): add document outline, metadata and page numbers` | Marcadores, autor/asunto y «Página X de Y»; 3 pruebas |
| `8ece460` | `feat(worker): expose job metrics and cancel pending jobs` | Métricas de cola/duración, correlación `job_id` y cancelación con auditoría |
| `22a419f` | `refactor(i18n): centralize settings view strings` | 0 ternarios `isEs` en Ajustes; paridad es/en cubierta por pruebas |
| `2a69c9c` | `refactor(i18n): centralize recommendations view strings` | 0 ternarios `isEs` en Recomendaciones; categorías, impacto y esfuerzo traducidos |
| `256fe70` | `feat(worker): retry failed jobs with exponential backoff` | Política por tipo, `attempts`/`max_retries` visibles y cancelación durante la espera |
| `fdbc3e9` | `refactor(i18n): localize workspace shell and settings page` | 0 textos fijos en la topbar; notificaciones, tema e idioma traducidos |
| `8cd10ad` | `feat(api): generate frontend types from the OpenAPI schema` | Esquemas y operaciones generados; prueba de deriva contra el esquema vivo |
| `b6a88bb` | `feat(alerts): surface threshold alerts from the analysis model` | Puntuación, hallazgos críticos y ciclos; umbrales persistidos y panel de notificaciones |
| `14900d3` | `perf(services): virtualize the unbounded services table` | Ventana de filas, espaciadores y `aria-rowcount`/`aria-rowindex`; reinicio al buscar |
| `77050cdf` | `feat(recommendations): surface verifiable effort, impact and evidence` | Normalización de ambas fuentes; esfuerzo/impacto/ROI/métricas/pasos/evidencia reales |
| `022b170` | `feat(trends): add dimension and layer trends from real snapshots` | Series por dimensión y por capa; olores de arquitectura/código separados y deltas honestos |
| `df1a8c4e` | `refactor(i18n): localize services and timeline views` | Diccionarios `servicesView.*`/`timelineView.*`; etiquetas de versión localizadas; pruebas de ambas vistas en español e inglés |
| `89987c14` | `refactor(i18n): localize sidebar groups and layout chrome` | Grupos de navegación, espacio de trabajo, estado de conexión, salto al contenido y cierre de navegación |
| `4337cc42` | `test(e2e): cover exports and PDF reports end to end` | Página de exportación, descargas JSON/CSV/Markdown/HTML y los tres PDF por API y UI |
| `2a85fabd` | `docs(design): document the static model and live API contract` | Modos estático/API, archivos generados, restauración, tipos OpenAPI y extensión `Project` |
| `9bc15b0a` | `docs(adr): record six long-term architecture decisions` | PDF, SQLite local, tipos OpenAPI, i18n, grafos y reintentos con alternativas |
| `6a999595` | `feat(api): add conservative security headers to every response` | `nosniff`, `DENY`, `no-referrer`, `Permissions-Policy`; cubre 401, 404 y preflight |
| `e27e1be9` | `docs(design): document API security headers` | Evidencia, alcance y límites (sin CSP/HSTS) |
| `7a42f32e` | `docs: expand the contributor guide for frontend, API and E2E` | Setup, tests, contrato OpenAPI, i18n, bundle, accesibilidad y checklist |
| `5534844c` | `feat(ui): localize the topology view and keep node data typed` | Diccionario `topologyView.*`, nodos tipados y pruebas es/en |
| `42620211` | `feat(ui): unify diagram export across mermaid and react flow` | Helper común SVG/PNG, controles honestos y export de Topología/Servicios |
| `10fa287a` | `feat(a11y): activate graph nodes with the keyboard` | Enter/Espacio y Escape en Topología y Servicios |
| `91dd9f52` | `refactor(ui): retire the classic dashboard and its stylesheet` | 7 componentes y `styles-legacy.css` fuera; presupuesto 1.450/200 KB |
| `159f31b0` | `feat(i18n): localize the global workspace shell and its pages` | Shell, Proyectos e Informes traducidos; estado vacío honesto |
| `1505229a` | `feat(i18n): localize the project hub and shared error state` | Héroe, panel de estado, tarjetas, importación y `ErrorState` en es/en |
| `f4f3eb0c` | `feat(i18n): localize the integrations view` | Capacidades, credenciales, estados y pie en es/en |
| `303b0ac5` | `feat(i18n): localize the service detail page and drop invented metrics` | Etiquetas y modales en es/en; métricas reales o «—» |
| `ee68f834` | `feat(i18n): localize the snapshot dashboard shell` | Carga y fallbacks del proyecto en es/en |
| `7df32ff7` | `feat(i18n): localize the overview dashboard and its widgets` | Hero, KPIs, topología, alertas, tendencias, historial y entrega en es/en |
| `b9372042` | `feat(i18n): localize the classes and risks views` | Tablas, filtros, insignias y `Pagination` en es/en |
| `e9a24789` | `feat(i18n): localize the architecture view` | Puntuación, dimensiones, smells y dependencias en es/en |
| `a107822a` | `feat(i18n): localize the compliance view and measure only present dimensions` | Cumplimiento en es/en; dimensiones ausentes fuera de la media |
| `08f826ea` | `feat(i18n): localize the version comparison view` | Ramas y snapshots en es/en; estado honesto sin dos snapshots |
| `50430d21` | `docs: record the localized dashboard views and the comparison view` | Bitácora, roadmap y validación al día |
| `7d228fc5` | `chore: remove the retired classic dashboard leftovers` | 4 secciones JSX, 2 modales y `uiCopy` sin referencias |
| `32894541` | `feat(i18n): localize the remaining dashboard views` | Aplicaciones, infraestructura, exportación, informes y explorador C4 |
| `b62ec001` | `test(i18n): cover the remaining dashboard views in both languages` | 5 archivos de prueba nuevos; singular de hallazgos e hijos |
| `1bd66852` | `docs: close the central i18n milestone` | Bitácora, roadmap y validación al día |
| `3d9a4526` | `feat(portfolio): add a cross-project comparison page` | `GET /api/portfolio`, página Cartera, navegación y pruebas |
| `eba90660` | `docs: record the comparative portfolio` | Bitácora, roadmap y validación al día |
| `f242370a` | `feat(snapshots): add retention policies and baselines` | Esquema v3, poda automática, baseline y ajustes |
| `2b4fd005` | `docs: record snapshot retention and baselines` | Bitácora, roadmap y validación al día |
| `955bc02c` | `feat(reports): persist generated report history on the server` | Esquema v4, API de informes, descarga y sección en Informes |
| `6b9a0d91` | `feat(reports): schedule recurring PDF reports locally` | Esquema v5, scheduler in-process, CRUD y programaciones en Informes |
| `6a91e768` | `feat(search): use cmdk for the global command palette` | Combobox accesible, grupos localizados y stubs de jsdom |
| `36cf730b` | `feat(ui): add lightweight accessible toast notifications` | Store, viewport, regiones vivas e integración en Informes |
| `fce97f85` | `feat(ui): harden drawer dialog accessibility` | Foco, Escape, `aria-modal` y restauración del foco |
| `3cfe2d70` | `feat(charts): enable Recharts accessibility layer` | 9 gráficos con navegación y anuncio por teclado |
| `8b25d8bc` | `docs(design): analyze UI/UX and eleven reference repositories` | Documento 16 y decisiones adoptar/adaptar/rechazar |
| `ce121b35` | `test(visual): add a deterministic gallery and screenshot baselines` | Galería dev, 8 capturas Playwright y baselines por plataforma |
| `44ff16d7` | `docs: record the visual regression gallery` | Bitácora, roadmap y validación al día |
| `68979ea1` | `feat(ui): tighten mobile density for tables and forms` | Columnas priorizadas, acciones con icono y formularios apilados |
| `3b17b22b` | `fix(ui): let responsive grids win and use portfolio cards on phones` | Guardas bajo `sm`, tarjetas de cartera y pruebas móviles |
| `b8a8e7c8` | `docs: close the mobile density milestone` | Mejora 2.51 y validación móvil |
| `8e470998` | `feat(forms): add field help and validation to dense settings forms` | Ayuda, `aria-describedby` y validación del intervalo |
| `97145a16` | `docs: add a single reference-repository adoption roadmap` | Documento 17 y cola pendiente única |
| `0aba5f52` | `feat(a11y): honor reduced motion across framer animations` | `MotionConfig`, reset CSS y limpieza de animaciones muertas |

### Validación acumulada de las mejoras

```text
pytest (selección PDF + calidad documental + exportadores) → 51 passed
pytest (reintentos + worker + observabilidad + análisis/WebSocket) → 54 passed
pytest (tipos OpenAPI) → 2 passed
pytest -q → 1145 passed, 21 skipped
npm test → 44 files / 188 tests passed
vite build → OK
npm run check:bundle → 1373.1 KB / 1450 KB; máx. 156.6 KB / 200 KB
npm run smoke:api → health, capabilities, projects y model OK
APKG_E2E_URL=… pytest tests/e2e -q → 8 passed
APKG_VISUAL_URL=… pytest tests/e2e/test_visual_regression.py -q → 8 passed
APKG_E2E_URL=… pytest tests/e2e/test_mobile_density.py -q → 3 passed
Navegador real → Vistas, exportaciones, teclado y redirección legacy sin errores de consola
git diff --check → sin errores
```

La evidencia detallada está en `13_APPLIED_IMPR                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         