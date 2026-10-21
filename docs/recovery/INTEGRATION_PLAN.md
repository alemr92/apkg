# PLAN DE INTEGRACIÓN PRIORIZADO (FASE 6)

**Fecha**: 2026-10-21  
**Auditor / Arquitecto**: Antigravity  
**Estrategia**: Integración progresiva, atómica y validada por pruebas.  

---

## 1. Tareas Prioritarias

### P0 — Integridad y Recuperación (Crítico)

| Tarea ID | Requisito Asociado | Archivos Afectados | Justificación | Dependencias | Riesgo | Criterio de Aceptación | Estado |
|---|---|---|---|---|---|---|---|
| **TASK-001** | Preservación | 71 archivos en raíz, `apkg/`, `dashboard-ui/` | Congelar estado histórico recuperado previo a cualquier modificación | Ninguna | Alto | Commit `374061e` creado y verificado | **COMPLETADO** |
| **TASK-002** | Seguridad y Fuentes | `documento.docx`, `documento.pdf` | Aislamiento y resguardo de documentos históricos en `docs/historical/` | TASK-001 | Bajo | Documentos resguardados en directorio de documentación | **COMPLETADO** |
| **TASK-003** | Configuración | `pyproject.toml` | Retirar Streamlit (obsoleto según ADRs y Chat) e incorporar dependencias V2 (FastAPI, NetworkX, Uvicorn) | TASK-001 | Bajo | `pyproject.toml` actualizado y válido | **PENDIENTE** |

### P1 — Requisitos Funcionales Esenciales del Backend

| Tarea ID | Requisito Asociado | Módulo / Archivos | Justificación | Dependencias | Riesgo | Criterio de Aceptación | Estado |
|---|---|---|---|---|---|---|---|
| **TASK-101** | REQ-014 (C4 Views) | `apkg/architecture_views/` (`base.py`, `context_view.py`, `container_view.py`, `component_view.py`, `dependency_view.py`, `flow_view.py`) | Soporte para modelos y diagramas arquitectónicos C4 oficiales | TASK-001 | Medio | Imports limpios, instanciación válida de vistas | **EN PROGRESO** |
| **TASK-102** | REQ-015 (Workspace DB) | `apkg/workspace/` (`database.py`, `manager.py`, `projects.py`, `analysis.py`, `ai.py`) | Persistencia de análisis en SQLite y comparación temporal | TASK-001 | Medio | Creación de esquemas SQLite sin errores | **EN PROGRESO** |
| **TASK-103** | REQ-019 (Caché Unificada) | `apkg/cache/` (`cache_manager.py`, `graph_cache.py`, `insights_cache.py`, `file_hasher.py`) | Aceleración de análisis incremental y persistencia de AST | TASK-001 | Medio | Funciones de invalidación y hashing operativas | **EN PROGRESO** |
| **TASK-104** | REQ-017 (Git Intelligence) | `apkg/git/` (`git_info.py`, `git_compare.py`, `git_hotspots.py`, `git_routes.py`) | Análisis de churn, cambios entre commits y puntos críticos | TASK-001 | Bajo | Extracción de metadatos de git funcional | **EN PROGRESO** |
| **TASK-105** | REQ-019 (Rules & Smells) | `apkg/rules/` (`architecture_doctor_v2.py`, `smell_detector.py`, `smell_engine.py`) | Detección de code smells arquitectónicos y recomendaciones | TASK-001 | Bajo | Detección de God Classes y ciclos operativa | **EN PROGRESO** |
| **TASK-106** | REQ-018 (Graph Communities) | `apkg/graph/` (`community_detection.py`, `graph_engine.py`) | Agrupamiento de componentes mediante algoritmos de grafos | TASK-001 | Bajo | Detección de comunidades con NetworkX funcional | **EN PROGRESO** |
| **TASK-107** | REQ-023 (FastAPI Server) | `apkg/server/` (`app.py`, `main.py`, `items.py`) | Servidor desacoplado para alimentar el Dashboard React y Electron | TASK-102 | Medio | Endpoint `/health` y routers montados | **EN PROGRESO** |

### P2 — Integración de Frontend y Suite de Calidad

| Tarea ID | Requisito Asociado | Módulo / Archivos | Justificación | Dependencias | Riesgo | Criterio de Aceptación | Estado |
|---|---|---|---|---|---|---|---|
| **TASK-201** | REQ-021, REQ-022 | `dashboard-ui/src/views/`, `components/charts/CytoscapeGraph.tsx` | Visualización de arquitectura, grafos Cytoscape y vistas V2 | P1 | Medio | Componentes incorporados en estructura UI | **PENDIENTE** |
| **TASK-202** | TST-001..010 | `tests/` (incorporar tests recuperados de `apkg-project`) | Garantizar cobertura de regresión para todos los módulos integrados | P1 | Bajo | Tests cargados en suite estándar | **PENDIENTE** |
| **TASK-203** | Calidad Integral | Batería completa de pruebas de backend | Validar que el pipeline, analyzers y exporters pasan | TASK-202 | Medio | Reporte de tests documentado en `TEST_REPORT.md` | **PENDIENTE** |

### P3 — Empaquetado y Automatización Futura

| Tarea ID | Requisito Asociado | Módulo / Archivos | Justificación | Dependencias | Riesgo | Criterio de Aceptación | Estado |
|---|---|---|---|---|---|---|---|
| **TASK-301** | Desktop Electron | `electron/`, packaging | Despliegue de aplicación de escritorio | P2 | Medio | Configuración documentada en reporte final | **ROADMAP** |
