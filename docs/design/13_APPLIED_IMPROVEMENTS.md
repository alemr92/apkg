# 13 — Mejoras aplicadas

**Fecha:** 12 de noviembre de 2026
**Alcance:** mejoras de producto, framework, librerías, rendimiento, PDF y documentación aplicadas sobre el análisis de `11_FULL_APP_ANALYSIS.md`.
**Política:** un commit independiente por mejora, Conventional Commits, sin push y sin cambios de remoto.
**Estado:** 49 mejoras aplicadas y validadas; el resto del roadmap sigue pendiente y se marca en `12_EVOLUTION_ROADMAP.md`.

---

## 1. Resumen

| # | Mejora | Commit | Evidencia |
| --- | --- | --- | --- |
| 1 | Renderizador PDF moderno por defecto con fallback automático | `a6ebcc8` | Onboarding 48 páginas / 1.707,9 KB; arquitectura 30 / 992,3 KB; resumen 11 / 492,0 KB |
| 2 | Historial de informes persistente en el navegador | `61e949d` | `localStorage` con prefijo `apkg.generatedReports.v1` y acción de vaciado |
| 3 | Endpoint real de capacidades del entorno | `9e5eaaa` | `GET /api/capabilities` y matriz en Integraciones |
| 4 | Exportación SVG/PNG de diagramas Mermaid | `84dcd33` | Controles de descarga en el explorador C4 |
| 5 | Chunks de vendor estables y presupuesto de bundle | `4f5348c` | 1.533,0 KB gzip total; presupuesto actual 1.450 KB y 200 KB por chunk |
| 6 | CI de frontend y backend con smoke de API | `d1848e8` | Matriz Python 3.10–3.12; tests, build, bundle y smoke |
| 7 | Comparación real de snapshots junto a ramas git | `7fd1a8c` | Pestañas «Ramas git» y «Snapshots» con datos reales |
| 8 | Grafos interactivos accesibles por teclado | `e57be5b` | `nodesFocusable`, `edgesFocusable` y etiquetas ARIA en topología y servicios |
| 9 | Historial de informes extraído y cubierto con pruebas | `13bc824` | `reportHistory.ts` + 7 pruebas de almacenamiento |
| 10 | Paginación reutilizable en tablas y listas | `e62e799` | Hook `usePagination` + 4 pruebas; clases y hallazgos paginados |
| 11 | Suite E2E de humo y workflow opcional | `4bed9fc` | 3 pruebas Playwright sobre rutas reales; workflow `E2E` bajo demanda |
| 12 | Iconografía unificada en lucide-react | `f3b23e0` | 21 componentes migrados; `@heroicons/react` retirado; total 1.529,8 KB |
| 13 | PDF con índice, metadatos y numeración | `2230439` | 21/70/80 marcadores reales; autor, asunto y «Página X de Y» |
| 14 | Observabilidad y cancelación de jobs | `8ece460` | Métricas de cola y duración; `POST /api/worker/jobs/{id}/cancel` |
| 15 | i18n centralizado de la vista de Ajustes | `22a419f` | 0 ternarios `isEs`; 2 idiomas verificados; paridad es/en en pruebas |
| 16 | i18n centralizado de Recomendaciones | `2a69c9c` | 0 ternarios `isEs`; categorías, impacto y esfuerzo traducidos |
| 17 | Reintentos de jobs con backoff exponencial | `256fe70` | Política por tipo, `attempts`/`max_retries` visibles y cancelación durante la espera |
| 18 | i18n del shell y de la página de Ajustes del workspace | `fdbc3e9` | 0 textos fijos en la topbar; notificaciones, tema e idioma traducidos |
| 19 | Tipos TypeScript generados desde OpenAPI | `8cd10ad` | Esquemas y operaciones generados; prueba de deriva contra el esquema vivo |
| 20 | Alertas de umbral sobre el modelo real | `b6a88bb` | Puntuación, hallazgos críticos y ciclos; umbrales persistidos y panel de notificaciones |
| 21 | Virtualización de la tabla ilimitada de Servicios | `14900d3` | Ventana de filas de 520 px con espaciadores, `aria-rowcount`/`aria-rowindex` y reinicio al buscar |
| 22 | Recomendaciones con esfuerzo, impacto y evidencia reales | `77050cdf` | 13 recomendaciones reales en `spring-rest-full`; esfuerzo/impacto/ROI/métricas/pasos/evidencia del modelo |
| 23 | Tendencias por dimensión y por capa | `022b170` | Series reales de snapshots; capa con olores de arquitectura, olores de código y críticos separados |
| 24 | i18n de Servicios y Línea de tiempo | `df1a8c4e` | Diccionarios `servicesView.*`/`timelineView.*`; etiquetas de versión localizadas |
| 25 | i18n del shell de navegación y layout | `89987c14` | Grupos, estado de conexión, salto al contenido y cierre de navegación móvil |
| 26 | Smoke E2E de exportaciones y PDFs | `4337cc42` | 7 pruebas E2E: rutas, descargas JSON/CSV/Markdown/HTML y los tres PDF |
| 27 | Contrato del modelo estático y de la API viva | `2a85fabd` | `14_MODEL_AND_API_CONTRACT.md`: modos, generación, restauración y tipos |
| 28 | ADR de arquitectura | `9bc15b0a` | Seis decisiones en `docs/design/adr/` con contexto, consecuencias y alternativas |
| 29 | Cabeceras de seguridad en todas las respuestas | `6a999595` | `nosniff`, `DENY`, `no-referrer` y `Permissions-Policy`; 4 pruebas, incluidas 401 y preflight |
| 30 | Guía de contribución de frontend, API y E2E | `7a42f32e` | `CONTRIBUTING.md`: setup, tests, contrato OpenAPI, i18n, presupuesto y checklist |
| 31 | i18n de Topología con nodos tipados | `5534844c` | Diccionario `topologyView.*`, etiquetas de tecnología traducidas y pruebas es/en |
| 32 | Exportación SVG/PNG unificada de diagramas | `42620211` | Helper común, Mermaid SVG/PNG y PNG de Topología y Servicios con límites reales |
| 33 | Navegación por teclado en los grafos | `10fa287a` | Enter/Espacio activan nodos y Escape cierra el detalle en Topología y Servicios |
| 34 | Retirada del dashboard clásico y de `styles-legacy.css` | `91dd9f52` | 7 componentes y 32,7 KB de CSS menos; redirección de `/legacy` y `/classic` |
| 35 | i18n del shell global y de las páginas de proyectos e informes | `159f31b0` | Navegación, menú de cuenta, pie y tarjetas traducidos; estado vacío honesto en Proyectos |
| 36 | i18n del hub de proyectos y del estado de error compartido | `1505229a` | Héroe, panel de estado, tarjetas, flujo de importación y errores traducidos en es/en |
| 37 | i18n de la vista de integraciones | `f4f3eb0c` | Capacidades, credenciales, estados y pie traducidos; datos reales del servidor intactos |
| 38 | i18n del detalle de servicio y retirada de métricas inventadas | `303b0ac5` | Etiquetas, modales y avisos traducidos; complejidad/LOC reales o «—» |
| 39 | i18n del shell del snapshot | `ee68f834` | Carga y fallbacks del proyecto traducidos en es/en |
| 40 | i18n del panel de panorama y de sus widgets | `7df32ff7` | Hero, KPIs, topología, alertas, tendencias, historial y entrega en es/en |
| 41 | i18n de clases, riesgos y paginación compartida | `b9372042` | Tablas, filtros, insignias y `Pagination` en es/en |
| 42 | i18n de la vista de arquitectura | `e9a24789` | Puntuación, dimensiones, smells y dependencias en es/en |
| 43 | i18n de cumplimiento y media solo de dimensiones presentes | `a107822a` | Dimensiones ausentes fuera de la media; textos en es/en |
| 44 | i18n de la comparación de versiones | `08f826ea` | Ramas y snapshots en es/en; estado honesto sin dos snapshots |
| 45 | i18n de las vistas internas restantes | `32894541` | Aplicaciones, infraestructura, exportación, informes y explorador C4 |
| 46 | Cartera comparativa entre proyectos | `3d9a4526` | `GET /api/portfolio`, página Cartera, navegación y pruebas |
| 47 | Retención de snapshots y baseline protegido | `f242370a` | Esquema v3, poda automática, baseline y ajustes |
| 48 | Historial de informes persistido en el servidor | `955bc02c` | Esquema v4, API de informes, descarga y sección en Informes |
| 49 | Informes programados con ejecución local | `6b9a0d91` | Esquema v5, scheduler in-process, CRUD y sección de programaciones |

---

## 2. Detalle por mejora

### 2.1 PDF moderno por defecto

- `apkg/exporters/pdf_modern_selection.py` devuelve `True` salvo que `APKG_PDF_RENDERER` valga `legacy`, `reportlab`, `off`, `false` o `0`.
- Los tres exportadores capturan fallos de importación o ejecución del renderizador HTML y caen a ReportLab con aviso en el log.
- Pruebas nuevas: `tests/test_pdf_modern_selection.py` (12 casos) y los casos de fallback ya existentes en `tests/test_exporters.py` (36 pruebas).
- Medición real sobre `spring-rest-full`:

| Informe | Moderno (por defecto) | Fallback ReportLab |
| --- | --- | --- |
| Resumen (`audit`) | 11 páginas · 492,0 KB | 7 páginas · 15,5 KB |
| Onboarding | 48 páginas · 1.707,9 KB | 314 páginas · 690,6 KB |
| Arquitectura (`technical`) | 30 páginas · 992,3 KB | 305 páginas · 668,7 KB |

El renderizador moderno prioriza legibilidad y estructura; el fallback conserva la exportación completa cuando no hay Chromium.

### 2.2 Historial de informes persistente

- `ReportsView` migró de `sessionStorage` a `localStorage`, por proyecto, con la clave `apkg.generatedReports.v1.<projectId>`.
- La lectura tolera JSON inválido y almacenamiento no disponible; el historial sobrevive a la recarga.
- Se añadió «Vaciar historial» y el contador pasó de «informes en esta sesión» a «informes guardados».

### 2.3 Capacidades del entorno

- `GET /api/capabilities` informa versión de APKG y Python, renderizador PDF activo, analizadores y renderizadores disponibles.
- La vista de Integraciones muestra la matriz real y declara lo que falta en lugar de simularlo.
- Pruebas: `tests/test_capabilities.py` (3 casos).
- Instantánea del entorno actual: Semgrep, PyDriller, Lizard, PostgreSQL y WeasyPrint no disponibles; GitPython, tree-sitter, Playwright y ReportLab disponibles; PDF en modo `modern`.

### 2.4 Exportación de diagramas

- `MermaidRenderer` incorpora descarga SVG y PNG (rasterizado a 2×) con fondo según el tema.
- El explorador C4 activa `exportable` en el diagrama principal.
- La exportación reutiliza el SVG ya renderizado; no vuelve a ejecutar Mermaid.

### 2.5 Rendimiento y presupuesto de bundle

- `vite.config.js` agrupa solo vendors estables (`react`, `charts`, `graphs`, `motion`, `icons`); Mermaid, Cytoscape y vis-network permanecen como chunks dinámicos para no crear un vendor gigante.
- `scripts/check-bundle.mjs` impone 1.650 KB gzip totales y 240 KB por chunk; `npm run verify` ejecuta tests, build y presupuesto.
- Resultado actual:

```text
Total JS gzip: 1532.9 KB / 1650 KB
Chunk máximo:  204.7 KB / 240 KB
```

Los mayores chunks son `LegacyDashboard` (204,7 KB), `vendor-charts` (163,8 KB), `cynefin` (151,5 KB), `mermaid.core` (144,0 KB) y `cytoscape` (139,1 KB).

### 2.6 Integración continua

- `.github/workflows/tests.yaml` se ejecuta en `main` y `master`, con `workflow_dispatch`, concurrencia y permisos de solo lectura.
- Backend: matriz Python 3.10, 3.11 y 3.12 con `pytest`.
- Frontend: `npm ci`, `npm test`, `npm run build` y `npm run check:bundle`.
- `scripts/smoke-api.mjs` valida health, capacidades, proyectos y modelo contra una API viva; se ejecuta manualmente con `npm run smoke:api`.
- No se instala Chromium en CI: el pipeline valida el fallback y los tests, no la ruta moderna de extremo a extremo.

### 2.7 Comparación de snapshots

- `CompareView` mantiene la comparación real de ramas git y añade un modo de snapshots persistidos.
- Usa `api.getSnapshots` y `api.compareSnapshots`; muestra deltas de score, clases, hallazgos y dimensiones.
- Con menos de dos snapshots muestra un estado vacío honesto y desactiva la acción, en lugar de inventar una comparación.
- Verificado en la app real: dos pestañas, estado vacío correcto y 0 errores de consola.

### 2.8 Accesibilidad de grafos interactivos

- Topología y Servicios activan `nodesFocusable` y `edgesFocusable` en ReactFlow.
- Cada grafo se envuelve en un grupo con `aria-label`, de modo que la región se anuncia aunque el SVG interno no lo haga.
- No cambia el comportamiento del ratón ni los datos; solo añade navegación por teclado y contexto para tecnologías de asistencia.

### 2.9 Historial de informes con pruebas

- La lógica de `localStorage` se extrajo a `src/lib/reportHistory.ts` con claves versionadas y tolerancia a JSON inválido, almacenamiento lleno o no disponible.
- `ReportsView` conserva el mismo comportamiento y ahora delega en el helper.
- `src/lib/reportHistory.test.ts` cubre round-trip, aislamiento por proyecto, clave por defecto, JSON inválido, valor no-array, borrado selectivo y fallo de escritura.

### 2.10 Paginación de colecciones largas

- `src/hooks/usePagination.ts` encapsula el estado de página, el recorte de elementos y el reinicio al cambiar el tamaño de la colección o de la página.
- `src/components/ui/Pagination.tsx` muestra el rango visible, el total y los controles anterior/siguiente con etiquetas ARIA.
- `ClassesView` pagina de 25 en 25 y `RisksView` de 20 en 20; los filtros siguen operando sobre la colección completa antes de paginar.
- `usePagination.test.ts` cubre primera página, salto y recorte de página final, reinicio al cambiar el total y colección vacía.

### 2.11 Suite E2E de humo

- `tests/e2e/test_ui_smoke.py` abre la app real con Playwright y valida tres rutas críticas: portada + vista general, informes y comparación de snapshots, y topología con su grafo etiquetado.
- Las pruebas comprueban datos reales y estados vacíos honestos, no píxeles: la regresión visual queda como trabajo aparte.
- La suite se omite salvo que `APKG_E2E_URL` apunte a un dashboard en ejecución, así que `pytest tests/` sigue siendo rápido y offline.
- `tests/e2e/conftest.py` puede sembrar el workspace en CI (`APKG_E2E_SEED=1`): registra y analiza `examples/spring-basic` por la API pública antes de abrir el navegador.
- `.github/workflows/e2e.yaml` se ejecuta bajo demanda y semanalmente; instala Chromium, arranca API y Vite, y publica los logs si falla.
- Se ejecuta en local con `APKG_E2E_URL=http://127.0.0.1:5174 npm --prefix dashboard-ui run smoke:ui`.

### 2.12 Iconografía unificada

- Los 21 componentes que aún importaban `@heroicons/react` usan ahora `lucide-react`; la dependencia desaparece de `package.json` y `package-lock.json`.
- Las equivalencias son directas (`XMarkIcon` → `X`, `MagnifyingGlassIcon` → `Search`, `ChartBarIcon` → `BarChart3`, `ArrowPathIcon` → `Loader2` o `RotateCw` según el contexto).
- Se corrigieron referencias a iconos sin importar en `components/panels/FocusModePanel.jsx`, que habrían fallado al abrir el modo foco del grafo Cytoscape.
- El bundle total baja de 1.533,0 KB a 1.529,8 KB gzip; el dashboard clásico se renderiza con 82 iconos y 0 errores de consola.

### 2.13 Índice, metadatos y numeración en los PDF

- `render_html_to_pdf` activa `outline` y `tagged` en Chromium: el PDF incluye marcadores construidos desde los encabezados y un árbol de estructura accesible.
- El pie de página muestra el título del informe y «Página X de Y»; el encabezado queda vacío para no invadir el contenido.
- `apply_pdf_metadata` añade autor (`APKG`), asunto, palabras clave y versión mediante `pypdf`, conservando `/MarkInfo`, `/StructTreeRoot` y `/Lang` para no perder el etiquetado.
- `wrap_report_html` declara autor, descripción, palabras clave y generador también en el HTML.
- Verificado con los tres informes reales: 21 marcadores en auditoría, 70 en arquitectura y 80 en onboarding; 11/30/48 páginas y 523,3/1.040,6/1.764,4 KB.
- `tests/test_pdf_document_quality.py` cubre extracción de título, metadatos HTML y un PDF real con marcadores anidados, etiquetado y numeración.

### 2.14 Observabilidad y cancelación de jobs

- `GET /api/worker/status` añade `metrics`: profundidad y capacidad de la cola, recuento por estado, antigüedad del job pendiente más viejo y estadísticas de duración (`last`, `average`, `max`).
- Cada job expone `queue_time` (espera antes de ejecutarse) además de `elapsed`; `params` sigue fuera de la respuesta para no filtrar rutas.
- `GET /api/worker/jobs/{job_id}` consulta un job concreto y `POST /api/worker/jobs/{job_id}/cancel` cancela los que están pendientes.
- Cancelar un job de análisis actualiza el estado del proyecto a `cancelled`, conserva el `job_id` para correlación y cierra el WebSocket; el evento queda en el log de auditoría.
- Los jobs en ejecución devuelven `409` de forma honesta: corren en un hilo y no se pueden interrumpir sin matar el proceso.
- Los jobs cancelados sellan `completed_at`, dejan de bloquear la deduplicación y se recogen en la limpieza periódica.
- `tests/test_worker_observability.py` cubre métricas, duraciones, antigüedad, cancelación, deduplicación, auditoría de estado y los códigos 404/409 de la API.

### 2.15 i18n centralizado de Ajustes

- `SettingsView.tsx` ya no contiene ningún ternario `isEs`: pestañas, paneles no disponibles, tema, color de acento, tipografía e integraciones leen de `settingsView.*` en `i18n/translations.ts`.
- Se añadieron 60 claves por idioma para la vista, incluidos los textos largos que explican qué funciones no existen realmente en APKG 2.6.0.
- Se corrigió la estructura del diccionario: español usaba `kpi.*` para las métricas de cabecera mientras inglés las duplicaba en `header.*`; ambos idiomas comparten ahora `kpi.*` y las tres cadenas de estado (`lastAnalysis`, `improving`, `needsAttention`) existen en los dos.
- `i18n/translations.test.ts` verifica paridad exacta de claves, ausencia de cadenas vacías y las claves obligatorias de Ajustes.
- `SettingsView.test.tsx` renderiza la vista en español e inglés, comprueba el cambio de pestañas, el estado no disponible y el modal de integración localizado.
- Verificado en el navegador real: español e inglés sin errores de consola; el modal muestra «Conectar GitHub / Cancelar / Conectar integración» y su equivalente inglés.

### 2.16 i18n centralizado de Recomendaciones

- `AIInsightsView.tsx` pasa de 57 ternarios `isEs` a 0: encabezado, requisitos, filtros, tarjetas, vista previa, chat, avisos y etiquetas de accesibilidad leen de `aiInsights.*`.
- Las tablas `CATEGORY_LABELS_ES/EN` y `EFFORT_LABELS_ES/EN` desaparecen; las etiquetas de categoría, esfuerzo e impacto se resuelven con `t.get` y una clave por valor.
- El texto «Score:» de los títulos generados se sustituye por `aiInsights.scorePrefix`, de modo que el mismo `replace` funciona en ambos idiomas.
- Los avisos con datos interpolados (archivo y copia de seguridad) usan `t.replace` en lugar de concatenar frases en dos idiomas.
- `AIInsightsView.test.tsx` cubre render en español, filtros y razonamiento, cambio completo a inglés y envío de mensajes al asistente.
- Verificado con el proyecto real `spring-rest-full`: 10 recomendaciones, español e inglés sin errores de consola.

### 2.17 Reintentos de jobs con backoff exponencial

- `RetryPolicy` define `max_retries`, `base_delay` y `max_delay`; `delay_for` aplica backoff exponencial con techo. El valor por defecto es `max_retries=0`, de modo que ningún tipo de job cambia de comportamiento sin optar explícitamente.
- `Job` expone `attempts`, `max_retries`, `next_attempt_at` y la propiedad `retrying`; `to_dict` los publica para que `GET /api/worker/status` y `GET /api/worker/jobs/{id}` muestren el presupuesto y la espera reales.
- `WorkerManager.register_handler` acepta una política por tipo y la copia al job en `submit`. Los jobs de análisis se registran con un reintento a los 5 s (techo 15 s); las comparaciones y la evolución git, con un reintento a los 2 s (techo 10 s).
- La espera se implementa con una tarea de asyncio por job en backoff, registrada en `_retry_tasks`; `stop()` las cancela para que ningún reintento se ejecute tras el apagado.
- La cancelación es cooperativa: `JobQueue.cancel` limpia `next_attempt_at` y la tarea comprueba el estado antes de reencolar, así que un job cancelado durante el backoff no se ejecuta.
- El callback de finalización solo se invoca en estados terminales; un reintento intermedio ya no lo dispara.
- En el análisis, el handler mantiene el proyecto en `running` con `retrying=true` mientras quede presupuesto y solo marca `failed` cuando se agota; así el WebSocket no anuncia un fallo que el worker va a reintentar.
- `JobQueue.metrics()["retries"]` informa de jobs en espera (`scheduled`), intentos totales (`attempts`) y presupuestos agotados (`exhausted`).
- `tests/test_worker_retries.py` cubre backoff y techo, serialización, cancelación durante la espera, métricas, reintento hasta el éxito, agotamiento del presupuesto, ausencia de reintentos por defecto, callback único, apagado durante el backoff y la configuración real de la app (14 pruebas).

### 2.18 i18n del shell y de la página de Ajustes del workspace

- `NewTopbar.tsx` deja de mezclar español fijo con ternarios: migas de pan, selector de proyecto, búsqueda, botón de análisis, fecha del último análisis, notificaciones, cambio de idioma, cambio de tema y espacio local leen de `topbar.*`.
- La página de Ajustes del workspace (`SettingsPage.tsx`) se migra por completo a `settingsPage.*`: título, descripción, modo, ubicación, inicio de sesión, tema, idioma y etiquetas de accesibilidad de los botones.
- Se elimina el estado local `dark` duplicado: el icono y la etiqueta derivan del tema real del store, de modo que un cambio externo de tema no deja la página desincronizada.
- `NewTopbar.test.tsx` cubre el shell en español, el panel de notificaciones localizado y el cambio completo a inglés desde el botón de idioma.
- `SettingsPage.test.tsx` cubre render en español e inglés, cambio de tema y cambio de idioma desde los botones localizados.
- Verificado en el navegador real: topbar y página de Ajustes en ambos idiomas, panel de notificaciones y cambio de tema sin errores de consola.
- Los componentes `ChartsSection.jsx` y `DashboardHome.jsx` conservan ternarios porque pertenecen al dashboard clásico y se retiran con F3-4; no forman parte de las rutas premium.

### 2.19 Tipos TypeScript generados desde OpenAPI

- `apkg/server/openapi_types.py` convierte el esquema OpenAPI vivo en TypeScript: interfaces para `components.schemas`, alias para enums y un mapa `ApiOperations` con el tipo de petición y respuesta de cada operación.
- El generador resuelve `$ref`, `anyOf` con `null`, arrays, enums, objetos anidados y `additionalProperties`, y ordena esquemas y operaciones para que la salida sea determinista.
- `scripts/generate_api_types.py` regenera `dashboard-ui/src/types/api.generated.ts`; no requiere Node ni un generador externo.
- `tests/test_openapi_types.py` compara el archivo comprometido con el esquema vivo y falla con instrucciones de regeneración si hay deriva; además comprueba que el contrato de proyectos incluye `ProjectCreate`, `ProjectResponse` y las operaciones `GET/POST /api/projects`.
- `api.ts` usa `ProjectResponse` y `ProjectCreate` generados. La comprobación reveló que el frontend leía `last_analyzed`, un campo que la API nunca devolvió; la página de Informes ahora usa `last_analysis_at` real.
- Los endpoints que aún no declaran `response_model` aparecen como `unknown` en lugar de inventar una forma; la limitación queda visible en el propio contrato.
- Verificado en el navegador real: la página de Informes muestra la fecha del último análisis del proyecto `spring-rest-full` sin errores de consola.

### 2.20 Alertas de umbral sobre el modelo real

- `lib/alerts.ts` lee tres métricas del modelo persistido: puntuación global (`architecture_analysis.score.overall`), hallazgos críticos (`smell_analysis.summary.critical`, con las listas de severidad como respaldo) y ciclos del grafo (`architecture_analysis.graph.num_cycles`, con `cycleCount` y la lista de ciclos como respaldo). Si una métrica no existe, no se inventa un cero: esa alerta simplemente no se evalúa.
- Los umbrales viven en `localStorage` bajo `apkg.alertThresholds.v1`, con valores por defecto 70 / 10 / 0 y normalización a rangos válidos. `saveAlertThresholds` emite el evento `apkg:alert-thresholds`, de modo que la topbar recalcula sin recargar.
- La campana de la topbar muestra el número de alertas activas y el panel lista cada alerta con su métrica; al pulsarla se navega a la vista general, riesgos o arquitectura según corresponda. La vista vacía anterior se conserva cuando no hay alertas.
- La página de Ajustes del workspace incorpora una tarjeta «Alertas de umbral» con tres campos numéricos, etiquetas y ayudas traducidas; cada cambio se persiste de inmediato.
- `alerts.test.ts` cubre la lectura del modelo real, los respaldos, los valores ausentes, las severidades, la evaluación y el almacenamiento con normalización (10 pruebas). `NewTopbar.test.tsx` verifica las alertas visibles y `SettingsPage.test.tsx` la persistencia desde los campos.
- Verificado en el navegador real con `spring-rest-full`: puntuación 43 y 62 hallazgos críticos generan 2 alertas; al fijar la puntuación mínima en 40 queda solo la alerta de hallazgos críticos, sin errores de consola.

### 2.21 Virtualización de la tabla de Servicios

- `lib/virtualRows.ts` calcula la ventana visible (`start`, `end`, `topSpacer`, `bottomSpacer`) a partir del scroll, la altura de fila y el alto del viewport, con funciones puras y 5 pruebas (`virtualRows.test.ts`).
- `ServicesView` mantiene la vista de tarjetas y la de grafo, y solo la tabla usa ventana: el contenedor mide 520 px, inserta filas espaciadoras arriba y abajo y conserva la cabecera pegajosa.
- La tabla expone `aria-rowcount` y `aria-rowindex` para que la semántica siga siendo correcta aunque solo haya una ventana de filas en el DOM; las claves de fila combinan categoría, nombre e índice para evitar duplicados.
- Al cambiar la búsqueda se reinicia el scroll y la ventana, de modo que el filtro no deja al usuario en una posición vacía.
- Verificado con `spring-rest-full`: 27 filas reales, 22 en el DOM, `aria-rowcount=28`, la ventana se desplaza al hacer scroll y el filtro reinicia el scroll; 0 errores de consola.
- Resultado: 17 archivos / 74 pruebas, build correcto y bundle 1.534,0 KB total / 204,7 KB máximo.

### 2.22 Recomendaciones con esfuerzo, impacto y evidencia

- `lib/recommendations.ts` normaliza las dos fuentes reales del modelo: `analysis_report.recommendations` (esfuerzo, impacto, ROI, pasos y métricas antes/después explícitos) y `architecture_analysis.insights` (prioridad, confianza y evidencia).
- Cuando una fuente no aporta esfuerzo o impacto, el campo queda en `null` y la interfaz no lo inventa: las insights muestran prioridad y evidencia, no una estimación falsa.
- La vista muestra métricas del modelo (`metrics_before`/`metrics_after_expected`), pasos de acción con resultado esperado, entidades afectadas, confianza y evidencia; las etiquetas de métrica se traducen por clave.
- Deduplica por título entre ambas fuentes y ordena primero las recomendaciones estructuradas, luego por ROI y prioridad.
- Verificado con `spring-rest-full`: 13 recomendaciones reales (3 estructuradas + 10 insights), pasos y métricas visibles al expandir, 0 errores de consola.
- `recommendations.test.ts` cubre ambas fuentes, la ausencia de esfuerzo/impacto, la deduplicación, el respaldo de riesgos y el formateo de claves (5 pruebas); `AIInsightsView.test.tsx` verifica render en español e inglés.

### 2.23 Tendencias por dimensión y por capa

- `WorkspaceManager.save_snapshot_to_db` persiste un bloque `layers` por snapshot con `entities`, `smells` (olores de arquitectura de `architecture_analysis.smells.detected`), `code_smells` y `critical` (de `smell_analysis.smells`). Los snapshots antiguos no lo tienen y se tratan como opcionales.
- `get_snapshot_timeline(dimensions=True)` devuelve las puntuaciones de dimensión y el bloque `layers` ya parseado; la consulta sin dimensiones no paga el coste de leer `summary_json`.
- `lib/trends.ts` construye las series de dimensión y de capa solo con datos reales: los snapshots sin dimensiones se omiten en lugar de dibujarse como cero, y las capas usan únicamente snapshots con el desglose actual (`code_smells`) para no mezclar semánticas antiguas en un delta engañoso.
- `DimensionTrends` muestra una gráfica de líneas por dimensión y una tabla por capa con olores de arquitectura, olores de código y críticos, con deltas solo cuando hay dos puntos comparables; sin datos muestra un estado vacío honesto.
- Verificado con `spring-basic-audit`: 6 snapshots, 4 con desglose, la tabla muestra controladores con 1 olor de arquitectura, 11 olores de código y 10 críticos; `spring-rest-full` (un snapshot) muestra ambos estados vacíos; 0 errores de consola.
- `trends.test.ts` cubre orden, omisión de dimensiones ausentes, series por capa, separación de olores y deltas (6 pruebas); `tests/test_workspace_snapshots.py` añade 2 pruebas del bloque de capas.

### 2.24 i18n de Servicios y Línea de tiempo

- `ServicesView` ya no contiene etiquetas en español: categorías, estereotipos, niveles de riesgo, cabeceras de tabla, modos de vista, estados vacíos y secciones del panel lateral se resuelven con `t.get` sobre `servicesView.*`.
- `TimelineView` usa `timelineView.*` para cabecera, pestañas, comparación de análisis, cronología, comparación de ramas, delta de métricas y recomendación de fusión; `buildTimelineVersions` acepta etiquetas localizadas y conserva los valores por defecto en español para no romper consumidores existentes.
- El filtro de Servicios busca también por la categoría traducida, y las etiquetas de riesgo se comparten entre tarjetas, tabla y panel lateral.
- `ServicesView.test.tsx` (nuevo) cubre cuadrícula, tabla, búsqueda, grafo y traducción completa al inglés; `TimelineView.test.tsx` añade la vista en inglés y `timeline.test.ts` verifica las etiquetas localizadas.
- Verificado en el navegador real: `spring-rest-full` (27 componentes) y `spring-basic-audit` (6 snapshots) en español e inglés, con 0 errores de consola.
- Resultado: 18 archivos / 81 pruebas, build correcto y bundle 1.539,1 KB total / 204,7 KB máximo.

### 2.25 i18n del shell de navegación y layout

- `NewSidebar` traduce los cinco grupos de navegación (`sidebar.navGroups.*`), la etiqueta del espacio de trabajo, el estado de conexión (`APKG Core conectado`/`sin conexión`, `En línea`, `Bundle offline`) y el nombre accesible de la navegación; también se añadió `sidebar.compare`, que faltaba y dejaba el elemento «Comparar» en español.
- `MainLayout` traduce el enlace de salto al contenido, el título del panel de entidad y el botón de cierre de la navegación móvil (`layout.*`).
- `NewSidebar.test.tsx` (nuevo) cubre español, inglés y el modo estático, incluyendo que no se consulta la salud de la API en modo bundle.
- Verificado en el navegador real: el shell completo cambia a inglés (incluido «Skip to content», «Project workspace», «Quality», «Delivery», «System», «Online») y vuelve a español sin cadenas residuales ni errores de consola.
- Resultado: 19 archivos / 84 pruebas, build correcto y bundle 1.539,4 KB total / 204,7 KB máximo.

### 2.26 Smoke E2E de exportaciones y PDFs

- `tests/e2e/test_ui_smoke.py` añade cuatro pruebas reales sobre el servidor en marcha:
  - la página de exportación ofrece los siete formatos existentes (tres PDF, JSON, CSV, Markdown y HTML);
  - las exportaciones de cliente descargan contenido verificable: JSON con `_exported_at` y `project_name`, CSV con la cabecera `--- METADATA ---`, Markdown con el título del informe y HTML autocontenido con `<!DOCTYPE html>`;
  - los tres informes PDF (`audit`, `onboarding`, `technical`) se solicitan a `POST /api/projects/{id}/export` a través del proxy de Vite y se validan por `content-type`, bytes mágicos `%PDF-` y tamaño mínimo;
  - la descarga de un PDF desde la propia tarjeta de la UI produce un archivo válido.
- Las pruebas usan el mismo origen que la UI, por lo que no requieren una URL de API adicional; respetan `APKG_E2E_TOKEN`/`APKG_API_TOKEN` si el despliegue activa el token bearer.
- Resultado: 7 pruebas E2E correctas en local, 0 errores de consola, sin cambios en el bundle.

### 2.27 Contrato del modelo estático y de la API viva

- `docs/design/14_MODEL_AND_API_CONTRACT.md` documenta los dos modos de ejecución (estático y API viva), el orden real de detección en `staticMode.ts`, los tres módulos de `src/generated/`, el comportamiento de `prebuild` con y sin `APKG_MODEL_PATH` y el comando de restauración de la muestra versionada.
- Incluye el flujo completo para construir un artefacto estático, las variables `VITE_APKG_FORCE_API`, `VITE_API_URL` y `VITE_APKG_API_TOKEN`, y la comprobación `smoke:api`.
- Documenta el generador Python de `api.generated.ts`, la prueba de deriva, las limitaciones honestas (`unknown` sin `response_model`) y la extensión `Project = ProjectResponse & { language?: string }`, explicando por qué `language` sigue siendo opcional.
- Cierra M-04/F0-7 sin cambiar código de producción: la documentación describe el comportamiento existente y evita que futuros cambios vuelvan a anular archivos generados a mano.

### 2.28 ADR de arquitectura

- Se crea `docs/design/adr/` con seis decisiones de mantenimiento a largo plazo: renderizador PDF moderno con fallback, persistencia local SQLite con PostgreSQL opcional, tipos generados desde OpenAPI, diccionario i18n central, stack de grafos con alcance acotado y reintentos de jobs con backoff cancelable.
- Cada ADR documenta contexto, decisión, consecuencias y alternativas descartadas; el índice explica cómo añadir uno nuevo y cómo sustituir una decisión sin reescribir el historial.
- El ADR de grafos es honesto sobre el estado actual: React Flow es la opción por defecto, Cytoscape queda acotado al vecindario de servicio, Mermaid a diagramas exportables y vis-network solo al dashboard legacy; la consolidación total sigue pendiente en F3-4/M-06.

### 2.29 Cabeceras de seguridad en la API

- `apkg/server/app.py` añade un middleware HTTP que aplica `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer` y `Permissions-Policy: camera=(), microphone=(), geolocation=()` a **todas** las respuestas.
- El middleware se registra por fuera de CORS y del token bearer, por lo que las respuestas `401`, los `404` y los preflight `OPTIONS` también llevan las cabeceras. Se usa `setdefault` para no sobrescribir valores definidos por una ruta.
- No se añaden CSP ni HSTS: el dashboard se sirve desde Vite/Electron y HTTP local, y una CSP incorrecta rompería el desarrollo sin proteger nada en ese contexto. Queda anotado en `11_FULL_APP_ANALYSIS.md`.
- `tests/test_security_headers.py` (nuevo) cubre respuesta correcta, `401` con token, `404` y preflight CORS. Verificado en la API en marcha tras reiniciar: las cuatro cabeceras aparecen en `GET /api/health`.

### 2.30 Guía de contribución de frontend, API y E2E

- `CONTRIBUTING.md` deja de ser una guía solo de backend y documenta el setup completo: API con uvicorn, frontend con Vite, `VITE_APKG_FORCE_API`, variables de entorno y enlace al contrato del modelo.
- Añade comandos reales para pruebas de frontend (`npm test`), build, presupuesto de bundle (1.650 KB total / 240 KB por chunk), restauración de `src/generated/*`, Playwright E2E con `APKG_E2E_URL` y los tres PDF.
- Explica el flujo de tipos OpenAPI (`python scripts/generate_api_types.py` y prueba de deriva), las reglas de i18n (mismas claves, sin cadenas vacías, `kpi.*`) y las expectativas de accesibilidad (rol/etiqueta/teclado, tablas virtualizadas).
- Actualiza el layout del repositorio y la checklist de revisión para que un cambio de ruta crítica, modelo o cadena no se cierre sin sus pruebas correspondientes.

### 2.31 i18n de Topología

- `TopologyView` deja de tener cadenas en español: cabecera, pestañas (Sistema/Capas/Componentes), etiquetas accesibles de pestañas y grafo, contadores de nodos y relaciones, KPIs, panel de detalle y botón de riesgos se resuelven con `t.get` sobre `topologyView.*`.
- `TopologyNode` abandona los campos de presentación (`tech`, `requests`, `latency`) y guarda datos reales (`techKey`, `loc`, `methodCount`); la etiqueta de tipo y las cifras se traducen en el componente y en el panel, de modo que un cambio de idioma no reconstruye el grafo.
- Los nodos del sistema usan el mismo vocabulario que la vista por capas (`controller`, `service`, `repository`, `dto`, `event`, `config`, `mapper`), lo que elimina etiquetas ambiguas como «API» o «Datos» para un controlador o un repositorio.
- Se retiraron las claves `topologyView.*` que no consumía ningún componente (`autoSync`, `static`, `healthIndex`, `noDependencies`, `inspectSmells`, `types.api`, `types.data`) para que el diccionario no acumule texto muerto.
- `TopologyView.test.tsx` (nuevo) cubre cabecera, pestañas y totales reales en español, el cambio de pestaña con el grafo poblado y la traducción completa al inglés.
- Verificado en el navegador real con `spring-rest-full`: 27 nodos, 6 relaciones, 146 métodos y 959 LOC en ambos idiomas, panel de detalle de `OrderService` con «121 LOC / 7 métodos» y «LINES OF CODE / METHODS» en inglés; 0 errores de consola.
- Resultado: 20 archivos / 87 pruebas, build correcto y bundle 1.539,8 KB total / 204,7 KB máximo.

### 2.32 Exportación SVG/PNG unificada de diagramas

- `src/lib/diagramExport.ts` centraliza la exportación: serialización de SVG con dimensiones explícitas, descarga por blob, rasterizado a PNG con fondo según el tema, medición de nodos de React Flow, cálculo de límites con padding y rasterizado del DOM con `html-to-image`.
- `DiagramExportControls` sustituye los botones duplicados de Mermaid: muestra solo los formatos disponibles, deshabilita el resto con un motivo honesto, bloquea el botón mientras exporta y muestra `role="alert"` si la exportación falla. Todas las cadenas viven en `diagramExport.*` (es/en).
- `MermaidRenderer` usa SVG para vector y `html-to-image` para PNG: los labels de Mermaid viven en `<foreignObject>` y el rasterizado directo del SVG fallaba en Chromium, así que ahora el PNG se genera desde el nodo renderizado y se verificó un archivo real de 91 KB.
- `TopologyView` y `ServicesView` exportan el grafo completo de React Flow como PNG calculando los límites reales de los nodos (`topology-system.png`, `services-graph.png`), sin recortar nodos fuera del viewport. El botón SVG queda deshabilitado con el motivo visible porque React Flow renderiza HTML, no vectores.
- `diagramExport.test.ts` (13 pruebas) cubre nombres de archivo, serialización, viewBox, descarga por blob, fallo de `fetch`, medición y límites de React Flow, grafo sin medir y fondo por tema; `DiagramExportControls.test.tsx` (5 pruebas) cubre es/en, formato no disponible, error localizado y reintento correcto.
- Verificado en el navegador real: SVG de Mermaid descargado, PNG de Mermaid de 91 KB, PNG de Topología (`topology-system.png`) y PNG de Servicios (`services-graph.png`), sin alertas de error ni errores de consola.
- Resultado: 22 archivos / 105 pruebas, build correcto y bundle 1.545,9 KB total / 204,6 KB máximo.

### 2.33 Navegación por teclado en los grafos

- React Flow ya marcaba los nodos como `role="button"` y `tabIndex=0`, pero Enter y Espacio no activaban nada. `TopologyView` escucha el teclado en el contenedor del grafo, localiza el nodo enfocado por su `data-id` y abre su panel de detalle; Escape lo cierra.
- `ServicesView` hace lo mismo y navega al detalle real del servicio con Enter o Espacio, reutilizando la misma ruta que el clic.
- El manejador vive en el contenedor (no en cada nodo) para no duplicar listeners ni añadir paradas de tabulación extra; los eventos burbujean desde el nodo enfocado.
- `TopologyView.test.tsx` añade una prueba de Enter/Escape y `ServicesView.test.tsx` verifica que Enter abre el detalle; ambas usan nodos con `data-id` en el mock de React Flow.
- Verificado en el navegador real: Enter sobre `AdminController` abre su panel, Escape lo cierra y Enter en Servicios navega a `#/.../services/AdminController`.
- Resultado: 22 archivos / 107 pruebas, sin cambios de bundle.

### 2.34 Retirada del dashboard clásico y de la hoja de estilos legacy

- Se eliminaron `LegacyDashboard.jsx`, `ArchitectureSection.jsx`, `ChartsSection.jsx`, `DashboardHome.jsx`, `DependencyGraph.jsx`, `EnhancedDependencyGraph.jsx` y `charts/CytoscapeGraph.tsx`: siete componentes que solo se importaban entre sí desde la ruta clásica.
- `App.jsx` ya no carga el dashboard en diferido; `/legacy/*` y `/classic/*` redirigen a `/` para que los marcadores antiguos sigan funcionando sin renderizar código muerto.
- `styles-legacy.css` se retiró tras comprobar que ninguna vista alcanzable usa sus clases ni sus variables `--apkg-*`, `--gradient-*` o `--idle`, y que `styles.css` ya define la base (`html`, `body`, Tailwind y tokens). El CSS de la aplicación pasó de 132,4 KB a 99,6 KB (21,9 → 17,2 KB gzip).
- `check-bundle.mjs` baja el presupuesto a 1.450 KB total y 200 KB por chunk para bloquear regresiones ahora que el chunk legacy desapareció; el bundle queda en 1.332,6 KB y 156,6 KB máximo.
- La prueba E2E `test_legacy_dashboard_routes_redirect_to_the_workspace` verifica que `/legacy` y `/classic` acaban en el espacio de trabajo y que el texto «dashboard clásico» ya no aparece.
- Verificado en el navegador real: Vista general, Topología, Servicios, Riesgos, Línea de tiempo, Informes y Ajustes conservan fondo, tipografía y tarjetas tras retirar la hoja.
- Resultado: 22 archivos / 107 pruebas, 8 pruebas E2E y build correcto.

### 2.35 i18n del shell global y de las páginas de proyectos e informes

- `WorkspaceLayout` (el shell de Inicio, Proyectos, Informes, Integraciones y Ajustes) tenía la navegación, el menú de cuenta, el botón de tema y el pie fijos en español. Ahora usa `workspaceLayout.*` y acepta `labelKey` en `GLOBAL_TABS`, con nombres accesibles traducidos para las dos navegaciones (escritorio y móvil).
- `ProjectsPage` estaba completamente en inglés aunque el idioma por defecto es español. Se tradujo con `projectsPage.*`, incluidos los contadores singular/plural (`1 proyecto` / `N proyectos`) y el fallback de idioma del proyecto.
- `ReportsPage` también estaba en inglés. Usa `reportsPage.*` y conserva las métricas reales de `portfolio-summary`; cuando la puntuación media es `null` sigue mostrando `—` en vez de inventar un valor.
- Se añadió un estado vacío honesto a `ProjectsPage`, distinguiendo «todavía no hay proyectos» de «ningún proyecto coincide con la búsqueda», algo que antes dejaba una rejilla vacía sin explicación.
- `WorkspaceApp` traduce sus dos pantallas de carga (`workspace.preparing` y `workspace.loading`).
- `WorkspaceLayout.test.tsx`, `ProjectsPage.test.tsx` y `ReportsPage.test.tsx` cubren es/en, el estado vacío y las métricas reales con `api` simulado.
- Verificado en el navegador real: en español la navegación muestra «Inicio/Proyectos/Informes/Integraciones/Ajustes» y en inglés «Home/Projects/Reports/Integrations/Settings», con encabezados y pie coherentes.
- Resultado: 25 archivos / 116 pruebas correctas.

### 2.36 i18n del hub de proyectos y del estado de error compartido

- `ProjectHub` era la última gran página de entrada todavía fija en español. Ahora usa `projectHub.*` para el héroe, el panel de estado, las métricas, el buscador, las tarjetas de proyecto, los pasos «Analiza/Comprende/Documenta», el diálogo de importación y sus mensajes de error.
- El texto de confirmación al borrar un proyecto (`confirm()`) también se tradujo, de modo que no queda ninguna cadena en español incrustada en el componente.
- `ErrorState` de `components/premium` tenía dos cadenas fijas («No se pudo cargar la información» y «Reintentar»). Ahora usa `projectHub.loadError` y `projectHub.retry` como valores por defecto, respetando los `title` que pasan las vistas.
- `ProjectHub.test.tsx` cubre el héroe, el panel de estado, las tarjetas y el estado vacío en español, además del mismo hub en inglés, con `api.getProjects` simulado.
- Verificado en el navegador real: en español el hub muestra «Comprende el sistema / antes de cambiarlo» y «Estado del workspace»; en inglés, «Understand the system / before changing it» y «Workspace status», con las tarjetas y el estado vacío coherentes.
- Resultado: 26 archivos / 119 pruebas correctas; bundle 1.335,1 KB gzip total y 156,6 KB de chunk máximo.

### 2.37 i18n de la vista de integraciones

- `IntegrationsView` era una de las dos vistas activas con todo el texto fijo en español. Ahora usa `integrationsView.*` para el encabezado, el aviso de modo estático, el panel de capacidades, las tarjetas de credenciales, los estados «Conectado/No configurado» y el pie explicativo.
- Las descripciones de GitHub, GitLab, Slack y webhooks se movieron al diccionario central; los nombres y detalles de analizadores y renderizadores siguen viniendo tal cual de `GET /api/capabilities`, sin inventar disponibilidad.
- La etiqueta del renderizador PDF se traduce (`PDF: moderno` / `PDF: modern`) manteniendo el valor real que reporta la API.
- `IntegrationsView.test.tsx` cubre es/en con `getIntegrations` y `getCapabilities` simulados, incluyendo los estados disponible/no disponible.
- Verificado en el navegador real: `#/integrations` muestra «Integraciones / Solo credenciales» en español y «Integrations / Credentials only» en inglés, con capacidades y credenciales reales.
- Resultado: 27 archivos / 121 pruebas correctas; bundle 1.336,6 KB gzip total y 156,6 KB de chunk máximo.

### 2.38 i18n del detalle de servicio y retirada de métricas inventadas

- `ServiceDetailPage` era la última página de detalle con texto fijo y, además, con datos inventados: una insignia «HEALTHY», un párrafo de «AI ARCHITECTURE INSIGHTS» con cifras ficticias, una complejidad por defecto de 8, complejidad y líneas de código pseudoaleatorias cuando faltaban, y un generador de código Java de ejemplo presentado como implementación real.
- Toda la interfaz usa ahora `serviceDetail.*` en español e inglés: encabezado, métricas, resumen, grafo de vecinos, mapa de complejidad, detalle del método y los dos modales.
- Los valores salen del modelo: `complexity.cyclomatic_complexity`, `source_span` para las líneas, `visibility`, `coupling_metrics`, `cohesion_metrics`, `method_summary` y `summary/responsibility`. Cuando un dato no existe se muestra «—» o un texto honesto, nunca una cifra inventada.
- El panel «AI Insights» se sustituyó por «Resumen del servicio» con la descripción, responsabilidad, fan-in/fan-out, cohesión e intención dominante reales. El bloque de código generado se reemplazó por una nota que explica que el modelo no embebe el código fuente y muestra el rango de líneas.
- `ServiceDetailPage.test.tsx` cubre es/en y comprueba que solo aparecen valores reales del modelo.
- Verificado en el navegador real con `AdminController`: en español muestra «Métodos / Dependencias de salida / Complejidad» y «Resumen del servicio»; en inglés, «Methods / Outbound deps / Complexity» y «Service overview», sin la insignia ni el panel de IA ficticios.

### 2.39 i18n del shell del snapshot

- `ProjectDashboard` conserva las pestañas y vistas, pero su estado de carga y los fallbacks de nombre y raíz del proyecto ya no están fijos en español.
- Usa `projectDashboard.*` (`loadingAnalysis`, `projectFallback`, `projectRoot`) en el aviso `sr-only` y en la entidad de proyecto que alimenta el panel de detalle.
- `ProjectDashboard.test.tsx` verifica el anuncio de carga en ambos idiomas.
- Resultado acumulado: 29 archivos / 125 pruebas correctas; bundle 1.336,8 KB gzip total y 156,6 KB de chunk máximo.

### 2.40 i18n del panel de panorama y de sus widgets

- `OverviewDashboard` era la vista principal que aún mezclaba español fijo con datos reales: hero del proyecto, puntuación global, metadatos, aviso de Semgrep y encabezado del mapa del sistema.
- Todo el panel usa ahora `overviewView.*` en español e inglés, incluida la banda de puntuación (`Sólida`, `Moderada`, `En riesgo`, `Crítica`, `Sin puntuación`) y el botón de revisión de riesgos.
- Se localizaron los widgets que alimentan el panel: `KPICardsSection`, `QuickInsights`, `RiskAlertFeed`, `HealthGauge`, `AssetsDonut`, `ComplianceBars`, `TrendsChart`, `AnalysisTimeline` y `TopologyCard`, además de las etiquetas de `SeverityBadge` y el panel de entrega `ExportReportPanel`.
- `TopologyCard` recibe el traductor en la construcción del grafo para que las etiquetas de tipo (`API / Controller`, `Service`, `Data / Repository`, `DTO`), el contador de nodos y conexiones, el detalle del nodo y la leyenda sean coherentes en ambos idiomas.
- `badge.tsx` deja de tener etiquetas en español en una constante de módulo: guarda claves `severity.*` y las resuelve con el hook, de modo que cualquier insignia de severidad cambia con el idioma.
- `ExportReportPanel` elimina los fallbacks duplicados y usa las claves `exportReportPanel.*` y `exportView.*` ya existentes; se añadió `pdfHint` para explicar que el PDF agrupa los tres informes.
- `OverviewDashboard.test.tsx` cubre el hero y los metadatos en es/en, el aviso condicional de Semgrep y la presencia de los diez bloques del panel, con los hijos pesados simulados.
- Verificado con `vitest`, `vite build` y `check-bundle`; el panel se comprobó en el navegador real en ambos idiomas.

### 2.41 i18n de clases, riesgos y paginación compartida

- `ClassesView` y `RisksView` dejan de mezclar español fijo con datos reales: encabezados, filtros, columnas, insignias, estados vacíos y errores usan `classesView.*` y `risksView.*` en español e inglés.
- El componente compartido `Pagination` pasa a resolver `pagination.*`, de modo que todas las tablas paginadas cambian de idioma a la vez y dejan de mostrar «Anterior / Siguiente» fijos.
- `ClassesView.test.tsx` y `RisksView.test.tsx` cubren los dos idiomas, la tabla con datos reales y el estado vacío honesto.

### 2.42 i18n de la vista de arquitectura

- `ArchitectureView` traduce el hero, la puntuación, las dimensiones, los smells, las dependencias y los estados vacíos con `architectureView.*`.
- Los valores siguen saliendo del `architecture_analysis` real; la vista no rellena dimensiones ni métricas ausentes.
- `ArchitectureView.test.tsx` verifica es/en y la presencia de los bloques principales.

### 2.43 i18n de cumplimiento y media solo de dimensiones presentes

- `ComplianceView` usa `complianceView.*` para el encabezado, la preparación, las dimensiones, los controles y los estados vacíos.
- La preparación se calcula promediando únicamente las dimensiones que existen en `architecture_score.dimensions`; las ausentes ya no cuentan como cero, evitando una puntuación artificialmente baja.
- `ComplianceView.test.tsx` cubre es/en y comprueba que una dimensión ausente no rebaja la media.

### 2.44 i18n de la comparación de versiones

- `CompareView` traduce por completo el modo de ramas git y el modo de snapshots: encabezado, pestañas, selectores, botones, insignias de mejora/regresión, gráfico de deltas, tabla por dimensión, estados vacíos y banners de error, con `compareView.*` en español e inglés.
- Las etiquetas de snapshot usan el idioma activo y un formato honesto (`fecha · puntuación/100 (grado)`); cuando no hay dos snapshots se explica que hace falta un análisis nuevo en lugar de inventar una comparación.
- `CompareView.test.tsx` monta la vista bajo `/project/:projectId` para que `useParams` reciba el proyecto, y cubre el formulario git en español y el estado de snapshots insuficientes en inglés.

### 2.45 i18n de las vistas internas restantes

- `ApplicationsView`, `InfrastructureView`, `ExportView`, `ReportsView` y `ArchitectureExplorerView` dejan de tener texto fijo en español y usan `applicationsView.*`, `infrastructureView.*`, `exportView.*`, `reportsView.*` y `architectureExplorerView.*` en ambos idiomas.
- `ApplicationsView` resuelve nombres y tecnologías de capa desde el diccionario, singulariza entidades y hallazgos y conserva los datos reales del modelo.
- `InfrastructureView` reutiliza las claves existentes del stack, mantiene el aviso de ausencia de telemetría y no inventa métricas de ejecución.
- `ExportView` traduce los siete formatos reales, el aviso de los PDF y el error de exportación; los nombres de archivo siguen siendo estables y en inglés técnico.
- `ReportsView` traduce el historial local, la tabla, el modal de plantillas y su vista previa; el contenido de cada plantilla sale del diccionario y el historial sigue persistiendo en `localStorage`.
- `ArchitectureExplorerView` traduce las pestañas C4, tipos de nodo, métricas, controles de zoom, relaciones, exportación y los diagramas locales; las etiquetas de tipo y los reemplazos de Mermaid/PlantUML se resuelven con el idioma activo.
- Se eliminó un bloque `reportsView` duplicado que sombreaba las claves nuevas y se añadieron variantes singulares para hallazgos y elementos hijos.
- Nuevas pruebas: `ApplicationsView.test.tsx`, `InfrastructureView.test.tsx`, `ExportView.test.tsx`, `ReportsView.test.tsx` y `ArchitectureExplorerView.test.tsx` cubren es/en, datos reales y estados vacíos.

### 2.46 cartera comparativa entre proyectos

- Nuevo `GET /api/portfolio` con `response_model`: devuelve por proyecto las métricas del snapshot más reciente (puntuación, grado, clases, endpoints y hallazgos), el número de snapshots, si existe modelo y la tendencia frente al snapshot anterior (`score_delta`, `smells_delta`, `classes_delta`, `endpoints_delta`).
- Los totales de la cartera suman proyectos, proyectos analizados, snapshots, clases, endpoints y hallazgos, y calculan la puntuación media solo con proyectos que tienen puntuación real.
- `WorkspaceManager.count_snapshots` cuenta los snapshots por proyecto sin cargar sus filas.
- Nueva página `PortfolioPage` en `/portfolio` y pestaña «Cartera» en la navegación global. Usa `portfolioPage.*` en es/en, muestra estados de carga, error y vacío honestos, formatea fechas según el idioma y abre cada proyecto en su panel.
- En modo estático la página usa los proyectos embebidos y avisa de que la cartera completa requiere la API local; no inventa histórico ni tendencias.
- El cliente tipado `api.getPortfolio()` consume el tipo generado desde OpenAPI (`PortfolioResponse`).
- Pruebas: `PortfolioPage.test.tsx` cubre es/en, totales, tendencias, estado vacío y error; `test_snapshot_api.py` cubre cartera vacía, totales y tendencia real. `WorkspaceLayout.test.tsx` verifica la nueva pestaña en ambos idiomas.
- Verificado en el navegador con los dos proyectos reales del workspace (`spring-basic-audit` y `spring-rest-full`) en español e inglés.

### 2.47 retención de snapshots y baseline

- Migración de esquema v3: `snapshots.is_baseline` y `projects.keep_snapshots`. La migración SQLite comprueba las columnas existentes para poder aplicarse sobre bases parcialmente migradas sin duplicarlas.
- `keep_snapshots=0` conserva todo el historial; un valor mayor poda automáticamente los snapshots antiguos después de cada análisis. El snapshot marcado como baseline y los más recientes nunca se eliminan.
- `WorkspaceManager` incorpora `update_project_retention`, `set_baseline`, `clear_baseline`, `prune_snapshots` y `enforce_retention`.
- Nuevos endpoints: `PUT /api/projects/{id}/retention`, `POST /api/projects/{id}/snapshots/prune`, `POST`/`DELETE /api/projects/{id}/snapshots/{snapshot_id}/baseline`, todos con validación y respuesta tipada.
- `SettingsPage` añade la sección «Retención de snapshots» con el valor por proyecto, guardado de la política y aplicación inmediata; los estados de guardado y error están localizados y son accesibles.
- `CompareView` muestra el baseline en las etiquetas de snapshot y permite marcarlo o quitarlo desde el modo snapshots.
- Pruebas: poda manual con baseline protegido, poda automática tras análisis, rechazo de poda sin política, guardado de retención en la interfaz y marcado de baseline en la comparación.
- Verificado con `pytest`, `vitest`, `vite build` y `check-bundle`; los endpoints se probaron contra la API local real sin borrar snapshots del usuario.

### 2.48 historial de informes persistido en el servidor

- Migración de esquema v4 con la tabla `report_history` (proyecto, tipo, nombre de archivo, tamaño y fecha) e índice por proyecto y fecha.
- Cada exportación de PDF registra su metadato sin cambiar el contrato existente de `POST /api/projects/{id}/export`.
- Nuevos endpoints: `GET /api/reports` (con filtro opcional por proyecto), `DELETE /api/reports/{id}` y `GET /api/projects/{id}/export/{type}`, que descarga el último PDF generado sin duplicar el historial.
- `WorkspaceManager` incorpora `add_report_record`, `list_reports` y `delete_report`.
- `ReportsPage` muestra la sección «Informes generados» con nombre de proyecto, tipo, fecha, tamaño y acciones de descarga y borrado del registro; los estados vacío, carga, éxito y error están localizados en es/en y son accesibles.
- El borrado elimina solo el registro de historial; el archivo PDF permanece en el workspace para no destruir evidencia del usuario.
- Pruebas: orden del historial, borrado de registros, registro automático al exportar, descarga sin duplicar historial, 404 honesto sin PDF, listado y acciones de la interfaz en ambos idiomas.
- Verificado con `pytest -q` (1.137 correctas, 13 omitidas), `vitest` (166 correctas), `vite build` y `check-bundle`.

### 2.49 informes programados con ejecución local

- Migración de esquema v5 con la tabla `report_schedules` (proyecto, tipo, intervalo, estado, última ejecución, último resultado y próxima ejecución).
- `WorkspaceManager` incorpora CRUD de programaciones, cálculo de vencimientos y marcado de ejecución con éxito o error.
- `apkg/server/report_scheduler.py` genera el PDF real, lo registra en `report_history` y actualiza la programación; un hilo daemon arranca con la aplicación y se puede desactivar con `APKG_REPORT_SCHEDULER=off` o bajo pruebas.
- Nuevos endpoints `GET`/`POST /api/report-schedules`, `PATCH`/`DELETE /api/report-schedules/{id}` y `POST /api/report-schedules/{id}/run` con validación y respuesta tipada.
- `ReportsPage` añade el formulario de programación (proyecto, tipo e intervalo) y la lista con próxima ejecución, último estado, pausa/reanudación, ejecución inmediata y borrado; todos los textos están en es/en.
- La entrega es local-first: el informe queda en el workspace y en el historial; no se configura SMTP ni ningún servicio externo.
- Pruebas: 8 casos de programaciones (creación, listado, pausa, ejecución, error, borrado y vencimiento) más las pruebas de historial, contrato OpenAPI y API.
- Verificado con `pytest -q` (1.145 correctas, 13 omitidas), `vitest` (44 archivos / 186 correctas), `vite build` y `check-bundle`.

### 2.50 galería visual determinista y baselines de capturas

- `dashboard-ui/visual-gallery.html` es una entrada de Vite solo para desarrollo; no se incluye en el build de producción.
- `src/dev/VisualGallery.tsx` reúne primitivas reales con datos estáticos: acciones, KPI, severidades, tabla, paginación, formulario, notificaciones y metadatos del proyecto.
- Tema oscuro fijo, locale `es`, `prefers-reduced-motion` y CSS de animaciones congeladas para que la captura sea reproducible.
- `tests/e2e/test_visual_regression.py` captura 8 secciones y las compara con `tests/e2e/visual_baseline/{windows,macos,linux}/`; la tolerancia se ajusta con `APKG_VISUAL_THRESHOLD` y las baselines se regeneran con `APKG_VISUAL_UPDATE=1`.
- Si falta la baseline de una plataforma, la prueba se omite con la orden exacta para generarla; así CI no falla por diferencias de rasterización de fuentes.
- `ToastCard` se exporta para capturar las notificaciones como contenido estático, sin el viewport fijo que se solaparía con otras secciones.
- Verificado con 8 capturas correctas, `vitest` (44 archivos / 187 correctas), `vite build` (sin `visual-gallery.html` en `dist`), `check-bundle` y `pytest -q` (1.145 correctas, 21 omitidas).

### 2.51 densidad móvil de tablas, acciones y formularios

- La cartera renderiza tarjetas compactas por proyecto por debajo de `md` (puntuación, tendencia, snapshots, hallazgos y acción de apertura) y conserva la tabla real en `md+`; ya no hay scroll horizontal a 320 px.
- Servicios prioriza `Nombre` y `Riesgo estático`, y oculta `Tipo`, `Métodos`, `Dependencias` y `LOC` hasta que hay ancho suficiente.
- Informes mantiene nombre y formato, oculta fecha y tamaño según el breakpoint y deja las acciones como iconos con nombre accesible.
- Las tarjetas de métricas y el resumen de proyecto apilan su contenido y reducen padding en pantallas estrechas.
- Las guardas responsive de `styles.css` dejan de usar `!important` por encima de 640 px, de modo que `sm:`/`md:`/`lg:` recuperan el control; solo se colapsan rejillas de 12 columnas y de cuatro columnas en teléfonos.
- `tests/e2e/test_mobile_density.py` verifica a 320 px que no hay desbordamiento horizontal, que la cartera usa tarjetas, que servicios conserva identidad y riesgo y que el formulario de programación cabe en el viewport.
- Verificado con `vitest` (44 archivos / 187 correctas), `vite build`, `check-bundle` y `pytest tests/e2e/test_mobile_density.py` (3 correctas con la URL local).

### 2.52 auditoría de movimiento y reduced motion

- `App.jsx` envuelve la aplicación en `MotionConfig reducedMotion="user"`: con la preferencia activa, Framer Motion detiene transformaciones y cambios de layout y conserva los fundidos de opacidad.
- El reset global de `styles.css` ya reducía animaciones y transiciones a 0,001 ms, forzaba una iteración y desactivaba el scroll suave; ahora está documentado junto con las duraciones (150/200/300 ms) y el easing.
- Se elimina `src/lib/animations.ts`, un módulo sin importadores con pulsos, spinners y skeletons infinitos y colores fuera de tokens.
- No quedan animaciones infinitas decorativas: solo indicadores de carga, que el reset detiene bajo la preferencia.
- Verificado con `vitest` (44 archivos / 188 correctas), `vite build`, `check-bundle` y revisión en el navegador.

### 2.53 analizadores TypeScript/JavaScript y capacidades honestas

- Se registra `TypeScriptParser` para TypeScript (`.ts`, `.tsx`, `.mts`, `.cts`) y JavaScript (`.js`, `.jsx`, `.mjs`, `.cjs`); antes el parser existía pero no estaba expuesto en `LanguageRegistry`.
- El detector reconoce las mismas extensiones, así que un proyecto solo con `.tsx` se detecta como TypeScript y no cae al valor por defecto `java`.
- El pipeline filtra los archivos del lenguaje dominante antes de parsear: un parser Java ya no intenta leer `.py` o `.ts` en repositorios mixtos.
- `GET /api/capabilities` enumera los lenguajes y extensiones reales, y la vista de Integraciones los muestra en “Lenguajes analizables”.
- La evaluación y los límites quedan en `18_ANALYZER_EVALUATION.md`; no se añaden dependencias obligatorias.
- Verificado con `pytest` (23 pruebas focalizadas y 1.150 correctas en total), `vitest` (44 archivos / 188 correctas), `vite build` y `check-bundle` (1.373,2 KB / 1.450 KB).

### 2.54 lenguaje detectado persistido y visible en las tarjetas

- El esquema v6 añade `projects.language`; el análisis guarda el lenguaje dominante que ya devolvía `metadata.detection.language`, sin recalcular nada nuevo.
- `WorkspaceManager.backfill_project_languages()` rellena una sola vez los proyectos analizados antes del cambio leyendo su `model.json`; no inventa valores si no hay modelo.
- Las tarjetas de Inicio y Proyectos dejan de mostrar “Lenguaje no detectado” en repositorios analizados y muestran `Java`, `TypeScript`, `Python` o `JavaScript`.
- La migración SQLite es idempotente (`PRAGMA table_info` antes del `ALTER`) para tolerar reintentos parciales; PostgreSQL usa `ADD COLUMN IF NOT EXISTS`.
- Los tipos generados de la API incorporan `language`, por lo que la prueba de deriva sigue pasando sin ediciones manuales.
- Verificado con `pytest tests/test_project_language.py` (6 correctas) y `pytest tests/test_workspace_snapshots.py tests/test_workspace_atomic_writes.py tests/test_openapi_types.py` (19 correctas).

---

## 3. Validación acumulada

| Comprobación | Resultado |
| --- | --- |
| `pytest tests/test_pdf_document_quality.py tests/test_pdf_modern_selection.py tests/test_exporters.py` | 51 pruebas correctas |
| `pytest tests/test_worker_retries.py tests/test_worker_observability.py tests/test_worker.py tests/test_analysis_trigger.py tests/test_analysis_websocket.py` | 54 pruebas correctas |
| `pytest tests/test_openapi_types.py` | 2 pruebas correctas |
| `pytest tests/test_workspace_snapshots.py tests/test_snapshot_api.py` | 19 pruebas correctas |
| `pytest tests/test_project_language.py` | 6 pruebas correctas (migración v6 y relleno del lenguaje) |
| `pytest tests/test_report_history.py tests/test_openapi_types.py` | 6 pruebas correctas |
| `pytest tests/test_report_schedules.py` | 8 pruebas correctas |
| `pytest tests/test_security_headers.py tests/test_api_auth.py` | 8 pruebas correctas |
| `APKG_VISUAL_URL=http://127.0.0.1:5174 pytest tests/e2e/test_visual_regression.py -q` | 8 capturas visuales correctas |
| `APKG_E2E_URL=http://127.0.0.1:5174 pytest tests/e2e/test_mobile_density.py -q` | 3 pruebas móviles correctas (320 px) |
| `pytest -q` | 1.150 pruebas correctas, 24 omitidas |
| `npm test` | 44 archivos / 188 pruebas correctas |
| `vite build` | Correcto; la galería no entra en `dist` |
| `npm run check:bundle` | Dentro del presupuesto: 1.373,2 KB total, 156,6 KB máximo |
| `npm run smoke:api` | health, capabilities, projects y model correctos |
| `APKG_E2E_URL=http://127.0.0.1:5174 pytest tests/e2e -q` | 8 pruebas E2E correctas (rutas, exportaciones, PDFs y redirección legacy), 0 errores de consola |
| Navegador real | Alertas reales en el panel de notificaciones, umbrales persistidos en Ajustes y vistas en español e inglés sin errores de consola |
| `git diff --check` | Sin errores de whitespace |

---

## 4. Pendiente y deliberadamente no aplicado

| Elemento | Motivo |
| --- | --- |
| Consolidación total de grafos | vis-network se retiró con el dashboard clásico; Cytoscape se mantiene acotado a grafos grandes |
| Migración completa a TypeScript estricto | Trabajo incremental de varias iteraciones |
| Tipos completos de respuesta | Muchos endpoints devuelven `dict` sin `response_model`; el generador los marca como `unknown` |
| Presupuesto de páginas/tamaño de PDF en CI | Requiere instalar Chromium y fijar umbrales por informe |
| Persistencia de reintentos entre reinicios | La cola y sus políticas viven en memoria; un reinicio descarta los jobs pendientes |
| i18n de componentes legacy | Resuelto: el dashboard clásico se retiró en F3-4 |
| Analizadores ausentes (Semgrep, PyDriller, Lizard, PostgreSQL) | No disponibles en el entorno; ahora se declaran en `/api/capabilities` |
| Entrega de alertas fuera de la app | No existe worker de correo, Slack o webhooks; las alertas se calculan y muestran en el navegador |

---

## 5. Relación con el roadmap

Las mejoras aplicadas cubren total o parcialmente los identificadores M-01, M-02, M-03, M-05, M-06, M-09, M-10, M-11, M-13, M-14, M-15, M-16, M-19 y M-20 del backlog, además de F0-4 (smoke E2E de rutas, exportaciones y PDFs), F0-8 (índice, marcadores y metadatos de los PDF), F1-7 (i18n centralizado, aplicado en Ajustes, Recomendaciones, Servicios, Línea de tiempo, Topología, shell y página de Ajustes del workspace), F2-4 (recomendaciones con esfuerzo, impacto y evidencia reales), F2-5 (tendencias por dimensión y por capa), F2-6 (alertas de umbral configurables), F2-7 (reintentos con backoff, además de métricas y cancelación) y F1-5 (tipos generados y prueba de deriva). La comparación de snapshots y las tendencias se validaron con varios snapshots reales de `spring-basic-audit`; el proyecto con un único snapshot conserva estados vacíos honestos. La suite E2E cubre ocho pruebas en local (rutas críticas, exportaciones de cliente, los tres informes PDF y la redirección legacy); su workflow no se ha podido ejecutar en GitHub Actions desde este entorno. Se añadieron seis ADR (F3-6) que fijan las decisiones de PDF, persistencia, tipos, i18n, grafos y reintentos, y cabeceras de seguridad conservadoras con pruebas (F3-5). F2-8/M-19 queda cerrado con un helper común de exportación: Mermaid conserva SVG y PNG, los grafos de React Flow exportan PNG con los límites reales de sus nodos y cada superficie declara con honestidad el formato que no puede producir. F1-9/M-12 añade activación por teclado en Topología y Servicios, con Escape para cerrar el detalle. F3-4/M-20 retira el dashboard clásico, la hoja `styles-legacy.css` y siete componentes que solo existían para esa ruta, con redirección de los marcadores antiguos y un presupuesto de bundle más estricto. F3-3 cierra los informes programados con un scheduler local, CRUD real y registro en el historial, sin entrega externa. El resto del backlog se mantiene en `12_EVOLUTION_ROADMAP.md` con su estado actualizado.
