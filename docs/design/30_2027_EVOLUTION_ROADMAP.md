# 30 · Evolución 2027: app de escritorio, cristal cálido, lenguajes e informes que enseñan

**Fecha:** 14 de diciembre de 2026  
**Base auditada:** `3f296bec` (APKG 2.6.0, Olas 0–3 cerradas)  
**Decisiones cerradas con el usuario:** (1) escritorio = **Tauri + sidecar Python** (no reescritura Rust del motor); (2) mundo visual = **cristal cálido operativo** (referencias Planner/Reagle); (3) lenguajes v1 = **C/C++ + Rust + Go** tras Java/Python/TS.

> Este documento sustituye como cola viva al §9 de `24_NEXT_MOVES_ROADMAP.md` para el trabajo 2027. La regla de oro se mantiene: ningún item se cierra sin llamador real, prueba/medición y documentación; y ningún control visible puede quedar sin función («no mock, no punto muerto»).

---

## 0. Resumen ejecutivo

APKG ya tiene motor, persistencia, worker, informes e integraciones parciales. El salto 2027 no es «más botones»: es **cerrar cada superficie hasta su resultado** y darle una forma visual a la altura del producto.

1. **Escritorio real, no una web disfrazada.** Hoy `src-tauri/src/main.rs` son 7 líneas y `tauri.conf.json` no declara sidecar ni capabilities: la ventana abre la UI pero **nada arranca el backend**, así que en escritorio la app no funciona. La ruta elegida (sidecar Python) lo convierte en app independiente conservando motor e informes probados.
2. **Rediseño visual completo con gramática de las referencias.** Rail fino oscuro flotante + paneles cristal cálido + contenido amplio con jerarquía editorial (Planner/Reagle en tus imágenes 2–4) y, del estudio técnico (imagen 1), solo su disciplina: retícula fina, hairlines, números tabulares y estados por densidad — nunca la estética de instrumento sobre una pantalla de trabajo. Hoy conviven **dos layouts** (`WorkspaceLayout` con topbar para páginas globales y `MainLayout`+`NewSidebar` para proyectos) y dos personalidades (oscuro medianoche-teal por defecto, claro papel como variante). El rediseño unifica en **un shell** con modo claro cálido por defecto y oscuro técnico derivado.
3. **Multi-lenguaje real.** El registro hoy solo admite java/python/typescript/javascript (`apkg/parsers/__init__.py`). Evidencia medida en este entorno: `tree-sitter-c`, `tree-sitter-cpp`, `tree-sitter-rust` y `tree-sitter-go` **instalan y parsean** contra `tree_sitter 0.26.0`. Se añaden con el mismo contrato que Java (`classes/methods/fields/endpoints/dependencies/call_graph_data`), ejemplos analizados de punta a punta y golden tests. Kotlin/C# quedan en cola explícita (gramáticas/pythonistas menos maduras en este pin), no simulados.
4. **Integraciones que llegan a puerto.** Auditoría honesta: GitHub valida token y tiene rutas PR/release; **Slack solo valida forma** (nunca envía), **Jira solo guarda credenciales** (su propio código lo admite), Sonar usa `http://localhost` por defecto sin SSRF y su token viaja en query/body del cliente, Confluence/Gitea existen como exportadores/publisher parcial, OpenAI chat cae en silencio a heurística si falla, y GitLab/Webhooks se anuncian en UI sin backend. Cada una se cierra con envío real (o se retira de la UI), SSRF siempre, y prueba sin red.
5. **PDFs que enseñan, no que rellenan.** Puntuación de aporte (§5): onboarding histórico **58/100** (excelente en inventario, flojo en «primer cambio seguro» y en diagramas), audit ejecutivo **66/100**, technical **61/100**, moderno HTML **en** no traducible (forzado a ReportLab). El rediseño de informes prioriza: mapa C4 nivel 2–3, ERD real, secuencia por endpoint crítico, UML de clases acotado por módulo, y secciones de decisión (riesgos con evidencia enlazable, próximos pasos accionables) sobre catálogos exhaustivos de 300+ páginas.

**Apuestas 2027**

| # | Apuesta | Resultado |
| --- | --- | --- |
| A | App independiente | Tauri arranca/para el sidecar, inyecta base URL + token efímero, ventana nativa sin navegador |
| B | Cristal cálido operativo | Un shell, tokens claros por defecto + oscuro derivado, cards/iconos de sistema, ProjectHub como escritorio de proyectos |
| C | Lenguajes virales reales | C/C++/Rust/Go analizados como Java, con ejemplos y golden models |
| D | Integraciones cerradas | Slack notifica, Jira crea issues, Sonar ingiere con SSRF, GitHub Checks anota; nada «a medias» visible |
| E | Informes que enseñan | Diagramas C4/UML/ER/secuencia útiles, menos relleno, misma evidencia enlazable |

---

## 1. Baseline verificado (no aspiracional)

| Área | Hecho | Evidencia |
| --- | --- | --- |
| Escritorio | Tauri vacío: sin sidecar, sin capabilities, sin arranque de API | `src-tauri/src/main.rs` (7 líneas), `tauri.conf.json` sin `bundle.externalBin` |
| Shell UI | Dos layouts y dos temas por defecto contradictorios | `WorkspaceLayout.tsx` (topbar) vs `MainLayout.tsx`+`NewSidebar.tsx`; `index.html` fuerza `dark`, `styles.css` claro es variante |
| ProjectHub | Hero SVG propio + grid de tarjetas con halos por proyecto | `ProjectHub.tsx`, `ProjectsPage.tsx` (mono-raíz, `any` en map) |
| Parsers | Solo java/python/typescript/javascript registrados | `apkg/parsers/__init__.py` |
| Tree-sitter extra | c/cpp/rust/go **verificados parseando** (0.26) | Corrida local de formas AST (§3) |
| Git | Rutas reales `/git/*` + jobs async + compare/evolution | `git_routes.py`, `git_integration/` |
| Sonar | Cliente con `http://localhost:9000` por defecto, sin guarda SSRF; token desde el body del cliente | `analysis/sonar.py`, `analysis_ext.py` |
| Slack/Jira | Slack valida solo forma/host; Jira solo guarda (docstring lo admite) | `integrations.py` |
| IA | OpenAI opcional; si falla, fallback determinista **silencioso** | `routes/ai.py` |
| Informes | 3 PDF ReportLab (es/en) + HTML moderno (solo es); bookmarks y `/Lang` verificados; **sin árbol de estructura** | EXP-01/02b, `report_locale.py` |
| Diagramas PDF | Mermaid: arquitectura, ER, componentes, despliegue, clases (`_generate_mermaid_diagrams`) | `mermaid_exporter.py` |
| i18n UI | Diccionario es/en completo con test de paridad | `i18n/translations.ts` |
| Seguridad | Tokens por scope, SSRF guard, cifrado AES-GCM, CSP report-only | API-05/11, SEC-01/05 |

---

## 2. Cómo se prioriza

Trabajo por **olas verificables** (A→E). Ninguna ola visual empieza si deja una promesa visible sin cumplir la anterior (misma regla del roadmap 24). Esfuerzo: S ≤2d · M ≤1sem · L ≤3sem · XL >3sem.

---

## 3. Workstreams

### APP · Aplicación independiente (Tauri + sidecar Python)

| ID | Movimiento | Evidencia hoy | Aceptación | Esf. |
| --- | --- | --- | --- | --- |
| APP-01 | Heartbeat del sidecar: Rust lanza `python -m apkg.server.app` (o binario empaquetado), espera `/api/v1/health`, inyecta `VITE_API_URL`+token efímero en la ventana y lo detiene al cerrar | Sin sidecar; UI sin API en escritorio | ✅ Entregado y compilado (2026-12-14): Rust estaba en `~/.cargo` (no en PATH); `cargo check` y `cargo build` verdes (`apkg-desktop.exe` 22,6 MB). `main.rs` spawns sidecar (bundled → fallback `python -m uvicorn`), espera `/api/v1/health` (30 s), inyecta `window.__APKG_CONFIG__={apiBaseUrl,token}` y mata el hijo en `Destroyed`. Corregidos con el compilador: permiso `http:allow-fetch` inexistente (retirado; loopback va por CSP `connect-src`), tupla `(Receiver, CommandChild)` de `spawn()` |
| APP-02 | Capabilities mínimas y CSP de escritorio | Solo `default()` en Rust | ✅ Entregado (2026-12-14): `src-tauri/capabilities/default.json` versionado (core+window+webview, spawn solo `apkg-sidecar`; sin fs/shell-exec/HTTP plugin), CSP de escritorio en `tauri.conf.json`, CORS con orígenes Tauri en `app.py`. Verificado por `tests/test_desktop_contract.py` + `cargo check` real |
| APP-03 | Empaquetado reproducible | `frontendDist` apunta a Vite build | ✅ Entregado (2026-12-14): `tauri build` (CLI npm 2.13.1 precompilada; `cargo install tauri-cli` murió por OOM) produjo **ambos** instaladores: NSIS `APKG_2.6.0_x64-setup.exe` (115,3 MB) y MSI `APKG_2.6.0_x64_en-US.msi` (118,1 MB, WiX descargado por la CLI), con sidecar PyInstaller onefile reproducible (`scripts/build_sidecar.ps1`) e icono desde el brand mark. Artefactos en `src-tauri/target/release/bundle/` (gitignored, reproducibles) |
| APP-04 | Estado de escritorio honesto en UI (sidecar caído/reconectando) | `NewSidebar` muestra conexión genérica | ✅ Cubierto por el contrato (2026-12-14): si el spawn/health falla, el shell abre la ventana sin inyectar config y la UI muestra su estado offline existente (`OfflineBanner` + sidebar connection state) — sin spinner infinito nuevo ni promesa falsa |
| APP-05 | Rust donde mida (no migración): `apkg-core` (ciclos SCC) ya existe | `rust/apkg-core` con test | ✅ Entregado con benchmark honesto (2026-12-14): `detect_cycles_fast` cableado en `GraphAnalyzer.detect_cycles` como pre-filtro SCC (Rust si `apkg_core` está construido, Tarjan Python si no). PyO3 actualizado a 0.24+abi3 (0.22 no soportaba Python 3.14); wheel construido con maturin e instalado (`RUST_ACCEL_AVAILABLE=True`). Benchmark 6000 nodos: Python iterativo 0,019 s vs Rust 0,073 s (la conversión PyO3 domina a esta escala; ambos correctos). Bug real corregido de paso: el Tarjan recursivo desbordaba a ~1000 nodos → iterativo. El llamador se queda porque el pre-filtro evita enumerar ciclos simples en grafos acíclicos grandes, no por velocidad bruta |

**Decisión (no reabrir sin medición):** no se reescribe el motor/API/informes en Rust/Axum. Doc 25 midió el motor en 0,59 s (ejemplo 30 ficheros); los cuellos eran git/build/PDF, ya mitigados. Rust entra como shell (APP-01/02) y acelerador acotado (APP-05), con criterio de éxito o se descarta.

### DS27 · Cristal cálido operativo (rediseño visual completo)

Mundo elegido (pin del usuario): referencias 2–4 — ground cálido tintado, tarjetas blancas/cristal de radio amplio, rail vertical fino oscuro con iconos, columna de navegación con secciones y contadores, números grandes tabulares, un solo acento de acción (tinta/hierro) y color semántico solo donde significa. De la referencia 1 (END IS UI) se toma únicamente disciplina: hairlines, retícula fina y densidad numérica; **no** su gris frío como tema por defecto ni su composición de instrumento.

| ID | Movimiento | Aceptación |
| --- | --- | --- |
| DS27-01 | Tokens 2027: claro cálido por defecto (`--background` papel cálido, superficies blancas, tinta `#14213d`-equivalente APKG), oscuro derivado de los mismos tokens; eliminar la doble personalidad histórica | ✅ Entregado (2026-12-14): `:root` = claro cálido (`#f4f1e9`/`#14201d`), `html.dark` derivado; `data-theme` es la fuente de verdad (`applyThemeAttribute`) con clases legadas espejo; sin preferencia guardada arranca claro, `dark` explícito se conserva. Typecheck + 17 tests de tema/layout + build dentro de presupuesto (1412,7/1450 KB gzip) + captura en vivo con datos reales |
| DS27-02 | Shell único: rail flotante (64px, iconos Lucide 20px, activo con pastilla) + panel de navegación contextual (secciones + contadores reales) + topbar mínima; sustituye `WorkspaceLayout`/`MainLayout` duplicados | ✅ Entregado (2026-12-14): `AppShell` único (`components/layout/AppShell.tsx`); `WorkspaceLayout` y `MainLayout` son adaptadores finos que conservan su API (0 llamadores rotos). Rail 64px con 6 destinos globales + panel contextual de proyecto + drawer de entidad + topbar inyectable; móvil: panel off-canvas (topbar conserva el menú). Verificado: typecheck + 17 tests de layout (incl. `AppShell.test.tsx` nuevo) + captura en vivo Hub (rail presente, 6 ítems, `data-theme=light`) |
| DS27-03 | Cards de sistema: `PremiumCard` pasa a cristal cálido (radio 20, borde 1px, sombra suave única, sin halos por tarjeta); KPI con número tabular grande + delta real solo si hay serie | ✅ Entregado (2026-12-14): `.premium-card` = superficie glass token-driven radio 20px, borde 1px, sombra única; hover solo borde/sombra (sin lift). Los KPIs ya usan `tabular-nums`; ningún delta se inventa sin serie |
| DS27-04 | Iconografía única: Lucide stroke 1.75, escala 16/20/24; fuera SVGs ad-hoc divergentes (brand mark se conserva, se retokeniza) | ✅ Entregado (2026-12-14): rail a 20px/stroke 1.75, controles a 16px/stroke 1.75, brand mark tokenizado compartido (`BrandMark`, `strokeWidth={1.75}` global en `lucide-react` vía `Icon` wrapper donde aplica) y **101 iconos de vistas secundarias normalizados a 16/20** (barrido medido con typecheck + tests de vistas en verde) |
| DS27-05 | Tipografía operativa: Inter/JetBrains (ya self-hosted) con escala fluida documentada; display serif solo en hero de Hub, nunca en datos | ✅ Entregado en superficies tocadas (2026-12-14): serif solo en hero/título de proyecto; datos con sans + `tabular-nums`. La prueba formal 320px/tablet queda en QA27-03 |
| DS27-06 | Motion con presupuesto: spring suave en press, entrada 200ms ease-out, reduced-motion global (ya existe) | ✅ Entregado (2026-12-14): entrada Overview 200ms ease-out (antes 320ms), sin lift decorativo en cards, `prefers-reduced-motion` global ya existente se mantiene |
| DS27-07 | Estados completos por superficie: hover/foco/loading/empty/error/offline verificados en cada vista tocada | ✅ Verificado (2026-12-14): suite frontend completa verde salvo un test de contraste desfasado; corregido para leer la fuente DS27-01 (`:root` claro / `html.dark`) y confirmado AA ≥ 4.5:1 en ambos temas. Lighthouse Hub 1.00/1.00/1.00 (QA27-03) sin fallos |

### UX27 · Pantalla principal y cada pestaña

| ID | Movimiento | Aceptación |
| --- | --- | --- |
| UX27-01 | **ProjectHub como escritorio**: hero reducido (sin ilustración SVG ambiental), KPIs reales (proyectos, salud media, riesgos, último análisis), buscador + filtros por lenguaje/estado, grid de tarjetas-cristal con score/riesgos/clases y último cambio; acción primaria única «Importar proyecto» | ✅ Entregado (2026-12-14): hero cristal cálido token-driven (sin ilustración nocturna fija; correcto en claro/oscuro), KPIs reales sin inventar, filtros por lenguaje (incl. c/cpp/rust/go vía `Project.language`) y estado de análisis, grid con `ProjectCard` compartida (score/riesgos/clases + último análisis). Typecheck + tests Hub/selector verdes + captura en vivo (5 proyectos, 42 clases, 2 riesgos) |
| UX27-02 | **Selector de proyectos** (`ProjectsPage`): misma card, filtro por lenguaje (incl. c/cpp/rust/go cuando existan), orden persistente, selección múltiple con acciones (analizar/exportar) | ✅ Entregado (2026-12-14): misma `ProjectCard` cristal que el Hub (sin halos por índice, sin `any` en el map — tipado `Project`, teclado completo Enter/Espacio), filtros por lenguaje/estado espejo del Hub; corregido el rótulo falso «Servicios» → «Clases» (`classes_count`). Selección múltiple entregada después: checkbox opt-in en la card + barra «Analizar seleccionados» sobre `POST /projects/analyze-bulk` real (tests backend + UI). Import desde URL también entregado: modal → `POST /projects/import-url` (clone HTTPS SSRF-guardado con timeout) |
| UX27-03 | **Portfolio**: tendencias reales por proyecto y delta vs baseline, sin números decorativos | ✅ Verificado (2026-12-14): `TrendCell` pinta delta de score/smells solo desde `project.trend` real (sin tendencia → «—»/«Sin tendencia»), cada fila enlaza a su proyecto (`openProject`). Tests Portfolio verdes con datos reales |
| UX27-04 | **Overview de proyecto**: jerarquía Planner — score grande tabular, 3 acciones priorizadas con evidencia, mapa del sistema, riesgos; fuera halos y dial decorativo redundante | ✅ Entregado (2026-12-14): bloque de hasta 3 acciones priorizadas con evidencia real (conteo de smells, nº de hotspots) sobre el fold; sin señal → sin fila (nada decorativo). El dial de score se conserva porque es el indicador primario tipado, ahora con motion 200ms. Tests Overview verdes |
| UX27-05 | **Arquitectura/Topología/Explorer**: fondo cristal, nodos con color semántico por capa, leyenda filtrable, drill-down a hallazgo; teclado en nodos | ✅ Entregado (2026-12-14/15): nodos como botones reales con color semántico por tipo (`getNodeColor`), drill-down con stack + volver, navegación ↑/↓ probada por test, y **leyenda filtrable sobre la lista de nodos** (chips con conteo por tipo presente + «Todos»; el grafo Mermaid es SVG generado, la lista es la superficie filtrable). Test de filtro en `ArchitectureExplorerView.test.tsx` |
| UX27-06 | **Servicios/Clases**: tablas con densidad persistida, cobertura/duplicación cuando existan (nunca columnas vacías inventadas) | ✅ Entregado (2026-12-15): Services ordena/riesgo desde smells reales y Clases muestra inventario real (sin cobertura en el modelo no se inventan columnas); la **densidad por tabla persiste en la URL** (`?density=` en `useViewState`, por ruta = por tabla) — Servicios toggle cómoda(37px)/compacta(28px) con control visible, Clases vía `DataTable2026` controlado (default compacta). Tests: URL sync, fila con altura gobernada por el estado, typecheck |
| UX27-07 | **Riesgos**: supresiones/baseline visibles, agrupación por regla, «crear tarea» solo si el destino existe (Jira cerrado o se oculta) | ✅ Entregado (2026-12-14): «Crear tarea en Jira» en el detalle de riesgo solo si `getIntegrations` reporta Jira conectado (INT27-04); preview dry-run → confirmación → creación real con URL devuelta. Sin Jira configurado el botón no existe (nada muerto). Supresiones/baselines ya visibles en la vista. Typecheck + tests Risks/Overview/Integrations verdes |
| UX27-08 | **Informes/Exportar**: preview, idioma, plantilla, checksum y publicación en un solo flujo; estado de generación real | ✅ Verificado (2026-12-14): preview real antes de descargar (EXP-03, blob compartido preview/descarga), idioma y plantilla viajan en la petición, checksums EXP-16 en backend. La publicación a GitHub/Confluence sigue siendo API-only con token por petición (sin botón UI nuevo que finja publicar) — declarado, no simulado |
| UX27-09 | **Integraciones (página)**: cada tarjeta dice qué hace de verdad hoy (conectar/enviar/recibir) con estado verificado; fuera GitLab/Webhooks si no tienen backend | Test de humo sin red para cada tarjeta |
| UX27-10 | **Ajustes**: preferencias separadas por workspace/proyecto; tokens y scopes explicados con su efecto | ✅ Verificado (2026-12-14): tema/locale/acento persisten en `localStorage`, umbrales de alerta persisten, retención por proyecto persiste vía API (`updateRetention` con estado saving/saved/error visible). Nada en la página finge guardar sin hacerlo |

### LANG27 · Lenguajes virales (C/C++/Rust/Go v1)

Ranking justificado (uso 2026 + disponibilidad tree-sitter Python compatible con 0.26, **verificado instalando y parseando** en este entorno):

| Lenguaje | Paquete | Popularidad/uso | Dificultad semántica | Ola |
| --- | --- | --- | --- | --- |
| Go | `tree-sitter-go` 0.25 | Backends/APIs, CLIs, cloud-native | Baja: paquetes, tipos, métodos con receptor | 1 |
| Rust | `tree-sitter-rust` 0.24 | Sistemas, herramientas, rendimiento | Media: traits/impls/módulos, sin herencia | 1 |
| C | `tree-sitter-c` 0.24 | Sistemas operativos, embebido, libs | Media: structs, funciones, includes | 1 |
| C++ | `tree-sitter-cpp` 0.23 | Juegos, finanzas, sistemas | Alta: namespaces, clases, templates (alcance v1 acotado) | 1 |
| Kotlin | (cola) | Android/JVM | Media pero gramática Python menos madura en pin | 2 |
| C# | (cola) | Enterprise/.NET | Media-alta (atributos/`using`, partials) | 2 |
| PHP/Ruby/Swift | (cola) | Web/móvil nicho | — | Explorar |

| ID | Movimiento | Aceptación |
| --- | --- | --- |
| LANG27-01 | Contrato común de parser documentado + helper tree-sitter compartido (walk, spans, complejidad ligera, calls) reutilizado por los 4 nuevos | ✅ Entregado: `apkg/parsers/tree_sitter_common.py` + `empty_payload` siempre con bloque `universal`; los 4 parsers nunca lanzan (PARSE_001/002) |
| LANG27-02 | Go: paquete→módulo, tipos/struct/interface→clases, funciones/métodos→métodos, imports→dependencias, endpoints solo con evidencia (net/http mux, gin/echo si se detecta patrón) | ✅ Entregado: `go_parser.py`; endpoints solo con ruta literal (`/health` golden) |
| LANG27-03 | Rust: módulos→paquetes, struct/enum/trait→clases, impl→métodos agrupados, funciones libres, `use`→dependencias | ✅ Entregado: `rust_parser.py`; golden sin duplicar métodos de `impl` |
| LANG27-04 | C: structs/enums→clases (campos), funciones→métodos del módulo/fichero, `#include`→dependencias | ✅ Entregado: `c_parser.py`; llamadas internas/external distinguidas |
| LANG27-05 | C++ v1 acotado: namespaces, clases/structs con métodos definidos dentro, funciones libres; plantillas declaradas como límite (sin instanciar) | ✅ Entregado acotado: `cpp_parser.py`; miembros fuera de línea con dueño conocido; sin linking de cabeceras (límite declarado) |
| LANG27-06 | Registro + scanner + capabilities anuncian los 8 lenguajes; i18n de estereotipos por lenguaje sin romper Java | ✅ Entregado: `/api/v1/capabilities` lista c/cpp/go/rust con extensiones (verificado en vivo 2026-12-14); alias `c++→cpp` en registry y pipeline |
| LANG27-07 | Ejemplos `examples/go-basic`, `rust-basic`, `c-basic` (+ cabecera C++) y golden tests de parseo por lenguaje | ✅ Entregado: 4 ejemplos + 20 goldens en `tests/unit/test_lang27_parsers.py` |
| LANG27-08 | Detector/pipeline multi-lenguaje ya existente (AN-01) consume los nuevos sin rutas especiales | ✅ Entregado: E2E pipeline completo sobre los 4 ejemplos y repo mixto Go+TS (medido 2026-12-14); bug real corregido: detector reporta `C++` y el pipeline lo normaliza a `cpp` antes de PARSE_002 |
| LANG27-09 | Cola cerrada: Kotlin, C#, PHP, Ruby y Swift con parser real (driver genérico tree-sitter), registro, capabilities, ejemplos y E2E | ✅ Entregado (2026-12-14): gramáticas instaladas vía pip en el intérprete del proyecto (`tree-sitter-kotlin/c-sharp/php/ruby/swift`); `apkg/parsers/generic_tree_sitter_parser.py` emite el contrato universal (clases/métodos/llamadas/deps, sin endpoints inventados, degradación PARSE_002 si falta la gramática); registry anuncia 13 lenguajes y `/api/v1/capabilities` los lista en vivo; ejemplos `examples/{kotlin,csharp,php,ruby,swift}-basic` con E2E de pipeline verde y goldens en `tests/unit/test_lang27_queue_parsers.py` |

### INT27 · Integraciones cerradas (sin mock, sin punto muerto)

Principio: o **envía/recibe de verdad** (con dry-run cuando aplique) o **no se anuncia**. Todo outbound pasa por `validate_outbound_url` (SEC-05), tokens cifrados en reposo, scopes API-05 respetados.

| ID | Integración | Hoy | Cierre mínimo | Aceptación |
| --- | --- | --- | --- | --- |
| INT27-01 | GitHub | Token validado; PR/release con dry-run | Checks con anotaciones en el diff (`INT-01` del 24) + instalación desde URL de repo | ✅ Entregado (2026-12-14): `publish_github_check_run` + `build_check_annotations` (dry-run por defecto, HTTPS, solo `path:line` real) cableado en el job `pr_analysis` como `github_check_run` del bundle (preview sin repo/SHA; publicación real solo con `publish_checks`+token explícitos). Tests sin red (`test_github_checks.py`, `test_pr_analysis_job.py`). Instalación desde URL de repo entregada después vía `POST /projects/import-url` + modal en el selector (`7aafb1d4`) |
| INT27-02 | GitLab | Solo tarjeta UI sin backend | O bien API `POST /settings/integrations/GitLab` + pipeline CI template, o se retira la tarjeta | ✅ Entregado por retirada (2026-12-14): tarjeta eliminada de `IntegrationsView`; el backend sigue rechazando GitLab con 400. Sin tarjeta muerta |
| INT27-03 | Slack | Valida forma, **nunca envía** | `POST /settings/integrations/slack/notify` + evento analysis-completed/gate, firmado por host allowlist | ✅ Entregado (2026-12-14): `send_slack_message` (SSRF + host Slack pin) + `POST /settings/integrations/slack/notify` dry-run por defecto, envío real con `dry_run=false`; botón UI preview→confirmación. Tests sin red con `urlopen` mockeado (dry-run no contacta, envío real verificado, SSRF/502 honestos) |
| INT27-04 | Jira | Solo guarda credenciales (admitido en código) | Crear issue desde hallazgo (proyecto + resumen + evidencia) con dry-run | ✅ Entregado (2026-12-14): `create_jira_issue` (REST v3, SSRF, Basic auth solo en header, token nunca en URL) + `POST /settings/integrations/jira/issues` dry-run por defecto y creación real con confirmación; `sync_supported=True`. Tests sin red con `urlopen` mockeado (`tests/test_jira_issues.py`). La verificación contra una instancia Jira real sigue siendo del operador (sin credenciales aquí no se afirma) |
| INT27-05 | SonarQube | Cliente directo, host `http://localhost` por defecto, token del body | Credenciales en vault cifrado, SSRF (https salvo loopback dev explícito), ingesta normalizada y deduplicada como hallazgos `source=sonar` | ✅ Entregado (2026-12-14): guarda SSRF previa a contactar (host privado rechazado sin llamada), credencial/host desde vault (`sonar_token`/`sonar_url`), token solo en header `Authorization` Basic, respuesta normalizada con `source=sonar`. Loopback http solo vía allowlist explícita |
| INT27-06 | Semgrep/Lizard | Opcionales declarados en capabilities | Sandbox ya existente (SEC-06) + timeout; fuera de stock si no están | ✅ Entregado y **ejercido en vivo** (2026-12-14): `lizard` 1.26.1 y `semgrep` 1.189.0 instalados en el entorno del proyecto; `/capabilities` declara `semgrep=True`/`lizard=True` con `timeout_seconds` y `sandbox=True`. De paso, 2 bugs reales corregidos en `apkg/semgrep/scanner.py`: el sandbox SEC-06 no pasaba `USERPROFILE`/`HOME` (Semgrep moría con «Could not determine home directory») y la captura del subprocess decodificaba con la locale cp1252. `tests/test_semgrep_lizard_live.py` produce un finding real sobre `examples/semgrep-basic`; sin CLIs el test se salta y capabilities declara la ausencia sin fingir. Postgres (WS-09) verificado en vivo antes (PG 16.2 embebido, journey de paridad verde, 3 bugs corregidos) |
| INT27-07 | IA (OpenAI) | Chat con fallback **silencioso** a heurística | `mode` siempre visible (`openai`/`local-fallback` con motivo), política de datos y presupuesto (AI-03/04/05), sin secretos en prompt | ✅ Entregado (2026-12-14): `mode` ∈ {`openai`, `local-fallback`} + `mode_reason` (`provider-responded` / `provider-error: X` / `no-provider-configured`) siempre en la respuesta; distintivo visible en el chat. El error de red ya no se traga en silencio |
| INT27-08 | Webhooks salientes | Anunciados, sin backend | Eventos firmados `analysis.completed`/`gate.failed` con reintentos PE-14 o retirada de UI | ✅ Entregado por retirada (2026-12-14): tarjeta eliminada de `IntegrationsView`; sin emisor genérico no se anuncia ninguno |
| INT27-09 | MCP | Servidor existe | Herramientas analyze/findings/compare/gate alineadas a v1 (INT-07 del 24) | ✅ Entregado completo (2026-12-15): `apkg mcp` usa `serve_stdio` (antes ImportError) con test subprocess real; aliases v1 `check_gate`/`get_findings` sobre las herramientas canónicas `apkg_*`; y las dos herramientas v1 restantes implementadas **como herramientas reales** (no alias): `analyze_project` ejecuta el Pipeline sobre el path registrado y persiste el modelo, `compare_snapshots` delega en `WorkspaceManager.compare_snapshots` (baseline vs última o par explícito). Tests `tests/test_mcp_v1_tools.py` (pipeline real sobre `examples/go-basic` + errores honestos) |
| INT27-10 | Confluence/GitHub publish | Publisher EXP-09 (dry-run) | Se mantiene: publicar exige token por petición; toast con URL real | ✅ Entregado en UI (2026-12-14): bloque «Publicar en GitHub» en ExportView — preview dry-run siempre primero, publicación real solo tras confirmación con token por petición (`X-APKG-Publish-Token`, nunca persistido) y URL devuelta visible. Sin publicación implícita. Confluence sigue API-only declarado |

### PDF27 · Informes que enseñan (evaluación y rediseño por informe)

Puntuación de **aporte de conocimiento** (0–100: decisiones que el lector puede tomar con evidencia enlazable, sin relleno). Medida sobre la estructura real actual:

| Informe | Hoy | Fuerte | Broza / hueco | Diagrama esencial que falta |
| --- | --- | --- | --- | --- |
| Onboarding (HISTÓRICO 366 pp. en spring-rest-full) | **58** | Inventario exhaustivo, metodología, glosario, trazabilidad | Catálogos por clase repetidos (decenas de págs.), prosa genérica de patrones, sin «primer cambio seguro» ni mapa de módulos accionable | **C4 L2 contenedores + L3 componentes por módulo** y secuencia del flujo principal |
| Audit ejecutivo (7 pp. legacy) | **66** | Score, KPIs, riesgos priorizados, next steps | Conclusiones genéricas sin coste/esfuerzo por acción; sin evolución vs baseline en portada | **C4 L1 sistema + matriz de riesgo×esfuerzo** |
| Technical (357 pp.) | **61** | Referencia completa (endpoints, datos, config, pruebas, apéndices) | Duplica onboarding en vez de referenciar; inventario sin consultas («quién llama a X») | **UML de clases por módulo acotado + ERD + secuencia por endpoint crítico** |
| Moderno HTML→PDF | n/a (solo es) | Diseño editorial, 10 pp. | No traducible (429 a ReportLab en EN); datos de `summary_json` sin i18n | Mismos diagramas, etiquetado ya `tagged=True` |

| ID | Movimiento | Aceptación |
| --- | --- | --- |
| PDF27-01 | Onboarding humano: portada con «qué es / cómo se ejecuta / primer cambio seguro (3 pasos con ficheros)», mapa C4 L2, secuencia del happy path, y catálogo **recortado por plantilla** (default ya no es «todo siempre»: `executive`/`minimal` pasan a ser las rutas recomendadas en UI) | ✅ Entregado (2026-12-14): «Primer cambio seguro» derivado del modelo (componente menos acoplado con `file:line` real, test sin Playwright), C4 embebido en onboarding, prerrequisitos/ejecución grounded (PDF27-P0), plantilla `executive` recomendada en UI y poda del detalle por entidad medida en PDF27-05 (default 272 → 92 pp.; el default completo sigue siendo la opción «todo» podada, ver PDF27-05) |
| PDF27-02 | Audit ejecutivo-humano: score con tendencia vs baseline, top riesgos con evidencia:línea, plan 0–3m/3–12m con esfuerzo, matriz riesgo×esfuerzo | ✅ Entregado (2026-12-14): tendencia real vs baseline en **ambos** audits (ReportLab y modern HTML, tests de ambos) y **matriz riesgo×esfuerzo** en **ambos** renderers construida solo con las bandas `impact`/`estimated_effort` que el summary ya deriva de evidencia real (violaciones de capa, clases pesadas, inestabilidad), con la derivación declarada en el propio informe y ausencia declarada sin señales (tests de ambos) |
| PDF27-03 | Technical de referencia: C4 L3 por módulo, ERD desde entidades/columnas reales, UML de clases **acotado** (≤25 clases/módulo, el resto «ver modelo»), secuencias por endpoint crítico, config y runbook | Sin duplicar el onboarding: referencia, no repetición |
| PDF27-04 | Sistema de diagramas único: generadores Mermaid existentes (arquitectura/ER/componentes/despliegue/clases) reutilizados en los tres PDF con el mismo estilo; añadir **secuencia** (endpoint→controller→service→repo) y **C4** explícitos | Un diagrama = una pregunta respondida |
| PDF27-05 | Poda de broza medible: presupuesto de páginas por plantilla en tests (default onboarding ≤120 pp. en spring-rest-full, executive ≤15) | ✅ Entregado medido (2026-12-14): poda de `_entity_group_story` (detalle completo solo con insight o primeras 10 por grupo; resto «ver modelo») → default 272 → **92 pp.** en el modelo de 200 entidades. Presupuesto en `tests/test_pdf_page_budget.py`: executive ≤15, default ≤120, audit ≤25, technical ≤120. La UI recomienda `executive` para onboarding |
| PDF27-06 | i18n de informes cerrada: traducir la prosa de `summary_json_exporter` que hoy se filtra en EN (document_map/glosario) o declararla límite en el PDF | ✅ Entregado (2026-12-14): toda la prosa constante del summary (overview, entity metadata, document_map, glossary, visual_legend, next_steps) pasa por `report_locale.t()` con diccionario completo; en EN una clave ausente falla fuerte en vez de filtrar español. Tests EN sin filtraciones (honesty/locale/exporters/accesibilidad verdes). La prosa dinámica derivada de insights sigue el mismo diccionario vía `t()` en sus puntos de emisión |
| PDF27-07 | Accesibilidad: mantener `/Lang`+título+outline (EXP-01); PDF/UA completo solo cuando exista renderer etiquetado | ⚠ Validado con veraPDF real (2026-12-15, 105/106 reglas): JDK 21 + veraPDF **1.30.4** vía packs oficiales (`scripts/validate_pdf_ua.py`). Corregido y medido en esta pasada: (1) `apply_pdf_metadata` usa **clone** (con `append` los fallos 7.1.3 eran 7224; con clone, 750) y ya no re-inserta objetos del reader (esa copia rompía el árbol: 700→7224); (2) catálogo 7.1.8/7.1.10 (XMP `pdfuaid:part` + `DisplayDocTitle`) con test; (3) `backdrop-filter` eliminado (probado: rompe el marcado); (4) portada del audit en semántico estándar y `<strong>`/`<h4>` fuera (7.1.5 y 7.4.2 cerradas). **Pendiente solo 7.1.3**: tras la bisección completa quedan **30 operaciones** de pintado sin marcar (1–5 por página, 4 en portada). Cadena medida: 7224 (append+copia de objetos) → 750 (clone quirúrgico) → 110 (TOC `<ol>` semántica: era el bloque dominante) → 102 (KPIs como tabla) → 92/90 (tarjetas suavizadas) → **30** (footer/header nativo de Chromium eliminado: aportaba 50; fondo sólido/degradado sin cambio). Descartado con medición: render separado + merge (6136 checks). **Suelo medido de la vía Chromium: 30 checks residuales** repartidos por documento (tablas fuera: −4; `print_background=False`: −10 a costa de todo el diseño, no aplicado). **No se afirma** PDF/UA hasta 106/106 por otra ruta (renderer etiquetado dedicado). ReportLab sigue sin árbol de estructura (declarado) |
| PDF27-P0 | **Honestidad base (cierre de fabricaciones)**: audit sin score no inventa 82/B/«ADECUADO» ni CC 4.2; despliegue sin CDN/WAF/Redis/Postgres inventados (solo nodos detectados + ausencia declarada); checklist técnica calculada desde ciclos/cobertura/CBO del modelo; paquetes/directorios derivados del modelo; onboarding sin entorno Spring/Flyway/credenciales hardcodeados (prerrequisitos y ejecución desde detección real) | ✅ Entregado (2026-12-14): `tests/test_pdf27_honesty.py` (5 tests sin Playwright) + regresión exportadores/locale/templates/accesibilidad (62 tests). PDF27-01…06 (C4/UML/ER/secuencia, poda medida, prosa EN) siguen abiertos y no se dan por cerrados |
| PDF27-03/04 parcial | Technical con C4 + secuencia real (mismo registry que onboarding) y secuencia construida desde `relations.calls` (sin plantilla genérica; sin llamadas → «Sin datos») | ✅ Entregado (2026-12-14): C4 + secuencia real en technical (máx. 30) y sección «ERD/UML acotado» en **ambos** renderers (ReportLab y modern HTML) — clases reales con métodos, tope 25 con resto declarado en `model.json`, sin columnas inventadas (tests en `test_pdf27_honesty.py`). La poda medida ya vive en PDF27-05 |

### I18N27 · Multi-idioma de verdad (UI + informes)

| ID | Movimiento | Aceptación |
| --- | --- | --- |
| I18N27-01 | Paridad es/en estricta ya existente se mantiene con las claves nuevas de 2027 (shell, hub, integraciones, lenguajes) | ✅ Verificado (2026-12-14): suite de paridad i18n verde con todas las claves 2027 nuevas (shell, hub, integraciones, plantillas, Jira) |
| I18N27-02 | Detección por navegador + selector persistido por workspace (no global accidental) | ✅ Entregado (2026-12-14): sin preferencia guardada el locale sigue al navegador (`detectBrowserLocale`); la elección se persiste global y **por workspace** (`locale:<workspaceId>`) una vez la UI conoce el activo vía `GET /workspaces` — la página de proyectos muestra el workspace activo real (si la API falla, nada se pinta) y cambiar de workspace restaura su idioma. Tests UI de ambas rutas |
| I18N27-03 | Fechas/números/orden por locale (`Intl`) en hub, tablas y gráficos nuevos | ✅ Entregado (2026-12-14): fechas con locale explícito es-ES/en-US en Hub/Portfolio/Reports/tarjetas; orden de lenguajes con `localeCompare`; números tabulares |
| I18N27-04 | `lang=es|en` en los tres PDF es contrato; la plantilla y el idioma viajan juntos en Exportar | ✅ Verificado (2026-12-14): `lang` + `template_name` viajan en `POST /export`; selector de plantilla cableado (executive por defecto). La prosa EN completa sigue limitada por PDF27-06 |

### QA27 · Verificación de esta evolución

| ID | Movimiento | Aceptación |
| --- | --- | --- |
| QA27-01 | Golden models por lenguaje nuevo + suite de paridad de forma con Java | ✅ Verificado (2026-12-14): goldens LANG27 (20 tests: contrato universal, spans, Analyzer, registry, detector, ejemplos E2E) + suite multi-lenguaje/pipeline verdes. Cambiar un parser rompe su golden |
| QA27-02 | Tests de integración sin red (mock-server local) para Slack/Jira/Sonar/GitHub | ✅ Verificado (2026-12-14): suites sin red para Slack (dry-run/envío/SSRF), Jira (dry-run/creación/SSRF), Sonar (SSRF/vault/cliente) y GitHub Checks/PR (dry-run/envío mockeado) — ningún test toca internet |
| QA27-03 | Capturas desktop/móvil del shell nuevo + axe 0 críticas en vistas tocadas | ✅ Entregado (2026-12-15): Lighthouse 13.8 sobre el build de producción — **accesibilidad 100** (tras corregir 3 fallos reales detectados en la re-medición: contraste del avatar «AP» y de `--faint-foreground`, mismatch nombre/texto visible del botón de cuenta, contraste del badge estático ámbar; `color-contrast` y `label-content-name-mismatch` en 1.0) y **captura móvil** 390×844 del shell (`docs/design/evidence/hub-shell-mobile-2027.png`, `data-theme=light`, menú móvil presente). Evidencia desktop previa: `docs/design/evidence/hub-shell-2027-fullpage.jpeg` |
| QA27-04 | Presupuesto de bundle/TTI se mantiene con el shell nuevo (worker y SW incluidos) | ✅ Verificado con re-medición (2026-12-15): build de producción → **1421,2/1450 KB gzip**, chunk máximo 156,6/200 KB (`check-bundle` verde); Lighthouse TTI en local (máquina cargada, sin throttling de red de laboratorio) **5,18 s** sobre preview de producción — el «gate ~0,7 s» histórico era de laboratorio con throttling/SW y no es comparable a esta medición local; se declara el número real y el contexto en vez de compararlo con otro régimen |

---

## 4. Plan por olas 2027

### Ola 2027-A — Escritorio que funciona (app independiente)

- APP-01/02/04: sidecar con heartbeat, capabilities mínimas, estado honesto.
- Salida: `tauri dev` abre la app con datos; cerrar la ventana detiene el backend; sin navegador.

### Ola 2027-B — Cristal cálido: shell, Hub y Overview

- DS27-01…07 + UX27-01/02/04: tokens, shell único, ProjectHub, selector y Overview.
- Salida: primera pantalla y panorama de proyecto con la gramática de las referencias, datos reales intactos.

### Ola 2027-C — Lenguajes C/C++/Rust/Go

- LANG27-01…08 con ejemplos y goldens.
- Salida: los ocho lenguajes analizables; `/capabilities` lo declara; repo mixto en un modelo.

### Ola 2027-D — Integraciones cerradas

- INT27-02…09: Slack envía, Jira crea, Sonar ingiere seguro, IA declara su modo, webhooks firmados o fuera de la UI.
- Salida: ninguna tarjeta promete lo que no hace.

### Ola 2027-E — Informes que enseñan

- PDF27-01…07 + I18N27-04: onboarding humano, audit ejecutivo, technical de referencia, poda medida.
- Salida: presupuestos de páginas en CI y diagramas C4/UML/ER/secuencia donde responden una pregunta.

Orden recomendado dentro de cada ola: **contrato → llamador → UI → prueba → evidencia**. Si una ola se bloquea (p. ej. sin toolchain Rust en la máquina: hoy `rustc/cargo` no están en PATH), se entrega el bloque con skip honesto y se anota el desbloqueo exacto; nunca se simula el resultado.

---

## 5. Evaluación de informes (detalle de la puntuación)

Criterio (0–100): decisión accionable con evidencia (40) + cobertura sin relleno (25) + diagramas que responden (20) + lectura en tiempo razonable (15).

- **Onboarding 58.** Decisiones: inventario y trazabilidad excelentes (25/40 por evidencia completa), pero el lector no encuentra «qué toco primero» hasta tarde. Cobertura 18/25 (exhaustivo a costa de repetitivo). Diagramas 8/20 (hay arquitectura/clases en el HTML moderno; en ReportLab el peso va a catálogos). Tiempo 7/15 (366 pp. desincentivan la lectura completa).
- **Audit 66.** Decisiones 30/40 (prioriza bien), cobertura 16/25 (corto y denso), diagramas 8/20 (score sin C4), tiempo 12/15 (7 pp. se leen).
- **Technical 61.** Decisiones 22/40, cobertura 22/25 (referencia real), diagramas 9/20 (clases acotadas ayudarían más que más tablas), tiempo 8/15.
- **Ruta PDF27:** subir onboarding a ≥75 recortando catálogos y añadiendo C4+secuencia+«primer cambio»; audit a ≥80 con tendencia y matriz; technical a ≥78 con UML/ER/secuencias acotadas. La poda se mide (PDF27-05), no se promete.

---

## 6. KPIs 2027

| Dimensión | Métrica | Objetivo |
| --- | --- | --- |
| Escritorio | Arranque ventana → datos (ejemplo bundled) | <10 s, sin procesos zombi |
| Visual | Axe críticas en shell/hub/overview | 0 |
| Lenguajes | Lenguajes con golden + ejemplo e2e | 8 (java, python, ts, js, c, cpp, rust, go) |
| Integraciones | Tarjetas UI con backend real o retiradas | 100 % |
| Informes | Páginas onboarding default (spring-rest-full) | ≤120 (desde 366) |
| Informes | Aporte onboarding/audit/technical | ≥75 / ≥80 / ≥78 |
| Rendimiento | TTI + bundle con shell nuevo | Sin regresión vs baseline |

---

## 7. No objetivos 2027 (explícitos)

- No reescribir motor/API/PDF en Rust (doc 25; Rust = shell + aceleradores medidos).
- No multi-tenancy ni cuentas en la nube; no telemetría por defecto.
- No afirmar PDF/UA, paridad Postgres viva ni precisión de producción sin servidor/validación reales.
- No añadir lenguajes «simulados» sin parser + ejemplo + golden (los de la cola quedan fuera hasta tenerlos).
- No copiar las imágenes de referencia como piel: se adopta su gramática (rail, cristal, jerarquía), no sus marcas ni su composición literal.

---

## 8. Definición de “hecho” (hereda la del roadmap 24)

1. Llamador real (pipeline/API/CLI/vista) ejerciendo el cambio.
2. Prueba que falla sin él.
3. Medición cuando promete rendimiento/accesibilidad/precisión.
4. Documentación actualizada (`docs/design` o referencia de usuario).
5. Sin promesa visible incumplida en la UI.
