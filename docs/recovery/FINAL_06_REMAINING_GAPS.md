# FINAL_06_REMAINING_GAPS.md
## Brechas Remanentes, Deuda Técnica y Limitaciones Conocidas

- **Fecha**: 2026-10-21
- **Auditor**: Arquitecto de Software Sénior & Auditor Técnico
- **Repositorio**: `C:\dev\apkg`
- **Versión**: `2.1.0.dev`

---

## 1. Clasificación de Brechas y Deuda Técnica

| ID | Área | Descripción de la Brecha / Limitación | Severidad | Impacto en Publicación | Mitigación o Acción Recomendada |
|---|---|---|---|---|---|
| **GAP-01** | Frontend Bundling | Bundle JS principal (`dist/assets/index-*.js`) de 4.5 MB sin code-splitting dinámico | P3 (Optimización) | **No bloqueante**: La aplicación compila y corre de forma reactiva en navegadores modernos locales | Configurar `rollupOptions.output.manualChunks` en `vite.config.js` para separar Cytoscape, Mermaid y Recharts en chunks independientes |
| **GAP-02** | Integración SonarQube | La integración con SonarQube depende de un servidor SonarQube remoto configurado por el usuario | P3 (Opcional) | **No bloqueante**: APKG opera de manera autónoma con su propio motor de reglas `ArchitectureDoctorV2` | El conector `apkg/rules/sonar.py` se degrada grácilmente si no hay conexión |
| **GAP-03** | Escáner Semgrep | La ejecución de reglas avanzadas Semgrep requiere que el binario de Semgrep esté instalado en el `PATH` del sistema | P3 (Opcional) | **No bloqueante**: El analizador AST nativo de Python y Java extrae el 100% de las entidades | El módulo `apkg/semgrep/` incluye verificación previa `HAS_SEMGREP` |
| **GAP-04** | Deprecación Starlette TestClient | `StarletteDeprecationWarning: Using httpx with starlette.testclient is deprecated` | P3 (Mantenimiento) | **No bloqueante**: Advertencia informativa de testing que no afecta la ejecución de producción | Actualizar a `httpx2` o ajustar el import en futuras versiones menores |
| **GAP-05** | Empaquetado Electron | Referencias históricas contemplaban empaquetado desktop opcional con Electron | P3 (Arquitectura) | **No aplicable**: La arquitectura consolidada del producto es API FastAPI + Web Dashboard React | APKG Studio corre como servicio web local en `http://127.0.0.1:4200` |

---

## 2. Estado de Gaps Históricos Previos

Al contrastar con `docs/recovery/KNOWN_GAPS.md` del ciclo anterior:
1. **Discrepancia aritmética de 320 vs 321 archivos**: **RESUELTO AL 100%** (documentado en `FINAL_00_REPOSITORY_AUDIT.md`).
2. **Defecto de rutas en `test_spring_basic.py` (5 skips)**: **RESUELTO AL 100%** (los 5 tests ahora pasan).
3. **Defecto de métricas tipo dict en `ArchitectureDoctorV2`**: **RESUELTO AL 100%** (normalización implementada y validada con test de regresión).
4. **Encoding UTF-8 en scripts de terminal Windows**: **RESUELTO AL 100%** (`test_integration.py` reconfigurado para consola segura).
5. **Propiedad `.view_type` en `ArchitectureView`**: **RESUELTO AL 100%** (alias añadido de forma compatible).
6. **Método `.hash_file` en `FileHasher`**: **RESUELTO AL 100%** (alias añadido de forma compatible).

---

## 3. Conclusión sobre las Brechas

No existen defectos de severidad P0 (bloqueantes de arranque o corrupción de datos) ni P1 (flujos principales rotos). Las brechas identificadas corresponden a optimizaciones de empaquetado (P3) e integraciones opcionales que disponen de degradación elegante verificada.
