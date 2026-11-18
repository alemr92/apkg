# 11 — Análisis completo de la aplicación

**Fecha:** 11 de noviembre de 2026 · **Actualizado:** 12 de noviembre de 2026
**Alcance:** producto completo (frontend `dashboard-ui/`, backend `apkg/`, exportadores, contratos de API y PDFs)
**Base analizada:** proyecto real `afb6a88d-7802-4f5e-bb2e-e867c4a42e14` (`spring-rest-full`)
**Estado:** análisis de producto cerrado; las mejoras aplicadas se documentan en `13_APPLIED_IMPROVEMENTS.md` y las propuestas restantes en `12_EVOLUTION_ROADMAP.md`.

---

## 1. Resumen ejecutivo

APKG es una plataforma local-first de análisis estático de arquitectura orientada a proyectos Java/Spring Boot. Combina un pipeline de parsing y enriquecimiento en Python con un frontend React que expone 17 secciones de proyecto, 45 operaciones de API y tres informes PDF reales con renderizador moderno por defecto.

### Fortalezas

| Área | Valoración |
| --- | --- |
| Producto | Cobertura amplia: arquitectura, calidad, riesgos, entrega, integraciones y sistema en un mismo espacio de proyecto |
| Datos | Las vistas principales consumen modelo real, API real o git real; se eliminaron datos inventados en la rediseño premium |
| Diseño | Sistema visual coherente, oscuro-first, con contraste verificado y estados de carga/error/vacío |
| Entrega | Exportación a 7 formatos (3 PDF + JSON + CSV + Markdown + HTML); comparación real de ramas git y de snapshots persistidos; modo estático offline |
| Backend | Pipeline modular con caché de parsing, análisis incremental, jobs asíncronos y capacidades opcionales declaradas en `/api/capabilities` |
| Informes | Tres audiencias diferenciadas con renderizador HTML moderno por defecto y fallback determinista a ReportLab |

### Brechas principales

| # | Brecha | Evidencia | Impacto |
| --- | --- | --- | --- |
| G-1 | ~~PDF de onboarding y arquitectura fuera de propósito~~ **Resuelto por defecto** | Renderizador moderno: 48 y 30 páginas; fallback ReportLab: 314 y 305 | Informes legibles por defecto; el fallback conserva la exportación completa |
| G-2 | ~~Renderizador moderno opt-in~~ **Resuelto** | Ahora es el camino preferente; opt-out con `APKG_PDF_RENDERER=legacy` | Mejor calidad por defecto con fallback automático |
| G-3 | ~~Cuatro stacks de grafos conviven~~ **Resuelto** | ReactFlow, Cytoscape y Mermaid; vis-network ya no se referencia (F1-3) | Un stack menos y bundle más ligero; Cytoscape queda acotado a grafos grandes |
| G-4 | Código JS, JSX y TS mezclado | 133 archivos de frontend; vistas `.tsx` junto a páginas `.jsx` | Tipado parcial y refactors más costosos |
| G-5 | CI y E2E inicial, sin regresión visual | Matriz backend, tests/build/bundle frontend, smoke de API y 3 rutas E2E opcionales | Rutas críticas cubiertas; falta regresión visual y E2E de exportaciones/PDF |
| G-6 | Chunks de diagramas todavía pesados, ya acotados | `vendor-charts` 156,6 KB; `cynefin` 151,5 KB; presupuesto de 1.450 KB total | Regresiones de tamaño bloqueadas por `check:bundle` |
| G-7 | ~~Sin matriz de capacidades centralizada~~ **Resuelto** | `GET /api/capabilities` y matriz en Integraciones | Transparencia sobre Semgrep, PyDriller, Lizard, PostgreSQL y WeasyPrint |
| G-8 | Internacionalización parcial | Ternarios `isEs` y textos inline en varias vistas | Deuda de localización y riesgo de textos inconsistentes |

**Veredicto de producto:** **APROBADO CON RESERVAS**. El producto es real, coherente y utilizable; las reservas se concentran en usabilidad de informes, consolidación técnica y automatización de calidad. Las mejoras del 12 de noviembre reducen las reservas de informes, bundle, capacidades y rutas críticas, pero no eliminan la deuda de TypeScript, grafos y regresión visual.

---

## 2. Mapa del producto

### 2.1 Rutas globales

| Ruta | Pantalla | Fuente de datos |
| --- | --- | --- |
| `/` | Bienvenida y selección de proyecto | API de proyectos o bundle estático |
| `/projects` | Cartera de proyectos | `/api/projects`, `/api/portfolio/summary` |
| `/reports` | Informes globales | Sesión local y proyecto activo |
| `/integrations` | Integraciones | `/api/settings/integrations` |
| `/settings` | Ajustes globales | Preferencias locales |
| `/project/:projectId` | Redirección al snapshot `latest` | API |
| `/project/:projectId/snapshot/:snapshotId/*` | Espacio de proyecto (17 secciones) | `/api/projects/{id}/model`, snapshots, git |
| `/project/:projectId/snapshot/:snapshotId/services/:serviceId` | Detalle de servicio | Modelo y grafo |
| `/legacy/*`, `/classic/*` | Redirección al espacio de trabajo | Sin datos propios |

### 2.2 Secciones de proyecto

| Grupo | Sección | Ruta lógica | Propósito | Visualización principal |
| --- | --- | --- | --- | --- |
| Panorama | Vista general | `overview` | Salud global, KPIs, problemas principales y mapa | Tarjetas KPI, mapa ReactFlow, feed de riesgos |
| Panorama | Historial | `timeline` | Evolución entre análisis y comparación de ramas | Recharts (línea), tablas de delta |
| Arquitectura | Arquitectura | `architecture` | Capas, dimensiones y dependencias | Barras/radar Recharts, tablas |
| Arquitectura | Vistas C4 | `architecture-explorer` | Sistema, contenedores, componentes, dependencias, contexto y flujos | Mermaid, PlantUML, exportación |
| Arquitectura | Topología | `topology` | Nodos y aristas reales del grafo | ReactFlow |
| Arquitectura | Servicios | `services` | Catálogo de servicios y detalle | ReactFlow, tablas |
| Arquitectura | Aplicaciones | `applications` | Capas de aplicación, entidades y endpoints | Tarjetas y tablas |
| Arquitectura | Infraestructura | `infrastructure` | Stack tecnológico detectado en código | Inventario y tablas |
| Arquitectura | Clases | `classes` | Inventario de clases, LOC y hallazgos | Tabla filtrable |
| Calidad | Riesgos | `risks` | 68 hallazgos reales, 62 críticos, 6 medios | Barras Recharts, filtros, tabla |
| Calidad | Salud técnica | `compliance` | 6 dimensiones estructurales, sin certificaciones | Barras y tarjetas de estado |
| Calidad | Recomendaciones | `ai-insights` | Recomendaciones priorizadas y asistente | Tarjetas, chat |
| Entrega | Informes | `reports` | 5 plantillas reales e historial persistente en el navegador | Tarjetas y tablas |
| Entrega | Exportar | `export` | 7 formatos de descarga | Tarjetas de formato |
| Entrega | Comparar | `compare` | Comparación real de ramas git y de snapshots persistidos | Recharts, tablas de delta |
| Sistema | Integraciones | `integrations` | Configuración de integraciones | Formularios |
| Sistema | Ajustes | `settings` | Tema, idioma y preferencias | Formularios |

> Nota: `AnalysisExtensionsView`, `AnalysisTimeline` y `ServiceDetailPage` existen como componentes/página de apoyo; no añaden secciones nuevas al menú principal.

### 2.3 Superficie de API

45 operaciones OpenAPI agrupadas por capacidad:

| Capacidad | Operaciones representativas |
| --- | --- |
| Proyectos y cartera | `GET/POST /api/projects`, `GET/DELETE /api/projects/{id}`, `GET /api/portfolio/summary`, `GET /api/health` |
| Análisis | `POST /analyze`, `GET /analysis/status`, `GET /model`, `GET /history`, `GET /timeline`, `GET /doctor`, `POST /refactor` |
| Snapshots | `GET /snapshots`, `GET /snapshots/{snapshot_id}`, `GET /snapshots/compare` |
| Vistas de arquitectura | `GET /views/`, `GET /views/{view_type}`, `GET /views/{view_type}/export/{format}` |
| Extensiones | `POST /analysis/lizard`, `POST /analysis/sonar`, `POST /analysis/hotspots`, `GET /analysis/communities` |
| Git | `GET /git/branches`, `GET /git/compare`, `POST /git/compare/async`, `GET /git/evolution`, `POST /git/evolution/async`, `GET /git/jobs/{job_id}`, `GET /git/pr-analysis`, `GET /git/hotspots` |
| Telemetría y seguridad | `GET /telemetry/dead-endpoints`, `POST /telemetry/traces`, `POST /vulnerabilities/scan` |
| IA | `POST /ai/chat` |
| Exportación | `POST /export` |
| Capacidades | `GET /api/capabilities` |
| Integraciones | `GET/POST /api/settings/integrations`, `DELETE /api/settings/integrations/{name}` |
| Operación | `GET /worker/status`, `GET /worker/jobs/{id}`, `POST /worker/jobs/{id}/cancel`, `POST /ws-ticket`, `POST/DELETE /watch`, `GET /audit` |

### 2.4 Flujo de datos

```
Repositorio
   │
   ├─ Parsing tree-sitter (Java/Spring) + caché incremental
   ├─ Modelo universal (entidades, endpoints, relaciones)
   ├─ Grafos (call graph, dependencias, ciclos)
   ├─ Smells, métricas, scoring y validación de arquitectura
   ├─ Enriquecimiento opcional (Semgrep, PyDriller, sonar, lizard)
   ▼
Modelo de análisis persistido (JSON versionado)
   │
   ├─ API FastAPI (45 operaciones, jobs asíncronos, worker, capacidades del entorno)
   ├─ Exportadores (PDF moderno y ReportLab, HTML, Markdown, CSV, Mermaid, OpenAPI, Confluence)
   └─ Frontend React (React Query + Zustand)
         ├─ 17 secciones de proyecto
         ├─ Modo API en vivo
         └─ Modo estático offline (bundle generado)
```

---

## 3. Framework y arquitectura técnica

### 3.1 Frontend

| Elemento | Tecnología | Versión | Papel |
| --- | --- | --- | --- |
| Framework | React | 18.3 | UI y composición de vistas |
| Build | Vite | 5.4 | Dev server, build y chunks |
| Lenguaje | TypeScript + JSX | — | Tipado parcial; migración incompleta |
| Estilos | Tailwind CSS | 3.4 | Utilidades y design system |
| Tokens | CSS custom properties `oklch` | — | Tema oscuro/claro |
| Rutas | React Router (`HashRouter`) | 6.28 | Navegación compatible con estático |
| Datos servidor | TanStack React Query | 5.59 | Caché, reintentos, estados |
| Estado cliente | Zustand | 4.5 | Sección activa, búsqueda, UI |
| Componentes | Radix UI | 1.x | Diálogos y pestañas accesibles |
| Iconos | lucide-react | 0.468 | Iconografía unificada |
| Animación | Framer Motion | 11.15 | Transiciones de página |
| Gráficos | Recharts | 2.13 | Series, barras, donuts |
| Grafos interactivos | ReactFlow | 11.11 | Topología y servicios |
| Grafos grandes | Cytoscape + dagre/fcose/cose-bilkent | 3.30 | Explorador y detalle de servicio |
| Diagramas | Mermaid | 11.4 | C4, secuencia y diagramas derivados |
| Grafos legacy | ~~vis-network~~ | — | Retirado de los componentes activos (F1-3); la dependencia se eliminará al purgar `package.json` |
| Utilidades | cmdk, CVA, clsx, tailwind-merge, fastdom, html-to-image | — | Búsqueda, variantes, export de imagen |

### 3.2 Backend

| Elemento | Tecnología | Papel |
| --- | --- | --- |
| Framework | FastAPI + Uvicorn | API HTTP y Swagger |
| Validación | Pydantic 2 | Contratos y esquemas |
| Parsing | tree-sitter + tree-sitter-java | Extracción de entidades y endpoints |
| Grafos | NetworkX | Dependencias, ciclos, comunidades |
| Git | GitPython | Ramas, comparación, evolución, hotspots |
| PDF | ReportLab | Fallback offline determinista |
| PDF moderno | Playwright + Chromium (preferente) | HTML-to-PDF de alta fidelidad con fallback automático |
| PDF alternativo | WeasyPrint (opcional) | Renderizado HTML alternativo |
| Persistencia | Sistema de archivos + PostgreSQL opcional | Workspace local o compartido |
| Progreso | WebSocket + worker manager | Análisis y jobs asíncronos |
| CLI | Click | `analyze`, `compare`, `open` |

### 3.3 Datos reales del proyecto analizado

| Métrica | Valor |
| --- | --- |
| Puntuación global | 42,79 / 100 (F) |
| Clases | 37 |
| Endpoints | 27 |
| Hallazgos (smells) | 68 |
| Críticos / medios | 62 / 6 |
| Entidades afectadas | 8 |
| Violaciones de capas | 62 |
| Nodos / aristas / ciclos | 34 / 9 / 0 |
| LOC calculadas desde `source_span` | 959 |

---

## 4. Visualizaciones y diagramas

| Visualización | Vista | Librería | Fuente real | Valoración |
| --- | --- | --- | --- | --- |
| Tarjetas KPI | Vista general, varias | Componentes propios | Modelo y API | Buena; sin deltas inventados |
| Mapa del sistema | Vista general | ReactFlow | `architecture_analysis.graph` | Buena; interactivo y seleccionable |
| Barras de severidad | Riesgos | Recharts | `smell_analysis.by_severity` | Correcta; refleja 62/6 |
| Barras de dimensiones | Arquitectura, Salud técnica | Recharts / CSS | `architecture_analysis.score.dimensions` | Correcta; 6 dimensiones reales |
| Línea de evolución | Historial, Comparar | Recharts | Snapshots y git | Correcta cuando hay historial |
| Donut de activos | Vista general | Recharts | Conteos del modelo | Útil; evitar si no hay baseline |
| Topología | Topología | ReactFlow | Nodos/aristas del grafo | Buena; controles tematizados |
| Catálogo de servicios | Servicios | ReactFlow + tablas | Modelo | Buena; detalle navegable |
| Explorador C4 | Vistas C4 | Mermaid | Vistas de arquitectura | Buena; 7 vistas y exportación |
| Diagramas de secuencia | Detalle / paneles | Mermaid | `sequence_diagrams` | Buena cuando el modelo los incluye |
| Grafo de dependencias legacy | Retirado | — | — | El dashboard clásico se eliminó en F3-4 |
| Grafos de servicio | Detalle de servicio | Cytoscape | Modelo | Potente; pesado |
| Tablas de hallazgos | Riesgos, Clases, Varias | HTML/CSS | Modelo | Correctas; falta virtualización en volúmenes altos |
| Gauge de salud | Vista general | Componente propio | Score | Correcto; depende de umbrales documentados |

### Problemas detectados en visualizaciones

1. **Tres stacks de grafos** con estilos, layouts y comportamientos distintos. ReactFlow y Mermaid cubren la mayoría de casos; Cytoscape solo se justifica para grafos grandes. vis-network se retiró con el dashboard clásico.
2. **Carga de librerías pesadas** diferida por ruta: `mermaid.core` (144,0 KB), `cytoscape` (139,1 KB) y `cynefin` (151,5 KB) se cargan bajo demanda, pero siguen siendo costosos en proyectos grandes.
3. **Navegación por teclado** resuelta en Topología y Servicios (Enter/Espacio activan el nodo, Escape cierra el detalle); Cytoscape sigue pendiente.
4. **Sin virtualización** en tablas de hallazgos/clases cuando el proyecto crece.
5. **Exportación de diagramas** resuelta para Mermaid en SVG y PNG; falta un export unificado en todas las vistas y para PlantUML/Cytoscape.
6. **Umbrales de color** (score, severidad, salud) repartidos entre vistas; conviene centralizarlos.

---

## 5. Librerías y dependencias

### 5.1 Frontend: coste y consolidación

| Librería | Motivo | Riesgo | Recomendación |
| --- | --- | --- | --- |
| Recharts | Series y barras | Medio (bundle) | Mantener; importar solo componentes usados |
| ReactFlow | Topología y servicios | Bajo | Mantener como estándar de grafos interactivos |
| Cytoscape (+3 layouts) | Grafos grandes y detalle | Alto (peso y API) | Limitar a un caso de uso o sustituir por ReactFlow |
| Mermaid | C4 y secuencia | Alto (peso) | Mantener; carga diferida y caché de render |
| vis-network | Retirado | — | Dependencia sin referencias; se elimina al purgar `package.json` |
| lucide-react | Iconos | Bajo | Estándar único tras retirar heroicons |
| Framer Motion | Transiciones | Medio | Mantener; respetar `prefers-reduced-motion` |
| cmdk | Búsqueda global | Bajo | Mantener |
| html-to-image | Export de imagen | Bajo | Mantener; validar en todos los navegadores |
| fastdom | Batching DOM | Bajo | Evaluar si sigue aportando |

### 5.2 Backend: dependencias y opcionales

| Dependencia | Tipo | Estado |
| --- | --- | --- |
| FastAPI, Uvicorn, Pydantic | Núcleo | Presente |
| tree-sitter, tree-sitter-java | Núcleo | Presente |
| NetworkX, GitPython | Núcleo | Presente |
| ReportLab, Pygments | Núcleo | Presente |
| Playwright | Preferente (`pdf-modern`) | Activo por defecto cuando está disponible; fallback automático a ReportLab |
| WeasyPrint, Pillow | Opcional (`pdf`) | Alternativa HTML-to-PDF |
| psycopg2 | Opcional (`postgres`) | No disponible en el entorno actual |
| Streamlit, Plotly | Opcional (`dashboard`) | Dashboard clásico |
| pytest, pytest-cov, black, mkdocs | Desarrollo | Presente |

### 5.3 Duplicidades y deuda

- ~~Dos librerías de iconos~~ **Resuelto**: todo el frontend usa `lucide-react`.
- ~~Cuatro librerías de grafos~~ **Resuelto**: ReactFlow, Mermaid y Cytoscape; vis-network ya no se referencia.
- Dos generadores PDF (ReportLab y Playwright) con dos pipelines de contenido.
- Vistas nuevas `.tsx` y algunas páginas `.jsx` heredadas con patrones distintos.
- ~~`styles-legacy.css` convive con `styles.css`~~ **Resuelto**: se retiró con el dashboard clásico; solo queda `styles.css`.

---

## 6. Informes PDF

### 6.1 Inventario real

| Informe | ID | Audiencia | Páginas (moderno / fallback) | Tamaño (moderno / fallback) | Motor por defecto |
| --- | --- | --- | --- | --- | --- |
| Resumen | `audit` | Dirección y arquitectura | 11 / 7 | 523,3 KB / 15.546 B | Moderno con fallback |
| Onboarding | `onboarding` | Nuevos desarrolladores | 48 / 314 | 1.764,4 KB / 690.614 B | Moderno con fallback |
| Arquitectura | `technical` | Equipo técnico | 30 / 305 | 1.040,6 KB / 668.719 B | Moderno con fallback |

El renderizador moderno HTML-to-PDF (Playwright/Chromium) es ahora el camino preferente para los tres informes. Si Playwright o Chromium no están disponibles, o si la renderización falla, el exportador cae a ReportLab y registra el motivo. `APKG_PDF_RENDERER=legacy|reportlab|off|false|0` fuerza el fallback.

Los tres PDF modernos incluyen marcadores generados desde los encabezados (21 en auditoría, 70 en arquitectura y 80 en onboarding), metadatos de título, autor, asunto y palabras clave, y un pie con «Página X de Y». El documento se marca como etiquetado (`/MarkInfo`, `/StructTreeRoot` y `/Lang`) para lectores de pantalla.

### 6.2 Contenido y valor

- **Resumen (`audit`)**: score, hallazgos, insights y recomendaciones. Formato ejecutivo correcto; 11 páginas en el renderizador moderno y 7 en el fallback.
- **Onboarding (`onboarding`)**: topología, diagramas UML, capas y guías. El renderizador moderno lo deja en 48 páginas, una extensión manejable para incorporación.
- **Arquitectura (`technical`)**: análisis técnico detallado con diagramas y tablas. El renderizador moderno lo reduce a 30 páginas sin perder las secciones principales.

### 6.3 Problemas

| # | Problema | Consecuencia |
| --- | --- | --- |
| PDF-1 | ~~Onboarding y arquitectura superan 300 páginas~~ **Resuelto por defecto** | El renderizador moderno deja 48 y 30 páginas; el fallback conserva 314 y 305 |
| PDF-2 | ~~Renderizador moderno opt-in~~ **Resuelto** | El camino preferente es el moderno, con fallback automático |
| PDF-3 | Dos pipelines de contenido (ReportLab vs HTML) | Riesgo de divergencia entre versiones; mitigado por pruebas de ambos caminos |
| PDF-4 | Sin índice navegable/bookmarks declarado en el fallback | Navegación pobre en documentos largos del fallback |
| PDF-5 | Sin presupuesto de páginas ni de tamaño en CI | Regresiones silenciosas; el presupuesto de bundle no cubre PDFs |
| PDF-6 | Metadatos y determinismo no verificados en CI | Adjuntos con fechas/versiones inconsistentes |

### 6.4 Recomendaciones

1. **Invertir el valor por defecto** ✅ aplicado: el renderizador moderno es el camino preferente y el fallback ReportLab se activa solo si falla.
2. **Reducir el alcance de onboarding** ✅ aplicado por el renderizador moderno: 48 páginas; el fallback mantiene la exportación completa.
3. **Reducir el alcance de arquitectura** ✅ aplicado por el renderizador moderno: 30 páginas; el fallback mantiene la exportación completa.
4. **Compartir una capa de diseño** entre ReportLab y HTML (tokens, tipografía, tablas, portada).
5. **Añadir TOC, bookmarks, numeración y metadatos** en ambos motores.
6. **Presupuesto de PDF en CI**: páginas máximas, tamaño máximo y smoke test de los tres informes.

---

## 7. Calidad, accesibilidad, rendimiento y pruebas

### 7.1 Accesibilidad

| Aspecto | Estado | Acción |
| --- | --- | --- |
| Contraste | Verificado: texto/base 17,45:1; muted/base 10,87:1; gold 11,47:1; teal 12,95:1; rose 10,56:1 | Mantener y automatizar |
| Semántica | `PageHeader` único, `aria-current`, estados vacíos con texto | Revisar tablas y landmarks |
| Teclado | Navegación general correcta; grafos no navegables | Añadir foco y navegación en nodos |
| Movimiento | `prefers-reduced-motion` respetado | Mantener |
| Formularios | Etiquetas visibles en ajustes/integraciones | Auditar con axe |
| Lectores de pantalla | `aria-live` en cargas y estados | Añadir anuncios en cambios de filtro |

### 7.2 Rendimiento

| Métrica | Observación |
| --- | --- |
| Total JS gzip | 1.332,6 KB (presupuesto 1.450 KB) |
| Chunk máximo | 156,6 KB (`vendor-charts`; presupuesto 200 KB) |
| Chunks de diagramas | `cynefin` 151,5 KB, `mermaid.core` 144,0 KB, `cytoscape` 139,1 KB |
| Chunks de aplicación | `ProjectDashboard` 68,0 KB, `vendor-react` 51,3 KB, `architectureDiagram` 42,2 KB |
| CSS | `index.css` 99,6 KB (17,2 KB gzip) tras retirar `styles-legacy.css` |
| Estrategia | Rutas lazy y Suspense; Mermaid/Cytoscape bajo demanda; presupuesto automático en `npm run verify` |

Acciones pendientes: virtualizar el resto de tablas grandes, memoizar transformaciones de modelo y medir con Lighthouse/Web Vitals.

### 7.3 Pruebas

| Nivel | Estado actual | Brecha |
| --- | --- | --- |
| Unitarias frontend | `vitest`; 22 archivos / 107 pruebas en la última pasada | Cobertura ampliada a vistas, i18n, exportación y teclado |
| Unitarias backend | 99 módulos de prueba presentes; matriz de CI Python 3.10–3.12 | No se ejecutó la suite completa en esta pasada local |
| E2E | `tests/e2e` con Playwright: 8 pruebas (rutas, exportaciones, PDFs y redirección legacy), opcional vía `APKG_E2E_URL` | Falta regresión visual |
| Visual | Evidencia manual en `docs/design/evidence` | Sin regresión visual automatizada |
| Contrato | OpenAPI disponible en `/openapi.json` (45 operaciones) y tipos generados con prueba de deriva | Endpoints sin `response_model` siguen siendo `unknown` |
| CI | Backend + frontend en `.github/workflows/tests.yaml`; smoke de API manual | Sin gates de lint, tipos ni E2E en cada PR |

### 7.4 Seguridad y operación

| Tema | Estado | Acción |
| --- | --- | --- |
| Autenticación | Token bearer opcional en API | Documentar despliegue y rotación |
| Cabeceras | `nosniff`, `DENY`, `no-referrer` y `Permissions-Policy` en toda respuesta | Revisar CSP al separar el serving estático |
| CORS | Configurable por origen | Restringir en producción |
| Rutas de proyecto | Rutas del workspace | Validar traversal y permisos |
| Exportaciones | Sanitización HTML en render moderno | Añadir pruebas de contenido malicioso |
| Observabilidad | Logs y estado de worker | Añadir correlación y métricas |
| Jobs | Worker con cola y estado | Añadir cancelación y reintentos visibles |

---

## 8. Puntos a mejorar priorizados

Prioridad: **P0** = siguiente sprint; **P1** = 1–3 meses; **P2** = 3–6 meses; **P3** = 6–12 meses.

| ID | Prioridad | Punto de mejora | Evidencia | Impacto | Esfuerzo | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| M-01 | P0 | Reducir los PDF de onboarding/arquitectura a su propósito | 48 y 30 páginas con el renderizador moderno | Alto | M | ✅ Aplicado |
| M-02 | P0 | Hacer el renderizador moderno el camino preferente con fallback | Activo por defecto; opt-out `APKG_PDF_RENDERER=legacy` | Alto | M | ✅ Aplicado |
| M-03 | P0 | Añadir smoke E2E de rutas y exportaciones | 8 pruebas E2E cubren rutas, exportaciones, PDFs y redirección legacy; workflow E2E opcional | Alto | M | ✅ Aplicado |
| M-04 | P0 | Documentar el flujo de modelo generado/estático | `docs/design/14_MODEL_AND_API_CONTRACT.md`: modos, archivos generados, restauración, API viva y tipos | Alto | S | ✅ Aplicado |
| M-05 | P0 | Presupuesto de bundle y carga diferida de Mermaid/Cytoscape | 1.332,6 KB total; 156,6 KB máximo; `check:bundle` | Medio | M | ✅ Aplicado |
| M-06 | P1 | Consolidar grafos: ReactFlow + Mermaid; retirar vis-network | ReactFlow, Mermaid y Cytoscape; vis-network sin referencias | Medio | L | ✅ Aplicado |
| M-07 | P1 | Migración incremental a TypeScript estricto | JS/JSX/TS mezclado | Medio | L | ⏳ Pendiente |
| M-08 | P1 | Generar tipos TS desde OpenAPI y validar respuestas | `api.generated.ts`, generador y prueba de deriva; respuestas sin `response_model` quedan `unknown` | Medio | M | ✅ Aplicado |
| M-09 | P1 | Unificar iconos en lucide-react | `@heroicons/react` retirado; 21 componentes migrados | Bajo | S | ✅ Aplicado |
| M-10 | P1 | Completar i18n con diccionario central | Vistas activas y shell migrados; paridad es/en verificada; páginas globales pendientes | Medio | M | 🟡 Parcial |
| M-11 | P1 | Añadir virtualización a tablas grandes | Riesgos/clases | Medio | S | ⏳ Pendiente |
| M-12 | P1 | Navegación por teclado en grafos | Enter/Espacio y Escape en Topología y Servicios; Cytoscape pendiente | Medio | M | 🟡 Parcial |
| M-13 | P2 | Matriz de capacidades de analizadores opcionales | `GET /api/capabilities` + Integraciones | Medio | M | ✅ Aplicado |
| M-14 | P2 | Persistir historial de informes y programaciones | Historial en `localStorage`; programaciones pendientes | Medio | M | 🟡 Parcial |
| M-15 | P2 | Comparación de snapshots además de ramas | Modo «Snapshots» en `CompareView` | Medio | M | ✅ Aplicado |
| M-16 | P2 | Observabilidad: correlación, métricas y cancelación de jobs | Métricas, `job_id` correlacionado, cancelación y reintentos con backoff | Medio | M | ✅ Aplicado |
| M-17 | P2 | Regresión visual automatizada | Evidencia manual | Medio | M | ⏳ Pendiente |
| M-18 | P3 | Cartera comparativa entre proyectos | Portfolio summary básico | Bajo | L | ⏳ Pendiente |
| M-19 | P3 | Export SVG/PNG unificado de diagramas | Helper común; Mermaid SVG/PNG y React Flow PNG con estados honestos | Bajo | S | ✅ Aplicado |
| M-20 | P3 | Retirar dashboard clásico y `styles-legacy.css` | 7 componentes y la hoja legacy eliminados; CSS 132,4 → 99,6 KB | Medio | L | ✅ Aplicado |

---

## 9. Métricas de referencia

| Métrica | Valor |
| --- | --- |
| Archivos frontend | 133 |
| Tamaño fuente frontend | ~1,28 MB |
| Archivos backend | 174 |
| Tamaño fuente backend | ~1,98 MB |
| Módulos de prueba backend | 99 |
| Secciones de proyecto | 17 |
| Operaciones OpenAPI | 45 |
| Plantillas de informe | 5 (3 PDF + CSV + JSON) |
| Formatos de exportación | 7 (3 PDF + JSON + CSV + Markdown + HTML) |
| Vistas C4/diagrama | 7 |
| Dimensiones de salud técnica | 6 |
| PDFs validados | 3 modernos + 3 fallback |
| Bundle JS gzip | 1.332,6 KB total; 156,6 KB máximo por chunk |

---

## 10. Conclusión

APKG tiene una base de producto sólida y honesta: los datos principales son reales, la navegación cubre el ciclo completo de análisis y el rediseño premium dio coherencia visual sin reescribir la pila. Las mejoras aplicadas el 12 de noviembre resuelven la entrega de informes, el presupuesto de bundle, la transparencia de capacidades, el historial persistente, la exportación de diagramas, la comparación de snapshots, la paginación de colecciones y un E2E inicial de rutas críticas. Las reservas que quedan son de **consolidación y escala**: regresión visual, tipado estricto, unificación de grafos e internacionalización.

La secuencia recomendada es: **completar la estabilización** (E2E de exportaciones y PDFs, presupuesto de PDF, metadatos), **consolidar la plataforma** (grafos, TypeScript, contratos), **añadir inteligencia de producto** (alertas, tendencias, observabilidad) y **escalar** (cartera, seguridad, retirada de legacy). El detalle, dependencias y KPIs están en `12_EVOLUTION_ROADMAP.md`; la evidencia de lo aplicado está en `13_APPLIED_IMPROVEMENTS.md`.
