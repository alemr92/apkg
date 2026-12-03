# 21 · Backlog integral de evolución: producto, tecnología, lógica y componentes

**Fecha:** 2 de diciembre de 2026  
**Base verificada:** `70f1224a`  
**Estado:** cola de ejecución viva. No sustituye a los documentos 17, 19 y 20: los convierte en trabajo verificable y elimina lo ya hecho o lo inviable.  
**Relacionados:** [`17_REFERENCE_REPO_ROADMAP.md`](./17_REFERENCE_REPO_ROADMAP.md) · [`18_ANALYZER_EVALUATION.md`](./18_ANALYZER_EVALUATION.md) · [`19_2027_EVOLUTION_AND_CLOSURE_ROADMAP.md`](./19_2027_EVOLUTION_AND_CLOSURE_ROADMAP.md) · [`20_DEEP_AUDIT_AND_ACTION_PLAN.md`](./20_DEEP_AUDIT_AND_ACTION_PLAN.md)

---

## 0. Cómo se usa este documento

1. **Cada item tiene un ID estable.** No se renombra al ejecutarlo; se marca `Hecho` y se añade el hash del commit.
2. **Nada entra sin evidencia.** La columna *Evidencia* cita un archivo, una medición o un fallo reproducible. Si no hay evidencia, el item no se abre.
3. **Un item, un commit.** Convención `feat|fix|perf|test|docs|chore(scope): …`. Sin pushes ni cambios remotos.
4. **Cierre real:** test o medición que demuestre la aceptación. Un cambio visual sin captura o test no se considera cerrado.
5. **Prioridad:** `P0` verdad, seguridad o bloqueo; `P1` valor alto para el flujo principal; `P2` calidad y escala; `P3` exploratorio o posterior.
6. **Esfuerzo:** `S` ≤ 1 día; `M` 2–5 días; `L` 1–2 semanas; `XL` > 2 semanas.
7. **Prohibido repetir:** antes de abrir un item, revisar la sección 7 y el documento 17.

---

## 1. Línea base verificada (no aspiracional)

| Métrica | Valor real | Cómo se comprobó |
| --- | --- | --- |
| HEAD | `70f1224a` | `git log --oneline -1` |
| Backend Python | 190 archivos `.py` | inventario de `apkg/` |
| Tests backend | 87 archivos | `tests/*.py` |
| Última suite backend | 1.170 passed, 5 skipped, 2 failed | documento 20, ejecución previa a la regeneración OpenAPI |
| Rutas HTTP | 67 decoradores; solo 10 con `response_model` | grep sobre `apkg/server/routes/*.py` |
| Frontend | 104 `.tsx`, 47 `.ts`, 3 `.js` generados | inventario de `dashboard-ui/src` |
| Tests frontend | 44 archivos, 193 pruebas | documento 20 y `*.test.ts(x)` |
| Vistas y páginas | 27; 3 sin test | `AnalysisExtensionsView`, `AnalysisTimeline`, `IntegrationsPage` |
| Archivos > 600 líneas | 10 | `ArchitectureExplorerView` 1.165; `EntityDetailsPanel` 819; `AIInsightsView` 785; `ServiceDetailPage` 738; `ProjectHub` 737; `ArchitectureView` 695; `TopologyView` 624; `TimelineView` 622; `SettingsView` 612; `ServicesView` 609 |
| Uso de `any` | 194 ocurrencias | grep `: any`, `<any>`, `as any` |
| `ErrorBoundary` | 0 | grep en `src` |
| Estado en URL (`useSearchParams`) | 0 | grep en vistas y páginas |
| Bundle | 1.379,4 KB gzip / 1.450 KB | documento 20, `check:bundle` |
| Analizadores opcionales ausentes | Semgrep, PyDriller, Lizard, PostgreSQL, WeasyPrint | `GET /api/capabilities` |
| Analizadores disponibles | GitPython, tree-sitter, Playwright, ReportLab | `GET /api/capabilities` |
| Proyectos reales cargados | 2 (`spring-rest-full`, `spring-basic-audit`) | `GET /api/projects` |
| Esquema SQLite | v6 | `apkg/workspace/database.py` |
| Deuda visible | 3 `TODO` Python; 93 `except Exception` | auditoría de `apkg/` |

---

## 2. Auditoría de afirmaciones de roadmaps anteriores

El documento 19 marca casi todo como cerrado. Esta es la verificación real contra el código.

| Afirmación | Realidad | Acción |
| --- | --- | --- |
| F1-A: componentes `.js/.jsx` duplicados retirados | **Cierto.** No quedan `KPICard.jsx`, `ModernTable.jsx`, `ModernHeader.jsx`, `ModernSidebar.jsx`, `Modal.jsx`, `SharedComponents.jsx`, `EntityDetailsPanel.jsx` ni `ProjectDashboard.jsx`. | Mantener como invariante. |
| F1-B: `allowJs: false` y 0 `.js/.jsx` | **Parcial.** `allowJs: false` está activo, pero quedan 3 `.js` generados (`apkg-model.js`, `apkg-summary.js`, `apkg-comparison.js`). | Documentar la excepción o migrarlos a `.ts` tipado (FE-17). |
| F1-C: `cytoscape` eliminado | **Cierto.** No figura en `package.json`. | Mantener. |
| F1-D: sparklines y cross-filtering | **Parcial.** Hay sparklines en KPIs (`5bc66c78`), pero no hay cross-filtering: los clics de gráfico no filtran otras vistas. | Abrir UX-15 y DS-08. |
| F1-E: deep-linking, enlaces IDE y atajos | **Parcial.** Existe `KeyboardShortcutsDialog` y enlace IDE en `EntityDetailsPanel`; no hay `useSearchParams` ni enlaces IDE en el resto de hallazgos. | Abrir UX-04, UX-12 e IN-07. |
| F2-A: suite SOLID completa | **Parcial.** `solid_detector.py` cubre SRP, OCP, LSP, ISP y DIP, pero con heurísticas gruesas (por ejemplo SRP por número de métodos y OCP por complejidad). | Abrir AN-05 y AN-06 con pruebas de falsos positivos. |
| F2-B: reglas Sonar, deuda y duplicación | **Parcial.** `sonar_rules.py` escanea fuentes, pero no hay estimación de deuda en horas, CPD, código muerto ni fugas de recursos. | Abrir AN-08, AN-09, AN-10 y AN-15. |
| F2-C: inspector con código real | **Cierto con matiz.** `EntityDetailsPanel` consume `getSourceSnippet`; si no hay fuente, muestra una *Structural Preview* etiquetada y con reglas `apkg:preview`, no reglas Sonar inventadas. | Mantener la etiqueta y cubrirla con test (TR-03). |
| F2-D: Blast Radius y diff topológico | **Parcial.** Blast Radius existe en `TopologyView`; el diff visual de aristas y ciclos en `CompareView` no está completo. | Abrir UX-10 y AN-17. |
| F2-E: acoplamiento temporal y Bus Factor | **Falso.** `git_hotspots.py` no calcula acoplamiento temporal ni Bus Factor. | Abrir AN-16. |
| F3-A: dossier por aplicación | **Cierto.** `application_dossier_exporter.py`, ruta `/export/dossier` y acción en `ApplicationsView`. | Mantener. |
| F3-B: SARIF e HTML interactivo | **Cierto.** `sarif_exporter.py` e `interactive_html_exporter.py` con rutas y UI. | Validar esquema SARIF (RP-04). |
| F3-C: MCP y watch | **Cierto.** `apkg/mcp_server.py`, `watch_runner.py` y rutas de watch. | Documentar herramientas y límites (IN-01). |
| F3-D: presupuesto PDF | **Cierto.** `tests/test_pdf_smoke_budget.py` y `test_pdf_document_quality.py`. | Ampliar a todos los exportadores (RP-10). |
| F3-E: Rust y Tauri | **Parcial.** Existen `rust/apkg-core` y `src-tauri`, pero no hay `cargo` en el entorno; no se ha validado compilación ni benchmark real. | Abrir PKG-01 y AN-04. |
| F4-A: E2E de 17 rutas | **Cierto.** `tests/e2e/test_all_17_routes.py`. | Añadir accesibilidad y rendimiento (QA-05, QA-06). |

---

## 3. Invariantes que ningún item puede romper

1. **Datos reales o nada.** Toda métrica, smell, violación o recomendación enlaza a fuente, analizador y rango de líneas. Lo sintético se etiqueta como estructural.
2. **Un solo camino por problema.** No se añaden sistemas paralelos de componentes, gráficos, estado, i18n o exportación.
3. **Local-first por defecto.** La app funciona sin servicios externos; las integraciones son opcionales y explícitas.
4. **Accesible por defecto.** Teclado, foco, nombres accesibles, contraste y `prefers-reduced-motion` no son una fase final.
5. **Contrato antes que pantalla.** Si un endpoint no declara forma de respuesta, la UI no inventa el tipo.
6. **Medible o no existe.** Cada mejora declara una comprobación reproducible.
7. **Sin dependencias nuevas sin decisión registrada.** Se documenta en un ADR y se justifica frente a lo existente.
8. **Paridad `es/en`.** Ningún texto nuevo se queda en un solo idioma.
9. **Presupuesto de rendimiento.** Bundle, tiempo de análisis y p95 de API tienen umbral.
10. **Trazabilidad de cierre.** Item, commit, test y documento actualizados en el mismo cambio.

---

## 4. Workstreams y backlog

### WS-00 · Veracidad, contrato y estados honestos

| ID | Mejora | Evidencia | Aceptación | Esf. | Pri. | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| TR-01 | Declarar `response_model` en las 57 rutas que no lo tienen | 10 de 67 rutas lo declaran | `grep response_model` cubre el 100 %; el generador OpenAPI produce respuestas tipadas | L | P0 | Hecho (f7eef987) |
| TR-02 | Extender el test de drift de tipos a respuestas y errores | `tests/test_openapi_types.py` solo cubre parte del contrato | El test falla si cambia un esquema de respuesta sin regenerar `api.generated.ts` | M | P0 | Hecho (38a77461) |
| TR-03 | Test que impide reglas o código inventados en la vista estructural | `EntityDetailsPanel` genera código de relleno | Test verifica que toda regla mostrada empieza por `apkg:` y que el modo se etiqueta | S | P0 | Hecho (c2b393e0) |
| TR-04 | Mostrar antigüedad y origen del snapshot en cada vista | `last_analysis_at` existe pero no se muestra de forma global | Cabecera con “analizado hace X” y enlace al snapshot; sin fecha ⇒ estado desconocido | S | P1 | Hecho (11ffb46d) |
| TR-05 | Política única de estados vacío, error y desconocido | `ComplianceView`, `ExportView`, `IntegrationsView` y varias páginas no usan `EmptyState`/`ErrorState` | Todas las rutas tienen los tres estados y test de render | M | P1 | Hecho (96b29809) |
| TR-06 | Divulgar capacidades ausentes dentro de la vista que las usa | `capabilities` existe, pero la UI no siempre explica qué falta | Cada analizador opcional muestra “no disponible” y qué se pierde | S | P1 | Pendiente |
| TR-07 | Etiquetar el modo estático/sample sin ambigüedad | `staticMode.ts` y `sample_java_repo` | Banner persistente cuando no hay API real; nunca se mezcla con datos reales | S | P0 | Hecho (8ba6e6be) |
| TR-08 | Panel de procedencia por hallazgo | Hay `file`, `source_span` y regla en algunos modelos | Todo hallazgo expande analizador, versión, archivo y líneas | M | P1 | Hecho (64cb0e72) |
| TR-09 | Formato numérico único | Scores, porcentajes y horas se formatean en varios sitios | Utilidad compartida con tests de locale y nulos | S | P2 | Pendiente |
| TR-10 | Script de verificación de afirmaciones de docs | Documento 19 marca como hechos varios parciales | `scripts/check_docs_claims.py` detecta IDs y archivos citados que no existen | M | P2 | Hecho (6661116c) |
| TR-11 | Estados “sin datos” en gráficos y tablas | Recharts y tablas muestran ejes vacíos | Placeholder con causa y acción siguiente | S | P2 | Pendiente |
| TR-12 | Enlace “ver fuente” en todos los listados | Solo el inspector lo tiene | Clases, riesgos, servicios y cumplimiento enlazan a fuente segura | M | P2 | Pendiente |

### WS-01 · Producto, flujos y arquitectura de información

| ID | Mejora | Evidencia | Aceptación | Esf. | Pri. | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| UX-01 | Onboarding de primera ejecución | No hay guía tras abrir la app sin proyectos | Flujo añadir proyecto → analizar → abrir snapshot, con progreso real | M | P1 | Hecho (f050f648) |
| UX-02 | Acción “Añadir proyecto” global | Solo aparece en Inicio/Proyectos | Disponible desde el shell y la paleta | S | P1 | Hecho (7f53fe9b) |
| UX-03 | Ciclo de vida del proyecto | Crear y borrar existen; renombrar y reanalizar no son evidentes | Renombrar, reanalizar, archivar y borrar con confirmación y undo | M | P1 | Hecho (40174d29) |
| UX-04 | Estado en URL para sección, filtros y entidad | 0 usos de `useSearchParams` | Recargar y compartir enlace reproduce la vista exacta | L | P1 | Hecho (aae41978) |
| UX-05 | Vistas guardadas por proyecto | No existe | Guardar filtros/orden con nombre en `localStorage`, con borrado | M | P2 | Pendiente |
| UX-06 | Paleta con acciones, no solo navegación | `GlobalSearchDialog` navega y busca entidades | Acciones: analizar, exportar, cambiar tema, copiar enlace, abrir ajustes | M | P1 | Hecho (7f53fe9b) |
| UX-07 | Centro de trabajos asíncronos | El worker tiene estado, pero la UI no lo centraliza | Bandeja con análisis, exportaciones y programaciones, con reintento y cancelación | L | P1 | Hecho (d7a3f4ac) |
| UX-08 | Cartera con orden, filtro y agrupación | `PortfolioPage` muestra tabla y tarjetas | Orden por score/actividad, filtro por lenguaje y grado, agrupación por estado | M | P1 | Pendiente |
| UX-09 | Previsualización antes de exportar | `ReportsPage` descarga directamente | Vista previa de plantilla, alcance y formato antes de generar | M | P2 | Pendiente |
| UX-10 | Comparación guiada de snapshots y ramas | `CompareView` existe, pero la selección es manual | Selector con búsqueda, resumen de cambios y diff de aristas/ciclos | L | P2 | Pendiente |
| UX-11 | Ajustes por proyecto en un solo lugar | Retención, idioma y baseline están dispersos | Página de ajustes del proyecto con todos los valores reales | M | P2 | Pendiente |
| UX-12 | Atajos completos y descubribles | Diálogo existe; no hay `g+o`, `g+c`, `j/k` globales | Atajos documentados, probados y anunciados | M | P2 | Pendiente |
| UX-13 | Paridad móvil de navegación y acciones | Hay guardas por debajo de `sm`, pero la navegación profunda es densa | Menú, filtros y acciones principales utilizables a 320 px | M | P1 | Hecho (d7a3f4ac) |
| UX-14 | Estado de carga y reintento por ruta | No hay `ErrorBoundary`; las cargas son locales | Esqueleto, error con reintento y timeout en cada ruta | M | P1 | Hecho (96b29809) |
| UX-15 | Drill-down gráfico → lista filtrada → entidad | Los gráficos no filtran otras vistas | Clic en barra/severidad aplica filtro visible y reversible | L | P1 | Hecho (b3a2a041) |
| UX-16 | Actividad reciente en Inicio | Inicio muestra proyectos, no actividad | Últimos análisis, informes y cambios con enlaces reales | M | P2 | Pendiente |
| UX-17 | Ayuda contextual y enlaces a documentación | Hay textos sueltos | Tooltips y enlaces a docs 14/18/21 desde las vistas técnicas | S | P3 | Pendiente |
| UX-18 | Confirmaciones destructivas homogéneas | Borrar proyecto, snapshot e informe usan patrones distintos | Un solo patrón con nombre del recurso y consecuencia | S | P2 | Pendiente |

### WS-02 · Sistema de diseño y componentes

| ID | Mejora | Evidencia | Aceptación | Esf. | Pri. | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| DS-01 | Auditoría de tokens OKLCH y contraste | Tokens en `index.css`; no hay test de contraste | Todo par texto/fondo cumple AA; test automatizado | M | P1 | Pendiente |
| DS-02 | Escala tipográfica fluida | Tamaños arbitrarios en varias vistas | Escala documentada y usada; sin `text-[10px]` fuera de metadatos | M | P2 | Pendiente |
| DS-03 | Tokens de espaciado, radio y sombra | Valores mezclados en componentes | Catálogo en `02_DESIGN_SYSTEM.md` y galería | S | P2 | Pendiente |
| DS-04 | Anillo de foco único | Hay variantes por componente | `:focus-visible` consistente en todos los interactivos | S | P1 | Hecho (e0fbac9b) |
| DS-05 | Botones con carga, deshabilitado y destructivo | Variantes dispersas | Componente único con estados y test | M | P2 | Pendiente |
| DS-06 | Campo de formulario accesible | Formularios repiten label/help/error | Componente con `aria-describedby`, `aria-invalid` y test | M | P1 | Hecho (e0fbac9b) |
| DS-07 | `DataTable2026` completa | Tabla base sin orden, columnas ni acciones | Orden, columnas, densidad, acciones, teclado y vacío | L | P1 | Hecho (817fbbee) |
| DS-08 | Wrapper de gráfico único | 9 gráficos con leyendas y tooltips propios | Leyenda, tooltip, vacío, carga y resumen accesible compartidos | L | P2 | Hecho (d52e01fa) |
| DS-09 | Diálogo, drawer y sheet con foco robusto | `Drawer2026` y Radix Dialog conviven | Foco atrapado, retorno, scroll lock y `aria-modal` en todos | M | P1 | Hecho (644fe4b8) |
| DS-10 | Toasts con cola, pausa y acción | `Toaster` ya tiene tonos y `promise` | Cola máxima, pausa al hover, acción y deduplicación | M | P2 | Pendiente |
| DS-11 | Esqueletos sin salto de layout | Skeletons locales | Medidas reservadas y test visual | S | P2 | Pendiente |
| DS-12 | Semántica de `StatusPill` y badges | Tonos por color | Icono o texto además del color; contraste AA | S | P1 | Hecho (e0fbac9b) |
| DS-13 | Auditoría de iconografía | lucide en toda la app | Tamaños, `aria-hidden` y nombre accesible donde toca | S | P2 | Pendiente |
| DS-14 | Sistema de movimiento | `MotionConfig` y duraciones | Duraciones/easings documentados; sin animación con reduced motion | S | P2 | Pendiente |
| DS-15 | Galería con todos los estados | `visual-gallery.html` existe | Cubre primitives, formularios, tablas, gráficos y estados | M | P2 | Pendiente |
| DS-16 | Baselines visuales de vistas clave | Hay regresión visual | Escritorio y móvil para las 17 rutas | L | P2 | Pendiente |
| DS-17 | Modo claro/oscuro verificado | Tokens y toggle existen | Capturas y contraste en ambos modos | S | P2 | Pendiente |
| DS-18 | Densidad configurable | Hay tablas densas | Compacta/cómoda persistida y probada | M | P3 | Pendiente |

### WS-03 · Frontend: arquitectura y rendimiento

| ID | Mejora | Evidencia | Aceptación | Esf. | Pri. | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| FE-01 | Dividir `ArchitectureExplorerView` (1.165 líneas) | Un archivo concentra C4, UML y explorer | Subvistas y hooks separados; ningún archivo > 400 líneas | L | P1 | Hecho (824e5476) |
| FE-02 | Dividir `EntityDetailsPanel` (819 líneas) | Generación, pestañas y fuente en un archivo | Generador estructural aislado y testeado | M | P1 | Hecho (e94f9b48) |
| FE-03 | Dividir `AIInsightsView`, `ServiceDetailPage`, `ProjectHub` y `ArchitectureView` | 785, 738, 737 y 695 líneas | Componentes por responsabilidad; tests intactos | L | P2 | Pendiente |
| FE-04 | `ErrorBoundary` por ruta | 0 en `src` | Error de render aislado con reintento y enlace a Inicio | M | P1 | Hecho (96b29809) |
| FE-05 | Rutas con `lazy` y `Suspense` | Todo el bundle se carga de entrada | Chunks por ruta y esqueleto de transición | M | P1 | Hecho (f467cf41) |
| FE-06 | Fábrica de query keys e invalidación | Claves literales dispersas | Un módulo define claves y mapas de invalidación | M | P2 | Hecho (80cc4770) |
| FE-07 | Hook de estado en URL | 0 usos | `useViewState` con filtros, sección y entidad | M | P1 | Hecho (aae41978) |
| FE-08 | Virtualizar tablas largas | Solo `ServicesView` usa ventana | Clases, riesgos e informes virtualizados si superan 200 filas | M | P2 | Hecho (d455cfee) |
| FE-09 | Memoizar derivaciones de grafos | Cálculos en render en Topology/Services | `useMemo`/selectores medidos con profiler | M | P2 | Hecho (d455cfee) |
| FE-10 | Presupuesto por ruta | Solo hay presupuesto total | `check:bundle` informa por chunk y falla si una ruta crece | M | P2 | Pendiente |
| FE-11 | Revisar dependencias infrautilizadas | `fastdom`, `html-to-image`, `class-variance-authority` | Cada dependencia tiene uso demostrado o se retira | S | P2 | Pendiente |
| FE-12 | Worker para cálculo pesado en cliente | Layouts y búsqueda corren en el hilo principal | Cálculo pesado fuera del hilo con cancelación | L | P3 | Pendiente |
| FE-13 | Paridad del build estático | `build:static` existe | Test E2E contra el HTML autocontenido | M | P2 | Pendiente |
| FE-14 | Shell offline/PWA | No existe | App abre y navega sin red con datos ya cargados | L | P3 | Pendiente |
| FE-15 | Configuración de runtime | API base y modo estático por variables | Config validada y mostrada en Ajustes | S | P2 | Pendiente |
| FE-16 | Reducir `any` en los 10 archivos con más uso | 194 ocurrencias | ≤ 20 en `src` y 0 en módulos críticos | L | P2 | Pendiente |
| FE-17 | Migrar los 3 `.js` generados a tipos | `allowJs: false` con excepciones | Generador emite `.ts` o `.d.ts` y el build sigue verde | M | P2 | Pendiente |

### WS-04 · Motor de análisis y lógica

| ID | Mejora | Evidencia | Aceptación | Esf. | Pri. | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| AN-01 | Evaluar C#, Go y Kotlin con evidencia | Solo Java, Python, TypeScript y JavaScript | Decisión documentada con fixture real y coste | M | P3 | Pendiente |
| AN-02 | Tree-sitter como parser preferente con fallback | tree-sitter disponible | Mismo modelo con y sin tree-sitter; fallback probado | L | P2 | Pendiente |
| AN-03 | Parseo incremental por hash | `cache` existe, pero el análisis completo se repite | Solo se reparsean archivos cambiados; test de invalidación | L | P1 | Hecho (8188537d) |
| AN-04 | Benchmark de repositorios grandes | Sin fixture > 5k archivos | Benchmark reproducible con tiempo y memoria; umbral documentado | L | P2 | Hecho (8188537d) |
| AN-05 | Validar reglas SOLID con falsos positivos | Heurísticas gruesas | Cada regla tiene fixture positivo y negativo | L | P1 | Hecho (841e71e9) |
| AN-06 | SRP con atributos realmente usados | `cohesion_analyzer.py` tiene TODO | LCOM4 usa accesos reales; test con clase de ejemplo | M | P2 | Hecho (2f86dd72) |
| AN-07 | Complejidad cognitiva unificada | Varias métricas de complejidad | Una sola métrica documentada y usada en gate y UI | M | P2 | Pendiente |
| AN-08 | Detección de duplicación (CPD) | No existe | Bloques duplicados con archivo, líneas y porcentaje | L | P2 | Hecho (e354bb51) |
| AN-09 | Detección de código muerto | No existe | Símbolos no referenciados con evidencia y confianza | L | P2 | Hecho (e354bb51) |
| AN-10 | Fugas de recursos y capturas vacías | `sonar_rules.py` no las cubre | Reglas con fuente y test | M | P2 | Pendiente |
| AN-11 | Seguridad honesta sin Semgrep | Semgrep no está instalado | La UI declara cobertura parcial; reglas propias documentadas | M | P2 | Pendiente |
| AN-12 | Dataflow y efectos secundarios | `side_effects_detector.py` tiene TODO | Detección de setters y mutaciones con evidencia | L | P3 | Pendiente |
| AN-13 | Confianza por hallazgo | `apkg/confidence` existe, pero no se muestra siempre | Cada hallazgo muestra alta/media/baja y su motivo | M | P1 | Hecho (841e71e9) |
| AN-14 | Perfiles de Quality Gate | Un solo perfil | `default`, `strict`, `legacy` con umbrales y tests | M | P2 | Pendiente |
| AN-15 | Deuda técnica en horas | No hay fórmula | Fórmula documentada, editable y visible en informe | L | P2 | Pendiente |
| AN-16 | Acoplamiento temporal y Bus Factor | `git_hotspots.py` no los calcula | Métricas con commits reales y UI en Riesgos | L | P2 | Pendiente |
| AN-17 | API de grafo y blast radius | Blast Radius solo en cliente | Endpoint con dependientes transitivos y tests | M | P2 | Hecho (6fb82ffc) |
| AN-18 | Determinismo del análisis | No hay test de igualdad byte a byte | Misma entrada ⇒ mismo modelo y mismos IDs | M | P1 | Hecho (9078ad49) |
| AN-19 | Fixture de repositorio grande | Solo ejemplos pequeños | Fixture sintético versionado o generador reproducible | M | P2 | Hecho (8188537d) |
| AN-20 | Errores de parser visibles | Fallos silenciosos posibles | Archivo, lenguaje y causa; el análisis continúa | S | P1 | Hecho (9078ad49) |

### WS-05 · Backend, API y datos

| ID | Mejora | Evidencia | Aceptación | Esf. | Pri. | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| BE-01 | Modelos de respuesta en todas las rutas | 57 sin `response_model` | 100 % cubierto y tipos generados | L | P0 | Hecho (f7eef987) |
| BE-02 | Sobre de error único | Errores con formas distintas | `{code, message, details, request_id}` y test | M | P0 | Hecho (38a77461) |
| BE-03 | Paginación, filtro y orden estándar | Listas devuelven todo | Contrato común con `limit`, `offset`, `sort`, `q` | L | P1 | Hecho (706e38fe) |
| BE-04 | Validación de entradas y límites | Paths, tamaños y cadenas | Límites declarados y test de rechazo | M | P1 | Pendiente |
| BE-05 | Revisión de autenticación | Bearer, ticket WS y CORS | Matriz de acceso probada por rol y origen | M | P1 | Pendiente |
| BE-06 | Rate limit en endpoints caros | Análisis y exportación sin límite | Límite configurable y respuesta 429 | M | P2 | Pendiente |
| BE-07 | Idempotencia y cancelación de jobs | Cancelar solo pendientes | Clave de idempotencia y estados documentados | M | P2 | Pendiente |
| BE-08 | WebSocket con reconexión y versión de evento | Eventos sin esquema versionado | Backoff, `schema_version` y test | M | P2 | Pendiente |
| BE-09 | Índices de base de datos | Consultas por proyecto/snapshot | Índices medidos y migración | M | P2 | Hecho (d99fe0a2) |
| BE-10 | Tests de migración v1→v6 | Cobertura parcial | SQLite y PostgreSQL idempotentes | M | P1 | Hecho (d99fe0a2) |
| BE-11 | Retención y prune concurrentes | Puede coincidir con análisis | Lock y test de concurrencia | M | P2 | Pendiente |
| BE-12 | Logs estructurados con request ID | Logs dispersos | JSON opcional, request ID y redacción | M | P2 | Hecho (706e38fe) |
| BE-13 | Health y readiness separados | Un solo health | `/health` y `/ready` con dependencias | S | P2 | Pendiente |
| BE-14 | Validación de configuración al arrancar | Variables leídas en runtime | Falla rápido con mensaje claro | S | P2 | Pendiente |
| BE-15 | Apagado ordenado | Worker y scheduler en hilos | Cierre sin jobs a medias | M | P2 | Pendiente |
| BE-16 | Ejemplos y tags OpenAPI | Documentación incompleta | Cada ruta con resumen, ejemplo y tag | M | P3 | Pendiente |
| BE-17 | Backup y restauración del workspace | No hay comando | Exportar/importar SQLite verificado | M | P2 | Pendiente |
| BE-18 | Decisión multi-usuario | No existe | Documento: local-first mono-usuario o diseño explícito | S | P3 | Pendiente |

### WS-06 · Informes y exportación

| ID | Mejora | Evidencia | Aceptación | Esf. | Pri. | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| RP-01 | Plantilla PDF única | 14 archivos `pdf_*` y dos caminos | Una plantilla y estilos compartidos; sin duplicar secciones | L | P2 | Pendiente |
| RP-02 | Paridad del dossier por aplicación | PDF/HTML/MD con contenido distinto | Mismo modelo y secciones en los tres formatos | M | P1 | Hecho (9f6ac4cd) |
| RP-03 | HTML interactivo realmente offline | Depende de assets | Un solo archivo con temas, filtros y diagramas | M | P2 | Hecho (9f6ac4cd) |
| RP-04 | Validar SARIF 2.1.0 | Exportador propio | Validación contra esquema y ejemplo en CI | M | P2 | Hecho (9f6ac4cd) |
| RP-05 | Informes en `es/en` | Textos fijos | Plantilla y diagramas respetan locale | L | P2 | Pendiente |
| RP-06 | PDF accesible (PDF/UA) | Sin etiquetas de accesibilidad | Títulos, orden de lectura, alt text y idioma | L | P2 | Pendiente |
| RP-07 | Previsualización de informe | No existe | Vista previa con alcance y formato | M | P2 | Pendiente |
| RP-08 | Programación con zona horaria y próximo envío | Intervalo en horas | Zona, próximo envío y estado de fallo visibles | M | P2 | Pendiente |
| RP-09 | Historial con búsqueda y filtros | Lista simple | Filtro por proyecto, tipo y fecha | M | P2 | Pendiente |
| RP-10 | Matriz de exportadores | Tests parciales | Cada exportador probado con modelo mínimo | L | P2 | Hecho (9f6ac4cd) |
| RP-11 | Presupuesto de tamaño y páginas | Solo PDF moderno | Todos los formatos con umbral | M | P2 | Pendiente |
| RP-12 | Golden files deterministas | No hay | Salida estable byte a byte o normalizada | L | P3 | Pendiente |
| RP-13 | Fallback de diagramas | Mermaid puede fallar | SVG/PNG de respaldo y aviso | S | P2 | Pendiente |
| RP-14 | Branding configurable | Título fijo | Nombre y logo locales, sin datos inventados | S | P3 | Pendiente |
| RP-15 | Exportación de hallazgos a CSV | No existe | CSV con columnas estables y test | S | P3 | Pendiente |

### WS-07 · Integraciones y ecosistema

| ID | Mejora | Evidencia | Aceptación | Esf. | Pri. | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| IN-01 | Documentar y testear las herramientas MCP | `MCP_TOOLS` sin documentación de usuario | Cada herramienta con esquema, ejemplo y test | M | P1 | Hecho (124a1cba) |
| IN-02 | Recursos MCP además de herramientas | Solo `tools/list` y `tools/call` | Modelo, hallazgos y gate como recursos | M | P2 | Pendiente |
| IN-03 | Paridad CLI | Solo `analyze`, `compare`, `open` | `check`, `diff`, `watch`, `mcp` documentados y probados | L | P2 | Hecho (124a1cba) |
| IN-04 | Salida JSON y códigos de salida CLI | Salida humana | `--json` estable y exit codes documentados | M | P2 | Pendiente |
| IN-05 | Comentario de PR real | `pr_diff` calcula, no publica | Publicación opcional con token y dry-run | L | P2 | Hecho (124a1cba) |
| IN-06 | Decidir Jira y Slack | Solo se guardan credenciales | Sincronización real o retirada de la promesa | M | P1 | Hecho (124a1cba) |
| IN-07 | Enlaces IDE en todos los hallazgos | Solo inspector | `vscode://` e `idea://` por plataforma | M | P2 | Pendiente |
| IN-08 | Plantillas CI | No hay | GitHub Actions y GitLab con gate y SARIF | M | P2 | Pendiente |
| IN-09 | Webhooks locales | No hay | Outbox con reintento y firma | L | P3 | Pendiente |
| IN-10 | Probar conexión de integraciones | Validación parcial | Botón “probar” con resultado real | S | P2 | Pendiente |
| IN-11 | Almacenamiento seguro de secretos | Credenciales en workspace | Keyring o cifrado local documentado | M | P1 | Hecho (124a1cba) |
| IN-12 | Documentación por integración | Dispersa | Guía con permisos, límites y revocación | M | P2 | Pendiente |

### WS-08 · Accesibilidad

| ID | Mejora | Evidencia | Aceptación | Esf. | Pri. | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| A11Y-01 | Auditoría WCAG 2.2 AA con axe | Sin auditoría automatizada | 0 violaciones críticas en las 17 rutas | L | P1 | Hecho (9444a1db) |
| A11Y-02 | Auditoría de teclado por ruta | Solo hay atajos parciales | Todo flujo completable sin ratón | L | P1 | Hecho (9444a1db) |
| A11Y-03 | Foco en diálogos y drawers | Implementación desigual | Foco inicial, trampa, retorno y Escape | M | P1 | Hecho (644fe4b8) |
| A11Y-04 | Nombres y resúmenes de gráficos y tablas | Recharts tiene `accessibilityLayer` | Cada gráfico y tabla tiene nombre y resumen textual | M | P1 | Hecho (e252a195) |
| A11Y-05 | Contraste de tokens | Sin test | AA en claro y oscuro | M | P1 | Hecho (889e6b92) |
| A11Y-06 | Reflow a 200 % y 400 % | Sin verificación | Sin scroll horizontal a 320 px y zoom | M | P2 | Pendiente |
| A11Y-07 | Movimiento reducido | `MotionConfig` global | Ninguna animación esencial con reduced motion | S | P1 | Pendiente |
| A11Y-08 | Errores de formulario anunciados | Hay `aria-invalid` parcial | `role=alert` y foco al primer error | S | P1 | Pendiente |
| A11Y-09 | Landmarks y enlace de salto | No hay | Skip link y regiones nombradas | S | P2 | Pendiente |
| A11Y-10 | Navegación por teclado en grafos | Navegación por contenedor | Nodos alcanzables y accionables con teclado | L | P2 | Pendiente |
| A11Y-11 | PDF accesible | Ver RP-06 | Etiquetado y alt text | L | P2 | Pendiente |
| A11Y-12 | Axe en CI | No hay | Job de accesibilidad con umbral | M | P1 | Hecho (9444a1db) |
| A11Y-13 | Pruebas con lector de pantalla | No hay | Guion manual documentado y corregido | M | P3 | Pendiente |

### WS-09 · Internacionalización

| ID | Mejora | Evidencia | Aceptación | Esf. | Pri. | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| I18N-01 | Auditoría de literales en español | Varias vistas nuevas usan texto directo | 0 literales visibles fuera del diccionario | L | P1 | Pendiente |
| I18N-02 | Paridad estructural de claves | `translations.test.ts` existe | Falla ante claves anidadas ausentes o sobrantes | S | P1 | Pendiente |
| I18N-03 | Pluralización | Cadenas concatenadas | Reglas de plural por locale | M | P2 | Pendiente |
| I18N-04 | Fechas, números y porcentajes | Formatos locales dispersos | Utilidad única con tests `es/en` | M | P2 | Pendiente |
| I18N-05 | Idioma de informes | Informes fijos | Selección de idioma respetada en PDF/HTML/MD | L | P2 | Pendiente |
| I18N-06 | Preparación RTL | Sin `dir` ni propiedades lógicas | Layout no se rompe con `dir=rtl` | M | P3 | Pendiente |
| I18N-07 | Orden y búsqueda por locale | `localeCompare` sin locale | Orden correcto en tablas y paleta | S | P2 | Pendiente |
| I18N-08 | Flujo de traducción | Diccionario manual | Guía para añadir claves sin duplicar | S | P2 | Pendiente |
| I18N-09 | Mensajes de API localizados | Errores en español | Códigos estables y traducción en UI | M | P2 | Pendiente |
| I18N-10 | Selector de idioma anunciado | Cambio silencioso | `lang` actualizado y anuncio accesible | S | P2 | Pendiente |

### WS-10 · Testing y calidad

| ID | Mejora | Evidencia | Aceptación | Esf. | Pri. | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| QA-01 | Umbral de cobertura por módulo crítico | Sin umbral | `scoring`, `parsers`, `workspace` y `exporters` con mínimo | M | P1 | Hecho (98120673) |
| QA-02 | Contrato de todas las rutas | 10 con modelo | Cada ruta con test de esquema y error | L | P0 | Hecho (38a77461) |
| QA-03 | E2E de las 17 rutas en escritorio y móvil | Existe base | Matriz completa con datos reales | L | P1 | Hecho (9aa3051a) |
| QA-04 | Regresión visual ampliada | 9 pruebas | 17 rutas × 2 tamaños × 2 temas | L | P2 | Hecho (9aa3051a) |
| QA-05 | Accesibilidad automatizada | No hay | Axe en E2E con umbral | M | P1 | Hecho (9444a1db) |
| QA-06 | Presupuestos de rendimiento | Solo bundle | LCP, INP y p95 de API medidos | M | P2 | Hecho (9aa3051a) |
| QA-07 | Cuarentena de tests inestables | No hay | Reporte y reintento acotado | S | P2 | Pendiente |
| QA-08 | Fixtures deterministas | Dependencias de red | 0 llamadas externas en tests | M | P1 | Hecho (304bf391) |
| QA-09 | Property-based tests | No hay | Parsers y grafos con generadores | L | P3 | Hecho (13a2c742) |
| QA-10 | Mutation testing acotado | No hay | Módulos críticos con puntuación mínima | L | P3 | Pendiente |
| QA-11 | Constructor de modelos de prueba | Fixtures manuales | Builder tipado reutilizable | M | P2 | Pendiente |
| QA-12 | Utilidades de render con providers | Repetido por test | `renderWithProviders` único | S | P2 | Pendiente |
| QA-13 | Tests de integración con base real | Uso parcial de SQLite | Migración, retención y reportes con DB temporal | M | P2 | Pendiente |
| QA-14 | Checklist de release automatizada | Manual | Script que ejecuta typecheck, tests, build y E2E | M | P2 | Hecho (8eae95f7) |
| QA-15 | Cobertura de las 3 vistas sin test | `AnalysisExtensionsView`, `AnalysisTimeline`, `IntegrationsPage` | Cada una con test de render y estados | M | P1 | Hecho (f678073b) |

### WS-11 · Seguridad y privacidad

| ID | Mejora | Evidencia | Aceptación | Esf. | Pri. | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| SEC-01 | Modelo de amenazas | No hay | Documento con activos, límites y supuestos | M | P1 | Pendiente |
| SEC-02 | Path traversal en todos los endpoints de archivos | Hay protección en fuente | Tests con rutas absolutas, `..` y symlinks | M | P1 | Hecho (13a2c742) |
| SEC-03 | Guardas SSRF en integraciones | Validación de host parcial | Lista de hosts y bloqueo de IP privadas | M | P1 | Hecho (13a2c742) |
| SEC-04 | Secretos cifrados en reposo | Credenciales en workspace | Cifrado o keyring documentado | M | P1 | Hecho (124a1cba) |
| SEC-05 | CSP de report-only a enforce | Cabeceras aplicadas | Sin `unsafe-inline` innecesario; reporte de violaciones | M | P2 | Pendiente |
| SEC-06 | Auditoría de dependencias en CI | `npm audit` manual | Job con umbral y revisión de avisos | S | P2 | Pendiente |
| SEC-07 | Tests de autenticación | Cobertura parcial | Bearer, ticket WS, CORS y expiración | M | P1 | Hecho (13a2c742) |
| SEC-08 | Redacción de logs | Puede incluir rutas o tokens | Test de redacción | S | P2 | Hecho (13a2c742) |
| SEC-09 | Borrado y retención de datos locales | Existe borrado de proyecto | Documento y comando de limpieza total | S | P2 | Pendiente |
| SEC-10 | Sandbox de renderizado de informes | HTML generado localmente | Sin scripts externos ni recursos remotos | M | P2 | Hecho (13a2c742) |
| SEC-11 | Firma y verificación de artefactos | No hay | Checksums y guía de verificación | M | P3 | Pendiente |

### WS-12 · Documentación y experiencia de desarrollo

| ID | Mejora | Evidencia | Aceptación | Esf. | Pri. | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| DOC-01 | Índice único de documentación | Docs dispersos y enlaces rotos | `docs/design/README.md` con estado y dueño | S | P1 | Hecho (6661116c) |
| DOC-02 | Índice de ADR con estado | 6 ADR sin índice de vigencia | Tabla aceptada/reemplazada | S | P2 | Pendiente |
| DOC-03 | Referencia de API generada | OpenAPI parcial | Publicada desde el esquema real | M | P2 | Hecho (8eae95f7) |
| DOC-04 | Diagramas de arquitectura actualizados | Pueden estar desfasados | Diagrama C4 y flujo de análisis verificados | M | P2 | Pendiente |
| DOC-05 | Guía de inicio en 5 minutos | README largo | Recorrido con API, UI y primer análisis | S | P1 | Pendiente |
| DOC-06 | Solución de problemas y FAQ | FAQ básica | Casos reales: puertos, DB, PDF, analizadores ausentes | M | P2 | Pendiente |
| DOC-07 | Guía de contribución | No hay | Convenciones, tests y revisión | S | P2 | Pendiente |
| DOC-08 | Scripts documentados | `verify`, `smoke`, `build:static` | Tabla con requisitos y resultados esperados | S | P2 | Pendiente |
| DOC-09 | Changelog y versión | Sin automatización | `CHANGELOG.md` desde commits | M | P3 | Hecho (8eae95f7) |
| DOC-10 | Checklist de release | Manual | Documento y script enlazados | S | P2 | Hecho (8eae95f7) |
| DOC-11 | Comprobador de enlaces | README cita archivos inexistentes | CI falla ante enlace roto | S | P2 | Pendiente |
| DOC-12 | Capturas y evidencias actualizadas | Evidencias antiguas | Capturas por release con fecha y ruta | M | P3 | Pendiente |
| DOC-13 | Documentar límites honestos | Dispersos | Página única: qué no hace APKG y por qué | S | P1 | Hecho (6661116c) |

### WS-13 · Empaquetado y distribución

| ID | Mejora | Evidencia | Aceptación | Esf. | Pri. | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| PKG-01 | Compilar y validar Tauri en Windows | `src-tauri` sin validación | Instalador reproducible y prueba de arranque | L | P2 | Bloqueado (cargo no instalado) |
| PKG-02 | Validar build estático | `build:static` existe | Test E2E del HTML único | M | P2 | Hecho (8eae95f7) |
| PKG-03 | Firma de instalador | No hay | Firma o decisión documentada de no firmar | M | P3 | Pendiente |
| PKG-04 | Política de actualización | No hay | Manual, sin telemetría, o auto-update explícito | S | P3 | Pendiente |
| PKG-05 | Directorio de datos en primer arranque | `~/.apkg` | Creación, permisos y migración | S | P2 | Pendiente |
| PKG-06 | Modo portable | No hay | Datos junto al ejecutable | M | P3 | Pendiente |
| PKG-07 | Diagnóstico local opt-in | No hay | Exportar bundle de logs sin datos sensibles | M | P3 | Pendiente |
| PKG-08 | Desinstalación y limpieza | No hay | Documento y opción de conservar datos | S | P3 | Pendiente |
| PKG-09 | Checksums de release | No hay | `SHA256SUMS` y verificación | S | P3 | Pendiente |

---

## 5. Orden de ejecución propuesto

### Ola 0 · Verdad y contrato (1–2 semanas)

Objetivo: que la UI y la API no puedan mentir ni romperse en silencio.

1. `TR-01`, `TR-02`, `BE-01`, `BE-02`, `QA-02`.
2. `TR-03`, `TR-07`, `TR-05`, `UX-14`, `FE-04`.
3. `DOC-01`, `DOC-13`, `TR-10`.

**Salida:** 100 % de rutas con modelo y error uniforme; ningún modo sintético sin etiqueta; toda ruta con carga, error y vacío.

### Ola 1 · Accesibilidad y base de componentes (2 semanas)

1. `A11Y-01` a `A11Y-05`, `A11Y-12`.
2. `DS-04`, `DS-06`, `DS-07`, `DS-09`, `DS-12`.
3. `QA-15`, `QA-08`.

**Salida:** 0 violaciones críticas de axe; formularios, tablas y diálogos accesibles; 3 vistas sin test cubiertas.

### Ola 2 · Flujo principal y navegación (3 semanas)

1. `UX-01`, `UX-02`, `UX-03`, `UX-04`, `UX-06`, `UX-07`.
2. `FE-05`, `FE-06`, `FE-07`, `FE-16` (primer tercio).
3. `TR-04`, `TR-08`, `UX-13`.

**Salida:** un usuario nuevo completa añadir → analizar → explorar → exportar sin ayuda; los enlaces reproducen la vista; los trabajos asíncronos se ven y se controlan.

### Ola 3 · Densidad, análisis y confianza (3–4 semanas)

1. `FE-01`, `FE-02`, `FE-08`, `FE-09`.
2. `AN-05`, `AN-06`, `AN-13`, `AN-18`, `AN-20`.
3. `UX-15`, `DS-08`, `AN-17`.

**Salida:** vistas grandes divididas; SOLID con pruebas de falsos positivos; confianza visible; drill-down gráfico operativo.

### Ola 4 · Escala y calidad medible (4 semanas)

1. `AN-03`, `AN-04`, `AN-19`, `AN-08`, `AN-09`.
2. `BE-03`, `BE-09`, `BE-10`, `BE-12`.
3. `QA-01`, `QA-03`, `QA-04`, `QA-06`.

**Salida:** análisis incremental medido en repositorios grandes; API paginada y observable; suite E2E y presupuestos en CI.

### Ola 5 · Ecosistema, informes y cierre (4 semanas)

1. `RP-02`, `RP-03`, `RP-04`, `RP-10`.
2. `IN-01`, `IN-03`, `IN-05`, `IN-06`, `IN-11`.
3. `PKG-01`, `PKG-02`, `DOC-03`, `DOC-09`, `DOC-10`.

**Salida:** informes equivalentes en todos los formatos; MCP y CLI documentados; integraciones honestas; paquete validado.

---

## 6. Definition of Done del backlog

El backlog se considera cerrado cuando:

- [ ] 0 rutas sin `response_model` y 0 respuestas sin test de contrato.
- [ ] 0 vistas o páginas sin estados de carga, error, vacío y reintento.
- [ ] 0 archivos de vista por encima de 600 líneas sin justificación escrita.
- [ ] ≤ 20 usos de `any` en `src` y 0 en módulos críticos.
- [ ] 0 violaciones críticas de accesibilidad en las 17 rutas.
- [ ] 100 % de paridad `es/en` en claves visibles.
- [ ] Bundle total ≤ 1.300 KB gzip y ningún chunk > 200 KB.
- [ ] Suite backend y frontend en verde, sin tests omitidos sin motivo.
- [ ] Cobertura mínima acordada en `parsers`, `scoring`, `workspace` y `exporters`.
- [ ] Todos los exportadores probados con un modelo mínimo real.
- [ ] Documentación sin enlaces rotos y con límites honestos.
- [ ] Paquete Tauri o build estático reproducible desde cero.

---

## 7. Lo que no se vuelve a proponer

| Idea | Motivo | Decisión |
| --- | --- | --- |
| `@tabler/icons-react` | Duplicaría la familia lucide ya usada | Rechazada |
| Storybook | La galería dev determinista cubre la regresión visual | Rechazada |
| `vaul` | El drawer propio ya cubre foco, Escape y `aria-modal` | Rechazada |
| `sonner` | El `Toaster` propio ya cubre tonos, cola y promesas | Rechazada |
| Sustituir Recharts | Los wrappers y `accessibilityLayer` ya están integrados | Rechazada |
| `cytoscape` | ReactFlow y Mermaid cubren los grafos | Rechazada |
| Reescritura de la UI en Rust/WASM | Sin equivalentes maduros para ReactFlow, Mermaid y Recharts | Rechazada |
| WeasyPrint como renderizador por defecto | Dependencias nativas; se mantiene como alternativa opcional | Rechazada como default |
| Entrega externa de informes (SMTP/webhooks) | Fuera del alcance local-first mientras no haya superficie real | Aplazada (`M-14b`) |
| Reglas Sonar o código inventados | Rompe “datos reales o nada” | Prohibida |
| Multi-usuario en la nube | APKG es local-first mono-usuario | Fuera de alcance |
| Telemetría remota por defecto | Privacidad local-first | Rechazada |

---

## 8. Cuadro de mando

| Métrica | Actual | Objetivo | Medición |
| --- | --- | --- | --- |
| Rutas con `response_model` | 10 / 67 | 67 / 67 | grep + test de contrato |
| Vistas con estados completos | Parcial | 27 / 27 | test de render por ruta |
| Archivos de vista > 600 líneas | 10 | 0 | script de inventario |
| `any` en `src` | 194 | ≤ 20 | grep |
| Violaciones axe críticas | Sin medir | 0 | Playwright + axe |
| Paridad i18n | Parcial | 100 % | `translations.test.ts` |
| Bundle gzip | 1.379,4 KB | ≤ 1.300 KB | `check:bundle` |
| Cobertura módulos críticos | Sin umbral | ≥ 80 % | pytest-cov |
| p95 API análisis | Sin medir | ≤ 2 s en fixture | benchmark |
| Tests backend | 1.170 passed | Sin regresiones | pytest |
| Tests frontend | 193 | Sin regresiones | vitest |

---

## 9. Decisiones abiertas

| Decisión | Opciones | Recomendación |
| --- | --- | --- |
| Jira y Slack | Sincronizar de verdad o retirar la promesa | Retirar credenciales si no hay sincronización en el corto plazo; mantener solo validación explícita |
| PWA/offline | Shell offline o solo build estático | Empezar por build estático verificado; PWA solo si hay demanda real |
| Lenguajes adicionales | C#, Go, Kotlin | No abrir hasta que el análisis Java/TS/Python tenga precisión medida |
| Firma de instalador | Firmar o documentar ausencia | Documentar primero; firmar cuando exista distribución externa |
| WeasyPrint | Instalar o mantener opcional | Mantener opcional y detectar en `capabilities` |
| Deuda técnica en horas | Fórmula propia o estándar | Documentar fórmula y hacerla configurable |
| Multi-usuario | Local-first o cloud | Mantener local-first; no abrir cloud sin requisito explícito |

---

## 10. Trazabilidad con documentos anteriores

| Documento anterior | Qué se conserva | Qué cambia aquí |
| --- | --- | --- |
| Doc 17 | Decisiones de repos de referencia y anti-repetición | Se incorporan a la sección 7 y se conectan con items concretos |
| Doc 18 | Evaluación de analizadores | Se convierte en AN-01, AN-02 y AN-11 |
| Doc 19 | Fases F1–F4 y visión 2027 | Se sustituye por olas verificables; lo ya hecho se marca y lo parcial se abre |
| Doc 20 | Auditoría y plan P1–P4 | P1 se refleja en TR-03, P2 en DOC-01, P3 en I18N-01, P4 en RP-10 |
| Doc 14 | Contrato de tipos | Se refuerza con TR-01, TR-02 y BE-01 |

---

## 11. Primeros diez movimientos concretos

1. **TR-01 + BE-01:** declarar modelos de respuesta en las rutas de mayor uso (`projects`, `analysis`, `exports`, `git_routes`).
2. **TR-02 + QA-02:** ampliar el test de drift y añadir contrato de error.
3. **TR-05 + UX-14 + FE-04:** estados de carga, error, vacío y `ErrorBoundary` por ruta.
4. **TR-07:** banner de modo estático/sample sin ambigüedad.
5. **A11Y-01 + A11Y-12:** auditoría axe y job de accesibilidad.
6. **DS-06 + DS-07:** campo de formulario y tabla accesibles como base.
7. **UX-04 + FE-07:** estado en URL para sección, filtros y entidad.
8. **UX-07:** bandeja de trabajos asíncronos con cancelación y reintento.
9. **FE-01 + FE-02:** dividir las dos vistas más grandes.
10. **AN-05 + AN-13 + AN-18:** SOLID con falsos positivos, confianza visible y determinismo.

Cada movimiento se cierra con test, medición, fila actualizada en este documento y entrada en `13_APPLIED_IMPROVEMENTS.md`.
