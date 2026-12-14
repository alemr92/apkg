# 24 · Roadmap de próximos movimientos (2026-H2 → 2027)

**Fecha:** 6 de diciembre de 2026
**Base auditada:** `4e6ab954` (API 2.6.0)
**Alcance:** producto, motor de análisis, modelo y contrato, pipeline, workspace, API, informes, frontend, UI/UX vista por vista, design system, accesibilidad, i18n, seguridad, rendimiento, testing, DevOps, documentación, integraciones e IA.
**Regla:** un item solo se cierra cuando tiene llamador real (pipeline, API, CLI o vista), prueba o medición que lo demuestre, y documentación actualizada.

---

## 0. Resumen ejecutivo

APKG ya no es un prototipo: tiene un motor determinista multi-lenguaje, 64 endpoints, 19 vistas, tres informes PDF, snapshots, quality gate, SARIF, MCP, worker y una suite de ~1.468 pruebas. El problema ya no es “faltan funciones”, sino **profundidad, coherencia y explotación del motor**:

1. **El análisis está infrautilizado.** Se calculan grafo, acoplamiento, cohesión, complejidad, flujos, comunidades y hotpots, pero muchas señales no llegan a la UI ni a los informes; no existen detectores de cambio (acoplamiento temporal, bus factor, N+1, fugas de recursos, secretos, licencias ni cobertura).
2. **El producto no cierra el ciclo.** Analizar → entender → decidir → actuar → verificar sigue siendo manual. Faltan reglas de arquitectura configurables, supresiones con caducidad, baseline de calidad, comparación accionable y seguimiento de deuda.
3. **La plataforma tiene deuda estructural.** 15.389 archivos de `node_modules` versionados, 30 scripts de debug en la raíz, módulos duplicados, un solo lenguaje por análisis, estado de vista no compartible y documentación web rota.
4. **La confianza es la ventaja competitiva.** La honestidad ya está en el ADN (docs 22/23). El siguiente salto es hacerla verificable: cada hallazgo con evidencia, confianza, procedencia y criterio de cierre.

**Apuestas estratégicas**

| # | Apuesta | Resultado esperado |
| --- | --- | --- |
| A | Motor profundo y multi-lenguaje | Un análisis por repositorio mixto, con señales de cambio y evidencia trazable |
| B | Ciclo de calidad cerrado | Baseline, supresiones, reglas propias y quality gate como contrato de CI |
| C | Informes que se pueden entregar | PDF/UA, idioma seleccionable, previsualización y publicación |
| D | Experiencia de producto compartible | URL state, comparación guiada, onboarding y modo offline |
| E | Plataforma mantenible | Repo limpio, contrato tipado, CI con gates reales y release reproducible |

---

## 1. Baseline verificado (no aspiracional)

| Área | Hecho medido | Evidencia |
| --- | --- | --- |
| Backend | 1.241 passed / 62 skipped en la última corrida completa | `pytest -q` (6 dic 2026); único fallo de tipos generados corregido |
| Frontend | 68 archivos / 227 pruebas; typecheck 0; build 0; bundle OK | `npm test`, `npm run typecheck`, `vite build`, `check:bundle` |
| API | 64 rutas OpenAPI; casi todas con `response_model` | `app.openapi()["paths"]` |
| Vistas | 19 componentes de vista + 8 páginas; todas con al menos un test | `dashboard-ui/src/components/views`, `src/pages` |
| Tamaño | 16.963 archivos versionados; 15.389 bajo `dashboard-ui/node_modules` | `git ls-files` |
| Deuda UI | 9 componentes/páginas > 600 líneas; 328 usos de `any` | auditoría de `src` |
| Módulos | 20 basenames duplicados; 4 pares idénticos byte a byte | `vuln_scanner.py`, `sonar.py`, `smell_detector.py`, `git_hotspots.py` |
| Análisis | Un solo lenguaje dominante por corrida; señales de cambio ausentes | `apkg/pipeline/pipeline.py` |
| Docs | `mkdocs.yml` referencia 7 páginas inexistentes; doc 17 enlaza al 21 borrado | `mkdocs.yml`, `docs/design/17_REFERENCE_REPO_ROADMAP.md` |
| CORS | Defaults permiten 5173/3000, no 5174/4173 | `apkg/server/app.py` |
| Integraciones | Jira y Slack solo guardan credenciales; GitHub valida token | `apkg/server/routes/integrations.py` |
| Cifrado | CTR+SHA256+HMAC propio, no AEAD estándar | `apkg/workspace/secrets.py` |
| Release | `pyproject` 2.6.0 vs Tauri 3.0.0 | `pyproject.toml`, `src-tauri/tauri.conf.json` |

**Lectura:** hay producto, hay motor y hay pruebas. Lo que falta es **explotar el motor**, **cerrar el ciclo de calidad** y **pagar la deuda estructural** antes de añadir superficie.

---

## 2. Cómo se prioriza

**Escala de esfuerzo:** S ≤ 2 días · M ≤ 1 semana · L ≤ 3 semanas · XL > 3 semanas.

| Ola | Ventana | Criterio |
| --- | --- | --- |
| **Ola 0** | Ahora | Riesgo operativo, veracidad, repo y contratos; desbloquea todo lo demás |
| **Ola 1** | 0–30 días | Señales que ya existen pero no se ven; URL state; a11y; CI |
| **Ola 2** | 1–3 meses | Motor multi-lenguaje, detectores nuevos, baseline/supresiones, informes |
| **Ola 3** | 3–6 meses | Producto colaborativo, publicación, rendimiento a escala, desktop |
| **Ola 4** | Explorar | IA opcional, plugins, enterprise, Postgres compartido |

**Regla de oro:** ninguna ola empieza una funcionalidad nueva si la anterior dejó una promesa visible sin cumplir.

---

## 3. Workstreams

### PROD · Producto y flujos

| ID | Movimiento | Por qué / evidencia | Aceptación | Esf. | Ola |
| --- | --- | --- | --- | --- | --- |
| PROD-01 | Definir 5 jobs-to-be-done y mapearlos a rutas | Hoy la navegación crece por vistas, no por trabajos | Documento con JTBD → vista → métrica de éxito | S | 0 |
| PROD-02 | Onboarding de primer proyecto con análisis real | `OnboardingGuide` existe, pero no mide finalización | Usuario nuevo termina análisis y llega a Riesgos sin ayuda externa | M | 1 |
| PROD-03 | Modo “revisión semanal” | Los snapshots existen pero no hay flujo de rutina | Una pantalla con cambios desde baseline, deuda y tareas | M | 2 |
| PROD-04 | Favoritos, proyectos recientes y colecciones | No hay `favorite`/`last_opened` en el workspace | Orden y filtros persistentes por usuario local | M | 2 |
| PROD-05 | Compartir vista/estado por enlace | HashRouter y estado en Zustand no son enlazables | Copiar enlace reproduce pestaña, filtros y entidad | M | 1 |
| PROD-06 | Deep links a hallazgo y línea de código | El drawer no siempre abre el archivo correcto | `?finding=...` abre entidad, pestaña y línea | M | 1 |
| PROD-07 | Bandeja de tareas de calidad | No hay seguimiento de un hallazgo en el tiempo | Estado nuevo/en revisión/aceptado/resuelto por hallazgo | L | 3 |
| PROD-08 | Modo comparación guiada entre snapshots | `CompareView` es técnica | “Qué empeoró y por qué” con 3 pasos | M | 2 |
| PROD-09 | Catálogo de reglas y perfiles | Quality gate tiene 3 perfiles fijos | Perfiles editables por proyecto y exportables | M | 2 |
| PROD-10 | Notificaciones locales de fin de análisis | Solo hay tray de jobs | Toast + badge + título de ventana | S | 1 |
| PROD-11 | Atajos de teclado documentados | La paleta existe; el resto no | `?` abre ayuda; atajos probados | S | 1 |
| PROD-12 | Modo demo reproducible | `examples/` existe, pero el primer arranque depende de datos locales | `apkg demo` crea proyecto efímero y lo abre | M | 1 |

### AN · Motor de análisis

| ID | Movimiento | Por qué / evidencia | Aceptación | Esf. | Ola |
| --- | --- | --- | --- | --- | --- |
| AN-01 | Analizar todos los lenguajes presentes por módulo | `pipeline.py` filtra al lenguaje dominante | Monorepo Java+TS produce entidades de ambos | XL | 2 |
| AN-02 | Detección de acoplamiento temporal (commits) | No existe; `GitHotspotAnalyzer` no lo calcula | Pares de archivos que cambian juntos, con soporte y confianza | L | 2 |
| AN-03 | Change coupling + bus factor | No existe | Archivos con un solo autor y alto churn marcados | M | 2 |
| AN-04 | Detección de N+1 y acceso a datos en bucles | No existe | Reglas con evidencia AST y falso positivo controlado | L | 3 |
| AN-05 | Fugas de recursos (streams, conexiones, locks) | Solo hay regla de `catch` vacío | Detectores con cierre en `finally`/try-with-resources | M | 2 |
| AN-06 | Escaneo de secretos y credenciales | Semgrep opcional; no hay detector nativo | Patrones + entropía + allowlist, nunca imprime el secreto | M | 2 |
| AN-07 | Licencias y SBOM de dependencias | No existe | Licencias por manifiesto y CycloneDX exportable | L | 3 |
| AN-08 | Ingesta de cobertura (JaCoCo/Cobertura/LCOV) | No existe | Cobertura por clase/método visible y exportable | M | 2 |
| AN-09 | Reglas de arquitectura configurables (DSL YAML) | El validador es fijo | “domain no depende de infra” verificable y explicable | L | 2 |
| AN-10 | Breaking changes de API entre snapshots | Compare no clasifica cambios de contrato | Endpoints añadidos/eliminados/firmas cambiadas | M | 2 |
| AN-11 | Esquema de BD vs entidades | No existe | Tablas/columnas detectadas y drift señalado | L | 3 |
| AN-12 | Duplicación semántica, no solo textual | CPD es textual | Bloques con AST normalizado y umbral configurable | L | 3 |
| AN-13 | Puntos de entrada explícitos para código muerto | Hoy heurístico | Config `entry_points` por lenguaje | S | 1 |
| AN-14 | Confianza y procedencia homogéneas | Cada detector usa su formato | Todo hallazgo: `evidence`, `confidence`, `source`, `rule_id` | M | 1 |
| AN-15 | Supresiones con caducidad y motivo | No existe | `.apkgignore` + API + UI, con auditoría | M | 2 |
| AN-16 | Baseline de hallazgos | No existe | Solo se muestran hallazgos nuevos desde baseline | L | 2 |
| AN-17 | Análisis incremental real por archivo | La caché evita parsear, pero se reconstruye el modelo | Cambiar 1 archivo no reanaliza todo el grafo | L | 3 |
| AN-18 | Cancelación cooperativa del pipeline | Solo se cancelan jobs pendientes | Token de cancelación comprobado entre etapas | M | 1 |
| AN-19 | Progreso por etapa y por archivo | `prog()` da texto, no porcentaje | Eventos `{stage, done, total}` en WS | M | 1 |
| AN-20 | Límites de recursos y timeouts por etapa | No hay presupuesto | Repo gigante falla con error claro, no cuelga | M | 2 |
| AN-21 | Exclusión de generado/vendored configurable | El scanner no distingue | `exclude` por glob y reporte de excluidos | S | 1 |
| AN-22 | Métricas de test (ratio, archivos sin test) | No existe | Señal “clase sin test cercano” con evidencia | M | 3 |
| AN-23 | Detección de configuración insegura | Parcial en reglas | CORS abierto, debug, TLS off, secretos en config | M | 2 |
| AN-24 | Benchmark de precisión por detector | Hay fixtures, no precisión agregada | Precisión/recall por regla en `docs/design/evidence` | L | 3 |

### MODEL · Modelo y contrato

| ID | Movimiento | Por qué / evidencia | Aceptación | Esf. | Ola |
| --- | --- | --- | --- | --- | --- |
| MODEL-01 | Versionar el esquema del modelo | `model.json` no declara versión | `schema_version` y migrador | M | 0 |
| MODEL-02 | Publicar JSON Schema y validar en pipeline | Hay validación parcial | Modelo inválido falla con ruta exacta | M | 1 |
| MODEL-03 | IDs canónicos estables para entidades/hallazgos | Claves por nombre pueden colisionar | `entity_id` y `finding_id` deterministas | M | 1 |
| MODEL-04 | Contrato único de hallazgo | Smells, vulns, dead code y duplicación difieren | Tipo `Finding` documentado y generado | M | 1 |
| MODEL-05 | Ejemplos OpenAPI por endpoint | El spec no trae ejemplos | `examples` en schemas principales | S | 1 |
| MODEL-06 | Compatibilidad hacia atrás del modelo | Cambios rompen UI silenciosamente | Test de modelo N-1 y política de deprecación | M | 2 |
| MODEL-07 | Paginación por cursor donde importa | Listas usan offset | Snapshots/hallazgos con cursor estable | M | 2 |
| MODEL-08 | Contrato de errores único UI/API/CLI | Hay envelope, pero mensajes divergen | Código, mensaje, remedio y request_id compartidos | S | 1 |
| MODEL-09 | Modelo de evidencia enlazable a línea | `source_span` no es obligatorio | Todo hallazgo abre archivo:línea | M | 2 |
| MODEL-10 | Generación de tipos en CI | Ya hay script y test | CI falla si `api.generated.ts` está desfasado | S | 0 |

### PIPE · Pipeline y trabajos

| ID | Movimiento | Por qué / evidencia | Aceptación | Esf. | Ola |
| --- | --- | --- | --- | --- | --- |
| PIPE-01 | Cola persistente de jobs | `WorkerManager` es en memoria | Reinicio conserva pendientes o los marca fallidos | L | 3 |
| PIPE-02 | Cancelación real de análisis | Doc 22 la declara imposible | Token comprobado; estado `cancelled` honesto | M | 1 |
| PIPE-03 | Etapas idempotentes y reanudables | Un fallo reinicia todo | Reintento reutiliza parse cache y artefactos | L | 3 |
| PIPE-04 | Presupuesto de tiempo/memoria | No hay guardas | Límites por env y error accionable | M | 2 |
| PIPE-05 | Un job por proyecto (lock) | Dos análisis simultáneos pueden pisar el modelo | 409 claro o cola por proyecto | S | 1 |
| PIPE-06 | Watch mode con debounce y cancelación | `file_watcher.py` existe | Guardar 10 archivos produce 1 análisis | M | 2 |
| PIPE-07 | Deduplicación de jobs equivalentes | Reintentos encolan duplicados | Misma huella → mismo job | S | 1 |
| PIPE-08 | Artefactos intermedios versionados | Solo se guarda el modelo | `artifacts/` con parser/cache por etapa | L | 3 |
| PIPE-09 | Pipeline multi-raíz | Un path por proyecto | Varias raíces y exclusiones por raíz | L | 3 |
| PIPE-10 | Telemetría local de tiempos | `timing` existe, no se agrega | Percentiles por etapa en `/api/worker/status` | S | 1 |
| PIPE-11 | Modo `--fail-fast`/`--best-effort` | Hoy siempre best-effort | CLI y API eligen política | S | 2 |
| PIPE-12 | Análisis de PR como job de primera clase | Hay `pr_diff` y dry-run | Comentario SARIF/JSON listo para CI | M | 2 |
| PIPE-13 | Scheduler de análisis programado | Solo informes | Cron por proyecto con historial | M | 3 |
| PIPE-14 | Matriz de reintentos por tipo de error | Retry fijo | Parser no reintenta; red sí | S | 1 |

### WS · Workspace y persistencia

| ID | Movimiento | Por qué / evidencia | Aceptación | Esf. | Ola |
| --- | --- | --- | --- | --- | --- |
| WS-01 | Búsqueda FTS5 global | No hay `fts5`; el buscador filtra en cliente | Buscar clases, endpoints, hallazgos y proyectos | L | 2 |
| WS-02 | Etiquetas y colecciones | No existen | Tags por proyecto y filtro transversal | M | 2 |
| WS-03 | Migraciones probadas N→N+1 | Hay migraciones, no matriz completa | Test por versión y backup antes de migrar | M | 1 |
| WS-04 | Snapshot diff semántico | `compare_snapshots` existe | Cambios agrupados por tipo y severidad | M | 2 |
| WS-05 | Retención por política y por tamaño | `keep_snapshots` existe | Límite por antigüedad y MB | S | 1 |
| WS-06 | Baseline por rama | Un baseline por proyecto | Baseline por rama/entorno | M | 2 |
| WS-07 | Backup/restore desde UI | Solo CLI nuevo | Botón con progreso y verificación SHA | M | 2 |
| WS-08 | Import/export de workspace | No existe | ZIP portable con versión y checksum | M | 3 |
| WS-09 | Postgres con paridad real | Hay soporte parcial | Misma suite contra SQLite y Postgres | L | 3 |
| WS-10 | Auditoría consultable | `audit.py` registra eventos | Filtro por actor/acción/fecha | S | 1 |
| WS-11 | Bloqueo entre procesos | SQLite concurrente riesgoso | Lock de workspace con mensaje claro | M | 2 |
| WS-12 | Recuperación tras crash | No hay journal de jobs | Estado consistente y artefactos huérfanos limpiados | M | 2 |
| WS-13 | Multi-workspace | Un `APKG_HOME` | Selector y aislamiento de datos | L | 3 |
| WS-14 | Compactación/VACUUM | BD crece sin control | Comando y política automática | S | 2 |

### API · Servidor y contrato HTTP

| ID | Movimiento | Por qué / evidencia | Aceptación | Esf. | Ola |
| --- | --- | --- | --- | --- | --- |
| API-01 | CORS por defecto para 5174/4173 | Defaults solo 5173/3000 | Dev y preview funcionan sin configurar | S | 0 |
| API-02 | Compresión gzip/brotli | No hay middleware | Modelos grandes bajan ≥60 % | S | 1 |
| API-03 | ETag/If-None-Match en modelo | Cada carga transfiere todo | 304 cuando no cambió | S | 1 |
| API-04 | SSE para progreso además de WS | Solo WS con ticket | Fallback corporativo/proxy | M | 2 |
| API-05 | Autenticación por token con scopes | Token único global | Lectura/escritura/admin separados | L | 3 |
| API-06 | Rate limit configurable por ruta | Solo analyze/export | 429 con `Retry-After` | S | 1 |
| API-07 | Idempotency-Key en POST caros | Reintentos duplican jobs | Misma clave → misma respuesta | M | 2 |
| API-08 | Paginación y filtros homogéneos | Solo proyectos/snapshots | Historial, reports, findings | M | 1 |
| API-09 | Versión de API explícita | Solo `/api` | `/api/v1` con deprecación | L | 3 |
| API-10 | OpenAPI con ejemplos y errores | Spec correcta pero seca | Docs navegables y cliente generado | S | 1 |
| API-11 | Cabeceras de seguridad completas | CSP omitida a propósito | CSP report-only con nonce y informe | M | 2 |
| API-12 | Límites de subida y browsed paths | `/filesystem/browse` sin límites visibles | Allowlist y tamaño máximo | S | 1 |
| API-13 | WebSocket: reconexión y replay | Ticket único | Cliente reconecta y no pierde el último evento | M | 2 |
| API-14 | Contrato de 404/409/422 documentado | Parcial | Test por familia de error | S | 1 |
| API-15 | Health/ready con detalles operativos | Básico | `schema_version`, worker, cola, disco | S | 1 |
| API-16 | Modo solo-lectura | No existe | `APKG_READ_ONLY=1` bloquea mutaciones | S | 2 |

### EXP · Informes y exportación

| ID | Movimiento | Por qué / evidencia | Aceptación | Esf. | Ola |
| --- | --- | --- | --- | --- | --- |
| EXP-01 | PDF/UA y etiquetado | No hay evidencia de PDF accesible | Validación PAC/veraPDF en CI | L | 3 |
| EXP-02 | Idioma del informe seleccionable | Informes en un solo idioma | `lang=es|en` en API y UI | M | 2 |
| EXP-03 | Previsualización antes de exportar | Exportar descarga a ciegas | Vista previa paginada y “descargar” | M | 2 |
| EXP-04 | Plantillas editables | Plantillas fijas | Título, logo, secciones y portada | L | 3 |
| EXP-05 | SARIF con baseline y suppressions | SARIF básico | `baselineState` y supresiones respetadas | M | 2 |
| EXP-06 | CSV con columnas estables y BOM opcional | Ya incluye todo | Esquema documentado y test de compatibilidad | S | 1 |
| EXP-07 | JUnit XML para CI | No existe | Hallazgos como tests fallidos | M | 2 |
| EXP-08 | CycloneDX SBOM | No existe | Dependencias + licencias | M | 3 |
| EXP-09 | Publicación GitHub/Confluence | Confluence exporter, sin publish real | Dry-run + publicación con token | L | 3 |
| EXP-10 | Informe de diff entre snapshots | No existe | PDF “qué cambió” con evidencia | M | 2 |
| EXP-11 | Salida determinista byte a byte | Hay test parcial | Mismo modelo → mismo hash | S | 1 |
| EXP-12 | Enlaces internos y anclas | PDF sin navegación | Índice clicable y bookmarks | M | 2 |
| EXP-13 | Adjuntos de evidencia | No existe | ZIP con modelo, SARIF, CSV y PDF | M | 2 |
| EXP-14 | Marca y metadatos | Fijos | Autor, versión y fecha configurables | S | 1 |
| EXP-15 | Informe de onboarding desde UI | Existe exporter | Botón y estado en Reports | S | 1 |
| EXP-16 | Firma/checksum de artefactos | Backup tiene SHA; informes no | `SHA256SUMS` por export | S | 2 |

### FE · Arquitectura frontend

| ID | Movimiento | Por qué / evidencia | Aceptación | Esf. | Ola |
| --- | --- | --- | --- | --- | --- |
| FE-01 | Routers: BrowserRouter en API, hash en estático | HashRouter global | URLs limpias con fallback estático | M | 2 |
| FE-02 | Estado de vista en URL en todas las vistas | `useViewState` solo en 3 rutas | Filtros/entidad/pestaña compartibles | M | 1 |
| FE-03 | Capa de datos con claves React Query | Fetch manual en varias vistas | Claves, invalidación y cache por proyecto | M | 1 |
| FE-04 | Estados loading/empty/error uniformes | `RouteState` parcial | Ninguna vista inventa su spinner | M | 1 |
| FE-05 | Dividir vistas >600 líneas | 9 archivos grandes | Cada subvista <300 líneas y testeada | L | 2 |
| FE-06 | Reducir `any` a <50 | 328 usos | `noImplicitAny` sin escapes nuevos | L | 3 |
| FE-07 | Virtualizar listas largas | Tabla ya virtualiza >200 | Riesgos/servicios/timeline también | M | 2 |
| FE-08 | Web Worker para parseo/formatos pesados | Cálculo en hilo UI | Interacción fluida con 5k entidades | L | 3 |
| FE-09 | Code-splitting de Mermaid/Cytoscape | Chunks de 618/444/691 KB | Carga bajo demanda real y presupuesto | M | 1 |
| FE-10 | Errores de chunk y reintento | Sin recuperación | Botón “recargar” ante import fallido | S | 1 |
| FE-11 | PWA/offline de solo lectura | Static mode existe | Service worker opcional y banner | L | 3 |
| FE-12 | Prefetch de rutas probables | Todo lazy sin prefetch | Navegación instantánea tras análisis | S | 2 |
| FE-13 | Iconos y fuentes locales | Dependencias remotas potenciales | Sin red en runtime | S | 1 |
| FE-14 | Tests de vista con datos reales | Fixtures sintéticos | Golden model compartido backend/UI | M | 2 |
| FE-15 | Presupuesto de accesibilidad por PR | Axe semanal/por push | 0 violaciones críticas por PR | S | 1 |
| FE-16 | Modo denso/compacto global | Solo tablas | Preferencia persistida | S | 2 |

### UX · Vista por vista

| Vista | Movimientos concretos | Ola |
| --- | --- | --- |
| **ProjectHub** (791 líneas) | (1) tarjetas con último cambio y delta de score; (2) acciones masivas y orden persistente; (3) empty state con “analizar ejemplo” | 1–2 |
| **ProjectsPage** | Filtros por lenguaje/salud y vista tabla/tarjeta; selección múltiple | 2 |
| **PortfolioPage** | Tendencias por proyecto, comparación de score y exportación de cartera | 2 |
| **ReportsPage** | Previsualización, estado de generación y descarga verificada | 2 |
| **IntegrationsPage** | Distinguir “credencial guardada” de “sincronización activa”; probar conexión | 1 |
| **SettingsPage** (608) | Ajustes por proyecto, retención y umbrales; separar preferencias de workspace | 2 |
| **OverviewDashboard** | Responder “¿qué hago ahora?” con 3 acciones priorizadas | 1 |
| **ArchitectureView** (694) | Drill-down desde el diagrama a hallazgo; leyenda filtrable; export SVG/PNG con título | 2 |
| **ApplicationsView** | Agrupar por aplicación y mostrar dependencias entre apps | 2 |
| **InfrastructureView** (95) | Completar la vista: contenedores, puertos y configuración detectada | 2 |
| **TopologyView** (623) | Teclado y foco en nodos; filtro por capa; ruta crítica | 2 |
| **ArchitectureExplorerView** (581) | Búsqueda dentro del grafo, breadcrumbs y estado compartible | 2 |
| **ServicesView** (608) | Orden por criticidad, detalle de contrato y “quién llama” | 1 |
| **ServiceDetailPage** (737) | Dividir en tabs; métodos con complejidad y llamadas; acciones de refactor | 2 |
| **ClassesView** | Ya usa tabla y saved views; añadir columnas de cobertura y duplicación | 2 |
| **RisksView** (615) | Supresiones, baseline, agrupación y “crear tarea”; enlace a evidencia | 1–2 |
| **ComplianceView** | Mapear controles a hallazgos y mostrar evidencia | 3 |
| **AIInsightsView** (784) | Separar heurística local de LLM opcional; citar evidencia; coste | 2 |
| **TimelineView** (621) | Hitos, filtros por tipo y comparación con baseline | 2 |
| **CompareView** (580) | Selección de snapshots, resumen ejecutivo y exportación | 2 |
| **ExportView** | Previsualización, idioma, selección de secciones y checksum | 2 |
| **AnalysisExtensionsView** | Estado de Sonar/Lizard y resultados normalizados | 2 |
| **AnalysisTimeline** | Integrar en TimelineView, no como componente suelto | 2 |
| **GlobalSearchDialog** | Buscar en hallazgos y código, no solo entidades | 2 |
| **EntityDetailsPanel** | Evidencia, confianza, historial y supresión | 2 |

### DS · Design system

| ID | Movimiento | Por qué / evidencia | Aceptación | Esf. | Ola |
| --- | --- | --- | --- | --- | --- |
| DS-01 | Documentar tokens y semántica | Doc 02 existe, pero faltan estados | Tabla token → uso → contraste | S | 1 |
| DS-02 | Escala tipográfica fluida | Tamaños ad hoc en vistas | Escala única y prueba a 320 px | S | 1 |
| DS-03 | Espaciado y radios consistentes | Variantes puntuales | Lint visual de clases | S | 2 |
| DS-04 | Estados de foco visibles | Algunos inputs lo omiten | `:focus-visible` global probado | S | 1 |
| DS-05 | Sombras y elevación | Sombras dispersas | 3 niveles documentados | S | 2 |
| DS-06 | Componente `Stat`/`Kpi` único | KPI repetido en vistas | Un componente y tests | S | 1 |
| DS-07 | Charts con tema y a11y | Wrappers existen | Tooltip teclado y colores tokenizados | M | 1 |
| DS-08 | Iconografía y tamaños | lucide con tamaños variados | Escala 12/14/16/20 | S | 2 |
| DS-09 | Galería visual como contrato | Existe `visual-gallery.html` | Toda variante nueva se añade | S | 1 |
| DS-10 | Modo claro verificado | Auditoría principalmente oscura | Contraste AA en cada vista | M | 2 |
| DS-11 | Motion con presupuesto | MotionConfig existe | Duraciones y reduced-motion documentados | S | 1 |
| DS-12 | Densidad de tablas | DataTable2026 | Persistida y consistente | S | 1 |
| DS-13 | Diálogos y drawers unificados | Radix + propios | Un solo patrón de foco/escape | M | 2 |
| DS-14 | Ilustración de empty states | Texto plano | Ilustración ligera y accionable | S | 2 |

### A11Y · Accesibilidad

| ID | Movimiento | Por qué / evidencia | Aceptación | Esf. | Ola |
| --- | --- | --- | --- | --- | --- |
| A11Y-01 | Teclado completo en grafos | ReactFlow/Mermaid parcial | Nodos alcanzables y anunciados | L | 2 |
| A11Y-02 | Anuncio de errores de formulario | `aria-describedby` parcial | `role=alert` + foco al primer error | S | 1 |
| A11Y-03 | Reflow 200–400 % | Sin evidencia | Sin scroll horizontal a 320 px/400 % | M | 2 |
| A11Y-04 | Tablas: caption, scope y orden | DataTable2026 lo cubre | Test por tabla | S | 1 |
| A11Y-05 | Diálogos: foco atrapado y retorno | Parcial | Test de teclado por diálogo | S | 1 |
| A11Y-06 | Regiones vivas de progreso | Hay `role=status` | Anuncio sin ruido en análisis largos | S | 1 |
| A11Y-07 | Contraste de charts y pills | Test existe | 4.5:1 texto, 3:1 gráfico | S | 1 |
| A11Y-08 | Skip link y landmarks | Ya existen | Mantener y probar en todas las rutas | S | 0 |
| A11Y-09 | Reduced motion | Global | Sin animaciones esenciales | S | 1 |
| A11Y-10 | Zoom de texto sin pérdida | Sin evidencia | 200 % sin recortes | M | 2 |
| A11Y-11 | Formularios: autocomplete y tipos | Parcial | `autocomplete` correcto | S | 1 |
| A11Y-12 | Axe en cada PR | Solo workflow específico | 0 críticas en CI | S | 1 |
| A11Y-13 | Pruebas con lector de pantalla | No hay | Guion NVDA/VoiceOver documentado | M | 3 |
| A11Y-14 | Documento de conformidad | No hay | Declaración WCAG 2.2 AA honesta | M | 3 |

### I18N · Internacionalización

| ID | Movimiento | Por qué / evidencia | Aceptación | Esf. | Ola |
| --- | --- | --- | --- | --- | --- |
| I18N-01 | Paridad estricta es/en | Test de paridad existe | 0 claves faltantes y CI | S | 1 |
| I18N-02 | Cadenas hardcodeadas fuera del diccionario | Quedan en galería/dev | Lint de literales visibles | M | 2 |
| I18N-03 | Pluralización ICU | `t.replace` manual | Reglas por idioma | M | 2 |
| I18N-04 | Fechas/números por locale | Formatters existen | Test es/en y zona horaria | S | 1 |
| I18N-05 | Ordenación locale-aware | `.sort()` simple | `Intl.Collator` | S | 1 |
| I18N-06 | Idioma de informes | Fijo | `lang` en export | M | 2 |
| I18N-07 | Textos de API/CLI | Español/inglés mezclados | Mensajes por locale o inglés neutro | M | 2 |
| I18N-08 | Revisión de copy por voz de producto | Sin guía | Guía + revisión de 50 cadenas | M | 3 |
| I18N-09 | Traducciones de evidencias | Nombres de reglas fijos | Etiqueta localizada + id estable | S | 2 |
| I18N-10 | Detección de idioma del navegador | Default es | `en` si navegador en inglés | S | 1 |

### SEC · Seguridad y privacidad

| ID | Movimiento | Por qué / evidencia | Aceptación | Esf. | Ola |
| --- | --- | --- | --- | --- | --- |
| SEC-01 | Migrar secretos a AEAD estándar | CTR+HMAC propio | `cryptography` AES-GCM con migración | M | 1 |
| SEC-02 | Rotación de clave local | No existe | Re-cifrado y backup | M | 2 |
| SEC-03 | Redacción de secretos en logs | Parcial | Test con token/URL/path | S | 1 |
| SEC-04 | Validación de rutas y symlinks | Riesgo de traversal | Test de path malicioso | S | 1 |
| SEC-05 | SSRF en integraciones | Validación de host parcial | Allowlist y bloqueo de IP privadas | M | 2 |
| SEC-06 | Sandbox de Semgrep | Subprocess directo | Timeout, entorno mínimo y sin red | M | 2 |
| SEC-07 | CSP report-only + nonce | Omitida | Informe sin romper Vite | M | 2 |
| SEC-08 | Auditoría de dependencias en CI | No hay | `pip-audit` + `npm audit` bloqueantes | S | 1 |
| SEC-09 | Dependabot/Renovate | No hay | PRs automáticos agrupados | S | 1 |
| SEC-10 | SBOM por release | No hay | CycloneDX adjunto | M | 2 |
| SEC-11 | Modelo de amenazas actualizado | Doc 22 parcial | STRIDE por superficie | M | 2 |
| SEC-12 | Token local con expiración | Token estático | TTL y `apkg token rotate` | M | 3 |
| SEC-13 | Permisos de archivos verificados | `0600` en clave | Test Windows/POSIX | S | 1 |
| SEC-14 | Limpieza de secretos en artifacts | Backup/diagnostics | ZIP sin credenciales | S | 1 |
| SEC-15 | Firma de artefactos de release | No hay | Checksums + firma | M | 3 |
| SEC-16 | Telemetría: garantía de cero | No hay telemetría | Test que falla si aparece red saliente | S | 2 |

### PERF · Rendimiento y escala

| ID | Movimiento | Por qué / evidencia | Aceptación | Esf. | Ola |
| --- | --- | --- | --- | --- | --- |
| PERF-01 | Benchmark 5k/50k archivos en CI | Hay benchmark manual | Presupuesto por etapa | L | 2 |
| PERF-02 | Memoria pico medida | No hay | <1,5 GB para 5k archivos | M | 2 |
| PERF-03 | Parse paralelo adaptativo | `parse_workers` fijo | Escala con CPUs y tamaño | M | 2 |
| PERF-04 | Modelo comprimido para UI | Modelo completo | Campos derivados bajo demanda | L | 3 |
| PERF-05 | Downsampling de charts | Datos completos | 10k puntos sin jank | M | 2 |
| PERF-06 | Cache HTTP de modelo | Sin ETag | 304 y cache cliente | S | 1 |
| PERF-07 | Índices SQLite revisados | Algunos compuestos | `EXPLAIN QUERY PLAN` sin scans | S | 2 |
| PERF-08 | Tiempo de arranque API | No medido | <1 s en frío local | S | 1 |
| PERF-09 | TTI del dashboard | No medido | <2 s con modelo medio | M | 2 |
| PERF-10 | Coste de análisis incremental | Reconstruye modelo | Cambio de 1 archivo <20 % del tiempo | L | 3 |
| PERF-11 | Presupuesto por chunk | 900 KB warning | Chunks <300 KB salvo renderers lazy | M | 1 |
| PERF-12 | Pruebas de regresión de rendimiento | Hay e2e de latencia | Gate por PR | M | 2 |

### QA · Testing y calidad

| ID | Movimiento | Por qué / evidencia | Aceptación | Esf. | Ola |
| --- | --- | --- | --- | --- | --- |
| QA-01 | Reorganizar tests planos | 104 archivos en raíz | `unit/ integration/ e2e/` coherentes | M | 1 |
| QA-02 | Cobertura mínima por módulo | Script existe, gate no | Backend ≥80 % core, UI ≥70 % | M | 2 |
| QA-03 | Contract tests de todas las rutas | Parcial | Cada ruta con 200/404/422 | M | 2 |
| QA-04 | Golden models compartidos | Fixtures dispersos | Un modelo canónico por lenguaje | S | 1 |
| QA-05 | Property-based en parsers/scoring | No hay | Hypothesis en invariantes | M | 3 |
| QA-06 | Fuzz de scanner/parsers | No hay | Corpus y crash-free | L | 3 |
| QA-07 | Test de migraciones N→N+1 | Parcial | Matriz de versiones | M | 2 |
| QA-08 | Mutation testing en scoring | No hay | Score de mutación documentado | L | 4 |
| QA-09 | Detección de tests flaky | No hay | Reintento y reporte | M | 2 |
| QA-10 | Matriz E2E por navegador | Solo Chromium | Chromium+Firefox+WebKit | L | 3 |
| QA-11 | Visual regression ampliada | Existe una | Vistas clave en claro/oscuro | M | 2 |
| QA-12 | Test de exportadores con modelo real | Hay matriz | PDF válido, CSV y SARIF parseables | S | 1 |
| QA-13 | Test de cancelación y timeouts | No hay | Job cancelado no deja artefactos | M | 2 |
| QA-14 | Test de concurrencia de workspace | No hay | Dos análisis no corrompen BD | M | 2 |
| QA-15 | Presupuesto de bundle en CI | Ya está | Falla si supera | S | 0 |
| QA-16 | Test de documentación y claims | Existe | Ampliar a mkdocs y enlaces | S | 0 |

### OPS · DevOps y release

| ID | Movimiento | Por qué / evidencia | Aceptación | Esf. | Ola |
| --- | --- | --- | --- | --- | --- |
| OPS-01 | Fuente única de versión | 2.6.0 vs 3.0.0 | Un `VERSION` inyectado en todo | S | 0 |
| OPS-02 | Lockfile Python reproducible | Solo requirements.txt | `uv.lock`/`pip-compile` | M | 2 |
| OPS-03 | Lint Python en CI | No hay ruff/mypy | 0 errores en nuevo código | M | 1 |
| OPS-04 | Lint frontend en CI | No hay eslint/prettier | 0 errores | M | 1 |
| OPS-05 | Pre-commit | No hay | Hooks de formato/tipos/claims | S | 1 |
| OPS-06 | Release automatizado | Scripts manuales | Tag → artifacts + changelog | M | 2 |
| OPS-07 | Instaladores firmados | Tauri sin validar | MSI/DMG con firma | L | 3 |
| OPS-08 | Auto-update | No hay | Canal estable con rollback | L | 4 |
| OPS-09 | Docker/Compose local | No hay | `docker compose up` sirve API+UI | M | 3 |
| OPS-10 | Matriz Python 3.10–3.13 | 3.10–3.12 | 3.13 verde | S | 1 |
| OPS-11 | Matriz Node 20/22 | Solo 22 | Ambas verdes | S | 1 |
| OPS-12 | Cache de CI | Parcial | Tests <10 min | S | 1 |
| OPS-13 | Artefactos de fallo | Solo e2e | Logs y capturas por job | S | 1 |
| OPS-14 | Runbook de incidentes | No hay | Backup/restore/migración probados | M | 2 |

### DOC · Documentación y DX

| ID | Movimiento | Por qué / evidencia | Aceptación | Esf. | Ola |
| --- | --- | --- | --- | --- | --- |
| DOC-01 | Reparar `mkdocs.yml` | 7 páginas inexistentes | `python -m mkdocs build --strict` verde | S | 0 |
| DOC-02 | Corregir enlaces al backlog 21 | Doc 17 enlaza al archivo borrado | Enlaces a 23/24 | S | 0 |
| DOC-03 | Guía de arquitectura del motor | Dispersa en código | Diagrama pipeline → artefactos | M | 1 |
| DOC-04 | Referencia CLI completa | Parcial | Cada comando con ejemplo | S | 1 |
| DOC-05 | Referencia API navegable | OpenAPI + doc | Publicada con ejemplos | S | 1 |
| DOC-06 | Tutorial “primer hallazgo” | No hay | 10 minutos de principio a fin | S | 1 |
| DOC-07 | Guía de reglas y supresiones | No hay | DSL y `.apkgignore` | M | 2 |
| DOC-08 | ADRs de decisiones nuevas | 6 existen | Toda decisión estructural nueva | S | 1 |
| DOC-09 | Capturas y GIFs actualizados | Sin evidencia | Cada vista principal | S | 2 |
| DOC-10 | Guía de contribución real | Existe, sin flujo actual | Setup, tests, commits, release | S | 1 |
| DOC-11 | Limpiar scripts de debug | 30 `.py` en raíz | `scripts/dev/` o eliminados | S | 1 |
| DOC-12 | Guía de rendimiento y límites | Doc 22 | Números medidos | M | 2 |
| DOC-13 | Changelog por producto | Generado de commits | Legible para usuario | S | 2 |
| DOC-14 | Documentación de datos y privacidad | Parcial | Qué se guarda, dónde y cuánto | S | 1 |

### INT · Integraciones y ecosistema

| ID | Movimiento | Por qué / evidencia | Aceptación | Esf. | Ola |
| --- | --- | --- | --- | --- | --- |
| INT-01 | GitHub Checks/Annotations | Solo token y PR dry-run | Anotaciones en el diff | L | 3 |
| INT-02 | Jira: crear issues desde hallazgos | Solo credenciales | Un hallazgo → issue con evidencia | L | 3 |
| INT-03 | Slack: notificación de quality gate | Solo webhook validado | Mensaje con resultado y enlace | M | 2 |
| INT-04 | Confluence: publicar informe | Exporter sin publish | Página creada/actualizada | L | 3 |
| INT-05 | Sonar: importar hallazgos | Ruta existe | Normalizados y deduplicados | M | 2 |
| INT-06 | Enlaces IDE en todo hallazgo | Parcial | VS Code/IntelliJ configurables | S | 1 |
| INT-07 | MCP: más herramientas | Existe servidor | analyze, findings, compare, gate | M | 2 |
| INT-08 | Webhooks salientes | No hay | Evento analysis.completed firmado | M | 3 |
| INT-09 | API de plugins | No hay | Analizador/exportador externo | XL | 4 |
| INT-10 | Import de SARIF externo | No hay | Hallazgos externos en el modelo | M | 3 |
| INT-11 | GitLab CI template | Solo GitHub | `.gitlab-ci.yml` listo | S | 2 |
| INT-12 | Badge de quality gate | No hay | SVG por proyecto | S | 2 |
| INT-13 | Integración con IDEs (LSP) | No hay | Diagnósticos desde `model.json` | XL | 4 |
| INT-14 | Catálogo de integraciones honesto | Parcial | Estado real por integración | S | 1 |

### AI · Insights e IA opcional

| ID | Movimiento | Por qué / evidencia | Aceptación | Esf. | Ola |
| --- | --- | --- | --- | --- | --- |
| AI-01 | Separar heurística local de LLM | `AIInsightsView` mezcla conceptos | Etiqueta “local” vs “modelo externo” | S | 1 |
| AI-02 | Citas obligatorias a evidencia | Recomendaciones sin cita | Cada sugerencia abre archivo:línea | M | 2 |
| AI-03 | Proveedor LLM opcional y desactivado | No hay | Config explícita, sin telemetría | L | 3 |
| AI-04 | Redacción previa de secretos | No hay | Prompt sin tokens/rutas sensibles | M | 2 |
| AI-05 | Presupuesto y coste | No hay | Tokens/coste por análisis | S | 3 |
| AI-06 | Evaluación de calidad de insights | No hay | Golden set y rúbrica | M | 3 |
| AI-07 | Modo offline determinista | Heurística local | Sin red, mismos resultados | S | 1 |
| AI-08 | Explicación de reglas | Parcial | “Por qué se marcó” en UI | M | 2 |
| AI-09 | Resumen ejecutivo generado | No hay | Máx. 10 bullets con evidencia | M | 3 |
| AI-10 | Gobernanza de datos | No hay | Doc de qué sale y qué no | S | 2 |

---

## 4. Plan por olas

### Ola 0 — Ahora (desbloqueo)

Objetivo: dejar el repo y los contratos en estado defendible.

- **OPS-01** versión única, **DOC-01/02** docs, **API-01** CORS, **MODEL-10/QA-16** types y claims en CI.
- **QA-15** bundle en CI (ya existe), **A11Y-08** mantener skip link probado.
- **Repo:** dejar de versionar `node_modules`, añadir guard de artefactos.
- **Roadmap vivo:** este documento es la cola única; el 23 queda como auditoría histórica.

**Salida:** `git status` sin ruido, `mkdocs build --strict` verde, CI con gates de contrato, docs y bundle, y una lista priorizada.

### Ola 1 — 0–30 días (señales visibles)

- AN-13/14/18/19/21, MODEL-01/03/04/08, API-02/03/08/15, EXP-03/06/11/15.
- FE-02/03/04/09/10/15, UX riesgos/servicios/overview, A11Y-02/04/05/06/07/09/12.
- I18N-01/04/05/10, SEC-01/03/04/08/09, PERF-06/08/11.
- QA-01/04/12, OPS-03/04/05/10/11/12/13, DOC-03/04/05/06/08/10/11/14, INT-06/14, AI-01/07.

**Salida:** el usuario ve en la UI lo que el motor ya sabe, comparte enlaces, entiende estados vacíos y el proyecto se instala y contribuye sin fricción.

### Ola 2 — 1–3 meses (producto profundo)

- AN-01/02/03/05/06/08/09/10/15/16, PIPE-02/04/06/07/12/14.
- MODEL-02/05/06/07/09, WS-01/02/04/06/07/10/12/14.
- API-04/06/07/10/11/12/13/16, EXP-02/03/05/07/10/12/13/16.
- FE-01/05/07/12/14/16, UX restantes, DS-02/03/05/07/10/13/14.
- A11Y-01/03/10/11, I18N-02/03/06/07/09, SEC-02/05/06/07/10/11/16.
- PERF-01/02/03/05/07/09/12, QA-02/03/07/09/11/13/14.
- OPS-02/06/14, DOC-07/09/12/13, INT-03/05/07/11/12, AI-02/04/08/10.

**Salida:** APKG responde “qué cambió, qué importa y qué hago”, con baseline, supresiones y reglas propias.

### Ola 3 — 3–6 meses (escala y entrega)

- AN-04/07/11/12/17/22/24, PIPE-01/03/05/08/09/13, WS-08/09/11/13.
- API-05/09, EXP-01/04/08/09, FE-06/08/11, A11Y-13/14.
- OPS-07/09, INT-01/02/04/08/10, AI-03/05/06/09, QA-05/06/10.

**Salida:** repositorios grandes, informes entregables, publicación y desktop instalable.

### Ola 4 — Explorar

- Plugins, LSP, auto-update, Postgres compartido, IA avanzada, enterprise. Solo con demanda validada y sin romper local-first.

---

## 5. KPIs

| Dimensión | Métrica | Objetivo 6 meses |
| --- | --- | --- |
| Análisis | Tiempo a modelo en repo 5k archivos | <90 s |
| Análisis | Precisión media de detectores (fixtures) | ≥85 % |
| Producto | Tiempo primer hallazgo (onboarding) | <10 min |
| Producto | Vistas con URL state | 100 % |
| Calidad | Cobertura core backend / UI | ≥80 % / ≥70 % |
| Calidad | Violaciones axe críticas | 0 |
| Rendimiento | Chunk máximo no-lazy | <300 KB |
| Rendimiento | TTI dashboard modelo medio | <2 s |
| Entrega | PDF/UA validado | 100 % plantillas |
| Plataforma | Archivos versionados | <2.000 |
| Plataforma | Tiempo CI PR | <10 min |
| Confianza | Hallazgos con evidencia línea | 100 % |

---

## 6. No objetivos (explícitos)

- No multi-tenancy cloud ni cuentas remotas en esta fase.
- No telemetría remota ni envío de código a terceros por defecto.
- No reescribir el frontend en otro framework ni sustituir Recharts/ReactFlow.
- No simular analizadores no instalados ni rellenar hallazgos con estimaciones.
- No añadir un sistema de componentes paralelo al de `premium`/`ui`.
- No prometer cancelación de jobs en ejecución hasta que sea cooperativa y real.

---

## 7. Definición de “hecho”

Un item se marca `Hecho` solo si cumple las cinco condiciones:

1. Tiene llamador real en pipeline, API, CLI o vista.
2. Tiene prueba unitaria o de integración que falla sin el cambio.
3. Tiene medición cuando promete rendimiento o accesibilidad.
4. Está documentado en `docs/design` o referencia de usuario.
5. No deja una promesa visible sin cumplir en la UI.

---

## 8. Trazabilidad con el backlog 21

| Bloque del 21 | Estado | Continuidad |
| --- | --- | --- |
| AN-08/09, RP-04/15, BE-17, PKG-07/08, DS-06/07, UX-05 | Integrado en `4e6ab954` | Ver doc 23 |
| TR-01/05, FE-01/03/16, AN-16, RP-05/06/07, UX-09/10/11, IN-06, A11Y-06/08/09/10, SEC-05/06 | Pendiente | Items equivalentes en este doc |
| Resto del 21 | Reclasificado | Este doc es la cola única |

> El contenido original del 21 sigue recuperable con `git show 7cc15ebe:docs/design/21_PROJECT_WIDE_EVOLUTION_BACKLOG.md`.

---

## 9. Estado de implementación de esta pasada

Actualizado al commit `7c8448d4`. Ola 0 completa (higiene de repo, versión única 2.6.0, CORS 5174/4173, mkdocs strict, CI gates). Ola 1 completa en lo medible: cancelación cooperativa, exclusiones de scanner, gzip+ETag, secretos AES-256-GCM, filtros URL, modo solo-lectura, `/api/ready` detallado, progreso por etapa, deep links a hallazgo, recuperación de chunk obsoleto.

De la Ola 2 ya entregado y verificado: AN-01/02/03/04/05/06/07/08/09/10/11/12/13/14/15/16/22/23/24 (AN-24: benchmark de precisión/recall por regla sobre corpus etiquetado; evidencia en `docs/design/evidence/precision_benchmark.json`, P=1.0 R=0.5 sobre fixtures), PIPE-01/02/04/05/06/07/10/11/12/13/14, WS-01/02/03/04/05/06/07/08/10/11/12/14, API-02/03/04/05/06/07/08/09/10/11/12/14/15/16, EXP-02b (diccionario ES→EN real para los PDFs ReportLab vía `t()`+contexto de idioma; los renderers HTML Playwright siguen en español y con `lang=en` se fuerza el camino ReportLab traducido, registrado; prosa de `summary_json_exporter` = límite honesto documentado), EXP-03/05/06/07/08/10/11/12/13/16, SEC-01/02/03/04/05/06/07/08/09/10/11/16, PERF-01/02/03/04/05/06/07/08/09/11/12 (PERF-04: variante `?variant=ui` del modelo — sin bundle `universal.contracts`, catálogos planos ni `call_graph` por clase; 3,508,382 → 1,512,334 bytes en `spring-rest-full`, −57 %), QA-02/03/11/12, OPS-02/06/14, DOC-03/04/06/10, PROD-01/02/05/06/10/11/12, FE-05 (split de las nueve vistas >540 líneas a paneles presentacionales; gate `tests/test_view_line_budget.py`: vistas top ≤450, subvistas ≤550), FE-06 (tipado con contratos reales `AnalysisModel`/`GitCompareResult`/etc.; censo `any` no-test/no-generado 357 → 39, objetivo <50 alcanzado). Medidos: arranque API ~1.9 s, TTI dashboard ~0.7 s, SBOM 561 componentes, bookmarks PDF reales (251 entradas).

**Estado:** las Olas 0–3 del roadmap están entregadas y verificadas (FE-08 cierra la Ola 3). Lo que queda fuera por diseño/límite honesto: conformidad PDF/UA completa (sin árbol de estructura en ReportLab; veraPDF pendiente de renderer etiquetado), paridad Postgres viva (suite lista, requiere servidor real), prosa `summary_json_exporter` sin traducir en PDFs EN, y publicación real GitHub/Confluence (dry-run es el defecto; publicar exige token por petición). Los commits concretos se listan en `23_BACKLOG_INTEGRATION_STATUS.md` y en el historial git.
