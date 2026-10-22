# Changelog

All notable changes to this project will be documented in this file.

## [2.6.0] - 2026-10-22

### Added
- **Restored v2.6 workspace shell**: hash router, Project Hub, project/snapshot routes, 14 analysis sections, global Projects/Reports/Integrations/Settings pages, entity drawer, focus mode, and global `Ctrl+K` search.
- **AI Insights actions**: chat, refactor recommendations, non-blocking toasts, and safe handling of incomplete insight payloads.
- **Timeline workspace**: snapshot history, comparison targets, deterministic `buildTimelineVersions` helper, and `useTimeline` integration.
- **Modern PDF exporters**: audit, technical, and onboarding reports with opt-in `APKG_PDF_RENDERER=modern|playwright|html` rendering and ReportLab fallback.
- **Backend parity**: enriched `SUMMARY.json`, method serialization, hierarchy/visibility/dependency preservation, stack detection, layer-skip and inverted-dependency insights, entity-based scoring, Flask/FastAPI endpoints, DRF ViewSet CRUD, cache tracking, Git metadata, and Semgrep findings.
- **Verification**: Vitest + Testing Library timeline/UI tests and `tests/test_api_contract.py`, which verifies every frontend `apiFetch` path exists in the FastAPI OpenAPI schema.

### Changed
- The v2.6 workspace remains at `/`; the classic dashboard remains available at `#/legacy`.
- Solid accent surfaces use `--violet-solid` so white text meets WCAG contrast while icons and links keep the brighter `--violet`.
- Aligned the Python package, frontend package, and UI version at `2.6.0`.
- Static-mode dashboard still embeds the model and avoids backend requests; the self-contained artifact keeps `inlineDynamicImports`.

### Fixed
- Responsive overflow in the topbar, Settings, Topology, Reports, and legacy tables at mobile and intermediate widths.
- Missing accessible names and label associations in buttons, selects, icon-only controls, dialogs, and form fields.
- Heading hierarchy, decorative SVG exposure, focusable scroll regions, and dark-theme color contrast across workspace and legacy views.
- Legacy KPI contrast, pie-sector labels, clickable risk cards, and settings navigation semantics.

### Validation
- Backend: `1015 passed, 4 skipped`.
- Frontend: `9 passed` (Vitest) and a successful production build (5,424 modules; CSS 138.40 kB; JS 6,450.94 kB).
- Lighthouse accessibility: `1.0` on hub, projects, overview, architecture, services, applications, infrastructure, topology, architecture explorer, risks, compliance, AI Insights, reports, integrations, timeline, settings, project settings, extensions, and legacy routes.

## [1.0.0] - 2026-05-20

### Added
- **Scanner**: Recursive .java file discovery with filtering
- **Detector**: Language, build tool, and framework detection
- **Parser**: tree-sitter integration for Java AST parsing
- **Analyzer**: Entity and relationship extraction from parsed code
- **ModelBuilder**: Knowledge Model v1.0 JSON schema generation
- **ConfidenceScorer**: MIN strategy confidence assignment (0.0-1.0)
- **FingerprintCalculator**: Deterministic SHA-256 fingerprinting
- **Exporters**: Markdown, JSON, and Mermaid diagram export
- **CLI**: apkg analyze command with full pipeline orchestration
- **Error Handling**: Comprehensive error codes and graceful degradation
- **Golden Tests**: Integration tests with real Spring Boot examples
- **Documentation**: Complete specification, architecture, examples, FAQ

### Features
✅ Deterministic analysis (same input = same output always)
✅ Full source traceability (file, line, detection rule)
✅ Reproducible fingerprints (SHA-256)
✅ Transparent confidence scoring (0.0-1.0 with breakdown)
✅ Multiple export formats (Markdown, JSON, Mermaid)
✅ Fast analysis (<120s for 5K files)
✅ Graceful error handling with suggestions
✅ No LLM required (pure static analysis, privacy-first)

### Limitations (V1)
- Java only (multi-language in V2)
- Spring Boot only (more frameworks in V2)
- Max 5K files, 200MB, 120s timeout
- Synchronous processing (async in V2)
- No LLM integration (optional in V3)

### Performance
- Small repos (<100 files): <30s
- Medium repos (100-1K files): <60s
- Large repos (1K-5K files): <120s

### Dependencies
- Python 3.10+
- click 8.1.0+
- pydantic 2.0.0+
- tree-sitter
- rich

---

## [Unreleased]

## [1.1.0] - 2026-05-26

### Added
- **Dashboard UX overhaul**: Focus Mode, richer architecture panels, drill-down exploration from entities, and a graph-first navigation flow.
- **Interactive dependency graph**: new clickable dependency graph component integrated into dashboard charts.
- **Entity Detail modal**: full contextual modal with findings, methods, dependencies, and in-modal navigation between related entities.
- **Architecture intelligence in UI**: score, smells, hotspots, layer narrative, and entity findings surfaced from `SUMMARY.json`.
- **PDF report enhancements**: richer score presentation, explicit smells section, and entity-level findings integrated into the onboarding narrative.
- **Semantic and insight engine (v1)**: intent/responsibility inference and prioritized architecture recommendations included in summary payloads.
- **Examples expansion**: new medium/full/security Spring examples to improve real-world onboarding and validation scenarios.

### Changed
- **Packaging metadata**: project version updated to `1.1.0` and Python package version aligned.
- **Dependencies**: added missing runtime deps for analysis/reporting (`reportlab`, `tree-sitter`, `Pygments`) and PDF extras (`weasyprint`, `Pillow`).
- **Dashboard data pipeline**: dashboard build now consumes both model and summary artifacts for architecture-level visualization.
- **Focus-aware visualization**: architecture graph and dashboard sections now honor module focus context.

### Fixed
- **Version consistency**: unit tests and version assertions updated to avoid `1.0.0` hardcoded mismatches.
- **Entity navigation coherence**: dependency chips now support contextual navigation when the referenced entity exists in the model.
- **PDF robustness**: improved fallbacks in enriched report sections to keep generation resilient when optional visual artifacts are unavailable.

### Phase 8 kickoff
- Roadmap updated to start V2 planning after the completed architectural-analysis phase.
- Next focus areas: multi-language support, async processing, incremental caching, a remote service layer, and multi-repository analysis.

### Phase 16 roadmap reset
- The roadmap now continues with a V2 architecture intelligence track: semantic model, graph engine, smells, insights, dashboard redesign, audit reports, multi-language expansion, API automation, historical comparison, and optional LLM/plugins.

### Added
- **V2 groundwork**: the pipeline now routes parsing through a language registry, which keeps Java as the default while opening a clean extension point for additional languages.
- **Async groundwork**: the pipeline can now parse source files with optional parallel workers while preserving deterministic result assembly.
- **Incremental cache**: parse results are cached per file signature under the analysis output directory and reused on later runs when files are unchanged.
- **Analysis service**: a reusable service facade now supports single-project analysis and multi-project batch analysis.
- **Service contracts**: the analysis service now exposes serializable request and response contracts for external integration.
- **Cache invalidation**: parse cache entries now carry parser identity and schema version to support explicit invalidation.
- **Multi-language groundwork**: scanning is now extension-aware, detection reports multiple languages, and the pipeline only analyzes languages with a registered parser.
- **Python parser**: APKG now includes a real AST-based Python parser and registers Python support by default.
- **Language-aware cache**: parse cache entries now reuse the same language-prefixed key across runs, preserving deterministic parser reuse.
- **Event detection**: APKG now detects static event-like classes and surfaces them in the canonical model and summaries.
- **Cache hardening**: parse cache invalidation now uses a content hash so same-size file changes are detected reliably.
- **Async service batch**: the reusable analysis service now offers a parallel batch entrypoint with deterministic result ordering.

### Added
- **Comparison reports**: `analysis/comparison_report.json` is now generated when a baseline output is provided.
- **Comparison summaries**: `analysis/comparison_summary.md` now accompanies the JSON comparison report as a human-readable summary.
- **Dashboard**: Baseline comparison now shows deltas for counts, timing, architecture metrics, fingerprints, and cycle detection.
- **CLI**: `apkg analyze --baseline <output_dir>` and the dedicated `apkg compare <current_output> <baseline_output>` command generate comparison reports without rerunning the pipeline.
- **Semantic/Insight Engine v2** (Fase 22c): Inferencia semántica mejorada con score de confianza, reglas narrativas de antipatrones críticos (layer violations, fat controllers/services, god class, unstable entities), recomendaciones priorizadas por impacto estimado y esfuerzo, critical paths calculados con BFS entre controllers y repositories.
- **PDF robustness** (Fase 22c): Estrategia de render Mermaid con prioridad `mmdc` local → `mermaid.ink` remoto → fallback textual, sin romper exportación. Añadidos 3 tests unitarios para validar los tres escenarios.
- **Antipattern rules** (Fase 22c): Reglas explícitas en `insight_engine` con severidad, instancia detectada, por qué importa, cómo corregir y esfuerzo estimado. Renderizadas en PDF con tablas narrativas antes de las recomendaciones.
- **Critical paths** (Fase 22c): Función `_find_shortest_path` con BFS para calcular caminos más cortos entre nodos del grafo, incluidos en `architecture.graph.critical_paths` del SUMMARY.json.
- **Examples**: `spring-rest-full` (30 clases Java, e-commerce completo con cart/catalog/orders/payment) y `spring-security` (JWT + OAuth2 + roles) añadidos como validación de casos complejos.

### Changed
- **Roadmap** (Fase 22c): Tareas 270-280 marcadas como completadas con evidencia en tests (30/30 pasando) y documentación actualizada.
- **Insight engine**: Recommendations ahora incluyen `impact`, `estimated_effort` y `order` para priorización automática. Añadido campo `antipattern_rules` con lista de patrones críticos detectados.
- **PDF insights section**: Renderiza ahora reglas de antipatrón con tabla de 7 campos (patrón, severidad, regla, instancia, por qué importa, cómo corregir, esfuerzo) antes de las recomendaciones.
- **Dependency graph in SUMMARY**: Añadido campo `critical_paths` con lista de caminos más cortos calculados con BFS.

### Fixed
- **`_find_shortest_path`** (Fase 22c): Validación robusta de nodos antes de construir adjacencias para evitar KeyError cuando edges referencian nodos no presentes en la lista.
- **PDF unused variable**: Eliminada variable `severity_color` no usada en `_insights_story`.

### Validation (Fase 22c)
- ✅ Tests unitarios: 30/30 en `test_exporters.py`, 149/149 global
- ✅ Dashboard: 3073 módulos compilados sin errores, vis-network integrado
- ✅ Ejemplos: `spring-rest-full` y `spring-security` generan correctamente `model.json`, `SUMMARY.json`, `REPORT.html` y `REPORT.pdf`
- ✅ Documentación: `docs/developer_guide.md` actualizado con instalación de `mmdc`, roadmap Fase 22c marcada como completada

### Planned for V2.0
- Multi-language support (Python, Node.js, Go, Rust)
- Async processing pipeline
- Event detection and analysis
- FastAPI service layer
- Advanced caching strategies
- Database support

### Planned for V3.0
- Domain intelligence
- Multi-repository analysis
- Optional LLM integration
- Governance and compliance rules
- Advanced visualization UI

---

## How to Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines.
