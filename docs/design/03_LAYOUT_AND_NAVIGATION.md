# 03 · Layout y navegación

**Commit:** `9f3ac37` — `feat(layout): unify the workspace shell and project navigation`
**Commits de cierre:** `fd17b77`, `c127bf1`

## 1. Dos superficies, un mismo lenguaje

| Superficie | Layout | Uso |
| --- | --- | --- |
| Páginas globales | `WorkspaceLayout` | Bienvenida, proyectos, informes globales, integraciones |
| Páginas de proyecto | `NewSidebar` + `NewTopbar` | Las 17 secciones del snapshot |

Ambas comparten tokens, tipografía, bordes, foco y patrones de tarjeta.

## 2. Sidebar

Grupos finales, en español y sentence case:

| Grupo | Elementos |
| --- | --- |
| Panorama | Vista general, Línea de tiempo |
| Arquitectura | Arquitectura, Vistas C4, Topología, Servicios, Aplicaciones, Infraestructura, Clases |
| Calidad | Riesgos, Salud técnica, Recomendaciones |
| Entrega | Informes, Exportar, Comparar |
| Sistema | Integraciones, Ajustes |

Decisiones:

- `compliance` se presenta como **Salud técnica**, no como certificación.
- `aiInsights` se presenta como **Recomendaciones**, sin prometer IA generativa.
- Se eliminan etiquetas en mayúsculas y abreviaturas.
- El estado activo usa fondo `--surface` y un punto dorado, sin barra brillante.
- El pie muestra el estado real de conexión con la API.

## 3. Topbar

- Breadcrumb: `Proyecto / <nombre> / Snapshot <id>`.
- Selector de proyecto y rama reales.
- Acción **Analizar** conectada al backend.
- Buscador global con atajo `Ctrl K`.
- Fecha del último análisis, idioma, notificaciones y menú de usuario.
- En móvil se colapsa a menú, proyecto, notificaciones, tema y avatar.

## 4. Responsive

| Breakpoint | Comportamiento |
| --- | --- |
| 1920×1080 | Sidebar fija, rejillas de 4–6 columnas |
| 1440×900 | Layout de referencia, sidebar fija |
| 1280×720 | Rejillas de 3 columnas, densidad conservada |
| 768×1024 | Sidebar colapsada, rejillas de 1–2 columnas |
| 390×844 | Una columna, acciones apiladas, sin overflow horizontal |

Reglas globales en `styles.css`:

- `grid-cols-12` pasa a una columna por debajo de 768 px.
- `grid-cols-4/3/2` se apilan.
- ReactFlow y Cytoscape permiten scroll interno, nunca scroll de página.
- Cabecera con padding reducido.

## 5. Semántica y teclado

- Enlace “Saltar al contenido”.
- `nav` con `aria-label`.
- `main` único por vista.
- Tabs con `role="tablist"` y `aria-selected`.
- Botones de icono con `aria-label`.
- El foco se mantiene visible sobre fondos oscuros y claros.

## 6. Evidencia

- `docs/design/evidence/welcome-*.png`
- `docs/design/evidence/overview-*.png`
- `docs/design/evidence/sections/*.png`
- Capturas “antes”: `docs/design/evidence/before/workspace_overview.png`.
