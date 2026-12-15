# APKG — Architecture Intelligence

**Análisis estático determinista, multi‑lenguaje y local‑first.** APKG convierte un repositorio en un modelo de conocimiento navegable (entidades, dependencias, endpoints, flujos, riesgos) con evidencia `fichero:línea` en cada hallazgo, y lo exporta a informes PDF/HTML, JSON y SARIF. Sin LLM por defecto, sin telemetría y sin resultados simulados: lo que no se puede medir se declara ausente.

- **Versión:** 2.6.0 · **Plataforma:** escritorio (Tauri + sidecar Python) y workspace web local · **Idiomas UI/informes:** ES/EN

## Lenguajes soportados (13)

Java · Python · TypeScript · JavaScript · Go · Rust · C · C++ · Kotlin · C# · PHP · Ruby · Swift

Cada lenguaje tiene parser real sobre el contrato universal compartido (`classes/methods/fields/endpoints/dependencies/call_graph_data`), ejemplos analizados de punta a punta en `examples/` y golden tests. `/api/v1/capabilities` anuncia los 13 con sus extensiones.

## Features

- **Análisis determinista** con tree‑sitter, caché incremental por fichero, checkpoints por etapa y cola de trabajos persistente/reanudable. Mismo repo → misma salida (huellas).
- **Calidad verificable:** score y dimensiones, smells y violaciones SOLID, vulnerabilidades Semgrep (si está instalado), complejidad Lizard, ciclos, acoplamiento, hotspots, código muerto, duplicación, deriva de esquema y señales de calidad — siempre con regla, confianza y evidencia.
- **Workspace interactivo** (React): Hub de proyectos, selector con filtros, importación desde ruta local **o desde URL HTTPS** (clon SSRF‑guardado), análisis individual o **por lotes**, Overview con acciones priorizadas, Arquitectura/C4 con leyenda filtrable y teclado, Servicios/Clases con **densidad persistida por tabla en la URL**, Riesgos con supresiones/baseline y creación de tareas en Jira, Portfolio con tendencias reales, Informes y Ajustes. Shell único «cristal cálido operativo» (rail + panel contextual), claro por defecto con oscuro derivado, **Lighthouse de accesibilidad 100** medida en producción.
- **Multi‑proyecto y multi‑workspace:** registro de workspaces con home propio, idioma persistido por workspace, etiquetas, búsqueda FTS, snapshots con retención/baseline y comparador (score, endpoints con breaking changes, diff semántico de hallazgos).
- **Persistencia SQLite por defecto; PostgreSQL verificado en vivo** (paridad completa ejercida contra PG 16.2; activa con `DATABASE_URL` + extra `postgres`).
- **Informes PDF honestos** en ES y EN (onboarding podado con presupuesto de páginas medido, audit ejecutivo con tendencia vs baseline y **matriz riesgo×esfuerzo** derivada de bandas reales, technical con C4/secuencia/ERD‑UML acotado). Ningún dato se inventa: sin evidencia se declara «Sin datos». Nivel de accesibilidad fijado por test; validación veraPDF PDF/UA‑1 ejecutable con `scripts/validate_pdf_ua.py` (hoy 105/106 reglas en el audit modern; la restante exige HTML semántico puro — ver `docs/design/30_2027_EVOLUTION_ROADMAP.md`, PDF27‑07).
- **Integraciones que llegan a puerto** (dry‑run por defecto, confirmación explícita, SSRF siempre): Slack (envío real), Jira (crea issues REST v3), GitHub Checks/PR con anotaciones, SonarQube (SSRF + vault), publicación GitHub preview‑first, IA con `mode` siempre visible. Sin backend real, la tarjeta no se anuncia.
- **MCP por stdio** (`apkg mcp`): `apkg_quality_gate`, `apkg_solid_violations`, `apkg_blast_radius`, `apkg_export_sarif`, `analyze_project`, `compare_snapshots` (+ alias v1 `check_gate`/`get_findings`).
- **Multi‑idioma real:** UI ES/EN con paridad estricta, detección por navegador, selector persistido (global y por workspace), fechas/números con `Intl`, y prosa de informes traducida por diccionario (en EN, una clave ausente falla en vez de filtrar español).

## Levantar la aplicación

### Escritorio (recomendado)

La app de escritorio es **Tauri + sidecar Python**: el binario Rust arranca el backend local en un puerto loopback libre, espera su health, inyecta `window.__APKG_CONFIG__` (base URL + token efímero) y lo detiene al cerrar la ventana. No necesitas navegador ni servidor manual.

```powershell
# 1) Sidecar (frozen) — reproducible:
powershell -File scripts/build_sidecar.ps1
# 2) Shell + instaladores (NSIS y MSI):
cd src-tauri
npm --prefix ../dashboard-ui install
node ../dashboard-ui/node_modules/@tauri-apps/cli/tauri.js build
# → src-tauri/target/release/bundle/nsis/APKG_2.6.0_x64-setup.exe
# → src-tauri/target/release/bundle/msi/APKG_2.6.0_x64_en-US.msi
```

O en desarrollo: `cargo run` (en `src-tauri/`) usa el fallback `python -m uvicorn …` si el sidecar no está construido; la ventana abre igualmente y la UI muestra su estado offline si el sidecar no responde. Requiere Rust (en esta máquina vive en `~/.cargo/bin`, no en PATH).

### Workspace web local (desarrollo)

```powershell
# Terminal 1 — API (http://127.0.0.1:4200)
python -m uvicorn apkg.server.app:create_app --factory --host 127.0.0.1 --port 4200

# Terminal 2 — UI (http://127.0.0.1:5174)
cd dashboard-ui
npm install
npm run dev
```

Abre <http://127.0.0.1:5174>. Sin API, el dashboard muestra su estado offline (nunca datos falsos).

### CLI

```bash
pip install -e ".[dev]"        # desde el código fuente
apkg analyze ./mi-repo --out ./docs
apkg analyze ./examples/spring-basic --out ./output
apkg compare ./docs ./baseline-output --out ./docs
apkg mcp                        # servidor MCP por stdio
```

Salida en `docs/`: `analysis/` (README, SUMMARY.json, model.json, diagramas Mermaid, endpoints, dataflow, componentes) y `documentation/` (REPORT.html/.pdf, dashboard estático autocontenido `APKG_DASHBOARD.html`).

## Usarla en 4 pasos

1. **Importa** un proyecto (ruta local o URL HTTPS) desde el Hub/selector.
2. **Analiza** (individual o por lotes); el progreso llega por SSE y el modelo se persiste con snapshot.
3. **Explora** Overview → Arquitectura → Servicios/Clases → Riesgos; fija baseline y compara entre snapshots para ver la tendencia real.
4. **Exporta** el PDF (onboarding/audit/technical, plantilla e idioma a elegir) o publica/notifica solo tras la vista previa.

## Configuración (opt‑in)

| Variable | Para qué |
|---|---|
| `APKG_API_TOKEN` | Exigir `Authorization: Bearer <token>` en `/api/*` (health/docs públicos) |
| `APKG_ALLOWED_ROOTS` | Raíces permitidas para registro/Git (403 fuera de ellas) |
| `CORS_ORIGINS` | Orígenes CORS (los orígenes Tauri están permitidos por defecto) |
| `DATABASE_URL` | PostgreSQL (`pip install -e ".[postgres]"`) |
| `APKG_PDF_RENDERER` | `modern`/`playwright` para el renderer HTML; ReportLab por defecto |
| `APKG_SEMGREP_TIMEOUT_SECONDS` | Timeout de Semgrep (def. 120) |

## Desarrollo y tests

```bash
pip install -e ".[dev]"
pytest tests/ -q
cd dashboard-ui && npm test -- --run && npm run build
```

Verificación con servidor Postgres vivo: `APKG_TEST_POSTGRES_URL=postgresql://… pytest tests/test_postgres_parity.py -q`.

## Documentación

- [Índice de diseño](docs/design/README.md) · [Roadmap 2027](docs/design/30_2027_EVOLUTION_ROADMAP.md) (cola viva con evidencia por ítem)
- [Referencia API](docs/API_REFERENCE.md) · [Herramientas MCP](docs/MCP_TOOLS.md) · [Límites honestos](docs/design/22_HONEST_LIMITS.md)

MIT — ver [LICENSE](LICENSE).
