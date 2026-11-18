# Análisis del dashboard actual de APKG

**Objeto de análisis:** artefacto estático servido desde `dashboard-ui/dist`, capturado a 1920×1080 con Playwright/Chromium.
**Fecha de captura:** 3 de noviembre de 2026.
**Datos del proyecto:** `spring-rest-full` (Java + Spring Boot + Maven), snapshot `latest`.
**Capturas incluidas en esta carpeta:**

| Archivo | Ruta capturada | Qué muestra |
|---|---|---|
| `dashboard_actual.png` | `#/` | Project Hub: bienvenida, 4 KPIs globales y tarjeta del proyecto. |
| `dashboard_actual_full.png` | `#/` | Segunda captura del mismo estado (respaldo de la primera). |
| `workspace_overview.png` | `#/project/static-project/snapshot/latest/overview` | Workspace real: sidebar, topbar, 6 KPIs, topología, alertas, distribuciones, tendencias, salud y timeline. |
| `legacy.png` | `#/legacy` | Dashboard clásico: hero, métricas clave, distribución de componentes y riesgos. |

> **Aclaración importante:** las cuatro imágenes son capturas reales del artefacto. No son prototipos ni montajes. Los prototipos de las propuestas 02–06 sí son diseños HTML/CSS propios y se identifican como tales.

---

## 1. Mapa de rutas y arquitectura de la interfaz

El frontend usa `HashRouter` y convive con dos shells:

| Ruta | Componente | Rol |
|---|---|---|
| `#/` | `ProjectHub` | Pantalla de bienvenida y selector de proyecto. |
| `#/projects` | `ProjectsPage` | Listado de proyectos. |
| `#/reports` | `ReportsPage` | Informes y exportaciones. |
| `#/integrations` | `IntegrationsPage` | Integraciones. |
| `#/settings` | `SettingsPage` | Configuración. |
| `#/project/:projectId` | Redirección | Lleva a `/snapshot/latest/overview`. |
| `#/project/:projectId/snapshot/:snapshotId/*` | `ProjectDashboard` | Workspace con las 14 secciones de análisis. |
| `#/project/:projectId/snapshot/:snapshotId/services/:serviceId` | `ServiceDetailPage` | Detalle de servicio. |
| `#/legacy/*` | `LegacyDashboard` | Dashboard clásico completo. |
| `#/classic/*` | Redirección | Redirige a `/legacy`. |

**Shell del workspace:** `WorkspaceLayout` + `NewSidebar` + `NewTopbar` + `ProjectDashboard`.
**Navegación real:** Vista General, Arquitectura, Servicios, Aplicaciones, Infraestructura, Topología, Explorador de Arquitectura, Riesgos, Cumplimiento, AI Insights, Reports, Integrations, Línea de Tiempo, Configuración. Acciones globales: Importar Repositorio y Comparar Versiones.

---

## 2. Captura `#/` — Project Hub

### Estructura observada
1. **Header superior** con logo APKG, navegación (Home, Projects, Reports, Integrations, Settings), selector de tema y avatar.
2. **Hero de bienvenida:** "Bienvenido a APKG", subtítulo descriptivo y buscador de proyectos.
3. **Cuatro KPIs globales:** Proyectos (1), Clases analizadas (37), Riesgos detectados (0), Salud promedio (86 %).
4. **Sección "Proyectos importados":** una tarjeta con `spring-rest-full`, ruta `examples\spring-rest-full`, tres métricas (86 % salud, 0 riesgos, 37 servicios), etiqueta Java, fecha 27/5/2026 y acción "Abrir".
5. **Footer:** "APKG · Architecture Platform · v0.1".

### Lectura
- Es una pantalla de **selección de proyecto**, no un dashboard analítico. Funciona para un usuario nuevo, pero no responde a "¿cómo está la arquitectura?".
- El dato **"0 riesgos"** convive con un modelo que contiene **10 smells medios y 3 hotspots**. Es la contradicción más visible del producto.
- La salud mostrada es **86 %**, mientras el `SUMMARY.json` canónico registra **83/100**. La diferencia no se explica en la interfaz.
- A 1920×1080, más de la mitad del área queda vacía. La tarjeta del proyecto ocupa ~390 px de ancho y el resto es fondo.
- La paleta mezcla lavanda, rosa y verde suave; los KPIs usan fondos degradados de distinto color sin una regla semántica clara.

### Fortalezas
- Onboarding claro y en español.
- Búsqueda de proyectos visible.
- La tarjeta del proyecto concentra lo esencial (nombre, ruta, salud, riesgos, servicios, lenguaje, fecha, abrir).

### Debilidades
- No hay resumen de arquitectura ni acceso directo a los hallazgos.
- "Riesgos detectados: 0" es engañoso frente al modelo real.
- Escala tipográfica muy grande para el poco contenido: el hero pesa más que el dato.
- El estado vacío no se aprovecha para explicar qué hacer a continuación.

---

## 3. Captura `#/project/static-project/snapshot/latest/overview` — Workspace

### Estructura observada
1. **Sidebar izquierda** (≈286 px) con marca, grupos NAVIGATION / ACTIONS RAPIDES / ESTADO DE CONEXIÓN, 14 secciones y un indicador "Static Report Mode · Offline bundle".
2. **Topbar** con breadcrumb Workspace / proyecto / snapshot / rama, botón "Analizar", buscador global, chip "Análisis 22 May 2026", selector ES/EN, notificaciones, tema y avatar.
3. **Fila de 6 KPIs + panel de exportación:**
   - Puntuación arquitectura 86/100
   - Complejidad 100
   - Acoplamiento 100
   - Mantenibilidad 3 %
   - Puntos calientes 0
   - Riesgos críticos 0
   - Panel "Exportar informe" con PDF, HTML, CSV, JSON
4. **Topología de Arquitectura Interactiva:** grafo con 22 nodos y 5 conexiones, agrupado por rol (API/Controller, Service, Data/Repository, DTO) y leyenda.
5. **Risk Alerts:** panel vacío con "No active risk alerts" y enlace "View All Alerts".
6. **Assets by Type:** 27 activos — 6 controladores (22 %), 9 servicios (33 %), 4 repositorios (15 %), 8 DTOs (30 %).
7. **Trends over time:** un único punto en 27 may; series de complejidad, dependencias y riesgos.
8. **Architecture Dimensions:** barras de complejidad 100 %, acoplamiento 100 %, cohesión 3 %.
9. **Architecture Health:** gauge 86 %, grade B, status Healthy.
10. **Analysis Timeline** y **Quick Insights** (por debajo del pliegue en la captura).

### Lectura
- Es el shell definitivo del producto: navegación completa, datos reales y exportaciones funcionales.
- La **jerarquía visual está invertida**: los KPIs y la topología ocupan el espacio principal, mientras la tabla de entidades inestables —el hallazgo más accionable— no aparece en el primer viewport.
- Hay **tres lecturas distintas del mismo proyecto**: 86/100 (workspace), 86 % (Project Hub), 83/100 (legacy y `SUMMARY.json`).
- La topología muestra **22 nodos / 5 conexiones**, pero el modelo tiene **37 nodos / 209 aristas**. Es un subconjunto, no se explica.
- "Mantenibilidad 3 %" y "Cohesión 3 %" se muestran sin contexto; un usuario no sabe si 3 % es bueno o malo.
- "Puntos calientes 0" y "Riesgos críticos 0" son coherentes con "0 críticos", pero el panel de alertas vacío oculta los 10 smells medios.
- El panel de exportación compite en peso visual con los KPIs; PDF/HTML/CSV/JSON son acciones, no métricas.
- La mezcla de idioma es constante: "NAVIGATION", "ASSETS BY TYPE", "TRENDS OVER TIME", "ARCHITECTURE HEALTH", "Healthy", "Grade" junto a "Vista General", "Riesgos", "Configuración".

### Fortalezas
- Cobertura funcional real: 14 secciones, búsqueda global, exportación, modo estático/offline.
- La topología por roles y la leyenda son un buen punto de partida.
- Los gauges y barras comunican bien cuando el dato es correcto.
- El sistema de componentes (tarjetas, badges, tablas, drawers) es consistente.
- El estado "Static Report Mode · Offline bundle" es honesto y útil.

### Debilidades
- Contradicción de métricas y de riesgos entre pantallas.
- Densidad desequilibrada: 6 KPIs apretados arriba, mucho vacío en alertas, tabla clave fuera del pliegue.
- Gráficos con un solo punto temporal que parecen "tendencias" sin serlo.
- Etiquetas en inglés y español en la misma vista.
- Texto pequeño (8–9 px) en etiquetas y leyendas; varios estados dependen solo del color.
- La documentación generada (3 PDF) no está visible en el overview.
- No hay aviso de "datos de demostración" ni explicación del snapshot.

---

## 4. Captura `#/legacy` — Dashboard clásico

### Estructura observada
1. **Sidebar** con proyecto, grupos OVERVIEW (Dashboard, Health Score, Risks & Smells), ANALYSIS (Architecture, Metrics, Sequences, Performance), COMPONENTS (Controllers, Services, Repositories, DTOs) y Settings.
2. **Topbar** con búsqueda, Export, compartir, imprimir, ES/EN y tema oscuro.
3. **Hero azul-violeta:** "Architecture Analysis — spring-rest-full — Real-time Insights & Metrics" y botón Focus Mode.
4. **Key Metrics:** Total Classes 37, REST Endpoints 27, Architecture Score 83 (verde), Code Smells 10 (naranja, "10 found").
5. **Component Distribution:** Controllers 6 (22 %), Services 9 (33 %), Repositories 4 (15 %), DTOs 8 (30 %).
6. **Risk Indicators:** Hotspots 3 (naranja, "Attention needed"), Circular Dependencies 0 (verde, "Clean"), High Coupling 0 ("Good").
7. **Riesgos & Smells** (debajo del pliegue).

### Lectura
- Es la vista **más informativa por píxel** de las tres: score, smells, hotspots, ciclos y distribución en un solo viewport.
- El uso del color es semántico y consistente: verde = sano, naranja = atención, blanco = neutro.
- El hero ocupa 150 px y no aporta dato; podría reducirse para subir "Riesgos & Smells".
- La vista está en inglés y no comparte el shell del workspace: es un producto paralelo.
- "High Coupling 0" convive con 209 aristas y acoplamiento 81 en el modelo; la métrica necesita definición.

### Fortalezas
- Jerarquía clara: score y smells primero, distribución después, riesgos al final.
- Los estados tienen texto además de color ("10 found", "Attention needed", "Clean", "Good").
- La distribución de componentes responde a una pregunta real.
- Modo oscuro, ES/EN e impresión ya existen.

### Debilidades
- Shell y lenguaje distintos al workspace; el usuario percibe dos productos.
- El hero es decorativo y consume el espacio que necesita la tabla de riesgos.
- No hay tabla de entidades, ni documentación, ni acciones de informe en el primer viewport.
- La navegación duplica secciones del workspace con otros nombres.

---

## 5. Datos reales y datos mostrados

| Dato | `SUMMARY.json` / modelo | Project Hub | Workspace | Legacy |
|---|---|---:|---:|---:|
| Salud global | **83/100**, severidad `moderada` | 86 % | 86/100 | 83 |
| Clases | 37 | 37 | — | 37 |
| Endpoints | 27 | — | — | 27 |
| Archivos Java | 30 | — | — | — |
| Métodos / campos / líneas | 242 / 142 / 1.481 | — | — | — |
| Controladores / servicios / repos / DTOs | 6 / 9 / 4 / 8 | — | 6 / 9 / 4 / 8 | 6 / 9 / 4 / 8 |
| Code smells | 10 `unstableEntities`, todos medios | 0 riesgos | 0 críticos | 10 |
| Hotspots | 3 | — | 0 puntos calientes | 3 |
| Ciclos | 0 | — | — | 0 |
| Aristas / nodos | 209 / 37 | — | 5 / 22 (subconjunto) | — |
| Capas / módulos | 5 / 7 | — | — | — |
| Densidad | 0,157 | — | — | — |
| Complejidad | 100 | — | 100 | — |
| Acoplamiento | 81 | — | 100 | — |
| Inestabilidad | 40 | — | — | — |
| Layering / modularidad | 100 / 92 | — | 100 / 3 % cohesión | — |
| Tiempo de análisis | 0,59 s | — | — | — |
| Confianza | 94 % | — | — | — |

**Conclusión de datos:** el modelo es rico y coherente; la interfaz lo presenta de forma parcial y contradictoria. El rediseño no necesita más datos: necesita **una sola fuente de verdad visual** y una jerarquía que ponga el riesgo delante.

### Sobre el 83 vs 86
El `SUMMARY.json` canónico registra **83/100** con severidad `moderada`. El workspace y el Project Hub muestran **86**. Las propuestas 02–06 usan **83/100** para alinearse con el artefacto canónico y lo indican en su documentación. La diferencia debe resolverse en producto (una métrica, un valor) antes de llevar cualquier diseño a producción.

---

## 6. Fortalezas transversales del producto actual

1. **Cobertura funcional real:** análisis estático, topología, riesgos, cumplimiento, informes, timeline, integraciones y configuración.
2. **Datos reales y trazables:** `model.json`, `SUMMARY.json`, exportaciones PDF/HTML/CSV/JSON.
3. **Modo estático/offline:** el artefacto funciona sin backend, lo que facilita demos y auditorías.
4. **Sistema de componentes maduro:** tarjetas, badges, tablas, drawers, diálogos, skeletons, i18n.
5. **Bilingüismo y tema oscuro** ya implementados en el dashboard clásico.
6. **Buen punto de partida visual:** gauges, barras, dona de activos y grafo por roles.

## 7. Debilidades que debe resolver el rediseño

| # | Problema | Evidencia | Impacto |
|---:|---|---|---|
| 1 | Dos shells y dos narrativas | Project Hub / workspace / legacy con datos distintos | El usuario no sabe cuál es la verdad |
| 2 | Riesgos contradictorios | "0 riesgos" en Hub y workspace; 10 smells y 3 hotspots en el modelo | Pérdida de confianza |
| 3 | Jerarquía invertida | La tabla de entidades inestables queda fuera del primer viewport | El hallazgo accionable no se ve |
| 4 | KPIs apretados | 6 KPIs + exportación en una fila a 1920 px | Etiquetas de 8–9 px, lectura difícil |
| 5 | Gráficos sin historia | "Trends over time" con un solo punto | Sugiere una tendencia que no existe |
| 6 | Métricas sin contexto | Mantenibilidad 3 %, cohesión 3 %, acoplamiento 100 | No se sabe si es bueno o malo |
| 7 | Idioma mezclado | "ASSETS BY TYPE" junto a "Vista General" | Sensación de producto inacabado |
| 8 | Documentación escondida | Los 3 PDF no aparecen en el overview | Se pierde una funcionalidad clave |
| 9 | Espacio mal usado | Project Hub con >50 % vacío; alertas vacías enormes | Baja densidad informativa |
| 10 | Accesibilidad | Texto pequeño, estados solo por color, contraste irregular | Difícil en pantallas malas |
| 11 | Sin aviso de demo | No se indica que el snapshot es de demostración | Riesgo de interpretación errónea |
| 12 | Navegación duplicada | Legacy y workspace con secciones equivalentes | Mantenimiento y confusión |

---

## 8. Oportunidades concretas

1. **Unificar el veredicto:** score 83 + severidad `moderada` + una frase de lectura en la cabecera.
2. **Subir el riesgo al primer viewport:** tabla de entidades inestables con nombre, módulo, fan-in/fan-out e inestabilidad.
3. **Convertir el grafo en componente principal** (37 nodos, 209 aristas) con filtros por rol y foco en hotspots.
4. **Hacer visible la documentación:** los 3 PDF y las exportaciones en un panel fijo.
5. **Reservar el color para el estado:** acento para interacción, verde/ámbar/rojo para salud.
6. **Explicar cada métrica:** tooltip o texto breve; "3 %" nunca debe quedar solo.
7. **Declarar los datos de demostración** en la interfaz y en los informes.
8. **Un solo shell:** el legacy puede quedar como vista alternativa, no como producto paralelo.

---

## 9. Restricciones y no objetivos

- **No** se ha modificado el dashboard, sus componentes, dependencias ni las imágenes de `dashboards_examples`.
- **No** se han movido, renombrado ni eliminado archivos de referencia.
- **No** se han hecho commits ni push.
- Las propuestas **no** prometen funcionalidades inexistentes: usan secciones, métricas y acciones reales.
- Las propuestas **no** son capturas de la app en producción: son prototipos HTML/CSS renderizados a 1920×1080.

---

## 10. Componentes reutilizables identificados

| Necesidad del rediseño | Componente existente |
|---|---|
| Shell y navegación | `WorkspaceLayout`, `NewSidebar`, `NewTopbar` |
| KPIs | `KPICardsSection`, `KpiCard2026`, `KPICard` |
| Score y salud | `ArchitectureScorePanel`, `HealthGauge` |
| Topología | `CytoscapeGraph`, `TopologyCard`, `EnhancedDependencyGraph` |
| Riesgos | `RisksView`, `RiskAlertFeed`, `TopProblemsSection` |
| Activos y tendencias | `AssetsDonut`, `TrendsChart`, `ArchitectureEvolutionChart`, `AnalysisTimeline` |
| Tablas | `DataTable2026`, `ModernTable` |
| Exportación | `ExportReportPanel`, `reportExporter` |
| Búsqueda | `GlobalSearchDialog`, `useGlobalSearch` |
| i18n | `translations.ts`, `useTranslation` |

El rediseño puede implementarse **sin reescribir el producto**: se trata de recomponer, jerarquizar y unificar, no de sustituir la base técnica.
