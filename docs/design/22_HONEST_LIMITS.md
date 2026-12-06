# 22 · Límites honestos de APKG

**Principio rector:** *Datos reales o nada.* Si APKG no puede medir un hecho con evidencia trazable en el código fuente, el repositorio Git o la base local, no lo inventa ni lo rellena con estimaciones plausibles.

---

## 1. Qué no hace APKG (y por qué)

| Área | Límite actual | Motivo y comportamiento honesto |
| --- | --- | --- |
| **Lenguajes soportados** | Solo Java, Python, TypeScript y JavaScript están soportados de forma nativa | Otros lenguajes (C#, Go, Kotlin) no se simulan; se declaran fuera de cobertura hasta tener parser y fixtures medidos. |
| **Reglas en vista estructural** | Cuando no hay archivo fuente accesible, `EntityDetailsPanel` muestra *Structural Preview* | Toda regla sintética lleva prefijo `apkg:` (`apkg:preview`). Nunca se muestran reglas `java:S...` ni código real fabricado. |
| **Modo estático / muestra** | En builds estáticos sin API local, la app es de solo lectura | `StaticModeBanner` permanece visible en todas las rutas y los datos embebidos nunca se mezclan con proyectos del workspace real. |
| **Analizadores opcionales** | Semgrep, PyDriller, Lizard, WeasyPrint, PostgreSQL y Cargo/Rust pueden no estar instalados | `GET /api/capabilities` informa exactamente qué está disponible; la UI muestra «no disponible» en lugar de simular resultados. |
| **Integraciones externas** | Jira y Slack solo almacenan credenciales locales si se configuran | No hay sincronización bidireccional ni entrega automática por SMTP/webhooks externos en el modo local-first. |
| **Modelo de despliegue** | Local-first mono-usuario | No hay multi-tenancy en la nube ni telemetría remota por defecto. |
| **Cancelación de jobs** | `pending` se cancela al instante; `running` responde `202` y se detiene en el siguiente checkpoint cooperativo | Los análisis comprueban un token entre etapas y por archivo; no se mata el hilo a la fuerza, así que una cancelación durante una etapa larga puede tardar hasta que esa etapa termina. |

---

## 2. Cómo verificar estos límites en ejecución

- Capacidades reales del servidor: `GET /api/capabilities`
- Contrato completo de API: `python -m pytest tests/test_openapi_types.py tests/test_api_contract.py -q`
- Veracidad de vista estructural: `node ./node_modules/vitest/vitest.mjs run src/components/panels/EntityDetailsPanel.test.tsx`
- Consistencia documental: `python scripts/check_docs_claims.py`

## Modelo operativo, amenazas y retención local (`BE-18`, `SEC-01`, `SEC-09`)

- **Local-first mono-usuario:** APKG está diseñado para ejecutarse en la estación del desarrollador (`127.0.0.1`). Exponer la API fuera de loopback requiere `APKG_API_TOKEN` y opcionalmente `APKG_ALLOWED_ROOTS`.
- **Activos protegidos:** repositorio analizado (solo lectura), base SQLite (`~/.apkg/projects.db`), clave local (`~/.apkg/.apkg.key`, `0600`) y secretos de integraciones cifrados en reposo (`enc:v1:`).
- **Limpieza y backup:** `apkg.server.hardening.export_workspace_backup()` genera copias con `SHA256SUMS`, y `cleanup_workspace_data(home, keep_db=False)` elimina datos locales bajo demanda.
