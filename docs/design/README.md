# Índice de documentación de diseño y arquitectura (`docs/design`)

**Estado:** Activo
**Última revisión:** 6 de diciembre de 2026

| Documento | Propósito | Estado | Propietario |
| --- | --- | --- | --- |
| [`02_DESIGN_SYSTEM.md`](./02_DESIGN_SYSTEM.md) | Sistema visual, tokens OKLCH, tipografía y componentes base | Activo | Frontend / UX |
| [`14_MODEL_AND_API_CONTRACT.md`](./14_MODEL_AND_API_CONTRACT.md) | Contrato de datos del modelo de análisis y API HTTP | Activo | Backend / Contrato |
| [`model.schema.json`](./model.schema.json) | JSON Schema v1.0 publicado del modelo (generado con `scripts/export_model_schema.py`) | Activo | Backend / Contrato |
| [`17_REFERENCE_REPO_ROADMAP.md`](./17_REFERENCE_REPO_ROADMAP.md) | Decisiones de arquitectura y lista anti-repetición | Activo | Arquitectura |
| [`18_ANALYZER_EVALUATION.md`](./18_ANALYZER_EVALUATION.md) | Evaluación técnica de parsers y analizadores opcionales | Activo | Motor de análisis |
| [`22_HONEST_LIMITS.md`](./22_HONEST_LIMITS.md) | Qué no hace APKG, modelo de amenazas y límites locales | Activo | Producto / Veracidad |
| [`23_BACKLOG_INTEGRATION_STATUS.md`](./23_BACKLOG_INTEGRATION_STATUS.md) | Auditoría de integración del backlog 21 y trabajo pendiente real | Activo | Producto / Ingeniería |
| [`24_NEXT_MOVES_ROADMAP.md`](./24_NEXT_MOVES_ROADMAP.md) | Cola única de próximos movimientos por workstream, ola y criterio de aceptación | Activo | Producto / Ingeniería |
| [`25_TECH_EVOLUTION_STUDY.md`](./25_TECH_EVOLUTION_STUDY.md) | Estudio de evolución tecnológica (Rust sí/no) con mediciones y decisión | Activo | Arquitectura |
| [`26_JOBS_TO_BE_DONE.md`](./26_JOBS_TO_BE_DONE.md) | Cinco jobs-to-be-done mapeados a rutas reales, con métricas y huecos | Activo | Producto |
| [`27_INCIDENT_RUNBOOK.md`](./27_INCIDENT_RUNBOOK.md) | Runbook operativo: locks, crashes, migraciones, backup/restore, rotación de clave | Activo | Operación |
| [`28_PIPELINE_ARCHITECTURE.md`](./28_PIPELINE_ARCHITECTURE.md) | Arquitectura del motor: etapas del pipeline, invariantes y puntos de fallo | Activo | Arquitectura |
| [`29_THREAT_MODEL.md`](./29_THREAT_MODEL.md) | Modelo de amenazas STRIDE por superficie con controles reales y riesgos residuales | Activo | Seguridad |

## Notas de mantenimiento

- El contenido histórico del backlog `21_PROJECT_WIDE_EVOLUTION_BACKLOG.md` se conserva en git (`git show 7cc15ebe:docs/design/21_PROJECT_WIDE_EVOLUTION_BACKLOG.md`); su estado verificable vive en el documento 23 y su continuidad en el 24.
- Los documentos 19 y 20 se retiraron por estar superados por el 23 y por la implementación real.
- `scripts/check_docs_claims.py` verifica que los enlaces de este índice y las rutas citadas existan.
