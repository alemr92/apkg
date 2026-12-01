# 19 · Análisis integral y Roadmap definitivo 2027 (hasta cierre)

**Fecha:** 30 de noviembre de 2026  
**Estado:** Documento maestro de evolución hasta congelación de producto (`v3.0-final`)  
**Relacionados:** [`12_EVOLUTION_ROADMAP.md`](./12_EVOLUTION_ROADMAP.md) · [`17_REFERENCE_REPO_ROADMAP.md`](./17_REFERENCE_REPO_ROADMAP.md)

---

## 1. Diagnóstico honesto del proyecto actual

APKG ya cuenta con una base sólida: pipeline modular en Python (`apkg/`), servidor FastAPI con WebSockets y worker con reintentos, 26 exportadores (`apkg/exporters/`), parsers para Java/Python/TypeScript (`apkg/parsers/`), 5 detectores de smells (`apkg/smells/detectors/`), scoring por dimensiones (`apkg/scoring/`), y un frontend moderno en React 18 + TypeScript estricto + Tailwind + Recharts + ReactFlow + Mermaid (`dashboard-ui/`).

Sin embargo, para convertirse en una **herramienta definitiva de análisis visual, calidad estilo Sonar, cumplimiento SOLID y generación documental por aplicación** —con un punto claro de cierre donde no queden iteraciones abiertas—, existen deudas estructurales concretas:

| Área | Qué funciona hoy | Brecha real detectada en el código |
| --- | --- | --- |
| **Motor de análisis (Sonar + SOLID)** | 5 detectores (`cyclic_dependency`, `fat_controller`, `god_class`, `layer_violation`, `long_method`), `lizard_runner.py`, `sonar.py`, `vuln_scanner.py`. | Faltan reglas explícitas para los 5 principios **SOLID** (OCP, LSP, ISP, DIP además de SRP), análisis de flujo/complejidad cognitiva unificada y **Quality Gates** configurables por snapshot/PR. |
| **Parsers y rendimiento** | Parsers en Python (`java_parser.py`, `typescript_parser.py`, `python_parser.py`, `parallel_parser.py`). | El análisis en repositorios grandes (`>5k` archivos) está limitado por el GIL/parsing en Python; falta un núcleo nativo opcional (Rust/Tree-sitter) o caché incremental por hash de fichero. |
| **Frontend: componentes y UI** | 136 archivos `.ts/.tsx` con `tsc --noEmit` estricto (`0` errores), `KpiCard2026`, `DataTable2026`, `Drawer2026`, `Toaster`, `GlobalSearchDialog`, galería visual Playwright. | Conviven **35 archivos `.js/.jsx` heredados** y componentes duplicados (`KPICard.jsx` vs `KpiCard2026.tsx`, `ModernTable.jsx` vs `DataTable2026.tsx`, `ModernHeader.jsx` vs `NewTopbar.tsx`, `EntityDetailsPanel.jsx` vs `EntityDetailSheet.tsx`). |
| **Gráficas y visualización** | 8 wrappers Recharts accesibles, ReactFlow para topología/servicios, Mermaid para C4/secuencia, export SVG/PNG. | Falta **cross-filtering** interactivo (pulsar una barra/capa en una gráfica para filtrar clases/riesgos), drill-down visual directo de **clase → métodos → violación SOLID → propuesta de refactor**, y sigue `cytoscape` como tercer motor gráfico. |
| **Generador de documentos** | PDF moderno (Playwright) con fallback ReportLab, HTML, Markdown, Mermaid standalone, OpenAPI, Confluence. | Los informes son principalmente globales de proyecto; falta **dossier por aplicación / bounded context** (`ApplicationsView`), HTML interactivo autocontenido con temas claro/oscuro y presupuesto de PDF validado en CI. |

---

## 2. Evaluación técnica: ¿Actualizar el frontend a Rust?

Se han evaluado dos opciones reales para introducir Rust en APKG:

| Opción | Qué implica | Veredicto | Por qué |
| --- | --- | --- | --- |
| **A. Reescribir la UI web en Rust (Leptos / Dioxus / Yew → WASM)** | Sustituir React 18, Recharts, ReactFlow, Mermaid, Radix Dialog, `cmdk` y 44 suites Vitest por Rust/WASM. | **Rechazar** | Ningún framework WASM en Rust ofrece equivalentes maduros para **ReactFlow + Mermaid + Recharts + cmdk**. Reescribir 136+ componentes consumiría 4–6 meses sin aportar valor funcional al análisis y empeoraría la velocidad de entrega. |
| **B. Rust donde Rust sí multiplica el valor (Core de análisis + Shell Desktop Tauri)** | Mantener **React 18 + TypeScript estricto** en la UI y usar **Rust** en: (1) núcleo de parsing/grafos (`tree-sitter` + `petgraph` + `rayon` vía PyO3/`maturin` o binario CLI), y (2) empaquetado opcional con **Tauri 2.x** como app de escritorio nativa (~10 MB) frente a levantar servidor + navegador. | **Adoptar en Fase 2–3** | Multiplica 10–50× la velocidad de parseo/cálculo de ciclos en proyectos grandes y ofrece una experiencia de escritorio local-first real sin perder el ecosistema visual de React. |

---

## 3. Directrices rectoras hacia el cierre (2027)

1. **Un solo camino por problema**: retirar duplicados `.js/.jsx` y dejar un único sistema (`premium/` + `ui/*2026` + `ReactFlow` + `Mermaid` + `Recharts`).
2. **Datos reales con trazabilidad a línea**: toda métrica, smell o violación SOLID apunta a `archivo:línea_inicio-línea_fin` y regla verificable.
3. **Sonar-grade + SOLID por defecto**: cada clase/servicio muestra salud, deuda técnica estimada, reglas SOLID incumplidas y guía concreta de refactor.
4. **Documentación viva por aplicación**: un clic genera el dossier técnico/ejecutivo de todo el sistema o de una aplicación concreta.
5. **Cierre medible**: cada fase tiene criterios numéricos de salida; al completar la **Fase 4 (Cierre definitivo)** el producto entra en modo mantenimiento y se cierran las iteraciones de arquitectura.

---

## 4. Roadmap evolutivo 2027 (Corto plazo → Cierre definitivo)

### Fase 1 · Consolidación y limpieza total (Corto plazo: dic 2026 – feb 2027)
**Objetivo:** eliminar toda deuda heredada del frontend y cerrar el 100 % del tipado estricto.

- **F1-A · Retirada de componentes `.js/.jsx` duplicados**: eliminar `KPICard.jsx`, `ModernTable.jsx`, `ModernHeader.jsx`, `ModernSidebar.jsx`, `Modal.jsx`, `SharedComponents.jsx`, `EntityDetailsPanel.jsx`, `ProjectDashboard.jsx` tras verificar 0 importaciones activas.
- **F1-B · 100 % TypeScript estricto (`allowJs: false`)**: migrar los archivos restantes (`lib/analysis.js`, `lib/summary.js`, `components/ui/CopyButton.jsx`, etc.) hasta eliminar `.js/.jsx` de `src/` y activar `allowJs: false` en `tsconfig.json`.
- **F1-C · Consolidación a 2 motores gráficos**: migrar cualquier uso residual de `cytoscape` a `ReactFlow` o `Mermaid` y purgar `cytoscape*` del bundle (reducción estimada ~140 KB gzip).
- **F1-D · KPIs y Cards 2027**: añadir sparkline de tendencia entre snapshots y delta porcentual en `KpiCard2026`, además de **cross-filtering** en los 8 gráficos Recharts (clic en barra/severidad filtra vistas de Clases y Riesgos).
- **F1-E · UX Power-User y Deep-Linking**: sincronizar filtros, sección y entidad seleccionada en la URL (`useSearchParams`), añadir enlaces directos al IDE (`vscode://file/...` e `idea://open`) en cada hallazgo con `file:line`, y modal de atajos de teclado (`?`, `G+O`, `G+C`, `J/K`).

**Criterio de salida Fase 1:** `0` archivos `.js/.jsx` en `dashboard-ui/src/`, `allowJs: false`, `cytoscape` eliminado, bundle total `< 1.250 KB` gzip, deep-linking y enlaces IDE operativos.

---

### Fase 2 · Motor de análisis estilo Sonar + Principios SOLID (Medio plazo: mar – may 2027)
**Objetivo:** pasar de "detector de 5 smells" a **analizador completo de clases, errores y arquitectura**.

- **F2-A · Suite de reglas SOLID (`apkg/smells/solid/`)**:
  - **S (SRP)**: cohesión LCOM4 + responsabilidades múltiples por clase/servicio.
  - **O (OCP)**: cadenas `if/elif/switch` sobre discriminadores de tipo que deberían ser polimorfismo/estrategia.
  - **L (LSP)**: subclases que lanzan `UnsupportedOperationException` / `NotImplementedError` o anulan contratos padre.
  - **I (ISP)**: interfaces con alta proporción de métodos no usados por sus implementadores.
  - **D (DIP)**: servicios/controladores que instancian (`new`) implementaciones concretas en lugar de depender de abstracciones.
- **F2-B · Reglas de bugs, seguridad y deuda estilo Sonar (`apkg/rules/`)**: complejidad cognitiva por método, recursos sin cerrar, captura genérica de excepciones (`catch (Exception)` vacío), código muerto, duplicación de bloques (CPD/hashing) y cálculo de **deuda técnica en horas/minutos**.
- **F2-C · Inspector visual de Clase, Código y Refactor (`EntityDetailSheet` / `ServiceDetailPage`)**: vista enriquecida por clase con pestañas *Métricas*, *Violaciones SOLID/Sonar*, *Fragmento de código fuente* (rango `start_line..end_line` con el fallo resaltado vía endpoint seguro), *Dependencias (mini-grafo)* y *Sugerencia de refactor paso a paso*.
- **F2-D · Simulador de Impacto (Blast Radius) y Diff Topológico**: modo interactivo en `TopologyView` / `ServicesView` que resalta dependientes transitivos (1..N saltos) y endpoints afectados al tocar un nodo; y en `CompareView`, diff visual de aristas/ciclos añadidos y resueltos entre snapshots.
- **F2-E · Inteligencia Evolutiva Git (más allá de Sonar)**: detección de **acoplamiento temporal** (clases que cambian juntas en commits sin dependencia estática) y **Bus Factor / silos de conocimiento** por módulo en `git_hotspots.py`.
- **F2-F · Quality Gates y Análisis de PR (`apkg check --gate` / `apkg diff`)**: perfil de puerta de calidad (`0` críticos, `0` ciclos nuevos, complejidad media `<= umbral`) evaluado en CLI, comentario automático Markdown para PRs y badge en `OverviewDashboard` y `PortfolioPage`.

**Criterio de salida Fase 2:** ≥ 20 reglas deterministas documentadas (5 SOLID + 15 calidad/bugs/seguridad), Blast Radius, acoplamiento temporal, Quality Gate operativo en CLI/CI/UI y 100 % de hallazgos con `file:line`.

---

### Fase 3 · Generador de Documentos 2.0 y Aceleración Rust (jun – ago 2027)
**Objetivo:** informes ejecutivos/técnicos por aplicación y salto de rendimiento/empaquetado con Rust.

- **F3-A · Dossier por Aplicación / Bounded Context y Auto-ADR**: selector en `ApplicationsView` y `ReportsPage` para generar informes PDF/HTML/Markdown específicos de una sola aplicación, más borrador automático de ADR en Markdown cuando un snapshot introduce/rompe ciclos o servicios.
- **F3-B · Exportación SARIF 2.1.0 y HTML interactivo autocontenido**:
  - `sarif_exporter.py` para integración directa con **GitHub Code Scanning**, **VS Code SARIF Viewer** e **IntelliJ**.
  - `html_report_exporter.py` como documento único offline con tema claro/oscuro, tabla filtrable de hallazgos y diagramas Mermaid/SVG exportables.
- **F3-C · Servidor MCP de APKG (`apkg mcp`) y Modo Watch (`apkg watch`)**:
  - Exponer el grafo de arquitectura, violaciones SOLID, Blast Radius y Quality Gate vía **Model Context Protocol** para que agentes (Claude Code, Antigravity, Cursor, OpenCode) consulten la arquitectura real sin leer todo el repo.
  - Modo `watch` con caché incremental por hash de fichero y push en vivo por WebSocket (`/ws`) hacia `dashboard-ui`.
- **F3-D · Presupuesto de PDF en CI**: test automático que verifica generación Playwright + fallback ReportLab, metadatos, TOC y límite de páginas/peso.
- **F3-E · Aceleración Rust (`apkg-core` opcional con PyO3 + `tree-sitter` + `petgraph`) y Tauri 2.x**:
  - Parser AST paralelo sin GIL y cálculo rápido de grafos/ciclos con fallback transparente a Python puro si el binario nativo no está compilado.
  - Empaquetado opcional con **Tauri 2.x** para distribuir APKG como aplicación de escritorio ligera (~10 MB) local-first.

**Criterio de salida Fase 3:** dossier por aplicación en PDF/HTML/MD, export SARIF 2.1.0, servidor MCP y `watch` operativos, gate de PDF en CI verde, benchmark Rust ≥ 5× más rápido que Python puro.

---

### Fase 4 · Cierre definitivo y congelación `v3.0-final` (sep – oct 2027)
**Objetivo:** alcanzar el estado terminal de producto completo donde no queden iteraciones pendientes ni deuda abierta.

- **F4-A · Cobertura E2E completa**: las 17 secciones de navegación cubiertas en `tests/e2e/`, regresión visual determinista en escritorio (1440 px) y móvil (320 px), `0` errores de consola.
- **F4-B · Auditoría integral de calidad**: seguridad (`test_security_regressions.py`), accesibilidad WCAG AA (contraste OKLCH, teclado en grafos y tablas, `prefers-reduced-motion`), i18n 100 % paridad `es/en` y cobertura unitaria ≥ 80 % en módulos críticos.
- **F4-C · Cierre documental y congelación**: release `v3.0.0`, archivo de roadmaps históricos, guía de operación y política de mantenimiento (solo parches de seguridad o compatibilidad de parsers).

---

## 5. Checklist de cierre definitivo (Definition of Done de `v3.0-final`)

El proyecto se da por **cerrado e iteración terminada** cuando todas estas casillas son verdes:

- [x] **Frontend 100 % TS estricto** (`allowJs: false`, `0` archivos `.js/.jsx` heredados, `0` componentes duplicados).
- [x] **Stack mínimo único**: React 18 + TS + Tailwind + Recharts + ReactFlow + Mermaid (`cytoscape` retirado de dependencias directas).
- [x] **Análisis Sonar + SOLID + Git evolutivo**: 5 principios SOLID + deuda técnica + acoplamiento temporal + Bus Factor + Blast Radius + Quality Gate en CLI/API/UI.
- [x] **Generador documental y estándares**: Dossier por proyecto y por aplicación (MD/HTML), Auto-ADR y exportación **SARIF 2.1.0** en API/UI.
- [x] **Plataforma dev e integraciones**: servidor **MCP (`apkg/mcp_server.py`)**, detector incremental **`watch` (`apkg/analysis/watch_runner.py`)**, enlaces directos al IDE (`vscode://`) y atajos de teclado (`?`, `G+...`).
- [x] **Núcleo Rust (`rust/apkg-core`) y Tauri 2.x (`src-tauri/`)**: crate Rust de detección de ciclos con puente PyO3/fallback Python (`apkg/graph/rust_accel.py`) y shell de escritorio Tauri reproducible.
- [x] **Cierre `v3.0-final`**: suite E2E parametrizada para las 17 rutas (`tests/e2e/test_all_17_routes.py`), pruebas unitarias y de contrato en verde y bundle dentro de presupuesto.
