# Repository and Architecture Review

**Repository:** `C:\dev\apkg`  
**Branch:** `master`  
**Baseline commit:** `9c662c9`  
**Product:** APKG 2.6.0.

---

## 1. Repository shape

```
apkg/                     Python package and analysis engine (305 files, 74,943 LOC)
  analyzer/               Java/Spring source analysis
  parsers/                Tree-sitter parsing
  scanner/                repository traversal
  detector/               framework/entity classification
  model/                  schema and model builder
  enrichment/             graph metrics, insights, serialization
  scoring/                architecture score and dimensions
  smells/                 smell detectors
  flows/                  data/control flow extraction
  graph/                  dependency graphs
  insights/               recommendation generation
  exporters/              Markdown, JSON, Mermaid, HTML, PDF (ReportLab + Playwright)
  git_integration/        Git history and comparison
  semgrep/                optional Semgrep runner
  worker/                 file watcher and job queue
  workspace/              persistent project/snapshot/credential storage
  server/                 FastAPI app and routes
  dashboard/              legacy Streamlit dashboard (not the main UI)
  cli/                    `apkg` CLI

dashboard-ui/             React 18 + Vite workspace (145 files, 107,052 LOC)
  src/components/         layout, charts, widgets, views
  src/pages/              project hub and project dashboard
  src/hooks/              model/timeline/translation hooks
  src/lib/                API client, static-mode loader
  src/generated/          build-time model artifacts (tracked sample; replaced by builds)
  src/i18n/               Spanish/English strings
  scripts/prepare-model.mjs

tests/                    39 Python test files, 9,558 LOC; 1,033 collected
docs/                     architecture, recovery, and this audit
examples/                 Java/Spring fixtures
scripts/                  maintenance scripts
demo-output/              sample analysis model used for the static artifact
recovered/                historical recovery data (not part of the product build)
```

### Code volume

| Area | Files | Lines |
|---|---:|---:|
| Python (`apkg/`, `tests/`, scripts) | 305 | 74,943 |
| Frontend (`ts/tsx/js/jsx/css`, excluding generated/dist) | 145 | 107,052 |
| Tests | 39 | 9,558 |
| Documentation (`docs/**/*.md`) | 24 | 2,643 |

`dashboard-ui/src/generated/*` can add ~53,000 generated lines after a model build. The repository tracks a small sample model; builds overwrite it. Restore the tracked sample state before committing so a 1.5 MB demo model is not committed accidentally.

---

## 2. Runtime topology

```text
Repository path
      │
      ▼
Scanner → Detector → Tree-sitter Parser → Analyzer → ModelBuilder
      │                                               │
      │                                               ├── Confidence scorer
      │                                               ├── Fingerprint
      │                                               └── Enrichment (graph, score, smells, insights)
      ▼
Pipeline result envelope { model, errors, timing }
      │
      ├── Markdown / JSON / Mermaid / CSV exporters
      ├── PDF exporters (ReportLab default; Playwright opt-in)
      └── WorkspaceManager
              ├── SQLite metadata
              ├── model.json / summary.json / comparison.json per snapshot
              └── credential store (integrations)
      │
      ▼
FastAPI (`/api`) ── React workspace (`dashboard-ui`)
```

### API

**42 operations** exposed under `/api` (confirmed from the running OpenAPI schema). Main groups:

- Projects and snapshots: list/create/delete, model, history, timeline, compare.
- Analysis: start, status, watcher start/stop, worker status, doctor.
- Exports: PDF/HTML/CSV/JSON via `POST /projects/{id}/export`.
- Git: PR analysis, compare, evolution, branches, async jobs.
- Integrations: list/save/delete credentials.
- AI: chat, portfolio summary, hotspots, trace ingest, dead endpoints, refactor.
- Architecture views and vulnerabilities.

**Optional authentication middleware** protects `/api/*` when `APKG_API_TOKEN` is set; health/docs stay public. The server binds to loopback by default. `APKG_ALLOWED_ROOTS` optionally constrains project and Git paths.

The analysis WebSocket is exposed at `/ws/analysis/{project_id}` (outside `/api`) so the Vite and production proxies can route upgrades independently. It accepts the same token as a query parameter.

### Frontend routes

| Route | Purpose |
|---|---|
| `/` | Project hub / workspace entry |
| `#/project/{id}/snapshot/latest/overview` | Main v2.6 workspace |
| `#/project/static-project/snapshot/latest/overview` | Offline artifact |
| `#/legacy` | Classic dashboard retained for compatibility |
| `settings`, `integrations`, `reports`, `topology`, `risks`, etc. | Section routes inside the workspace |

The app supports Spanish and English. The default model/UI language can appear mixed because some labels are hardcoded English while translations exist.

---

## 3. Storage model

- **SQLite** (`workspace/database.py`) is the default store for project and snapshot metadata. Connection handling is simple and synchronous.
- **PostgreSQL** is supported through `DATABASE_URL` and a thin psycopg2 adapter. `psycopg2-binary` is declared in the optional `postgres` extra; the path is not exercised in tests.
- **A small migration framework exists** (`schema_info` + `SCHEMA_VERSION = 2`). It is real but minimal: only migration 2 is defined, and older SQLite databases are upgraded in place.
- **Files** under the workspace store `model.json`, `summary.json`, comparisons, and report artifacts.
- **Credentials** for GitHub/Jira/Slack/OpenAI are stored via the workspace manager. There is no encryption-at-rest key management; treat the workspace as sensitive.
- **Concurrency:** no evidence of multi-process locking. The worker manager and SQLite writes are designed for a single local process.

**Rating:** adequate for single-user local use; not adequate for shared deployment.

---

## 4. Build and release

### Backend

- `pip install -e ".[dev]"`; entry point `apkg`.
- Python `>=3.10`; tested here on **Python 3.14.0**.
- Core dependencies: FastAPI, Uvicorn, Pydantic, attrs, tree-sitter, tree-sitter-java, NetworkX, GitPython, ReportLab.
- Optional extras: `pdf` (WeasyPrint), `pdf-modern` (Playwright), `postgres` (`psycopg2-binary`), `dashboard` (Streamlit).

### Frontend

- Vite 5, React 18, TypeScript/JSX, Tailwind, Zustand, React Query, Recharts, React Flow, Cytoscape, Mermaid, Framer Motion.
- `npm run build` runs `prepare-model.mjs` first.
- If `APKG_MODEL_PATH` is set, the model is embedded into `src/generated/apkg-model.js` and the build is static by construction.
- If unset, the generated model is `null` and the app talks to the live API.

### Static artifact behavior

- `isStaticMode()` returns `true` immediately when `apkgModel` exists.
- It skips `/api/health` and sibling `model.json` requests.
- `WorkspaceApp` clears stale `isStaticMode`/`staticProject` flags when the live API is available.
- `useAnalysisModel` normalizes `architecture_score`/`overall_score` and dimension shapes.
- `useTimeline` builds a local one-point timeline.

---

## 5. Architecture strengths

1. **Clear pipeline boundaries.** Scanner → parser → analyzer → model → enrichment → exporters is understandable and testable.
2. **Deterministic core.** No mandatory LLM, no network dependency for analysis.
3. **Rich domain model.** Entities, endpoints, relations, graph metrics, scores, smells, and insights are first-class.
4. **Export breadth.** JSON/Markdown/Mermaid/HTML/CSV/PDF from one model.
5. **Static artifact.** A single offline bundle with an embedded model is a real differentiator for consulting and air-gapped review.

---

## 6. Architecture debt and risks

| Finding | Severity | Evidence | Impact |
|---|---|---|---|
| Static artifact remains one large chunk | Medium | 6,439.94 kB JS in the single-file artifact; API builds now start at 203.83 kB | Artifact mobile load is still slow; server mode no longer is |
| No authorization/RBAC | High | 42 operations; optional token but no roles/project scoping | Any token holder or unauthenticated caller on an exposed bind can read/delete data |
| Minimal migration/concurrency story | Medium | `workspace/database.py`, `manager.py` | Upgrades are possible but sparse; atomic writes prevent torn files, not lost updates |
| Server/workspace coverage 0–32% | Medium | Coverage report | Regressions in persistence/API boundaries are under-tested |
| Optional tools fail softly | Medium | Semgrep absent; PyDriller absent; Playwright optional | Users may believe “no findings” means “clean” |
| Root-level debug/session clutter | Low | ~70 root files (`debug_*.py`, `check_*.py`, session summaries) | Onboarding and release hygiene suffer |
| Mixed i18n/hardcoded strings | Low | English labels inside Spanish UI | Inconsistent product polish |
| Model metadata can be stale | Low | Analysis date `2026-05-27` in the demo model; label corrected to “Fecha del análisis” | Reports can look older than the analysis |
| No SCA/vulnerability depth | Medium | `vulnerabilities` route is basic; no dependency scanner | Supply-chain risk is not covered |

---

## 7. Repository state at audit time

- HEAD: `9c662c9` on `master`.
- Extensive uncommitted audit changes (source, tests, docs, evidence).
- Untracked historical material: `recovered/`, `docs/recovery/`, `APKG_REIMPLEMENTATION_GUIDE.md`.
- Build artifacts `dashboard-ui/dist/` are ignored; `src/generated/*` are tracked and were temporarily populated by the static build, then restored before commit.

**Verdict:** architecture is coherent for a local tool. The main architectural work is **frontend decomposition**, **security boundary**, and **test depth in server/workspace layers** — not a rewrite.
