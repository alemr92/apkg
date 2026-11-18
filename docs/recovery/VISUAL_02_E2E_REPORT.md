# VISUAL_02_E2E_REPORT.md

## Validación end-to-end de API, pipeline, build, UI y tests

- **Fecha:** 2026-10-21
- **Backend:** `http://127.0.0.1:4200`
- **Dashboard:** `http://127.0.0.1:8099/index.html`
- **Proyecto:** `examples/spring-rest-full`
- **Resultado global:** **API 36/36 PASS**, **UI 29/29 PASS**, **Pytest 991 pasadas / 4 omitidas**, **build exit 0**.

---

## 1. E2E de API

Script: `api_e2e.py` (entorno temporal de validación).

| Grupo | Comprobaciones | Resultado |
|---|---|---|
| Health | 1 | PASS |
| Proyectos: listar, crear, consultar, borrar | 6 | PASS |
| Análisis y modelo | 3 | PASS |
| Architecture Doctor V2 | 1 | PASS |
| Vistas de arquitectura y Mermaid | 14 | PASS |
| Timeline, snapshots, historial, worker | 4 | PASS |
| Git hotspots y portfolio | 2 | PASS |
| Integraciones | 1 | PASS |
| Exportación PDF | 1 | PASS |
| Negativos 404/400 y limpieza | 3 | PASS |
| **Total** | **36** | **PASS** |

Datos reales del análisis:

```json
{
  "score": 44.0679012345679,
  "grade": "F",
  "classes_count": 37,
  "endpoints_count": 27,
  "duration_seconds": 0.8205
}
```

Modelo:

```json
{
  "controllers": 6,
  "services": 9,
  "repositories": 4,
  "dtos": 8,
  "endpoints": 27,
  "has_architecture_analysis": true
}
```

También se validaron:

- Doctor V2 con hallazgos reales (por ejemplo, cadena de dependencias de `CheckoutController`).
- Vistas C4 landscape/system/container/component/dependency/context/flow.
- Export Mermaid de cada vista.
- Timeline, snapshots e historial con la ejecución recién completada.
- Worker con job `completed`.
- Portfolio con score medio 44,1.
- PDF de auditoría de 15.641 bytes.
- Errores controlados: proyecto inexistente 404, vista inválida 400, path inválido 400.
- Borrado del proyecto temporal y verificación de lista vacía.

---

## 2. Build y pipeline

Comando:

```powershell
$env:PATH = "C:\Users\ALEJAN~1\AppData\Local\Temp\opencode\node-v24.22.1-win-x64;" + $env:PATH
$env:PYTHONPATH = "C:\dev\apkg"

& "C:\Users\ALEJAN~1\AppData\Local\Temp\opencode\apkg-venv\Scripts\python.exe" `
  -m apkg analyze "C:\dev\apkg\examples\spring-rest-full" `
  --out "C:\Users\ALEJAN~1\AppData\Local\Temp\opencode\apkg-e2e-output3"
```

Resultado:

- Análisis completado.
- 3.438 módulos transformados por Vite.
- Build exit code 0 en 21,81 s.
- `index.html` autocontenido generado.
- `APKG_DASHBOARD.html` generado como alias estable.

---

## 3. E2E de UI

La auditoría Playwright está descrita en `VISUAL_01_SCREEN_AUDIT.md`. Resumen:

| Área | Resultado |
|---|---|
| Render inicial | PASS |
| 11 secciones del sidebar | PASS |
| Header visible | PASS (`bottom = 65` en todas) |
| Tema, idioma, búsqueda, focus mode | PASS |
| Recarga | PASS |
| Modales de entidad y método | PASS |
| Diagrama de secuencia Mermaid | PASS (1 SVG) |
| Export JSON / CSV / Print | PASS |
| Móvil 390 px y sidebar | PASS |
| Escritorio 1280 px | PASS |
| Errores de consola / página / red | 0 |

Descargas verificadas:

- JSON: 668.474 bytes.
- CSV: 5.496 bytes.
- Print/Save PDF: `window.print()` invocado.

---

## 4. Suite automatizada

Comando:

```powershell
$env:PYTHONPATH = "C:\dev\apkg"
& "C:\Users\ALEJAN~1\AppData\Local\Temp\opencode\apkg-venv\Scripts\python.exe" -m pytest -q
```

Resultado final:

```text
991 passed, 4 skipped, 1 warning in 53.13s
```

Los 4 skips son condicionales e intencionales (`networkx` presente, pruebas de fallback sin `networkx`).

La primera ejecución completa tuvo 1 fallo porque `plotly` no estaba instalado en el venv. El paquete no está declarado en `pyproject.toml`. Tras instalarlo en el venv temporal, la suite quedó en 991/0. Esto es una brecha de empaquetado, no una regresión del código validado.

---

## 5. Evidencia

- `docs/recovery/evidence/logs/api-e2e-postfix.log`
- `docs/recovery/evidence/logs/ui-audit-final.log`
- `docs/recovery/evidence/logs/pytest-final.log`
- `docs/recovery/evidence/logs/pipeline-e2e3.log`
- `docs/recovery/evidence/visual/audit.json`
- Capturas en `docs/recovery/evidence/visual/`
