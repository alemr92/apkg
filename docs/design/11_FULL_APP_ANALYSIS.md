# 11 — Análisis completo de la aplicación

**Fecha:** 11 de noviembre de 2026
**Alcance:** producto completo (frontend `dashboard-ui/`, backend `apkg/`, exportadores, contratos de API y PDFs)
**Base analizada:** proyecto real `afb6a88d-7802-4f5e-bb2e-e867c4a42e14` (`spring-rest-full`)
**Estado:** análisis de producto cerrado; las propuestas de evolución se detallan en `12_EVOLUTION_ROADMAP.md`.

---

## 1. Resumen ejecutivo

APKG es una plataforma local-first de análisis estático de arquitectura orientada a proyectos Java/Spring Boot. Combina un pipeline de parsing y enriquecimiento en Python con un frontend React que expone 17 secciones de proyecto, 44 operaciones de API y tres informes PDF reales.

### Fortalezas

| Área | Valoración |
| --- | --- |
| Producto | Cobertura amplia: arquitectura, calidad, riesgos, entrega, integraciones y sistema en un mismo espacio de proyecto |
| Datos | Las vistas principales consumen modelo real, API real o git real; se eliminaron datos inventados en la rediseño premium |
| Diseño | Sistema visual coherente, oscuro-first, con contraste verificado y estados de carga/error/vacío |
| Entrega | Exportación a PDF, JSON, Markdown y HTML; comparación real de ramas git; modo estático offline |
| Backend | Pipeline modular con caché de parsing, análisis incremental, jobs asíncronos y capacidades opcionales |
| Informes | Tres audiencias diferenciadas: resumen ejecutivo, onboarding y arquitectura técnica |

### Brechas principales

| # | Brecha | Evidencia | Impacto |
| --- | --- | --- | --- |
| G-1 | Los PDF de onboarding y arquitectura superan las 300 páginas por defecto | 314 y 305 páginas; 690 KB y 668 KB | Informes poco usables para su audiencia; coste de generación y almacenamiento |
| G-2 | El renderizador moderno de PDF es opt-in | `APKG_PDF_RENDERER=modern\|playwright\|html` | La mejor calidad visual no es la experiencia por defecto |
| G-3 | Cuatro stacks de grafos conviven | ReactFlow, Cytoscape, Mermaid y vis-network | Peso de bundle, inconsistencias visuales y mantenimiento duplicado |
| G-4 | Código JS, JSX y TS mezclado | 133 archivos de frontend; vistas `.tsx` junto a páginas `.jsx` | Tipado parcial y refactors más costosos |
| G-5 | Sin suite E2E ni CI verificable en el repositorio | Solo `vitest`; no hay Playwright E2E ni pipeline | Regresiones visuales y funcionales dependen de revisión manual |
| G-6 | Chunks legacy muy pesados | `LegacyDashboard` 813 KB, `cynefin` 691 KB, `mermaid.core` 649 KB, `cytoscape` 444 KB | Carga inicial y memoria en equipos modestos |
| G-7 | Analizadores opcionales no disponibles en el entorno | Semgrep, PyDriller y PostgreSQL | Cobertura parcial declarada en la UI, pero no hay matriz de capacidades centralizada |
| G-8 | Internacionalización parcial | Ternarios `isEs` y textos inline en varias vistas | Deuda de localización y riesgo de textos inconsistentes |

**Veredicto de producto:** **APROBADO CON RESERVAS**. El producto es real, coherente y utilizable; las reservas se concentran en usabilidad de informes, consolidación técnica y automatización de calidad.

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
| `/legacy/*` | Dashboard clásico | Modelo estático o API |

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
| Entrega | Informes | `reports` | 5 plantillas reales e historial de sesión | Tarjetas y tablas |
| Entrega | Exportar | `export` | 6 formatos de descarga | Tarjetas de formato |
| Entrega | Comparar | `compare` | Comparación real de ramas git | Recharts, tablas de delta |
| Sistema | Integraciones | `integrations` | Configuración de integraciones | Formularios |
| Sistema | Ajustes | `settings` | Tema, idioma y preferencias | Formularios |

> Nota: `AnalysisExtensionsView`, `AnalysisTimeline` y `ServiceDetailPage` existen como componentes/página de apoyo; no añaden secciones nuevas al menú principal.

### 2.3 Superficie de API

44 operaciones OpenAPI agrupadas por capacidad:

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
| Integraciones | `GET/POST /api/settings/integrations`, `DELETE /api/settings/integrations/{name}` |
| Operación | `GET /worker/status`, `POST /ws-ticket`, `POST/DELETE /watch`, `GET /audit` |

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
   ├─ API FastAPI (44 operaciones, jobs asíncronos, worker)
   ├─ Exportadores (PDF, HTML, Markdown, Mermaid, OpenAPI, Confluence)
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
| Iconos | lucide-react + heroicons | 0.468 / 2.2 | Iconografía (dos librerías) |
| Animación | Framer Motion | 11.15 | Transiciones de página |
| Gráficos | Recharts | 2.13 | Series, barras, donuts |
| Grafos interactivos | ReactFlow | 11.11 | Topología y servicios |
| Grafos grandes | Cytoscape + dagre/fcose/cose-bilkent | 3.30 | Explorador y detalle de servicio |
| Diagramas | Mermaid | 11.4 | C4, secuencia y diagramas derivados |
| Grafos legacy | vis-network | 10.1 | Componentes históricos |
| Utilidades | cmdk, CVA, clsx, tailwind-merge, fastdom, html-to-image | — | Búsqueda, variantes, export de imagen |

### 3.2 Backend

| Elemento | Tecnología | Papel |
| --- | --- | --- |
| Framework | FastAPI + Uvicorn | API HTTP y Swagger |
| Validación | Pydantic 2 | Contratos y esquemas |
| Parsing | tree-sitter + tree-sitter-java | Extracción de entidades y endpoints |
| Grafos | NetworkX | Dependencias, ciclos, comunidades |
| Git | GitPython | Ramas, comparación, evolución, hotspots |
| PDF | ReportLab | Informes offline deterministas |
| PDF moderno | Playwright + Chromium (opcional) | HTML-to-PDF de alta fidelidad |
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
| Grafo de dependencias legacy | Dashboard clásico | vis-network | Modelo | Duplicado; candidato a retirada |
| Grafos de servicio | Detalle de servicio | Cytoscape | Modelo | Potente; pesado |
| Tablas de hallazgos | Riesgos, Clases, Varias | HTML/CSS | Modelo | Correctas; falta virtualización en volúmenes altos |
| Gauge de salud | Vista general | Componente propio | Score | Correcto; depende de umbrales documentados |

### Problemas detectados en visualizaciones

1. **Cuatro stacks de grafos** con estilos, layouts y comportamientos distintos. ReactFlow y Mermaid cubren la mayoría de casos; Cytoscape solo se justifica para grafos grandes; vis-network es deuda legacy.
2. **Carga de librerías pesadas** no siempre diferida por ruta: `mermaid.core` (634 KB) y `cytoscape` (434 KB) aparecen como chunks separados, pero siguen siendo costosos.
3. **Falta de navegación por teclado** en grafos interactivos (ReactFlow/Cytoscape); los controles básicos son accesibles, pero los nodos no son navegables con Tab.
4. **Sin virtualización** en tablas de hallazgos/clases cuando el proyecto crece.
5. **Exportación de diagramas** limitada a Mermaid/PlantUML y captura de imagen; no hay export SVG/PNG unificado por vista.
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
| vis-network | Legacy | Alto (duplicado) | Retirar junto con el dashboard clásico |
| lucide-react + heroicons | Iconos | Bajo | Unificar en lucide-react |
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
| Playwright | Opcional (`pdf-modern`) | Opt-in; no validado en CI |
| WeasyPrint, Pillow | Opcional (`pdf`) | Alternativa HTML-to-PDF |
| psycopg2 | Opcional (`postgres`) | No disponible en el entorno actual |
| Streamlit, Plotly | Opcional (`dashboard`) | Dashboard clásico |
| pytest, pytest-cov, black, mkdocs | Desarrollo | Presente |

### 5.3 Duplicidades y deuda

- Dos librerías de iconos.
- Cuatro librerías de grafos.
- Dos generadores PDF (ReportLab y Playwright) con dos pipelines de contenido.
- Componentes legacy `.jsx` y vistas nuevas `.tsx` con patrones distintos.
- `styles-legacy.css` convive con `styles.css`; el orden de carga es deliberado, pero añade fragilidad.

---

## 6. Informes PDF

### 6.1 Inventario real

| Informe | ID | Audiencia | Páginas | Tamaño | Motor por defecto |
| --- | --- | --- | --- | --- | --- |
| Resumen | `audit` | Dirección y arquitectura | 7 | 15.546 B | ReportLab |
| Onboarding | `onboarding` | Nuevos desarrolladores | 314 | 690.614 B | ReportLab (fallback) |
| Arquitectura | `technical` | Equipo técnico | 305 | 668.719 B | ReportLab (fallback) |

Existe un renderizador moderno HTML-to-PDF (Playwright/Chromium) para los tres informes, activado solo con `APKG_PDF_RENDERER=modern|playwright|html`. El renderizador moderno no es el camino por defecto para no romper entornos sin navegador.

### 6.2 Contenido y valor

- **Resumen (`audit`)**: score, hallazgos, insights y recomendaciones. Formato ejecutivo correcto; 7 páginas es una extensión razonable.
- **Onboarding (`onboarding`)**: topología, diagramas UML, capas y guías. El contenido es útil, pero 314 páginas no es un manual de incorporación: es una exportación completa del modelo.
- **Arquitectura (`technical`)**: análisis técnico detallado con diagramas y tablas. Igual que onboarding, la extensión desborda el propósito.

### 6.3 Problemas

| # | Problema | Consecuencia |
| --- | --- | --- |
| PDF-1 | Onboarding y arquitectura superan 300 páginas | Difícil de leer, imprimir y compartir; generación lenta |
| PDF-2 | Renderizador moderno opt-in | La mejor calidad no se usa por defecto |
| PDF-3 | Dos pipelines de contenido (ReportLab vs HTML) | Riesgo de divergencia entre versiones |
| PDF-4 | Sin índice navegable/bookmarks declarado en el fallback | Navegación pobre en documentos largos |
| PDF-5 | Sin presupuesto de tamaño ni de páginas | Regresiones silenciosas |
| PDF-6 | Metadatos y determinismo no verificados en CI | Adjuntos con fechas/versiones inconsistentes |

### 6.4 Recomendaciones

1. **Invertir el valor por defecto**: usar el renderizador moderno cuando Playwright esté disponible y caer al fallback solo si falla, con aviso explícito.
2. **Reducir el alcance de onboarding** a una guía de 20–40 páginas: mapa, arranque, convenciones, puntos de entrada y enlaces al resto.
3. **Reducir el alcance de arquitectura** a 30–60 páginas: decisiones, capas, dependencias críticas, riesgos y apéndices.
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
| Chunk legacy | 813 KB (`LegacyDashboard`) |
| Chunks de diagramas | `mermaid.core` 649 KB, `cytoscape` 444 KB, `cynefin` 691 KB |
| Chunk principal | 241 KB (`index`) |
| Vistas de proyecto | 392 KB (`ProjectDashboard`) |
| Estrategia | Rutas lazy y Suspense; falta presupuesto y análisis continuo |

Acciones: retirar el dashboard clásico o aislarlo tras un flag, cargar Mermaid/Cytoscape bajo demanda, virtualizar tablas, memoizar transformaciones de modelo y medir con Lighthouse/Web Vitals.

### 7.3 Pruebas

| Nivel | Estado actual | Brecha |
| --- | --- | --- |
| Unitarias frontend | `vitest`; 6 archivos / 16 pruebas en la última pasada | Cobertura limitada a Timeline y utilidades |
| Unitarias backend | 99 módulos de prueba presentes | No se ejecutó la suite completa en esta pasada |
| E2E | No hay suite Playwright en el repositorio | Sin smoke de rutas, exportaciones ni PDFs |
| Visual | Evidencia manual en `docs/design/evidence` | Sin regresión visual automatizada |
| Contrato | OpenAPI disponible en `/openapi.json` | Sin generación de tipos ni validación de esquemas |
| CI | No verificada en el repositorio | Sin gates de lint, tipos, tests, build y PDF |

### 7.4 Seguridad y operación

| Tema | Estado | Acción |
| --- | --- | --- |
| Autenticación | Token bearer opcional en API | Documentar despliegue y rotación |
| CORS | Configurable por origen | Restringir en producción |
| Rutas de proyecto | Rutas del workspace | Validar traversal y permisos |
| Exportaciones | Sanitización HTML en render moderno | Añadir pruebas de contenido malicioso |
| Observabilidad | Logs y estado de worker | Añadir correlación y métricas |
| Jobs | Worker con cola y estado | Añadir cancelación y reintentos visibles |

---

## 8. Puntos a mejorar priorizados

Prioridad: **P0** = siguiente sprint; **P1** = 1–3 meses; **P2** = 3–6 meses; **P3** = 6–12 meses.

| ID | Prioridad | Punto de mejora | Evidencia | Impacto | Esfuerzo |
| --- | --- | --- | --- | --- | --- |
| M-01 | P0 | Reducir los PDF de onboarding/arquitectura a su propósito | 314 y 305 páginas | Alto | M |
| M-02 | P0 | Hacer el renderizador moderno el camino preferente con fallback | `APKG_PDF_RENDERER` opt-in | Alto | M |
| M-03 | P0 | Añadir smoke E2E de rutas y exportaciones | Sin Playwright E2E | Alto | M |
| M-04 | P0 | Documentar el flujo de modelo generado/estático | `apkg-model.js` y `apkg-summary.js`; ya existe `VITE_APKG_FORCE_API=true` para desarrollo | Alto | S |
| M-05 | P0 | Presupuesto de bundle y carga diferida de Mermaid/Cytoscape | 649 KB + 444 KB | Medio | M |
| M-06 | P1 | Consolidar grafos: ReactFlow + Mermaid; retirar vis-network | Cuatro stacks | Medio | L |
| M-07 | P1 | Migración incremental a TypeScript estricto | JS/JSX/TS mezclado | Medio | L |
| M-08 | P1 | Generar tipos TS desde OpenAPI y validar respuestas | Contrato solo en Python | Medio | M |
| M-09 | P1 | Unificar iconos en lucide-react | Dos librerías | Bajo | S |
| M-10 | P1 | Completar i18n con diccionario central | Ternarios `isEs` inline | Medio | M |
| M-11 | P1 | Añadir virtualización a tablas grandes | Riesgos/clases | Medio | S |
| M-12 | P1 | Navegación por teclado en grafos | ReactFlow/Cytoscape | Medio | M |
| M-13 | P2 | Matriz de capacidades de analizadores opcionales | Semgrep/PyDriller/Postgres ausentes | Medio | M |
| M-14 | P2 | Persistir historial de informes y programaciones | Historial solo de sesión | Medio | M |
| M-15 | P2 | Comparación de snapshots además de ramas | `CompareView` solo git | Medio | M |
| M-16 | P2 | Observabilidad: correlación, métricas y cancelación de jobs | Worker básico | Medio | M |
| M-17 | P2 | Regresión visual automatizada | Evidencia manual | Medio | M |
| M-18 | P3 | Cartera comparativa entre proyectos | Portfolio summary básico | Bajo | L |
| M-19 | P3 | Export SVG/PNG unificado de diagramas | Mermaid/PlantUML | Bajo | S |
| M-20 | P3 | Retirar dashboard clásico y `styles-legacy.css` | Chunk de 785 KB | Medio | L |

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
| Operaciones OpenAPI | 44 |
| Plantillas de informe | 5 (3 PDF + CSV + JSON) |
| Formatos de exportación | 6 (3 PDF + JSON + Markdown + HTML) |
| Vistas C4/diagrama | 7 |
| Dimensiones de salud técnica | 6 |
| PDFs validados | 3 |

---

## 10. Conclusión

APKG tiene una base de producto sólida y honesta: los datos principales son reales, la navegación cubre el ciclo completo de análisis y el rediseño premium dio coherencia visual sin reescribir la pila. Las reservas no son de concepto sino de **acabado y escala**: informes demasiado largos, elección de renderizador conservadora, duplicidad de librerías de grafos, tipado parcial y ausencia de automatización E2E/CI.

La secuencia recomendada es: **estabilizar la entrega** (PDFs, E2E, bundle), **consolidar la plataforma** (grafos, TypeScript, contratos), **añadir inteligencia de producto** (historial persistente, comparación de snapshots, capacidades de analizadores) y **escalar** (cartera, observabilidad, regresión visual). El detalle, dependencias y KPIs están en `12_EVOLUTION_ROADMAP.md`.
