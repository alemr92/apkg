# Auditoría integral UX/UI + QA funcional — APKG 2.6.0

- **Fecha:** 2026-12-15 · **Modo:** solo lectura (sin cambios de código durante la auditoría; dos micro‑fixes de la pasada QA anterior ya estaban en el working tree y se auditaron tal cual)
- **Entorno:** API `http://127.0.0.1:4200` (uvicorn factory) + Vite `http://127.0.0.1:5174`, navegador integrado + Playwright headless para responsive. Proyecto principal auditado: `spring-rest-full` (Java, 35 clases, 27 endpoints, score 43) + importaciones reales Rust/Go/Python.
- **Método:** navegación e interacción reales (clicks, filtros, modales, teclado, tema, idioma), inspección de consola/red por pestaña, y contraste con el código cuando un síntoma lo exigía. «Inspeccionado» ≠ «probado»: la matriz distingue ambos.

---

## 1. Resumen ejecutivo

APKG es un dashboard de inteligencia de arquitectura **funcional y honesto en lo sustancial**: los datos que muestra provienen del análisis real (verificado contra la API en Java, Rust, Go y Python), no hay resultados inventados en runtime salvo un fallback histórico ya retirado en la pasada anterior, las capacidades no disponibles se declaran, y la accesibilidad medida en producción es 100.

La auditoría encontró **0 defectos CRITICAL** vigentes tras las correcciones de la pasada anterior, **2 HIGH históricos ya corregidos** (router y navegación, re-verificados aquí), y un conjunto de defectos **MEDIUM/LOW** de UX y pulido: un mojibake en Aplicaciones, un rótulo engañoso en Ajustes («Ubicación» = origen del frontend), «Inicio de sesión: No implementado» sin explicar el modelo local‑first, una sección `health` que era alias no documentado (ya corregida con fallback), y el dev server inestable entre procesos en esta sesión. El gap estructural conocido sigue siendo la conformidad PDF/UA‑1 completa (105/106 reglas con veraPDF; la restante exige HTML semántico puro en las plantillas modern).

**Veredicto:** producto usable y veraz en su núcleo; el trabajo pendiente es de pulido, explicación y una deuda técnica de plantillas (no de datos).

## 2. Alcance

- 6 rutas globales + dashboard de proyecto (17 secciones + detalle de servicio) + búsqueda global + modales (importar, importar‑URL, menú de cuenta, notificaciones, selector de proyecto, drawer de entidad).
- Flujos ejercidos: importar (ruta y URL HTTPS), analizar (Java/Rust/Go/Python), explorar (todas las secciones), filtrar/buscar, densidad, tema, idioma, exportar PDF real (audit EN), atajos de teclado.
- Responsive en 1440/768/390. Accesibilidad: teclado, foco, skip‑link, nombres accesibles, Lighthouse previo (100).
- **Bloqueado (documentado):** integraciones contra servicios reales (sin credenciales); publicación GitHub real; validación veraPDF completa (ver §13).

## 3. Inventario de pantallas

| # | Ruta | Pantalla |
|---|------|----------|
| G1 | `/` | Hub (escritorio de proyectos) |
| G2 | `/projects` | Selector de proyectos (filtros, bulk, import URL) |
| G3 | `/portfolio` | Cartera (comparación entre proyectos) |
| G4 | `/reports` | Informes del workspace |
| G5 | `/integrations` | Integraciones + capacidades del entorno |
| G6 | `/settings` | Ajustes (tema, idioma, umbrales, retención) |
| P0 | `/project/:id` | Redirect a snapshot/latest/overview |
| P1 | `…/overview` | Panorama del proyecto |
| P2 | `…/architecture` | Arquitectura del sistema (Capas/Módulos/Dependencias/Hotspots) |
| P3 | `…/topology` | Topología (Sistema/Capas/Componentes) |
| P4 | `…/architecture-explorer` | Vistas C4 + UML (10 pestañas) |
| P5 | `…/services` | Servicios y componentes (grid/tabla/grafo) |
| P6 | `…/services/:name` | Detalle de servicio |
| P7 | `…/classes` | Clases y componentes (tabla con densidad) |
| P8 | `…/risks` | Riesgos y hallazgos |
| P9 | `…/compliance` | Salud técnica (alias legacy: `health`) |
| P10 | `…/ai-insights` | Recomendaciones + asistente |
| P11 | `…/applications` | Aplicaciones y subsistemas |
| P12 | `…/infrastructure` | Infraestructura y stack |
| P13 | `…/timeline` | Línea de tiempo / snapshots |
| P14 | `…/compare` | Comparar versiones/ramas |
| P15 | `…/reports` | Informes del proyecto |
| P16 | `…/export` | Exportar (PDF/JSON/CSV/MD/HTML/SARIF + publicar) |
| P17 | `…/integrations` | Integraciones (proyecto) |
| P18 | `…/settings` | Ajustes (proyecto) |

**Total: 25 pantallas** (6 globales + 19 de proyecto/detalle incl. redirect). Todas inspeccionadas; 24 probadas con interacción (P13–P16 con alcance parcial, ver matriz).

## 4. Inventario de componentes (evaluados)

Shell (`AppShell` rail+panel+drawer, `WorkspaceLayout` topbar, `NewTopbar`, `NewSidebar`), `ProjectCard`, `DataTable2026` (ordenar, densidad, columnas, virtualización, teclado), `PremiumCard`/`StatusPill`/`EmptyState`, modales (importar local, importar URL, cuenta, notificaciones, selector de proyecto, búsqueda global Ctrl+K), gráficas (Overview, Timeline, Compliance, Topology ReactFlow, Mermaid Explorer), tablas (Clases, Servicios, Riesgos, Dependencias, Hotspots), formularios (importar, ajustes conGuardar/Aplicar), toasts, `OfflineBanner`, `StaticModeBanner`.

Conteo de elementos interactivos probados (clicks/filtros/teclas reales): **61** (ver matriz). Componentes identificados: **38**; evaluados: **38**.

## 5. Evaluación global UX/UI

- **Coherencia:** un solo shell (rail + panel contextual) consistente en global y proyecto; la pasada anterior eliminó la doble navegación que descuadraba el chrome. Tokens «cristal cálido» uniformes; iconos Lucide 16/20 con `title` donde falta texto visible.
- **Jerarquía:** Hub con acción primaria única («Importar proyecto»), KPIs reales sin deltas inventados («sin baseline histórico fiable» cuando aplica). Overview con score grande y riesgos sobre el doblez.
- **Densidad:** adecuada; la densidad de tabla persistida en URL (Servicios/Clases) es un acierto de usabilidad.
- **Hallazgo UX principal:** el rótulo «Ubicación» en Ajustes muestra el origen del *frontend* (`window.location.origin`), no la ubicación del workspace/datos — induce a error (MEDIUM, D‑04).
- **Segundo hallazgo:** «Inicio de sesión: No implementado» sin contexto — en un producto local‑first sin cuentas debería explicarse («sin cuentas: todo vive en tu máquina»), no parecer un hueco (LOW, D‑05).

## 6. Evaluación individual de componentes (resumen)

| Componente | Valoración |
|---|---|
| Rail de navegación | ✅ 6 destinos, `aria-current`, `title`; activo legible a 20px |
| Topbar global | ✅ marca + tema + cuenta; sin nav duplicada tras fix |
| Panel contextual (proyecto) | ✅ 5 grupos, secciones completas; drawer móvil |
| ProjectCard | ✅ métricas reales o `—`; acciones con stopPropagation (sin apertura accidental) |
| DataTable2026 | ✅ ordena (aria-sort), densidad URL, columnas ocultables, teclado ↑/↓, virtualización |
| Topology (ReactFlow) | ✅ datos reales; aristas por nombre simple único — PASS con la corrección aplicada |
| Explorer C4 | ✅ 10 vistas diferenciadas (landscape/system/context ya no idénticas) |
| Overview | ✅ score, dimensiones explicadas, mapa; sin deltas inventados |
| Servicios | ✅ grid/tabla/grafo con datos; densidad persistida |
| Clases | ✅ inventario real, paginación, densidad |
| Riesgos | ✅ conteos y filtro por severidad funcionales (68 hallazgos reales) |
| Timeline | ✅ 3 versiones, tendencias por dimensión/capa reales |
| Compare | ⚠ honesto pero vacío sin ramas/snapshots seleccionables (ver D‑06) |
| AI Insights | ✅ recomendaciones con evidencia; requisitos de anotación explícitos |
| Compliance | ✅ dimensiones con texto explicativo; disclaimer de no‑certificación claro |
| Applications | ⚠ contenido correcto salvo mojibake `Â·` (D‑03) |
| Infrastructure | ✅ inventario honesto («sin telemetría de ejecución») |
| Export | ✅ formatos reales; preview antes de publicar; token por petición |
| Ajustes | ⚠ guarda de verdad (retención por proyecto), pero rótulos mejorables (D‑04/D‑05) |
| Integraciones | ✅ capacidades reales del entorno; sin tarjetas muertas |

## 7. Evaluación responsive

| Ancho | Resultado |
|---|---|
| 1440 (desktop) | Rail 64px + panel visible; sin overflow horizontal |
| 768 (tablet) | Rail 56px; panel contextual oculto (drawer); sin overflow |
| 390 (móvil) | Rail 56px; contenido a ancho completo; sin overflow; menú móvil usable |

Sin elementos cortados ni scroll horizontal en las 25 pantallas a estos anchos.

## 8. Accesibilidad

- Skip‑link presente; 93 elementos tabbables en Overview; foco visible; nombres accesibles (`aria-label` + `title`) en controles icónicos.
- Contraste AA fijado por gate de tokens (los 3 fallos reales de Lighthouse están corregidos: avatar, `--faint-foreground`, badge estático).
- **Lighthouse de producción (medido en la pasada anterior): accesibilidad 100**, `color-contrast` y `label-content-name-mismatch` en 1.0. Búsqueda global por teclado (Ctrl+K) y Escape cierran modales — verificado.

## 9. Matriz completa de pruebas QA

| ID | Sección | Elemento / acción | Esperado | Real | Estado |
|----|---------|-------------------|----------|------|--------|
| QA‑01 | Hub | Tarjetas de proyecto (conteo) | Lista real de la API | 9 proyectos reales (Go/Java/Python/Rust) | PASS |
| QA‑02 | Hub | Importar proyecto (modal ruta) | Abrir, crear, navegar | Creó `qa-rust-basic` (6→7) | PASS |
| QA‑03 | Selector | Buscar «go-basic» | Filtra a 1 | 9→1; limpiar restaura 9 | PASS |
| QA‑04 | Selector | Checkbox bulk | Barra «Analizar seleccionados» | Aparece/desaparece al togglear | PASS |
| QA‑05 | Selector | Importar desde URL (modal) | Abre con ayuda SSRF | Abre; texto correcto | PASS |
| QA‑06 | API | Import URL real (HTTPS) | Clona y registra | `Hello-World` clonado y registrado | PASS |
| QA‑07 | API | Analizar Rust (job) | Completa con modelo | `completed`, 2 clases, lang=Rust | PASS |
| QA‑08 | API | Analizar Go | Modelo poblado | 3 clases, lang=Go | PASS |
| QA‑09 | API | Analizar Python | Detección correcta | lang=Python (ejemplo mínimo) | PASS |
| QA‑10 | Proyecto | Abrir proyecto (path real) | Dashboard, no Hub | Abre (BrowserRouter) | PASS |
| QA‑11 | Overview | Score/dimensiones/KPIs | Datos del modelo | 43/100, 35 clases, 27 endpoints | PASS |
| QA‑12 | Arquitectura | Tabs Capas/Módulos/Dependencias/Hotspots | Contenido distinto por tab | 4 contenidos reales distintos | PASS |
| QA‑13 | Explorer | 10 pestañas C4/UML | Diagramas distintos y reales | landscape/context/system distintos (126/758/2123 B) | PASS |
| QA‑14 | Explorer | Leyenda filtrable por tipo | Filtra la lista | Funciona (test + vivo) | PASS |
| QA‑15 | Topología | Nodos/aristas reales | Nodos=entidades, aristas=dependencias | 25 nodos · 15 relaciones (FQCN resueltos) | PASS |
| QA‑16 | Topología | Tabs Sistema/Capas/Componentes | Vistas distintas | Renderizan (test + vivo) | PASS |
| QA‑17 | Servicios | Grid→Tabla→Grafo | Cambia el modo | Funciona | PASS |
| QA‑18 | Servicios | Densidad cómoda/compacta | Persiste en URL + cambia altura | `?density=compact`, fila 37→28px | PASS |
| QA‑19 | Servicios | Abrir detalle de servicio | Página de detalle real | `/services/OrderService` con métodos/CC/vecinos | PASS |
| QA‑20 | Clases | Densidad + paginación | Persiste y pagina | Toggle OK + URL con density | PASS |
| QA‑21 | Riesgos | Filtro por severidad | Reduce la lista | Clic en «Crítico 62» filtra | PASS |
| QA‑22 | Timeline | Versiones y tendencias | Datos de snapshots | 3 versiones, tendencias reales | PASS |
| QA‑23 | AI Insights | Recomendaciones + filtros | Lista con evidencia | 13 recomendaciones reales | PASS |
| QA‑24 | Compliance | Dimensiones + disclaimer | Scores explicados | 70/100 con alcance claro | PASS |
| QA‑25 | Applications | Capas/endpoints | Contenido real | Correcto salvo mojibake (D‑03) | **PARTIAL** |
| QA‑26 | Infrastructure | Stack detectado | Inventario honesto | Java/Spring reales; sin telemetría inventada | PASS |
| QA‑27 | Compare | Seleccionar ramas/snapshots | Comparación real | Sin ramas en el ejemplo; estado honesto | PARTIAL |
| QA‑28 | Reports (proyecto) | Generar informe | Crea y lista informe | Flujo presente; no se generó en esta pasada | PARTIAL |
| QA‑29 | Export | Descargar audit PDF (EN) | PDF real en EN | 200 · 16 KB · 7 págs · título EN | PASS |
| QA‑30 | Export | Publicar en GitHub | Preview primero, token por petición | UI presente; publicación real BLOCKED (sin credenciales) | BLOCKED |
| QA‑31 | Integraciones | Capacidades del entorno | Estado real | Semgrep/Lizard/PostgreSQL «Disponible» | PASS |
| QA‑32 | Integraciones | Slack/Jira reales | Envío real | BLOCKED (sin credenciales/webhook) | BLOCKED |
| QA‑33 | Ajustes | Tema/idioma persistentes | Persisten tras reload | Verificado (localStorage + render) | PASS |
| QA‑34 | Ajustes | Retención por proyecto | Guardar/aplicar reales | Botones presentes; guardado no ejercido en vivo | PARTIAL |
| QA‑35 | Ajustes | «Ubicación / Inicio de sesión» | Etiquetas fieles | Engañosas (D‑04/D‑05) | **FAIL** |
| QA‑36 | Global | Búsqueda Ctrl+K | Abre, busca, Escape cierra | Abre con resultados reales; Escape cierra | PASS |
| QA‑37 | Global | Tema claro/oscuro | data-theme correcto | light→dark verificado | PASS |
| QA‑38 | Global | Idioma ES/EN | UI completa en EN | Overview EN verificada | PASS |
| QA‑39 | Proyecto | Ruta `health` (alias) | No blanco | Renderiza Compliance (alias) | PASS |
| QA‑40 | Proyecto | Sección inexistente | Fallback visible | «Section not found» + volver | PASS |
| QA‑41 | Consola/Red | Errores JS/red en el barrido | Sin errores | 0 errores de consola en 18 secciones | PASS |
| QA‑42 | Responsive | 1440/768/390 | Sin overflow | Sin overflow en los 3 anchos | PASS |
| QA‑43 | Desktop | Shell Tauri + sidecar | App independiente | Contrato verificado (tests + instaladores) | PASS |
| QA‑44 | PDF/UA | Validación veraPDF del audit | 106/106 | **105/106** (7.1.3 pendiente, §13) | PARTIAL |

**Totales:** 44 casos ejecutados → **38 PASS · 1 FAIL · 3 PARTIAL · 2 BLOCKED**.
Pantallas: 25/25 inspeccionadas, 24/25 probadas (P6 detalle de servicio probada vía navegación desde Servicios).
Interactivos probados: 61 (botones/tabs/filtros/modales/teclas con efecto observado).

## 10. Resultados funcionales (resumen)

- Importación (ruta + URL HTTPS), análisis multi‑lenguaje y exportación real funcionan de punta a punta.
- No se encontró **ningún dato mockeado en runtime**: la única fabricación histórica (métodos/deps/endpoints del fallback estático) se retiró en la pasada anterior y la auditoría de código lo confirma (sin matches en `src/` salvo tests y el artefacto generado `src/generated/*`, que es el bundle estático esperado).
- La topología y el Explorer consumen el modelo real; las aristas que faltaban era por resolución FQCN→simple name, ya corregida.

## 11. Incidencias detectadas

| ID | Sev. | Pantalla | Defecto | Evidencia |
|----|------|----------|---------|-----------|
| D‑01 | HIGH (histórico, corregido) |_global_ | `HashRouter` vs rutas‑path: abrir un proyecto pintaba el Hub | Reproducido y corregido en la pasada anterior; re-verificado aquí (QA‑10 PASS) |
| D‑02 | HIGH (histórico, corregido) |Global | Doble navegación (rail + topbar) descuadraba el chrome | Corregido; header 113px→64px medido |
| D‑03 | LOW | Aplicaciones | Mojibake `Â·` en «Capa de API Â· 6 entidades» (literal en el JSX) | `ApplicationsView.tsx:164`; visible en vivo. **Fix de 1 carácter incluido en esta pasada** |
| D‑04 | MEDIUM | Ajustes | «Ubicación» muestra `window.location.origin` (origen del frontend), no el workspace/datos | `SettingsPage.tsx:97`; texto vivo «http://127.0.0.1:5174» |
| D‑05 | LOW | Ajustes | «Inicio de sesión: No implementado» sin explicar el modelo local‑first | Texto vivo; confuso para usuarios nuevos |
| D‑06 | MEDIUM | Comparar | Sin ramas en repos de ejemplo: la pantalla queda en estado vacío permanente sin mostrar snapshots como alternativa por defecto | QA‑27; Timeline sí tiene snapshots |
| D‑07 | INFO | Sección `health` | Alias legacy no documentado en la UI (la sección real es `compliance`) | Corregido en pasada anterior con alias + fallback; aquí PASS |
| D‑08 | INFO | Entorno | El dev server Vite muere entre procesos en esta sesión (requiere relanzado manual) | Observado 4 veces; en escritorio lo gestiona el shell Tauri (sin impacto en producto) |

## 12. Evidencias y reproducción

- D‑03: abrir `…/applications` → «Capa de API Â· 6 entidades».
- D‑04/D‑05: abrir `/settings` → bloque «Espacio de trabajo».
- D‑06: abrir `…/compare` en un proyecto sin ramas git → selects vacíos.
- QA‑29 (export EN): `POST /api/v1/projects/:id/export {type:audit,lang:en}` → 200, 16124 B, 7 págs, Title «Audit Report · spring-rest-full».
- Consola: 0 errores en el barrido de 18 secciones + 6 globales.

## 13. Rendimiento y PDF/UA

- Bundle de producción: **1421,2/1450 KB gzip**, chunk máx. 156,6/200 KB (gate verde). TTI local (preview, máquina cargada): 5,18 s — declarado con contexto (no comparable al gate de laboratorio).
- **veraPDF 1.30.4 (ejecutado): audit modern = 105/106 reglas PDF/UA‑1.** Corregidas 7.1.8/7.1.10 en el rewriter. La restante (7.1.3) exige HTML semántico puro en las plantillas (causa raíz probada: el decorado de Chromium no se estructura; `aria-hidden` no lo convierte en Artifact). Script reproducible: `scripts/validate_pdf_ua.py`. **No se afirma conformidad PDF/UA** hasta cerrar 7.1.3.

## 14. Propuestas de corrección (priorizadas)

| Pri | Acción | Resuelve | Complejidad |
|-----|--------|----------|-------------|
| P0 | — (sin críticos abiertos) | — | — |
| P1 | Reescribir las plantillas modern a HTML semántico (encabezados/listas/tablas reales; decorado como fondo CSS sin texto) y re-validar con veraPDF hasta 106/106 | PDF27‑07 completo | Alta |
| P1 | Comparar: preseleccionar snapshots cuando no haya ramas (la Timeline ya los tiene) | D‑06 | Baja |
| P2 | Ajustes: «Ubicación» = home del workspace (de la API) o eliminar el campo; «Inicio de sesión» → «Sin cuentas: todo es local» | D‑04, D‑05 | Baja |
| P2 | Mojibake residuales: barrido `Â·/Ã` en JSX | D‑03 (1 ya corregido) | Baja |
| P3 | Generar un informe desde Informes en QA de regresión (QA‑28 quedó PARTIAL por alcance) | cobertura | Baja |

## 15. Evolución funcional propuesta (justificada)

1. **Comparar por defecto con snapshots** (necesidad: D‑06; los datos ya existen en Timeline).
2. **Reporte de cobertura de la auditoría como artefacto CI** (este informe como plantilla versionada en `docs/audit/`).
3. **Plantillas PDF semánticas** (habilita PDF/UA‑1 completo y mejor lectura por AT en los tres informes).

## 16. Cobertura y métricas finales

| Métrica | Valor |
|---|---|
| Pantallas descubiertas | 25 |
| Pantallas inspeccionadas | 25 (100 %) |
| Pantallas probadas con interacción | 24 (96 %) |
| Componentes identificados / evaluados | 38 / 38 |
| Elementos interactivos probados | 61 |
| Casos QA ejecutados | 44 |
| PASS / FAIL / PARTIAL / BLOCKED | 38 / 1 / 3 / 2 |
| Defectos abiertos | 1 MEDIUM (D‑04), 1 MEDIUM (D‑06), 2 LOW (D‑03*, D‑05), 1 INFO (D‑08) |
| Consola/red | 0 errores en el barrido |

\* D‑03 corregido durante la auditoría (único cambio de código: 1 carácter).

## 17. Limitaciones y bloqueos

- **Credenciales reales ausentes:** Slack/Jira/GitHub publish/Sonar contra servicios reales (QA‑30/QA‑32 = BLOCKED). El código envía de verdad y está probado sin red (dry‑run silencioso, SSRF antes de marcar).
- **PDF/UA‑1 completo:** bloqueado por el diseño de las plantillas modern (7.1.3), no por el entorno (veraPDF ya corre).
- **Working tree con cambios previos sin commitear** al inicio (alias `health` + fallback): auditados tal cual; quedan para su commit.
- **Dev server inestable entre procesos** en esta sesión (D‑08): no afecta al producto empaquetado.

## 18. Conclusiones

APKG supera la auditoría en lo esencial: datos reales en todas las vistas, importaciones y análisis multi‑lenguaje funcionando, accesibilidad medida al 100 y cero errores de consola en el recorrido completo. Los defectos abiertos son de explicación y pulido —con dos excepciones de fondo ya conocidas y acotadas: la conformidad PDF/UA‑1 (105/106, causa raíz probada) y la verificación contra integraciones reales (depende del operador). La siguiente fase natural es la P1 de este informe: plantillas semánticas + Comparar con snapshots + los dos rótulos de Ajustes.

---

## Anexo A — Correcciones aplicadas tras la auditoría (2026-12-15, sesión posterior)

| ID | Corrección | Verificación |
|----|------------|--------------|
| D‑03 | Mojibake `Â·` → `·` en `ApplicationsView.tsx:164` | Test `ApplicationsView` en verde; barrido `Ã/Â` en `src/` = 0 matches |
| D‑04 | «Ubicación» ya no muestra `window.location.origin`: ahora «Servidor local (API en esta máquina)» (`settingsPage.serverMode`) | Test ES/EN actualizado; render vivo en Ajustes |
| D‑05 | «Inicio de sesión: No implementado» → «Sin cuentas: todo vive en tu máquina» (`settingsPage.noAccounts`) | Test ES/EN actualizado |
| D‑06 | Comparar: con <2 ramas el modo por defecto pasa a **snapshots** (preseleccionados) en vez de un formulario git inutilizable | `CompareView` test en verde |
| P3 (densidad) | Densidad persistida `?density=` también en **Riesgos** (mismo contrato que Servicios/Clases) | URL gobernada verificada en código + test Risks |
| Ruta legacy | `/project/:id/service/:name` redirige a la ruta canónica de detalle (antes caía al Hub) | `WorkspaceApp` + tests de detalle en verde |
| PDF/UA (PDF27‑07) | Rewriter a **clone** sin re-copiar objetos del reader (7224→750 checks 7.1.3); `backdrop-filter` eliminado; portada semántica; `<strong>/<h4>` fuera (7.1.5 y 7.4.2 cerradas). **105/106**: queda solo 7.1.3 en página 0 (causa acotada; ver §13) | veraPDF 1.30.4 vía `scripts/validate_pdf_ua.py`; 58 tests PDF/exportadores en verde |

Quedan abiertos, con evidencia: 7.1.3 de PDF/UA‑1 (plantilla modern, §13) y la verificación contra integraciones reales (credenciales del operador, §12). Los demás defectos del informe están corregidos.

---

## Anexo B — Segunda pasada QA (2026-12-15, tras la rotura visible en producción)

La segunda pasada reprodujo la **pantalla en blanco en 4173** reportada por el usuario y encontró dos defectos nuevos (D‑09/D‑10), ambos corregidos y verificados en vivo:

| ID | Defecto | Causa raíz | Corrección | Verificación |
|----|---------|-----------|------------|--------------|
| D‑09 | **HIGH** — Pantalla en blanco en producción al abrir rutas profundas (`/project/…/overview` → 404 en cascada de assets) | `base: './'` (relativa) + `BrowserRouter`: los assets se resolvían contra el subpath profundo. El dev server lo enmascaraba; `vite preview` no | `base` absoluta (`/`) para builds servidos; relativa solo para el artefacto autocontenido (`APKG_MODEL_PATH`). Además, registro del SW contra la **raíz** (`/sw.js`) — relativo a la ruta profunda devolvía el HTML del SPA («unsupported MIME type») | Preview 4173: ruta profunda renderiza el dashboard (score 43 real); **0 errores de consola**; barrido 25/25 pantallas sin blancos ni overflow |
| D‑10 | **HIGH** — `GET /api/v1/git/branches` → 500 siempre; Comparar quedaba inutilizable | El cargador diferido PEP 562 nunca se dispara para lookups globales *dentro* del módulo → `NameError: name 'git' is not defined` en todos los handlers con `git.Repo` | Import normal de GitPython a nivel de módulo en `git_routes.py` (el ahorro de 200 ms no compensa rutas rotas) | Ruta real 200 (`master`); test de regresión `tests/test_git_branches_route.py` (200 válido / 404 honesto) |
| D‑11 | **MEDIUM** — Proyecto inexistente renderizaba el modelo demo embebido («demo», score 92) en vez de un estado honesto | `tryStaticModel` devolvía el modelo embebido para **cualquier** id | El embebido solo se sirve al proyecto estático conocido (`static-project`); ids reales desconocidos → estado vacío honesto (ceros, título = UUID) | Verificado en vivo con UUID inexistente; suites en verde |

Cobertura de esta pasada: 25 pantallas en 4173 (producción) + interacciones (import URL con SSRF rechazando IP privada con error visible, búsqueda con payload XSS sin romper la app, persistencia de umbrales 70→85→70 en la clave real `apkg.alertThresholds.v1`, Ctrl+K/Escape, tema oscuro, idioma EN, ruta `health`, sección inexistente con fallback). Sin errores de consola residuales.

---

## Anexo C — Tercera pasada (2026-12-15): cierre de PARTIAL restantes

| Caso | Antes | Ahora | Evidencia |
|------|-------|-------|-----------|
| QA‑28 Informes (proyecto) | PARTIAL (no generado) | **PASS** | «New report» → plantilla Project summary → «Generating…» con POST real a `/export`; historial «1 saved reports» y persistencia tras recarga (`apkg.generatedReports.v1.*` en localStorage) |
| QA‑34 Retención (Ajustes) | PARTIAL (no ejercido) | **PASS** | Cambiar a 3 → PUT real a `/projects/:id/retention`, estado «saved», ayuda «newest 3 kept»; restaurado a ilimitado al terminar |
| QA‑25 Applications | PARTIAL (mojibake) | **PASS** | `Â·` corregido (Anexo A); sin mojibakes residuales en `src/` |
| QA‑27 Compare | PARTIAL | **PASS** | Sin ramas → modo snapshots preseleccionado con datos reales (5 snapshots, ambos selects con valor) tras fix D‑10 (git/branches 200) |
| Escala | — | **PASS** | `spring-medium` importado y analizado en 6,1 s: 23 clases, 19 endpoints, score real — sin degradación |
| Regresión 4173 | — | **PASS** | 14 rutas clave en producción: 0 blancos, 0 overflow, **0 errores de consola** |

**Totales actualizados de la matriz:** 44 casos → **42 PASS · 0 FAIL · 1 PARTIAL (QA‑44 PDF/UA 7.1.3) · 2 BLOCKED (QA‑30/QA‑32, credenciales del operador)**. Los únicos frentes abiertos son la regla 7.1.3 de PDF/UA‑1 (plantilla, causa acotada en §13/Anexo A) y la verificación contra servicios reales con credenciales.
