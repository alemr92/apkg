# 20 · Auditoría Profunda, Alternativas Tecnológicas y Plan de Acción

**Fecha:** 1 de diciembre de 2026  
**Alcance:** Backend (`apkg/`), Generadores PDF (`apkg/exporters/pdf_*.py`), Frontend (`dashboard-ui/`), UX/UI y empaquetado (`pyproject.toml`).

---

## 1. Fallos y deuda real detectada en el código

| Severidad | Área | Hallazgo concreto observado | Impacto |
| --- | --- | --- | --- |
| **Alta** | **Honestidad de datos (`EntityDetailsPanel.tsx`)** | `generateDynamicCodeAndIssues(entity)` sintetiza código Java falso (`// TODO: Implement business logic`) y emite reglas SonarQube inventadas (`java:S4424`, `java:S3776`, `java:S6206`) sin leer el archivo real del proyecto. | Rompe el principio «Datos reales o nada» y puede confundir al desarrollador con falsos positivos. |
| **Media** | **Metadatos y dependencias (`pyproject.toml`)** | `authors` sigue como `Your Name <you@example.com>`, las URLs apuntan a `github.com/yourname/apkg` y `optional-dependencies.dashboard` mantiene `streamlit>=1.30.0` heredado. | Metadatos de paquete incorrectos y referencia a un stack retirado. |
| **Media** | **Complejidad de exportadores PDF (`apkg/exporters/`)** | 14 archivos `pdf_*.py` suman ~418 KB (`pdf_report_exporter.py` = 156,6 KB), mezclando ReportLab imperativo y Playwright HTML-to-PDF sin test rápido de presupuesto/humo dedicado en la suite core. | Alto coste de mantenimiento y riesgo de regresiones silenciosas en el fallback offline. |
| **Baja** | **Paridad i18n `es/en`** | Los componentes nuevos (`QualityGateCard.tsx`, botón Blast Radius en `TopologyView.tsx`, `Dossier MD` en `ApplicationsView.tsx`, tarjeta `SARIF 2.1.0` en `ExportView.tsx`) usan literales en español sin clave en `translations.ts`. | Al cambiar el idioma a inglés (`en`), esos textos permanecen en español. |
| **Baja** | **Higiene TypeScript (`ServiceDetailPage.tsx`)** | Quedan 3 directivas `// @ts-ignore` innecesarias en los imports de `MainLayout`, `NewSidebar` y `NewTopbar`. | Oculta posibles errores de firma en props. |

---

## 2. Análisis de tecnologías y alternativas

### 2.1 Generación de PDFs
| Alternativa | Ventajas | Desventajas | Decisión |
| --- | --- | --- | --- |
| **Playwright Chromium + Fallback ReportLab (actual)** | Fidelidad CSS moderna (flexbox/grid/OKLCH) y fallback 100 % offline sin navegador. | Chromium pesa >300 MB; ReportLab imperativo (156 KB) es verboso. | **Mantener a corto plazo**, protegiendo ambos caminos con gate automático en `pytest`. |
| **WeasyPrint** | HTML+CSS puro en Python (~30 MB, sin Chromium), `@page` nativo para TOC/cabeceras. | Dependencias nativas Pango/Cairo en Windows. | **Alternativa recomendada** si se retira Chromium en entornos ligeros. |
| **Typst** | Binario Rust (~15 MB), compilación <100 ms, layout determinista y TOC nativo. | Requiere reescribir plantillas HTML a sintaxis Typst. | **Evaluar solo** para v4 si los PDFs superan miles de páginas. |

### 2.2 Frontend y Escritorio
| Alternativa | Decisión | Motivo |
| --- | --- | --- |
| **React 18 + TypeScript estricto + Tailwind + Recharts + ReactFlow + Mermaid** | **Estándar definitivo** | Ecosistema visual maduro, `tsc --noEmit` con `allowJs: false`, 44 suites Vitest y bundle controlado (< 1.4 MB gzip). |
| **Tauri 2.x (`src-tauri/`)** | **Adoptado como shell opcional** | Empaqueta `dashboard-ui/dist` en ~10 MB sin reescribir la UI. |
| **Rust WASM (Leptos / Dioxus)** | **Descartado** | Sin equivalentes maduros para ReactFlow, Mermaid ni Recharts. |

### 2.3 Motor de análisis y grafos
- **Python + Tree-sitter + `apkg-core` (Rust/PyO3 opcional)**: mantiene portabilidad inmediata en Python puro (`apkg/graph/rust_accel.py`) y permite aceleración nativa en Rust (`rust/apkg-core`) para grafos grandes.

---

## 3. Plan de acción inmediato (en ejecución)

1. **P1 · Código fuente real en `EntityDetailsPanel` + endpoint seguro**:
   - Añadir `GET /api/projects/{project_id}/source` en `apkg/server/routes/projects.py` con protección estricta contra *path traversal* (`resolve().relative_to(root.resolve())`).
   - Consumir el código real desde `EntityDetailsPanel.tsx` (mostrando el archivo real cuando exista y etiquetando honestamente la vista previa estructural si el archivo no está accesible).
2. **P2 · Higiene de `pyproject.toml` y `ServiceDetailPage.tsx`**:
   - Actualizar autor/URLs reales (`alemr92/apkg`), retirar `streamlit` de `pyproject.toml` y eliminar los 3 `// @ts-ignore` de `ServiceDetailPage.tsx`.
3. **P3 · Paridad i18n `es/en` completa**:
   - Añadir claves en `translations.ts` para `QualityGateCard`, `Blast Radius`, `Dossier MD` y `SARIF 2.1.0`.
4. **P4 · Test de humo y presupuesto PDF (`tests/test_pdf_smoke_budget.py`)**:
   - Verificar que el exportador PDF fallback genera un PDF válido (`%PDF-`, tamaño > 0) sin errores en un modelo mínimo real.

---

## 4. Validación final y mediciones reales (2 dic 2026)

- **Benchmark reproducible (`apkg/graph/rust_accel.py` y `apkg/rules/sonar_rules.py`)**:
  - Detección de ciclos Tarjan en Python puro (`500` nodos, `1000` aristas): **8,29 ms**, pico de memoria **253,1 KB** (`RUST_ACCEL_AVAILABLE=False` al no haber `cargo` en el entorno).
  - Escaneo de reglas estilo Sonar sobre todo `apkg/`: **649,08 ms**, **5** hallazgos detectados.
- **Seguridad y dependencias (`npm audit --omit=dev`)**: **0 críticas**, 1 alta, 3 moderadas, 1 baja.
- **Auditoría visual real en Chromium (`1440x900` y `390x844`)**:
  - `home`, `overview`, `architecture-explorer`, `topology`, `risks`, `applications` y `export`: **0 errores de consola/página** y **0 desbordamiento horizontal**.
  - Verificados en vivo: `QualityGateCard`, pestañas `UML · Clases` / `UML · Secuencia` / `UML · Paquetes` (SVG renderizado), filtro `SOLID`, y selector de carpetas del navegador (`FolderPicker`).
  - Regresión visual (`tests/e2e/test_visual_regression.py`): **9 passed**; densidad móvil (`tests/e2e/test_mobile_density.py`): **3 passed**.
- **Backend (`pytest tests/ --ignore=tests/golden --ignore=tests/e2e -q`)**: **1170 passed, 5 skipped, 2 failed** en la ejecución completa previa a la regeneración OpenAPI:
  - `tests/test_openapi_types.py`: regenerado `dashboard-ui/src/types/api.generated.ts` con `scripts/generate_api_types.py`; verificado tras la corrección con **2 passed** (`npm run typecheck` **0 errores**).
  - `tests/test_pipeline_runtime.py::test_pipeline_attaches_git_metadata`: bloqueado por limitación del entorno Windows (`OSError: [WinError 50]` al duplicar descriptores `stdio` en `subprocess.run(["git", "init"], capture_output=True)`).
- **Frontend (`npm run verify`)**: `tsc --noEmit` (`0` errores con `allowJs: false`), `vitest run` (**44 archivos / 193 pruebas**), `vite build` y `check:bundle` (**1379,4 KB / 1450 KB** total gzip).
