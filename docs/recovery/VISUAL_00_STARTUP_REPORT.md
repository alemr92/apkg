# VISUAL_00_STARTUP_REPORT.md

## Informe de arranque real y reproducibilidad

- **Fecha de validación:** 2026-10-21
- **Repositorio:** `C:\dev\apkg`
- **Rama:** `master`
- **HEAD de referencia:** `c48549e`
- **Objetivo:** demostrar que APKG arranca, analiza un proyecto real, genera el dashboard y responde por HTTP/UI fuera de tests unitarios.
- **Resultado:** **PASS**. Backend, pipeline, build estático y dashboard funcionan en un entorno aislado.

---

## 1. Entorno validado

| Componente | Versión / valor | Observación |
|---|---|---|
| Sistema operativo | Windows 11, 64-bit | Entorno local de validación |
| Python | 3.12.10 | `py -3.14` no tenía FastAPI; se usó Python 3.12 |
| Node.js | v24.22.1 portátil | Usado para la build de Vite |
| Navegador | Microsoft Edge, Playwright headless | Pruebas de UI y capturas |
| Backend | FastAPI + Uvicorn | `http://127.0.0.1:4200` |
| Dashboard estático | Build Vite de `dashboard-ui` | `http://127.0.0.1:8099/index.html` |
| Proyecto de prueba | `examples/spring-rest-full` | Java/Spring, 30 archivos Java |
| `APKG_HOME` | `C:\Users\ALEJAN~1\AppData\Local\Temp\opencode\apkg-home` | Base aislada, sin datos del usuario |

El entorno de Python usado para la validación fue un venv temporal en:

```text
C:\Users\ALEJAN~1\AppData\Local\Temp\opencode\apkg-venv
```

---

## 2. Arranque del backend

Comandos validados:

```powershell
$env:PYTHONPATH = "C:\dev\apkg"
$env:APKG_HOME = "C:\Users\ALEJAN~1\AppData\Local\Temp\opencode\apkg-home"

& "C:\Users\ALEJAN~1\AppData\Local\Temp\opencode\apkg-venv\Scripts\python.exe" `
  -m uvicorn apkg.server.app:create_app --factory `
  --host 127.0.0.1 --port 4200
```

Verificación:

```powershell
Invoke-WebRequest http://127.0.0.1:4200/api/health
```

Respuesta real:

```json
{"status":"ok","version":"2.1.0.dev"}
```

`/openapi.json` expone **38 paths**. Doctor V2, vistas de arquitectura, timeline, snapshots, historial, worker, hotspots Git, portfolio, integraciones, exportación PDF y errores 400/404 fueron ejercitados por el E2E de API.

**Observación:** no existe un subcomando `apkg serve`; el servidor se inicia con Uvicorn. El README todavía documenta un dashboard Streamlit histórico, pero la aplicación validada es el dashboard React/Vite generado por el pipeline.

---

## 3. Análisis real y build del dashboard

Comando validado:

```powershell
$env:PATH = "C:\Users\ALEJAN~1\AppData\Local\Temp\opencode\node-v24.22.1-win-x64;" + $env:PATH
$env:PYTHONPATH = "C:\dev\apkg"

& "C:\Users\ALEJAN~1\AppData\Local\Temp\opencode\apkg-venv\Scripts\python.exe" `
  -m apkg analyze "C:\dev\apkg\examples\spring-rest-full" `
  --out "C:\Users\ALEJAN~1\AppData\Local\Temp\opencode\apkg-e2e-output3"
```

Salida final verificada:

| Artefacto | Resultado |
|---|---|
| Análisis | Completado |
| Modelo | `analysis/model.json` |
| Resumen | `analysis/SUMMARY.json` |
| Dashboard | `documentation/index.html` |
| Dashboard estable | `documentation/APKG_DASHBOARD.html` |
| Transformación Vite | 3.438 módulos |
| Build | Exit code 0, 21,81 s |
| JS final | `index-D_q9K800.js`, 6.691,00 kB |
| CSS final | `index-BltCNZNY.css`, 98,78 kB |

El dashboard generado incluye un único HTML autocontenido y puede abrirse directamente desde disco. Para la auditoría visual se sirvió por HTTP para verificar respuestas y rutas:

```powershell
& "C:\Users\ALEJAN~1\AppData\Local\Temp\opencode\apkg-venv\Scripts\python.exe" `
  -m http.server 8099 --bind 127.0.0.1 `
  --directory "C:\Users\ALEJAN~1\AppData\Local\Temp\opencode\apkg-e2e-output3\documentation"
```

---

## 4. Comprobaciones de arranque

| Comprobación | Resultado | Evidencia |
|---|---|---|
| `/api/health` | PASS | `{"status":"ok","version":"2.1.0.dev"}` |
| Proyecto temporal creado | PASS | `POST /api/projects` → 201 |
| Análisis real | PASS | 37 clases, 27 endpoints, 0,82 s |
| Modelo cargado por la UI | PASS | 37 clases y 27 endpoints visibles |
| Build de producción | PASS | Exit 0 |
| Dashboard HTTP 200 | PASS | `http://127.0.0.1:8099/index.html` |
| Sin errores de página | PASS | `pageerrors: []`, `console_unique: []` |
| Sin respuestas >= 400 | PASS | `bad_responses: []` |

---

## 5. Limitaciones de arranque

1. **`npm ci` no es reproducible** con el lockfile actual: contiene URLs de un registry privado (`inditex.jfrog.io`) y devuelve `E403`. Se usó `npm install --no-package-lock --registry=https://registry.npmjs.org`.
2. **Plotly no está declarado** en `pyproject.toml`; un test heredado del dashboard lo requiere. Se instaló solo en el venv temporal de validación para completar la suite.
3. El dashboard validado es el build estático React/Vite. El comando Streamlit documentado en el README no forma parte de este flujo y no fue validado.
4. Los procesos se lanzaron en una máquina local; no se validó despliegue con proxy inverso, TLS, autenticación ni configuración de producción.
5. `Start-Process` puede reportar `Unknown: ChildProcess.kill` aunque el proceso haya arrancado. La verificación fiable es el puerto y `/api/health`.
