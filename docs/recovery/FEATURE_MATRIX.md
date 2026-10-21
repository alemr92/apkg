# MATRIZ DE RECONCILIACIÓN E INTEGRACIÓN DE FUNCIONALIDADES (FASE 5)

**Fecha**: 2026-10-21  
**Auditor / Arquitecto**: Antigravity  
**Proyecto**: APKG  

---

## 1. Matriz de Funcionalidades

| ID | Funcionalidad | Fuente Histórica | Evidencia Documental | Estado Actual | Evidencia en Código | Diferencia Detectada | Acción de Integración | Riesgo | Confianza |
|---|---|---|---|---|---|---|---|---|---|
| **FEAT-001** | Escaneo determinista y detección de stack Java/Spring Boot | DOCX / PDF | DOCX Cap. 2 (RF1, RF2), ADR 01 | IMPLEMENTADO Y VALIDADO | `apkg/scanner/scanner.py`, `detector.py`, `tests/test_scanner.py` | Ninguna. Funcionalidad base consolidada. | Mantener y verificar | Bajo | CONFIRMADO |
| **FEAT-002** | Parser sintáctico híbrido Java (Tree-sitter + Regex fallback) | DOCX / PDF | DOCX Cap. 13, ADR 04, ADR 31 | IMPLEMENTADO Y VALIDADO | `apkg/parsers/java_parser.py`, `tests/test_parser.py` | Ninguna. Soporte de anotaciones Spring completo. | Mantener | Bajo | CONFIRMADO |
| **FEAT-003** | Extracción y modelado de endpoints REST | DOCX / PDF | DOCX Cap. 2 (RF5), ADR 05 | IMPLEMENTADO Y VALIDADO | `apkg/analyzer/controller_analyzer.py`, `apkg/parsers/java_parser.py` | Ninguna. Métodos HTTP y rutas mapeadas. | Mantener | Bajo | CONFIRMADO |
| **FEAT-004** | Knowledge Model determinista (`model.json`, `SUMMARY.json`) | DOCX / PDF | DOCX Cap. 4, ADR 02, ADR 35 | IMPLEMENTADO Y VALIDADO | `apkg/model/model_builder.py`, `apkg/model/model.py` | Modelo ampliado con métricas semánticas. | Mantener | Bajo | CONFIRMADO |
| **FEAT-005** | Exportación a Markdown de arquitectura y componentes | DOCX / Chat | DOCX Cap. 2 (RF7), Chat Sec. 5.2 | IMPLEMENTADO Y VALIDADO | `apkg/exporters/markdown_exporter.py` | Ninguna. Soporta tablas de complejidad y pureza. | Mantener | Bajo | CONFIRMADO |
| **FEAT-006** | Generación de informes técnicos en PDF (Audit, Technical) | PDF / Chat | PDF Bloque 9, Chat Sec. 5.3 | IMPLEMENTADO, NO VALIDADO | `apkg/exporters/pdf_report_exporter.py`, `pdf_advanced_metrics.py` | Requiere validar presencia de `reportlab` en entorno de ejecución. | Validar entorno de ejecución | Medio | CORROBORADO |
| **FEAT-007** | Análisis de complejidad ciclomática y cognitiva por método | DOCX / SemExp | DOCX Cap. 2 (RF5), `SEMANTIC_EXPANSION_COMPLETED.md` | IMPLEMENTADO Y VALIDADO | `apkg/analyzer/method_complexity_analyzer.py` | Validado en commit de preservación `374061e`. | Mantener | Bajo | CONFIRMADO |
| **FEAT-008** | Call Graph extractor a nivel método | DOCX / SemExp | DOCX Cap. 2 (RF5), ADR 15 | IMPLEMENTADO Y VALIDADO | `apkg/analyzer/call_graph_extractor.py`, `apkg/analyzer/call_graph_builder.py` | Integrado en pipeline y metamodelo. | Mantener | Bajo | CONFIRMADO |
| **FEAT-009** | Métricas de cohesión de clases (LCOM4, TCC, LCC) | DOCX / SemExp | DOCX Cap. 2 (RF5), `SEMANTIC_EXPANSION_COMPLETED.md` | IMPLEMENTADO Y VALIDADO | `apkg/metrics/cohesion_calculator.py`, `test_integration.py` | Probado con éxito en `test_integration.py`. | Mantener | Bajo | CONFIRMADO |
| **FEAT-010** | Métricas de acoplamiento (Fan-in, Fan-out, Instabilidad de Martin) | DOCX / SemExp | DOCX Cap. 2 (RF5), `SEMANTIC_EXPANSION_COMPLETED.md` | IMPLEMENTADO Y VALIDADO | `apkg/metrics/coupling_calculator.py`, `test_integration.py` | Probado con éxito en `test_integration.py`. | Mantener | Bajo | CONFIRMADO |
| **FEAT-011** | Detección de efectos secundarios y pureza funcional | SemExp | `SEMANTIC_EXPANSION_COMPLETED.md` | IMPLEMENTADO Y VALIDADO | `apkg/semantic/side_effects_detector.py` | Clasifica pure, read_only, mutating, io_heavy. | Mantener | Bajo | CONFIRMADO |
| **FEAT-012** | Inferencia de responsabilidades y patrones arquitectónicos | DOCX / SemExp | DOCX Cap. 14, `SEMANTIC_EXPANSION_COMPLETED.md` | IMPLEMENTADO Y VALIDADO | `apkg/semantic/responsibility_inferrer.py`, `description_generator.py` | Detecta patrones MVC, Service, Repository, DTO. | Mantener | Bajo | CONFIRMADO |
| **FEAT-013** | Trazado de secuencias y flujos de peticiones (Request Tracer) | DOCX / SemExp | DOCX Cap. 15, `apkg/flows/` | IMPLEMENTADO Y VALIDADO | `apkg/flows/request_tracer.py`, `sequence_analyzer.py` | Genera diagramas de secuencia Mermaid. | Mantener | Bajo | CONFIRMADO |
| **FEAT-014** | Vistas de arquitectura C4 (Context, Container, Component, Dependency, Flow) | DOCX / apkg-proj | DOCX Cap. 17, `apkg-project/context_view.py` | AUSENTE | Pendiente en `apkg/architecture_views/` | Existe en `apkg-project`, falta integrar en repo. | **Integrar código de `apkg-project`** | Medio | CORROBORADO |
| **FEAT-015** | Persistencia de Workspace en SQLite y comparación histórica | Chat / apkg-proj | Chat Sec. 5.7, `apkg-project/database.py` | AUSENTE | Pendiente en `apkg/workspace/` | Existe en `apkg-project`, falta integrar en repo. | **Integrar código de `apkg-project`** | Medio | CORROBORADO |
| **FEAT-016** | Capa unificada de Caché (AST, Grafo, Insights) | DOCX / apkg-proj | DOCX Cap. 19, `apkg-project/cache_manager.py` | AUSENTE | Pendiente en `apkg/cache/` | Existe en `apkg-project`, falta integrar en repo. | **Integrar código de `apkg-project`** | Medio | CORROBORADO |
| **FEAT-017** | Git Intelligence (Churn, Hotspots, Git Compare) | Chat / apkg-proj | Chat Sec. 5.7, `apkg-project/git_compare.py` | AUSENTE | Pendiente en `apkg/git/` | Existe en `apkg-project`, falta integrar en repo. | **Integrar código de `apkg-project`** | Medio | CORROBORADO |
| **FEAT-018** | Detección de comunidades y clusters de grafo (Louvain / NetworkX) | SemExp / apkg-proj | `apkg-project/community_detection.py` | AUSENTE | Pendiente en `apkg/graph/` | Existe en `apkg-project`, falta integrar en repo. | **Integrar código de `apkg-project`** | Bajo | CORROBORADO |
| **FEAT-019** | Motor de reglas arquitectónicas y code smells (Architecture Doctor v2) | DOCX / apkg-proj | DOCX Cap. 16, `apkg-project/architecture_doctor_v2.py` | AUSENTE | Pendiente en `apkg/rules/` | Existe en `apkg-project`, falta integrar en repo. | **Integrar código de `apkg-project`** | Medio | CORROBORADO |
| **FEAT-020** | Servidor API local FastAPI / WebSockets | Chat / apkg-proj | Chat Sec. 5.5, `apkg-project/app.py` | AUSENTE | Pendiente en `apkg/server/` | Existe en `apkg-project`, falta integrar en repo. | **Integrar código de `apkg-project`** | Medio | CORROBORADO |
| **FEAT-021** | Frontend Dashboard UI enriquecido con vistas Tabler y métricas | Chat / dashboard-ui | Chat Sec. 5.3, `dashboard-ui/src/` | IMPLEMENTADO Y VALIDADO | `dashboard-ui/src/components/`, `Layout.jsx` | Base visual moderna integrada en commit `374061e`. | Mantener | Bajo | CONFIRMADO |
| **FEAT-022** | Visualizador interactivo de grafos Cytoscape en Frontend | Chat / apkg-proj | Chat Sec. 5.7, `apkg-project/CytoscapeGraph.tsx` | AUSENTE | Pendiente en `dashboard-ui/src/components/charts/` | Existe en `apkg-project`, falta incorporar a UI. | **Integrar en dashboard-ui** | Medio | CORROBORADO |
| **FEAT-023** | Vistas de Frontend (ArchitectureView, AIInsightsView, CompareView) | Chat / apkg-proj | Chat Sec. 5.7, `apkg-project/*.tsx` | AUSENTE | Pendiente en `dashboard-ui/src/views/` | Existen en `apkg-project`, falta incorporar a UI. | **Integrar en dashboard-ui** | Medio | CORROBORADO |
| **FEAT-024** | Streamlit UI | Repo v1.1.0 | `pyproject.toml` | OBSOLETO | Código heredado no utilizado | Reemplazado oficialmente por React SPA en V2. | Retirar dependencia | Bajo | CONFIRMADO |

---

## 2. Reglas de Preservación Aplicadas en la Reconciliación

1. **No sobreescritura ciega**: Los módulos ya consolidados y verificados en `apkg/` (como `call_graph_extractor.py`, `enricher.py`, `method_complexity_analyzer.py`) no se sustituyen por variantes aplanadas del ZIP.
2. **Integración modular**: Los módulos ausentes de la evolución V2 (`c4_views`, `workspace`, `cache`, `git`, `rules`, `server`) se integran en paquetes desacoplados bajo `apkg/`.
3. **Validación continua**: Cada grupo de integración se somete a validación sintáctica y de imports antes de generar commits atómicos.
