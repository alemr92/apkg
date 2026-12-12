# Contributing to APKG

Thank you for contributing to **APKG** (AI Project Knowledge Generator). This
guide covers local setup, the frontend and API contracts, testing, style, and
the pull request process.

## Development setup

### Backend

```bash
git clone https://github.com/yourname/apkg
cd apkg
pip install -e ".[dev]"
pip install -r requirements.txt
pytest tests/ -q
```

`requirements.txt` includes parser and schema dependencies (`tree_sitter`,
`tree_sitter_java`, `jsonschema`) required for full test runs.

**Requirements:** Python 3.10+. No JDK is required: the analysis is static.

Run the API:

```bash
python -m uvicorn apkg.server.app:create_app --factory --host 127.0.0.1 --port 4200
```

### Frontend

```bash
cd dashboard-ui
npm install
npm run dev
```

The Vite dev server proxies `/api` and `/ws` to `http://127.0.0.1:4200`. To work
against the live API while a generated model is present in the bundle:

```bash
VITE_APKG_FORCE_API=true npm run dev
```

On PowerShell:

```powershell
$env:VITE_APKG_FORCE_API="true"
npm run dev
```

See `docs/design/14_MODEL_AND_API_CONTRACT.md` for static artifacts, generated
model files, `VITE_API_URL` and `VITE_APKG_API_TOKEN`.

## Code style

- **Black** formatting: `black apkg/ tests/`
- **Type hints** on all new functions and public methods
- **Docstrings** on all public modules, classes, and methods
- **Tests required** for new behavior — prefer TDD (tests first)
- **No inline language ternaries** (`isEs ? ... : ...`) in new frontend code;
  use the i18n dictionary described below.

Aim for **100% coverage on new code** you add. Run coverage before opening a PR.

## Testing

### Backend

```bash
pytest tests/ -q
pytest tests/unit/ -q
pytest tests/integration/ -q
pytest tests/golden/ -q
pytest tests/ --cov=apkg --cov-report=html
```

Regenerate the golden baseline only when Spring example output changes
intentionally:

```bash
python -m apkg analyze examples/spring-basic --out examples/spring-basic/.golden
```

### Frontend

```bash
cd dashboard-ui
npm test
npm run build
npm run check:bundle
```

`npm run build` runs a `prebuild` step that rewrites
`dashboard-ui/src/generated/*`. Without `APKG_MODEL_PATH` it writes `null`
modules on purpose. Restore the tracked sample before committing:

```bash
git checkout -- src/generated/apkg-model.js src/generated/apkg-summary.js src/generated/apkg-comparison.js
```

`npm run build:static` requires `APKG_MODEL_PATH` and is only for producing a
standalone artifact.

### End-to-end

The Playwright suite runs against an already-running dashboard:

```bash
python -m playwright install chromium
APKG_E2E_URL=http://127.0.0.1:5174 pytest tests/e2e -q
```

On PowerShell:

```powershell
$env:APKG_E2E_URL="http://127.0.0.1:5174"
python -m pytest tests/e2e -q
```

The suite is skipped unless `APKG_E2E_URL` is set. It covers the welcome and
overview flow, reports/compare empty states, topology, the export page,
client-side JSON/CSV/Markdown/HTML downloads and the three PDF reports. PDF
tests need Chromium and the modern renderer; set `APKG_E2E_TOKEN` or
`APKG_API_TOKEN` if the API requires a bearer token.

## API contract

The frontend types are generated from the live FastAPI schema. After changing a
Pydantic model or route:

```bash
python scripts/generate_api_types.py
pytest tests/test_openapi_types.py -q
```

Commit `dashboard-ui/src/types/api.generated.ts` together with the backend
change. Do not edit the generated file by hand. Endpoints without
`response_model` are emitted as `unknown`; add a response model instead of
widening the type.

If a frontend-only field is required, extend the generated type with an
explicit intersection and document why, for example
`Project = ProjectResponse & { language?: string }`.

## Internationalization

All UI strings live in `dashboard-ui/src/i18n/translations.ts` under `es` and
`en`. Use `useTranslation()`:

```ts
const { t, locale } = useTranslation();
t.get('sidebar.overview');
t.replace(t.get('reports.generatedAt'), { count: 3 });
```

Rules:

- both languages must have exactly the same keys;
- no empty strings;
- shared metric labels use `kpi.*`;
- add keys to both dictionaries in the same commit;
- `translations.test.ts` enforces parity and rejects empty values.

The central dictionary is the only source of user-facing copy. The classic
dashboard was retired, so no inline `isEs` ternaries remain in the workspace.

## Bundle budget

The initial bundle has a hard budget enforced by `npm run check:bundle`:

- **1,450 KB total gzip**;
- **200 KB per chunk**.

Add manual chunks only for stable vendors, and lazy-load heavy features
(Mermaid, Cytoscape, PDF tooling) instead of importing them at the top level.
Run the check after any dependency or import change.

## PDF changes

The modern renderer (HTML + Chromium) is the default. ReportLab is the fallback
and can be forced with `APKG_PDF_RENDERER=legacy` (also `reportlab`, `off`,
`false`, `0`). When touching an exporter:

```bash
pytest tests/test_pdf_document_quality.py tests/test_pdf_modern_selection.py tests/test_exporters.py -q
```

Keep the three reports (`audit`, `onboarding`, `technical`) working and check
that the modern output keeps its outline, metadata and page numbers.

## Accessibility

- Interactive graphs need an accessible role, a label and keyboard access.
- Tables that can grow without bound must paginate or virtualize, and expose
  `aria-rowcount`/`aria-rowindex` when windowed.
- New controls need visible focus and a text alternative for icon-only buttons.

## Adding features

1. Create a feature branch: `git checkout -b feat/my-feature`
2. **Write tests first** (TDD)
3. Implement the feature
4. Run the relevant suites (`pytest`, `npm test`, `npm run check:bundle`)
5. Update docs in `docs/` when behavior, API or CLI changes
6. Commit with a Conventional Commit message
7. Open a pull request

## Project layout (reference)

```
apkg/               # Backend application code
apkg/server/        # FastAPI app and routes
apkg/exporters/     # PDF, HTML, JSON and summary exporters
dashboard-ui/       # React + Vite frontend
  src/i18n/         # es/en dictionary
  src/types/        # generated API types and shared models
  src/generated/    # tracked sample model; rewritten by prebuild
tests/unit/         # Unit tests
tests/integration/
tests/golden/       # Golden / regression tests
tests/e2e/          # Playwright smoke suite (opt-in)
examples/           # Sample projects (e.g. spring-basic)
docs/               # Specification, architecture, CLI, FAQ
docs/design/        # Product/design analysis and ADRs
scripts/            # Type generation and release helpers
```

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

| Prefix | Use for |
|--------|---------|
| `feat:` | New feature |
| `fix:` | Bug fix |
| `docs:` | Documentation only |
| `refactor:` | Code change without behavior change |
| `test:` | Test additions or fixes |
| `perf:` | Performance improvements |
| `chore:` | Tooling, deps, CI |

Examples:

```
feat: add --format option to CLI
fix: parse @Repository on interfaces
docs: update cli_reference for error_report.json
test: golden test for spring-basic endpoints
```

## Review process

All pull requests should meet:

- [ ] Backend tests pass (`pytest tests/ -q`)
- [ ] Frontend tests pass (`cd dashboard-ui && npm test`)
- [ ] Build and bundle budget pass (`npm run build && npm run check:bundle`)
- [ ] API types are regenerated if a model changed
- [ ] New UI strings exist in both `es` and `en`
- [ ] E2E was run locally if a critical route changed
- [ ] Coverage maintained for new code
- [ ] Documentation updated (`docs/`, `README.md`, or `CONTRIBUTING.md`)
- [ ] Code review approval

## Questions

- [Pipeline architecture](docs/design/28_PIPELINE_ARCHITECTURE.md)
- [CLI reference](docs/CLI_REFERENCE.md)
- [Incident runbook](docs/design/27_INCIDENT_RUNBOOK.md)
- [ADRs](docs/design/adr/README.md)
- [Model and API contract](docs/design/14_MODEL_AND_API_CONTRACT.md)
- [Honest limits](docs/design/22_HONEST_LIMITS.md)

## MCP Server (`apkg mcp` / `python -m apkg.mcp_server`)

Available tools in `MCP_TOOLS`: `apkg_quality_gate`, `apkg_solid_violations`, `apkg_blast_radius`, `apkg_export_sarif`.

## Local Secret Storage (`apkg/workspace/secrets.py`)

Integration credentials saved via `WorkspaceManager.set_credential()` are encrypted at rest with `enc:v2:` (AES-256-GCM) using a 32-byte key at `<apkg_home>/.apkg.key` (`0600`); legacy `enc:v1:` values remain readable and upgrade on next write. Rotate with `apkg rotate-key`. Sensitive tokens are masked by `redact_sensitive()` in server logs.

## Reproducible installs & gates

```bash
# Exact dependency versions (hashes included) — prefer for CI/contributors:
pip install -r requirements.lock
python scripts/check_lockfile.py        # fails when pyproject drifts from the lock
python scripts/check_coverage.py        # per-package coverage floors (scoring/parsers/workspace/exporters)
python scripts/check_format.py --base <upstream-sha>   # black on changed files only (PR gate)
python scripts/benchmark_pipeline.py --runs 3          # stage budgets on the bundled fixture
```

Release prep (local only, publishes nothing):

```bash
python scripts/release.py   # gates + sdist/wheel + SHA256SUMS + RELEASE_NOTES.md
```

See `docs/design/27_INCIDENT_RUNBOOK.md` for operations (locks, recovery,
backup/restore) and `docs/CLI_REFERENCE.md` for every command.
