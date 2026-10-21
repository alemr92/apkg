# MATRIZ DE EVIDENCIA DE FUENTES HISTÓRICAS (FASE 2)

**Fecha**: 2026-10-21  
**Auditor**: Antigravity  
**Fuentes analizadas**:
1. `documento.docx`: Libro maestro de especificación (25 capítulos completos).
2. `documento.pdf`: Documento técnico consolidado con los 40 ADRs y arquitectura industrial.
3. `chat_export.md` / Enlace Claude: Historial cronológico completo de la evolución real del proyecto (Mayo - Junio 2026).
4. `apkg-project`: Repositorio plano con implementaciones avanzadas (V2.1 - V2.6).
5. Repositorio APKG local (Commit de preservación `374061e`).

---

## 1. Criterios de Evaluación y Estados de Confianza

- **CONFIRMADO**: Evidencia directa y formalizada en la documentación o código aprobado.
- **CORROBORADO**: Múltiples fuentes independientes coinciden en el requisito y su diseño.
- **INFERIDO**: Reconstrucción coherente a partir de indicios de código e imports, sin confirmación documental explícita.
- **CONTRADICTORIO**: Discrepancia identificada entre fuentes (p. ej., persistencia Streamlit vs React/FastAPI).
- **DESCONOCIDO**: Requisito mencionado sin especificación suficiente.

---

## 2. Matriz de Requisitos y Trazabilidad

| ID | Tipo | Descripción | Fuente Principal | Evidencia Exacta | Estado de Confianza | Estado en Código Actual | Acción Requerida |
|---|---|---|---|---|---|---|---|
| **REQ-001** | Funcional | Escaneo determinista de proyectos Java / Maven / Gradle | DOCX / PDF | DOCX Cap. 2 (RF1, RF2), ADR 01 | CORROBORADO | Implementado (`apkg/scanner/`) | Validar en pruebas |
| **REQ-002** | Funcional | Parsing híbrido con Tree-sitter y Regex fallback | DOCX / PDF | DOCX Cap. 13, ADR 04, ADR 31 | CORROBORADO | Implementado (`apkg/parsers/java_parser.py`) | Validar en pruebas |
| **REQ-003** | Funcional | Extracción de endpoints REST Spring (Get, Post, Put, Delete) | DOCX / PDF | DOCX Cap. 2 (RF5), PDF Bloque 3 | CONFIRMADO | Implementado (`apkg/parsers/java_parser.py`) | Validar en pruebas |
| **REQ-004** | Funcional | Construcción de Knowledge Model canónico JSON | DOCX / PDF | DOCX Cap. 4, ADR 02, ADR 35 | CONFIRMADO | Implementado (`apkg/model/model_builder.py`) | Validar en pruebas |
| **REQ-005** | Funcional | Exportación a Markdown de arquitectura y endpoints | DOCX / Chat | DOCX Cap. 2 (RF7), Chat Sec. 5.2 | CONFIRMADO | Implementado (`apkg/exporters/markdown_exporter.py`) | Validar en pruebas |
| **REQ-006** | Funcional | Generación de reportes PDF técnicos (Audit, Onboarding, Technical) | PDF / Chat | PDF Bloque 9, Chat Sec. 5.3 | CORROBORADO | Implementado (`apkg/exporters/pdf_report_exporter.py`) | Validar con ReportLab |
| **REQ-007** | Funcional | Análisis de complejidad ciclomática y cognitiva por método | DOCX / Semantic Exp | DOCX Cap. 2 (RF5), `SEMANTIC_EXPANSION_COMPLETED.md` | CONFIRMADO | Implementado (`apkg/analyzer/method_complexity_analyzer.py`) | Validado en commit `374061e` |
| **REQ-008** | Funcional | Extracción de grafos de llamadas (Call Graph) entre métodos | DOCX / Semantic Exp | DOCX Cap. 2 (RF5), ADR 15 | CONFIRMADO | Implementado (`apkg/analyzer/call_graph_extractor.py`) | Validado en commit `374061e` |
| **REQ-009** | Funcional | Métricas de cohesión de clases (LCOM4, TCC, LCC) | DOCX / Semantic Exp | DOCX Cap. 2 (RF5), `SEMANTIC_EXPANSION_COMPLETED.md` | CONFIRMADO | Implementado (`apkg/metrics/cohesion_calculator.py`) | Validado en commit `374061e` |
| **REQ-010** | Funcional | Métricas de acoplamiento (Fan-in, Fan-out, Instabilidad, Distance from Main) | DOCX / Semantic Exp | DOCX Cap. 2 (RF5), `SEMANTIC_EXPANSION_COMPLETED.md` | CONFIRMADO | Implementado (`apkg/metrics/coupling_calculator.py`) | Validado en commit `374061e` |
| **REQ-011** | Funcional | Detección de efectos secundarios y niveles de pureza funcional | Semantic Exp | `SEMANTIC_EXPANSION_COMPLETED.md` (Prioridad 4) | CONFIRMADO | Implementado (`apkg/semantic/side_effects_detector.py`) | Validado en commit `374061e` |
| **REQ-012** | Funcional | Inferencia heurística de responsabilidades y patrones arquitectónicos | DOCX / Semantic Exp | DOCX Cap. 14, `SEMANTIC_EXPANSION_COMPLETED.md` | CONFIRMADO | Implementado (`apkg/semantic/responsibility_inferrer.py`) | Validado en commit `374061e` |
| **REQ-013** | Funcional | Trazado de flujo de peticiones y diagramas de secuencia | DOCX / Semantic Exp | DOCX Cap. 15, `apkg/flows/` | CONFIRMADO | Implementado (`apkg/flows/request_tracer.py`) | Validado en commit `374061e` |
| **REQ-014** | Funcional | Vistas arquitectónicas C4 (Context, Container, Component, Dependency) | DOCX / apkg-project | DOCX Cap. 17, `apkg-project/context_view.py` | CORROBORADO | Presente en `apkg-project` | **Integrar en `apkg/architecture_views/`** |
| **REQ-015** | Funcional | Persistencia de Workspace en SQLite y comparación histórica | Chat / apkg-project | Chat Sec. 5.7, `apkg-project/database.py` | CORROBORADO | Presente en `apkg-project` | **Integrar en `apkg/workspace/`** |
| **REQ-016** | Funcional | Asistente de IA y sugerencias contextuales de refactorización | Chat / apkg-project | Chat Sec. 5.6 (DebtDoctor), `apkg-project/ai.py` | CORROBORADO | Presente en `apkg-project` | **Integrar en `apkg/api/routes/ai.py`** |
| **REQ-017** | Funcional | Git Intelligence (Churn, Hotspots, Git Compare entre versiones) | Chat / apkg-project | Chat Sec. 5.7, `apkg-project/git_compare.py` | CORROBORADO | Presente en `apkg-project` | **Integrar en `apkg/git/`** |
| **REQ-018** | Funcional | Detección de comunidades y clusters arquitectónicos (NetworkX/Louvain) | Semantic Exp / apkg-proj | `apkg-project/community_detection.py` | CORROBORADO | Presente en `apkg-project` | **Integrar en `apkg/graph/`** |
| **REQ-019** | Funcional | Capa de Caché unificada para aceleración de análisis incremental | DOCX / apkg-project | DOCX Cap. 19, `apkg-project/cache_manager.py` | CORROBORADO | Presente en `apkg-project` | **Integrar en `apkg/cache/`** |
| **REQ-020** | UI | Dashboard React moderno con estética tipo Tabler / Glassmorphism | Chat / dashboard-ui | Chat Sec. 5.3, `dashboard-ui/src/` | CONFIRMADO | Implementado (`dashboard-ui/src/`) | Validar build y compatibilidad |
| **REQ-021** | UI | Visualizador de Grafos Interactivo (Cytoscape / Dagre) | Chat / apkg-project | Chat Sec. 5.7, `apkg-project/CytoscapeGraph.tsx` | CORROBORADO | Presente en `apkg-project` | **Integrar en `dashboard-ui/src/components/charts/`** |
| **REQ-022** | UI | Vistas avanzadas de Dashboard (ArchitectureView, AIInsightsView, CompareView) | Chat / apkg-project | Chat Sec. 5.7, `apkg-project/*.tsx` | CORROBORADO | Presente en `apkg-project` | **Integrar en `dashboard-ui/src/views/`** |
| **REQ-023** | Servidor | Servidor local FastAPI para comunicación desacoplada | Chat / apkg-project | Chat Sec. 5.5, `apkg-project/pyproject.toml` | CORROBORADO | Presente en `apkg-project` | **Integrar en `apkg/server/`** |
| **REQ-024** | Arquitectura | Sustitución de Streamlit por React SPA + FastAPI | Chat | Chat Sec. 5.4 (Problema 3) | CONFIRMADO | Resuelto en evolución V2.0+ | Retirar Streamlit de dependencias |
| **REQ-025** | Seguridad | Prohibición absoluta de ejecución de código analizado | DOCX / PDF | PDF Bloque 4, ADR 08 | CONFIRMADO | Cumplido por diseño (estático 100%) | Mantener regla |
| **REQ-026** | Calidad | Suite de Golden Tests y cobertura de regresión | DOCX / Repo | DOCX Cap. 8, `tests/` en repo | CONFIRMADO | Implementado en `tests/` | Ejecutar y verificar |

---

## 3. Resolución de Conflictos entre Fuentes

1. **Streamlit vs. React SPA**:
   - *Conflicto*: `pyproject.toml` en v1.1.0 incluía `streamlit`. Sin embargo, la conversación histórica de Claude (Sesión 5.4) descarta expresamente Streamlit ("dashboard dual y conflictivo") y acuerda migrar al 100% a React SPA + FastAPI.
   - *Resolución*: Se adopta la decisión posterior y consensuada: el frontend oficial es `dashboard-ui` (React/Vite). Se elimina la dependencia obsoleta de Streamlit.
2. **Ubicación de mkdocs.yml**:
   - *Conflicto*: El chat documenta que `mkdocs.yml` estaba erróneamente en `docs/`.
   - *Resolución*: En el repositorio actual se encuentra en la raíz, cumpliendo la corrección histórica.
3. **Persistencia**:
   - *Conflicto*: V1 no tenía persistencia (outputs sueltos sobrescritos). En V2.4+ se diseñó la persistencia mediante base de datos SQLite en `database.py`.
   - *Resolución*: Se integra el módulo de workspace con SQLite para permitir comparaciones de análisis y evolución sin romper el funcionamiento offline.
