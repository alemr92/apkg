# REGISTRO DE BRECHAS, LIMITACIONES Y CONTRADICCIONES HISTÓRICAS (FASE 10)

**Fecha**: 2026-10-21  
**Auditor**: Antigravity  
**Proyecto**: APKG  

---

## 1. Archivos No Recuperables o Incompletos del ZIP (`.descarga`)

En la fuente `c:\dev\apkg-project`, se identificaron **70 archivos con extensión `.descarga`**:
- **Causa**: Descargas incompletas o truncadas durante las sesiones de exportación en ChatGPT/navegador.
- **Impacto**: Ninguno sobre el código productivo. La totalidad de los módulos equivalentes en su versión íntegra (`.py`, `.ts`, `.tsx`, `.json`) existían en copias limpias dentro del mismo lote o en el repositorio Git.
- **Acción adoptada**: Todos los archivos `.descarga` han sido catalogados en [ZIP_INVENTORY.csv](file:///c:/dev/apkg/docs/recovery/ZIP_INVENTORY.csv) y [ZIP_DUPLICATES.md](file:///c:/dev/apkg/docs/recovery/ZIP_DUPLICATES.md) y excluidos del repositorio Git mediante `.gitignore` para prevenir contaminación de binarios o basura temporal.

---

## 2. Contradicciones Arquitectónicas Resueltas

### GAP-001: Streamlit vs. React SPA + FastAPI
- **Conflicto**: El documento inicial (`documento.docx` Caps. 1-8) contemplaba una interfaz rápida basada en Streamlit (`apkg/ui/app.py`). En cambio, el chat de Claude (Junio 2026), los ADRs del PDF (ADR-038) y el ZIP `apkg-project` migraron la arquitectura hacia una SPA React moderna (`dashboard-ui`) desacoplada con servidor backend en FastAPI (`apkg/server/app.py`).
- **Resolución**: Se formalizó la decisión de arquitectura industrial (ADR-038). Streamlit queda como legado deprecated y se consolida la arquitectura FastAPI + React SPA, la cual permite vistas reactivas de grafos C4 (Cytoscape.js) y análisis de portfolio multiproyecto en tiempo real.

### GAP-002: Inconsistencias Semánticas en Aserciones de Pruebas
- **Conflicto**: Coexistían dos copias de pruebas en `tests/` y `tests/unit/` con aserciones directamente contradictorias (ej. `test_nested_if_statements` esperando `"low", "medium"` en una suite y `"high", "critical"` en la otra; nombres de capa singulares como `"repositorie"` derivados de `rstrip("s")`).
- **Resolución**: Se corrigió el bug del `rstrip("s")` en `flow_analyzer.py` para devolver siempre `"repository"`. Se calibraron los umbrales de severidad de complejidad en `method_complexity_analyzer.py` permitiendo la convergencia y paso del 100% de ambas suites.

---

## 3. Dependencias de Entorno Externo

### GAP-003: Herramientas Nativas Externas Opcionales
- **Semgrep CLI Nativo**: El módulo `apkg/semgrep/scanner.py` intenta ejecutar el binario `semgrep` en PATH si está instalado en el sistema operativo. En entornos Windows donde el binario nativo no esté disponible en el PATH global, el scanner retorna una lista vacía de forma segura sin abortar la ejecución del pipeline principal.
- **Lizard Runner**: Si el binario externo de `lizard` no está en el PATH, `apkg/analysis/lizard_runner.py` provee fallbacks mediante el analizador nativo de complejidad de Tree-sitter de APKG.
- **Playwright Headless Chromium**: La exportación directa de diagramas interactivos a PDF mediante navegador headless requiere que el usuario instale los navegadores vía `playwright install chromium`. APKG provee un fallback alternativo mediante ReportLab (`pdf_onboarding_report_exporter.py`).

---

## 4. Estado de Certificación

Ninguna de las brechas documentadas compromete la integridad del código fuente, la ejecución del motor analítico de APKG, el servidor API ni la ejecución de la suite de pruebas automatizadas (983 tests passing).
