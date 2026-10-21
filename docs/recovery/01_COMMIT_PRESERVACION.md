# REGISTRO DEL COMMIT DE PRESERVACIÓN (FASE 1)

**Fecha**: 2026-10-21  
**Auditor / Arquitecto**: Antigravity  
**Repositorio**: `C:/dev/apkg`  
**Rama activa**: `master`  
**Hash del commit de preservación**: `374061e` (`374061eb24b893876e651239c09d57aee9058b88`)  
**Mensaje del commit**: `chore(recovery): preserve recovered APKG working state`  

---

## 1. Resumen Ejecutivo del Commit de Preservación

Se ha auditado sistemáticamente el árbol de trabajo recuperado con sus 321 archivos pendientes y se ha generado un commit de preservación atómico y seguro para congelar el estado histórico previo al análisis de fuentes externas.

- **Archivos comprometidos en el commit**: 71 archivos
- **Líneas añadidas**: +56,008
- **Líneas eliminadas / sustituidas**: -23,967
- **Historial previo**: Preservado intacto (`91bc703 feat: v1.2.0`, `725b6a9`, `7cf1582`, `66766ee tag APKG-V1.1.0`, etc.)

---

## 2. Contenido Preservado por Categoría

### 2.1. Núcleo Backend APKG (19 archivos en `apkg/`)
- **Semantic Expansion & Side Effects**:
  - `apkg/semantic/side_effects_detector.py`: Detección de mutaciones de estado, operaciones DB, red, archivo y logging.
  - `apkg/semantic/description_generator.py`: Generación automática de descripciones y responsabilidades arquitectónicas.
  - `apkg/semantic/responsibility_inferrer.py`: Inferencia de patrones arquitectónicos y responsabilidades de clases.
  - `apkg/semantic/__init__.py`
- **Métricas Avanzadas de Grafo y Arquitectura**:
  - `apkg/metrics/cohesion_calculator.py`: Cálculo de métricas LCOM4, TCC, LCC.
  - `apkg/metrics/coupling_calculator.py`: Fan-in, Fan-out, Instabilidad y distancia a la secuencia principal.
  - `apkg/metrics/__init__.py`
- **Análisis de Flujos y Secuencias**:
  - `apkg/flows/request_tracer.py`: Trazabilidad end-to-end de peticiones HTTP.
  - `apkg/flows/sequence_analyzer.py`: Generación de diagramas de secuencia e interacciones.
  - `apkg/flows/__init__.py`
- **Extracción de Grafos de Llamadas**:
  - `apkg/analyzer/call_graph_extractor.py` (mejorado)
  - `apkg/graph/call_graph_extractor.py` (módulo de grafo desacoplado)
- **Integración en Modelado y Pipeline**:
  - `apkg/enrichment/enricher.py`: Enriquecimiento de entidades con métricas de cohesión, acoplamiento y centralidad.
  - `apkg/parsers/java_parser.py`: Extracción de complejidad ciclomática, cognitiva, pureza funcional y efectos secundarios.
  - `apkg/model/model_builder.py`: Soporte de grafos de llamadas a nivel método en el metamodelo.
  - `apkg/pipeline/pipeline.py`: Pipeline actualizado para ejecutar el enriquecimiento semántico.
- **Exportadores**:
  - `apkg/exporters/pdf_advanced_metrics.py`: Generación de tablas y gráficos de métricas en PDF.
  - `apkg/exporters/pdf_report_exporter.py`: Incorporación de métricas arquitectónicas al informe PDF.
  - `apkg/exporters/markdown_exporter.py`: Exportación markdown con detalle de pureza y métricas de métodos.

### 2.2. Frontend React / Dashboard UI (21 archivos en `dashboard-ui/`)
- **Paneles y Componentes Modernos**:
  - `dashboard-ui/src/components/AdvancedMetricsPanel.jsx`: Visualización de LCOM4, fan-in/fan-out, instabilidad.
  - `dashboard-ui/src/components/ModernHero.jsx`: Portada y métricas clave de salud arquitectónica.
  - `dashboard-ui/src/components/PerformanceHintsPanel.jsx`: Recomendaciones de rendimiento y optimización.
  - `dashboard-ui/src/components/SequenceDiagramsPanel.jsx`: Visualización de diagramas de secuencia Mermaid.
- **Librería de Componentes UI (`dashboard-ui/src/components/ui/`)**:
  - `KPICard.jsx`, `FocusMode.jsx`, `CopyButton.jsx`, `LoadingStates.jsx`, `Modal.jsx`, `ModernHeader.jsx`, `ModernSidebar.jsx`, `ModernTable.jsx`, `index.js`.
- **Diseño, Estado y Modelos**:
  - `dashboard-ui/src/lib/designTokens.js`: Tokens de diseño, tipografía y paleta de colores.
  - `dashboard-ui/src/state/dashboardStore.js`: Store Zustand actualizado.
  - `dashboard-ui/src/styles.css` & `dashboard-ui/tailwind.config.js`: Estilos y configuración tailwind.
  - `dashboard-ui/src/App.jsx` & `dashboard-ui/src/components/Layout.jsx`: Ensamblado de vistas y navegación.
  - `dashboard-ui/src/generated/apkg-model.js` & `apkg-summary.js`: Dataset y resumen de modelo para dashboard.

### 2.3. Documentación Histórica de Semantic Expansion (3 archivos)
- `SEMANTIC_EXPANSION_COMPLETED.md`: Detalle exhaustivo de la implementación completada el 27 de mayo de 2026.
- `SEMANTIC_EXPANSION_PROGRESS.md`: Seguimiento paso a paso del desarrollo.
- `SEMANTIC_EXPANSION_SUMMARY.md`: Resumen ejecutivo de la prioridad 4.

### 2.4. Batería de Pruebas y Scripts de Verificación (27 archivos en raíz)
- Scripts de prueba e integración: `test_integration.py`, `final_validation.py`, `verify_metrics.py`, `verify_rest_metrics.py`, `test_simple.py`, `test_no_cache.py`, `test_rest_analysis.py`, `test_debug.py`, `test-advanced-metrics.ps1`.
- Scripts de validación y chequeo: `check_affected_entities.py`, `check_enrichment.py`, `check_methods.py`, `check_recommendations.py`, `check_structure.py`, `count_pages.py`, `list_pdfs.py`, `quick_check.py`, `simple_check.py`, `summary_pdfs.py`, `verify_insight_engine.py`, `generate_pdf_manual.py`, `integrate_semantic_expansion.py`.
- Scripts de depuración: `debug_admin.py`, `debug_classification.py`, `debug_controller_name.py`, `debug_endpoints.py`, `debug_smells.py`.

### 2.5. Documentación de Auditoría Inicial (1 archivo)
- `docs/recovery/00_ESTADO_INICIAL.md`: Estado del entorno y comandos de inicio.

---

## 3. Inventario y Justificación de Exclusiones (250 archivos)

De los 321 archivos pendientes detectados originalmente, se justificaron las siguientes exclusiones para evitar la polución del repositorio y preservar la integridad de los datos:

| Categoría | Archivos | Justificación Técnica de Exclusión |
|---|---|---|
| **Caché interna de Vite** | 196 archivos en `dashboard-ui/node_modules/.vite/deps/` | Artefactos temporales y precompilados de dependencias npm generados dinámicamente por Vite. No deben pertenecer al historial Git. Permanecen disponibles en disco. |
| **Salidas de tests borradas ("AD")** | 29 archivos (`temp-pdf-output/`: 11, `test-metrics-output/`: 17, `test-rest-output/`: 1) | Archivos temporales generados en corridas de prueba anteriores que ya habían sido eliminados del disco pero permanecían huérfanos en el índice de Git como "Added". Descartados del índice para reflejar el estado real. |
| **Artefactos de prueba generados** | 22 archivos en `output-final/` | Directorio de salida generado por la corrida del pipeline (reportes PDF, HTML y análisis JSON). Se conservan en disco como evidencia de ejecución, excluidos del commit de código fuente. |
| **Logs de ejecución en raíz** | 2 archivos (`analysis-output.txt`, `debug_output.txt`) | Archivos de texto plano con stdout de corridas previas. Conservados en disco para consulta forense. |
| **Documentos fuente de especificación** | 2 archivos (`documento.docx`, `documento.pdf`) | Fuentes documentales de entrada históricas. Se mantienen intactos en el espacio de trabajo para su análisis exhaustivo en la FASE 2, sin mezclar código con especificación bruta. |
| **Total Excluidos** | **250 archivos** | **Auditados, justificados y aislados sin pérdida de datos.** |

---

## 4. Estado de Seguridad y Detección de Secretos

- Se realizó un escaneo automatizado con expresiones regulares para claves API, tokens privados, cadenas de conexión, certificados `.pem`/`.key` y contraseñas.
- **Resultado**: 0 secretos detectados en los archivos comprometidos.
- No se han subido valores sensibles ni variables `.env` reales.

---

## 5. Verificación Git Post-Commit

- `git log -1 --oneline`: `374061e chore(recovery): preserve recovered APKG working state`
- `git status --short`:
  ```
  ?? analysis-output.txt
  ?? dashboard-ui/node_modules/.vite/
  ?? debug_output.txt
  ?? documento.docx
  ?? documento.pdf
  ?? output-final/
  ```
- No se ha realizado ninguna operación `git push` a remotos (en estricto cumplimiento de las directrices).
- El punto de recuperación es sólido, reproducible y apto para iniciar el análisis comparativo con las fuentes históricas.
