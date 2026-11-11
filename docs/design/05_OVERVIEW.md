# 05 · Vista general

**Commit:** `7a23681` — `feat(dashboard): implement premium overview`
**Ajustes posteriores:** `5a277d2` (integridad de riesgos críticos y aviso de Semgrep)
**Componente:** `dashboard-ui/src/components/views/OverviewDashboard.tsx`

## 1. Objetivo

Concentrar la lectura del proyecto en una sola pantalla: qué es, cómo está, qué riesgo inmediato existe y por dónde entrar al detalle. Sin duplicar el dashboard histórico.

## 2. Bloques

| Bloque | Contenido real |
| --- | --- |
| Hero del proyecto | Nombre, estado, lenguaje, rama, fecha de análisis, score dial, clases, endpoints, servicios |
| Aviso Semgrep | Solo si `semgrep.available === false`; mensaje honesto, sin detalle técnico en inglés |
| Calidad medida | 6 KPI: puntuación, complejidad, acoplamiento, mantenibilidad, hallazgos, riesgos críticos |
| Mapa del sistema | Topología interactiva + feed de hallazgos + gauge de salud |
| Composición | Donut de activos, barras de dimensiones, evolución temporal |
| Cierre | Línea de tiempo, recomendaciones y acceso a informes |

## 3. Integridad de datos

Correcciones aplicadas tras la auditoría:

- **Riesgos críticos:** el KPI pasó de `smell_analysis.critical.length` (10, lista parcial) a `by_severity.critical` (62 reales), alineado con `RisksView`.
- **Hallazgos:** 68 desde `smell_analysis.smells`.
- **Semgrep:** se eliminó el texto en inglés del backend; la UI muestra solo el aviso en español.
- **Sin deltas inventados:** la sección declara que no hay baseline histórico fiable.
- **Sin sparklines decorativas:** las tarjetas muestran valor, unidad, contexto y barra de progreso solo cuando existe una escala real.

## 4. Score y estado

- Score redondeado a partir de `summary.score.overall` (42,79 → 43).
- Dial con umbral visual y etiqueta “En riesgo”.
- Los valores de dimensión se leen del modelo (`complexity`, `coupling`, `maintainability`, `cohesion`).
- El estado no se deriva de una fecha ni de una tendencia inventada.

## 5. Responsive

- 1920×1080: hero amplio, KPIs en 6 columnas.
- 1440×900: layout de referencia.
- 1280×720: hero y KPIs compactos.
- 768×1024: hero apilado, KPIs en 2 columnas.
- 390×844: una columna, acciones apiladas, sin overflow.

## 6. Evidencia

- `docs/design/evidence/overview-1920x1080.png`
- `docs/design/evidence/overview-1440x900.png`
- `docs/design/evidence/overview-1280x720.png`
- `docs/design/evidence/overview-768x1024.png`
- `docs/design/evidence/overview-390x844.png`
- `docs/design/evidence/sections/overview.png`

Validación: 0 px de overflow horizontal y 0 errores de consola en los cinco breakpoints.
