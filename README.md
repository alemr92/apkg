# APKG - AI Project Knowledge Generator

**Deterministic static analysis for Java and Spring Boot projects.**

## What is APKG?

APKG analyzes Java/Spring Boot repositories and generates:

- Architecture diagrams (Mermaid)
- Technical documentation (Markdown)
- Structured knowledge model (JSON)
- Entity relationships and endpoints
- Interactive dashboard for exploratory analysis

## Key Features

- **Deterministic** — Same repo, same output always
- **Traceable** — Every entity knows its source file and line
- **Reproducible** — Fingerprints ensure consistency
- **Fast** — 5K files analyzed in under 120 seconds
- **No LLM required** — Pure static analysis, privacy first

## Quick Start

### Installation

```bash
python -m pip install apkg
```

For development from source:

```bash
pip install -e ".[dev]"
pip install -r requirements.txt
```

After installation, confirm the CLI is available:

```bash
apkg --version
```

### Usage

```bash
apkg analyze ./my-repo --out ./docs
```

Or via Python module:

```bash
python -m apkg analyze ./my-repo --out ./docs
```

Try the included example:

```bash
apkg analyze ./examples/spring-basic --out ./output
```

### Output

```
docs/
├── analysis/
│   ├── README.md          # Human-readable documentation
│   ├── SUMMARY.json       # Human-readable onboarding summary
│   ├── model.json         # Structured knowledge model
│   ├── architecture.mmd   # Architecture diagram (Mermaid)
│   ├── ARCHITECTURE.md    # Architecture-focused analysis
│   ├── ENDPOINTS.md       # Endpoint analysis
│   ├── DATAFLOW.md        # Data flow analysis
│   ├── COMPONENTS.md      # Component analysis
│   ├── analysis_report.json # Pipeline result (model, errors, timing)
│   ├── comparison_report.json # Optional comparison against a baseline output
│   └── comparison_summary.md # Optional human-readable comparison summary
└── documentation/
	├── REPORT.html           # Visual onboarding report
	├── REPORT.pdf            # Final printable onboarding document
	├── index.html            # Self-contained static dashboard
	└── APKG_DASHBOARD.html   # Same dashboard under a stable filename
```

To compare a new run against a baseline and persist `analysis/comparison_report.json` and `analysis/comparison_summary.md`:

```bash
apkg analyze ./my-repo --out ./docs --baseline ./baseline-output
```

If you already have two generated outputs, you can compare them without re-running analysis:

```bash
apkg compare ./docs ./baseline-output --out ./docs
```
### Interactive workspace

The primary UI is the React/Vite workspace in `dashboard-ui/`. Start the API in one terminal:

```bash
uvicorn apkg.server.app:create_app --factory --host 127.0.0.1 --port 4200
```

Then start the workspace in another terminal:

```bash
cd dashboard-ui
npm install
npm run dev
```

Open <http://localhost:5173>. Old `#/legacy` and `#/classic` bookmarks redirect to the workspace.

`apkg analyze` also writes a self-contained static dashboard to `documentation/APKG_DASHBOARD.html`. Open it directly, or run `apkg open --path ./docs`, without a local server.

## Configuration

APKG is local-first and works without environment variables. The following opt-in controls are available when the API or static dashboard is exposed beyond a trusted loopback session:

| Variable | Applies to | Purpose |
|---|---|---|
| `APKG_API_TOKEN` | API server | Require `Authorization: Bearer <token>` on `/api/*`. Health and API docs stay public. |
| `APKG_ALLOWED_ROOTS` | API server | Comma- or semicolon-separated roots allowed for project registration and Git endpoints. Requests outside them return HTTP 403. |
| `CORS_ORIGINS` | API server | Comma-separated allowed origins. If `*` is present, credentials are automatically disabled. |
| `VITE_APKG_API_TOKEN` | Dashboard build/dev | Token sent by the dashboard; must match `APKG_API_TOKEN`. It is compiled into the bundle, so use it only for trusted local/private builds. See `dashboard-ui/.env.example`. |
| `APKG_PDF_RENDERER` | Exports | `modern`, `playwright`, or `html` to opt into Playwright; ReportLab remains the default. |
| `APKG_ENABLE_REFACTOR` | API server | Enables the annotation-only refactor preview endpoint. Disabled by default. |
| `DATABASE_URL` | Workspace | PostgreSQL connection string. Install the optional driver with `pip install -e ".[postgres]"`. |

Example local API with a token:

```bash
export APKG_API_TOKEN="replace-with-a-long-random-value"
export APKG_ALLOWED_ROOTS="$HOME/projects"
uvicorn apkg.server.app:create_app --factory --host 127.0.0.1 --port 4200
```

On Windows PowerShell:

```powershell
$env:APKG_API_TOKEN = "replace-with-a-long-random-value"
$env:APKG_ALLOWED_ROOTS = "C:\dev"
uvicorn apkg.server.app:create_app --factory --host 127.0.0.1 --port 4200
```

The token is authentication only; it does not add users, roles, or project-level authorization. Keep the server bound to `127.0.0.1` unless a reverse proxy and RBAC are in place.

## Documentation

- [Design & Architecture Index](docs/design/README.md) — Active design docs, contracts, ADRs, and evolution backlog
- [API Reference](docs/API_REFERENCE.md) — Generated HTTP API reference from OpenAPI
- [MCP Tools](docs/MCP_TOOLS.md) — Model Context Protocol stdio tools
- [Release Checklist](docs/RELEASE_CHECKLIST.md) — Pre-release automated verification gates
- [Local Secret Storage](docs/SECURITY_SECRETS.md) — Credential encryption at rest (`enc:v1:`)

## Development

```bash
pip install -e ".[dev]"
pytest tests/ -v

cd dashboard-ui
npm install
npm test -- --run
npm run build
```

`npm run build` produces split chunks for the API server. The self-contained single-file artifact requires a model and a dedicated script:

```bash
APKG_MODEL_PATH=/path/to/model.json npm run build:static
```

Restore `src/generated/*` after a static build with `git checkout -- src/generated/apkg-model.js src/generated/apkg-summary.js src/generated/apkg-comparison.js`.

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## Status

| | |
|---|---|
| **Version** | 2.6.0 |
| **Languages** | Java, Python, TypeScript/JavaScript |
| **Frameworks** | Spring Boot, Flask/FastAPI, Django REST Framework |
| **Status** | v2.6 workspace restored and verified |

## Roadmap

- **V1.0** — Java/Spring Boot baseline (completed)
- **V2.0** — Architecture intelligence platform (phases 16-26)
- **V3.0** — Optional LLM + governance + ecosystem extensions

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE).
