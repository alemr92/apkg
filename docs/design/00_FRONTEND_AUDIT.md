# 00 · Auditoría del frontend

**Fecha:** 11 de noviembre de 2026
**Alcance:** `dashboard-ui/` (React 18 + Vite 5 + TypeScript/JSX + Tailwind 3)
**Referencia visual:** `propuestas/06_propuesta_premium`
**Estado:** auditoría cerrada; implementación y validación documentadas en `09_TESTING_AND_EVIDENCE.md`.

## 1. Método

1. Inventario de las 80 imágenes de referencia de `propuestas/00_analisis_referencias/`.
2. Captura y lectura del producto real en `propuestas/01_dashboard_actual/`.
3. Revisión de rutas, componentes, hooks, contratos de API, estados de carga/error/vacío y datos mostrados.
4. Contraste calculado sobre los tokens finales, revisión de foco, semántica, navegación por teclado y `prefers-reduced-motion`.
5. Validación visual en 1920×1080, 1440×900, 1280×720, 768×1024 y 390×844.
6. Pruebas funcionales (`vitest`), build de producción y comprobación de los tres PDF reales.

## 2. Stack y arquitectura reales

| Elemento | Hallazgo |
| --- | --- |
| Framework | React 18 + Vite 5, TS/JSX mixto |
| Estilos | Tailwind 3 + `styles.css` con tokens `oklch`; `styles-legacy.css` histórico |
| Estado | Zustand + React Query |
| Gráficos | Recharts, ReactFlow, Cytoscape, Mermaid |
| UI | Radix, lucide-react, heroicons, Framer Motion |
| Rutas | `HashRouter`; proyecto real `afb6a88d-…` (`spring-rest-full`) |
| Autenticación | **No existe login real**. La entrada correcta es bienvenida + selección de proyecto |
| Informes | 3 PDF reales: `audit` (Resumen), `onboarding` (Onboarding), `technical` (Arquitectura) |

## 3. Hallazgos críticos (P0)

| # | Hallazgo | Impacto | Resolución |
| --- | --- | --- | --- |
| P0-1 | Varias vistas inventaban datos: correos, programaciones, snapshots de comparación, certificaciones SOC2/ISO/NIST/PCI/HIPAA, deltas y sparklines sin baseline | Rompía la confianza en el producto | Se eliminó todo dato no verificable; cada vista muestra solo modelo, API o git reales |
| P0-2 | `ReportsView` prometía plantillas y envíos inexistentes | Funcionalidad falsa | Reescrita con las 5 plantillas reales y el historial de sesión |
| P0-3 | `CompareView` comparaba snapshots fabricados | Resultado engañoso | Solo comparación real de ramas git |
| P0-4 | `RisksView` usaba `architecture_analysis.smells.detected` (1) en lugar de `smell_analysis.smells` (68) | Infravaloraba el riesgo real | Corregido a 68 hallazgos, 62 críticos, 6 medios y 8 entidades afectadas |
| P0-5 | Contadores inconsistentes: overview mostraba 10 riesgos críticos y la vista de riesgos 62 | Contradicción visible | KPI unificado con `by_severity.critical` (62) |
| P0-6 | LOC inventado o incorrecto en clases/servicios/topología (`lines_of_code` de entidad podía ser 70 para un archivo de 121 líneas) | Métricas falsas | LOC calculado desde `source_span` en clases, servicios, topología y enriquecimiento del modelo |

## 4. Hallazgos altos (P1)

| # | Hallazgo | Resolución |
| --- | --- | --- |
| P1-1 | `.gradient-text`, halos, glows de color, `animate-pulse` y bevels decorativos | Sustituidos por superficies planas, bordes finos y un único acento |
| P1-2 | Emojis como iconos de esfuerzo/impacto | Reemplazados por iconos Lucide y etiquetas en español |
| P1-3 | Markdown crudo (`**`) y textos en inglés en la UI | Limpieza y localización |
| P1-4 | Sidebar y topbar mezclaban inglés y mayúsculas | Navegación en español, sentence case |
| P1-5 | Mermaid con tema claro sobre canvas oscuro | Tema `base` con `themeVariables` oscuro/claro |
| P1-6 | Controles de ReactFlow blancos sobre topología oscura | Overrides de tema en `styles.css` |
| P1-7 | Vistas con `h1` ausente o duplicado | `PageHeader` único por vista |
| P1-8 | Estados vacíos y de error genéricos o en inglés | `EmptyState` / `ErrorState` con texto real y acción |

## 5. Hallazgos medios (P2)

- Tarjetas KPI con mini-gráficos sin baseline y deltas inventados.
- Fechas y “última actualización” sin fuente.
- Títulos de página con truncados o `Unknown`.
- Tablas sin ordenación visible y con columnas vacías.
- Uso de `div` clicables en lugar de `button` en varios puntos.
- Falta de `aria-label` en tabs, buscadores y selectores.
- `prefers-reduced-motion` solo cubría el skeleton.

## 6. Accesibilidad

| Criterio | Antes | Después |
| --- | --- | --- |
| Contraste texto/base | Variables | 17,45:1 |
| Texto secundario | Variables | 10,87:1 |
| Acento oro | Variables | 11,47:1 |
| Acento teal | Variables | 12,95:1 |
| Acento rosa | Variables | 10,56:1 |
| Foco visible | Incompleto | Anillo `--gold` en controles interactivos |
| Navegación por teclado | Parcial | Tabs, selects, botones y drawer operables |
| Semántica | Divs clicables | `button`, `table`, `dl`, `role="tablist"` |
| Movimiento reducido | Parcial | Animaciones desactivadas con `prefers-reduced-motion` |

## 7. Rendimiento

- Build de producción correcto con code splitting por vista.
- `mermaid`, `cytoscape` y `LegacyDashboard` quedan en chunks separados.
- No se añadió Playwright ni ninguna dependencia pesada al frontend; la validación visual se ejecutó con Playwright externo.
- Las capturas reales se hicieron con el modelo generado anulado para forzar la ruta de API real.

## 8. Capacidades no verificables en este entorno

| Capacidad | Estado |
| --- | --- |
| Semgrep | No instalado; la UI lo declara y no inventa hallazgos |
| PyDriller | No disponible |
| PostgreSQL | No disponible |
| E2E Playwright dentro del repo | No existe; se usó Playwright externo |

La UI muestra estas limitaciones como avisos honestos, sin bloquear el resto del producto.

## 9. Conclusión

El frontend era visualmente heterogéneo y, sobre todo, **mezclaba datos reales con contenido fabricado**. La auditoría justificó una refactorización de sistema de diseño, una reescritura por vista y una validación centrada en integridad de datos, accesibilidad y responsive.

Evidencia “antes”: `docs/design/evidence/before/`.
Evidencia “después”: `docs/design/evidence/` y `docs/design/evidence/sections/`.

### Documentos relacionados

- `11_FULL_APP_ANALYSIS.md`: análisis completo de producto, secciones, visualizaciones, librerías, PDFs y puntos de mejora priorizados.
- `12_EVOLUTION_ROADMAP.md`: roadmap de evolución a 12 meses con fases, backlog, KPIs y riesgos.
- `13_APPLIED_IMPROVEMENTS.md`: mejoras aplicadas con evidencia, mediciones y elementos deliberadamente aplazados.
