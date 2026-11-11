# 09 · Pruebas, evidencia y veredicto

**Fecha de cierre:** 11 de noviembre de 2026
**Rama:** `master`
**Veredicto:** **APROBADO CON RESERVAS**

## 1. Pruebas funcionales

```text
cd dashboard-ui
npm run test
```

Resultado:

```text
Test Files  6 passed (6)
Tests       16 passed (16)
```

Cobertura funcional incluida:

- `analysisStatus`
- `timeline` (deltas, métricas acotadas y etiquetas en español)
- `staticMode`
- `useTimeline`
- `useAnalysisModel`
- `TimelineView` (estado vacío y render)

## 2. Build de producción

```text
cd dashboard-ui
npm run build
```

Resultado: **correcto**. Vite generó los chunks de producción con code splitting por vista. Los chunks mayores son `LegacyDashboard`, `cynefin`, `mermaid.core` y `cytoscape`, separados del bundle principal.

## 3. Validación visual

Breakpoints: **1920×1080, 1440×900, 1280×720, 768×1024, 390×844**.

| Superficie | Overflow horizontal | Errores de consola |
| --- | --- | --- |
| Bienvenida | 0 px | 0 |
| Vista general | 0 px | 0 |
| 17 secciones de proyecto a 1440×900 | 0 px | 0 |

Secciones capturadas:

```text
overview, timeline, architecture, architecture-explorer, topology,
services, applications, infrastructure, classes, risks, compliance,
ai-insights, reports, export, compare, integrations, settings
```

Evidencia:

- `docs/design/evidence/welcome-{1920x1080,1440x900,1280x720,768x1024,390x844}.png`
- `docs/design/evidence/overview-{1920x1080,1440x900,1280x720,768x1024,390x844}.png`
- `docs/design/evidence/sections/*.png`
- `docs/design/evidence/before/*.png` (capturas del producto anterior)

## 4. Contraste y accesibilidad

| Combinación | Ratio |
| --- | --- |
| Texto principal / fondo | 17,45:1 |
| Texto secundario / fondo | 10,87:1 |
| Oro / fondo | 11,47:1 |
| Teal / fondo | 12,95:1 |
| Rosa / fondo | 10,56:1 |

Comprobaciones manuales:

- Foco visible en botones, tabs, selects, inputs y enlaces.
- Navegación por teclado en tabs y drawers.
- `aria-label` en controles de icono.
- `role="tablist"` / `aria-selected` en tabs.
- `main` único y enlace “Saltar al contenido”.
- `prefers-reduced-motion` respetado.
- Estados de carga, vacío y error en todas las vistas revisadas.

## 5. Integridad de datos

| Dato | Verificación |
| --- | --- |
| Proyecto | `spring-rest-full`, score 42,79 / F |
| Clases | 37 |
| Endpoints | 27 |
| Hallazgos | 68 (`smell_analysis.smells`) |
| Críticos | 62 (`by_severity.critical`) |
| Medios | 6 |
| Entidades afectadas | 8 |
| Violaciones de capas | 62 |
| Grafo | 34 nodos, 9 aristas, 0 ciclos |
| LOC de topología | 959, calculado desde `source_span` |

Se eliminaron todos los datos no verificables detectados en la auditoría.

## 6. PDF

Los tres PDF se generaron contra la API real y se validaron con `pypdf`:

- `audit`: 7 páginas, 15.546 B.
- `onboarding`: 314 páginas, 690.614 B.
- `technical`: 305 páginas, 668.719 B.

Los tres contienen el nombre del proyecto y las métricas reales.

## 7. Higiene de repositorio

```text
git diff --check        → sin errores
git diff --check HEAD~4..HEAD → sin errores
```

- No se hizo push.
- No se modificó ningún remoto.
- No se ejecutaron comandos destructivos.
- Los archivos generados `dashboard-ui/src/generated/apkg-model.js` y `apkg-summary.js` se restauraron tras la validación con API real y no se incluyeron en los commits.
- `propuestas/`, `dashboards_examples/`, `recovered/`, `docs/recovery/` y `APKG_REIMPLEMENTATION_GUIDE.md` permanecen sin stage.

## 8. Limitaciones y reservas

1. **E2E automatizado dentro del repositorio:** no existe infraestructura Playwright en `dashboard-ui`. La validación de navegador se hizo con Playwright externo; no hay una suite E2E versionada que se ejecute en CI.
2. **PDF:** se validó estructura, tipo MIME, tamaño, número de páginas y texto extraído. No se hizo una comparación visual página a página.
3. **Backend completo:** esta pasada se centró en frontend, build y endpoints de exportación. No se ejecutó la suite completa de tests del backend.
4. **Capacidades opcionales:** Semgrep, PyDriller y PostgreSQL no están disponibles en este entorno. La UI lo declara y no inventa resultados.
5. **Datos históricos:** la línea de tiempo solo dispone de un snapshot real; la UI muestra una versión y no simula una tendencia.

## 9. Veredicto

**APROBADO CON RESERVAS.**

El frontend cumple el objetivo de producto premium, conserva la funcionalidad y los contratos reales, elimina el contenido fabricado, pasa pruebas y build, y mantiene 0 overflow / 0 errores de consola en los cinco breakpoints. Las reservas se limitan a la ausencia de E2E versionado, la validación visual de PDF y la suite completa de backend, no a defectos funcionales observados en las pantallas entregadas.
