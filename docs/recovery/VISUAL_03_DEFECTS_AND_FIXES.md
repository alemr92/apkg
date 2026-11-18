# VISUAL_03_DEFECTS_AND_FIXES.md

## Defectos detectados, correcciones y riesgos residuales

- **Fecha:** 2026-10-21
- **Alcance:** dashboard React/Vite, API FastAPI, pipeline de análisis y generación Mermaid.
- **Criterio:** solo se declara corregido lo verificado en build y auditoría posterior.

---

## 1. Defectos corregidos

| ID | Severidad | Área | Síntoma | Causa raíz | Corrección | Verificación |
|---|---|---|---|---|---|---|
| F-01 | P0 | Dashboard | Pantalla en blanco; React error #31 | `description` podía ser objeto y se renderizaba como hijo React | `toDisplayText()` en `src/lib/analysis.js`; normalización de entidades y métodos | Dashboard renderiza, 29/29 UI PASS |
| F-02 | P1 | Métricas/Sequences/Performance | Paneles siempre vacíos | `analysisData` del store nunca se inicializaba | `setAnalysisData(nextModel)` en `App.jsx` | Metrics, Sequences y Performance con datos |
| F-03 | P1 | API Doctor V2 | `GET /api/projects/{id}/architecture/doctor` devolvía 500 | Import desde `apkg.analyzer` inexistente | Import desde `apkg.rules.architecture_doctor_v2` | API E2E PASS; hallazgos reales |
| F-04 | P1 | Performance | React error #310 al abrir la sección | Hook `useMemo` después de un early return | Hook movido antes del return condicional | UI audit sin pageerrors |
| F-05 | P1 | Sequence Diagrams | Panel sin SVG | `MermaidDiagram` recibía `chart` en lugar de `definition` | Prop corregida en `SequenceDiagramsPanel.jsx` | 1 SVG renderizado |
| F-06 | P1 | Mermaid | Overlay "Syntax error in text"; header desplazado y `headerBottom = 0` | Flechas de retorno inválidas `--->` / `--->>` | `sequence_analyzer.py` genera `->>` y `-->>` sin guion extra | Header bottom 65; Mermaid sin error |
| F-07 | P1 | Header | Export JSON/CSV era un TODO | Sin implementación de descargas | `buildEntitiesCsv`, `downloadFile`, JSON/CSV reales | JSON 668.474 B; CSV 5.496 B |
| F-08 | P2 | Header | PDF no descargaba | Acción sin implementar | "Print / Save as PDF" llama `window.print()` | `__printed = 2` en auditoría |
| F-09 | P2 | Modal de método | Etiquetas y valores pegados; placeholders falsos | Layout sin clases de detalle y datos no resueltos | `DetailList`, `formatParams`, datos reales de archivo/línea/complejidad/pureza | Modal muestra `GET`, `/stats`, `getDashboardStats` |
| F-10 | P2 | Dashboard | Auto-scroll inicial ocultaba el hero | Efecto de sección activa en primer render | `isInitialSectionRender` con `useRef` | Home visible al cargar |
| F-11 | P2 | Hero | Riesgo de `NaN%` y porcentajes incorrectos | División por total de clases y datos vacíos | `percentage()` con `componentTotal` | Distribución 22/33/15/30 |
| F-12 | P2 | KPIs | Total de clases 27 y endpoints 24, mientras backend reporta 37/27 | El modelo normalizado descartaba `endpoints`; el total solo sumaba 4 capas | Se preserva `model.endpoints`; total desde `summary.score.signals.nodes` | UI muestra 37 clases y 27 endpoints |
| F-13 | P3 | Header/Sidebar | Conteo de DTOs omitido | Suma incompleta | Se incluyen DTOs y fallback de nodos | Sidebar y hero alineados |
| F-14 | P3 | Rendimiento | Etiqueta del eje Y recortada | Margen izquierdo insuficiente | Margen ajustado en `PerformanceHintsPanel.jsx` | Captura `1440-performance.png` |
| F-15 | P3 | Assets | 404 de favicon | Sin icono declarado | Favicon SVG inline en `dashboard-ui/index.html` | Sin `bad_responses` |
| F-16 | P3 | Hero | Texto con mojibake `â€”` | Codificación introducida durante la edición | Em dash mediante `{'\u2014'}` | Texto renderizado `—` |

---

## 2. Cambios funcionales relevantes

### 2.1 Normalización del modelo

`normalizeAnalysisModel()` ahora conserva `model.endpoints` además de las cuatro capas de entidades. Esto permite que el KPI de endpoints use el total real del análisis y no solo la suma de endpoints colgados de controllers.

### 2.2 Normalización del resumen

`normalizeSummary()` ya entregaba `score.signals`, pero los componentes consultaban `summary.architecture.score.signals.nodes`. Se añadió el acceso correcto y un fallback para no romper con resúmenes antiguos.

### 2.3 Generador Mermaid

Antes:

```text
Client--->AdminController: GET /stats
AdminController--->Client: Response
```

Después:

```text
Client->>AdminController: GET /stats
AdminController-->>Client: Response
```

La sintaxis es válida y el error global de Mermaid desaparece.

---

## 3. Defectos y limitaciones abiertas

| ID | Severidad | Estado | Descripción | Impacto |
|---|---|---|---|---|
| G-01 | P3 | Abierto | El grade de arquitectura se muestra como `—` | Cosmético; el score 70 sí se muestra |
| G-02 | P2 | Abierto | Settings/Integrations no tienen UI operativa | Solo API; no se configuran integraciones desde el dashboard |
| G-03 | P2 | Abierto | Doctor V2 y vistas C4 no se navegan desde la UI | Funcionalidad backend sin exposición visual |
| G-04 | P2 | Bloqueado | `npm ci` falla por URLs de registry privado en `package-lock.json` | Instalación limpia no reproducible |
| G-05 | P3 | Abierto | `plotly` no está declarado en `pyproject.toml` | Un test heredado requiere instalación manual |
| G-06 | P3 | Abierto | README documenta Streamlit, pero el flujo validado es React/Vite estático | Puede confundir el arranque |

---

## 4. Estado de regresión

- `pytest -q`: **991 passed, 4 skipped**.
- API E2E: **36/36 PASS**.
- UI audit: **29/29 PASS**, sin errores de consola, página o red.
- Build Vite: **exit 0**, 21,81 s.
- `git diff --check`: **sin errores**; solo avisos de normalización LF/CRLF de Git en Windows.
