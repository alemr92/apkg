# Technical Audit

**Scope:** Python engine, FastAPI server, worker, persistence, React workspace, build system.  
**Method:** static inspection, test suite, coverage, production build, runtime checks, and targeted regressions.

---

## 1. Engineering scorecard

| Area | Rating | Notes |
|---|---|---|
| Python structure | Good | Clear package boundaries; pipeline is readable |
| Type safety | Fair | Pydantic at boundaries; many `Any`/dict-shaped models internally |
| Error handling | Fair → Good | Silent-zero paths reduced; optional tools still degrade softly |
| Concurrency | Fair | Single-process assumptions; worker lifecycle fixed; no stress test |
| Persistence | Fair | SQLite + files; no migrations; no multi-process locking |
| Frontend structure | Fair | Feature-rich but monolithic; one 6.4 MB bundle |
| Test depth | Fair | 1,054 tests, ~65% coverage; server/workspace gaps |
| Build/release | Fair | Deterministic build; tracked generated artifacts are easy to dirty |
| Dependency posture | Fair | MIT/Apache/BSD mostly; no SCA or lockfile audit run |
| Security boundary | Partial | Optional bearer token and path allowlist; no RBAC/audit log |
| Maintainability | Fair | Good core; large legacy/duplicate exporters and root clutter |

---

## 2. Backend findings

### 2.1 Pipeline and model

- The pipeline is deterministic and returns a result envelope `{model, errors, timing}`.
- Model shape differs across generations: some code expects `score.overall`, others `overall_score`; some dimensions are objects `{score}`, others numbers. This caused the insight bug and the static-mode bugs.
- **Recommendation:** define one canonical serialized schema and validate it with JSON Schema at persistence boundaries. The repo already depends on `jsonschema`.

**Bug found and fixed:** `enrichment._serialize_score()` mapped maintainability directly to complexity. It now exposes an explicit proxy: the mean of complexity and cohesion, with `cohesion` serialized separately. The UI tooltip states that this is not a full maintainability index. A canonical schema is still recommended because legacy and enriched shapes differ.

### 2.2 Error handling and optional analysis

Fixed in this audit:

- **Semgrep:** missing CLI, timeout (120 s), non-zero exit, empty output, JSON failure, and stderr are recorded in `last_error`; pipeline stores `semgrep_status` and adds an error when the tool is available but fails.
- **Git comparison:** pipeline envelopes are unwrapped; summary extraction tolerates both envelope and bare model.
- **Worker watcher:** loop variables no longer capture stale values; unexpected exceptions are logged.
- **PDF export:** client-supplied models rejected; HTML sanitized; Mermaid strict.

Remaining:

- OpenAI failures are silently swallowed before deterministic fallback. The user cannot tell whether the answer came from OpenAI or local matching. Add a visible `mode` and error reason in the UI.
- Several `except Exception` blocks return empty lists without structured error codes. This is acceptable only when the status is propagated.
- ReportLab fallback from Playwright logs a warning but does not expose the reason in the API response.

### 2.3 Persistence and concurrency

- `WorkspaceManager` stores projects and snapshots in SQLite and files. A PostgreSQL adapter exists behind `DATABASE_URL`; `psycopg2-binary` is declared in the optional `postgres` extra but the path is not tested.
- A minimal migration framework exists (`schema_info`, `SCHEMA_VERSION = 2`) with one defined migration; it is not a full upgrade story.
- No file lock or transaction strategy for concurrent analyses of the same project.
- Worker manager processes are in-process; a crash can leave job status stale.
- Snapshot/model/metadata writes are now atomic (same-directory temp + `os.replace`); a crash cannot leave truncated JSON. A per-project lock is still missing, so concurrent writers can lose updates even though files are not torn.

**Recommendations:**
1. Expand the existing migration framework and test upgrades from v1/v2 fixtures.
2. Write snapshots to a temp directory and atomically rename.
3. Add a per-project lock around analyze/write.
4. Add a startup reconciliation for `running` jobs with no live worker.

### 2.4 Code organization

- `apkg/exporters/pdf_report_exporter.py` is a 1,550-statement monolith with 82% coverage; modern exporters duplicate much of its layout in HTML.
- `apkg/server/routes/ai.py` (270 statements, 59% coverage) mixes chat, portfolio, hotspots, telemetry, and refactor concerns.
- `apkg/workspace/*` has 0% coverage for `ai.py`, `analysis.py`, `analysis_ext.py`, `exports.py`, `integrations.py`, `projects.py`, and `vulnerabilities.py`.
- Root contains dozens of debug/check/session scripts (`debug_*.py`, `check_*.py`, `test_*.py`, session summaries). These are not production code but they confuse onboarding and release hygiene.

**Recommendation:** split the PDF exporter into theme/layout/sections; split `ai.py` into chat/hotspots/telemetry/refactor routers; move debug scripts to `scripts/dev/` or delete.

### 2.5 Dependencies

Core Python:
- `tree-sitter` + `tree-sitter-java` (parser)
- `networkx` (graph metrics)
- `GitPython` (history)
- `reportlab` (default PDF)
- FastAPI/Uvicorn/Pydantic/attrs

Frontend:
- React 18, Vite 5, React Router 6, Zustand, React Query
- Recharts, React Flow, Cytoscape, vis-network, Mermaid
- Framer Motion, Radix, cmdk, lucide

Risks:
- Multiple graph libraries (React Flow, Cytoscape, vis-network) increase bundle and maintenance cost.
- Mermaid + React Flow + Cytoscape + Recharts are all on the initial path in the monolith.
- No SCA/Trivy/OWASP Dependency-Check result is produced by the product.
- Playwright is optional and can add ~100 MB browser footprint.

### 2.6 Performance characteristics

- The static single-file artifact is **6,439.94 kB JS** (1,593.59 kB gzip); its embedded model is a large fraction. Server-served API builds now split: initial `index-*.js` is **203.83 kB** (65.89 kB gzip), and the legacy dashboard is a separate 791.48 kB lazy chunk.
- Mobile Lighthouse: performance **25**, LCP **34.7 s**, TBT **4,150 ms**, unused JS **3,821 KiB**.
- Desktop: performance **55**, LCP **5.7 s**, TBT **120 ms**.
- Server analysis of a small project is fast; large-repo throughput is claimed in README (<120 s for 5K files) but was not verified here.
- ReportLab PDF generation is fast and offline; Playwright PDF is slower and depends on browser availability.

---

## 3. Frontend findings

### 3.1 Good

- Clear dark design language, consistent cards, accessible focus states.
- Lighthouse accessibility **100** on the static artifact.
- Route-level state is understandable; Zustand store + React Query.
- Static artifact works with no API and no console errors.
- Charts are now deterministic enough for screenshots (compliance animation disabled).

### 3.2 Problems

| Problem | Evidence | Impact |
|---|---|---|
| Static artifact is one huge chunk | 6.4 MB JS with embedded model | Slow first load; mobile Lighthouse 25 |
| API-mode initial load | 203.83 kB JS (65.89 kB gzip) after splitting | Good; legacy/chart chunks load on demand |
| Embedded model in JS | 1.5 MB+ minified | Must parse/compile before render |
| Multiple graph libraries | React Flow + Cytoscape + vis-network | Bloat and inconsistent interaction models |
| Mixed JS/TS/JSX | Many `.jsx` files in a TS project | Weaker type safety |
| Duplicated/leftover views | Legacy dashboard at `#/legacy` | Maintenance cost |
| Hardcoded strings | English labels in Spanish UI | i18n gaps |
| Large DOM | 975–979 elements | Contributes to main-thread work |
| Small text | 11.26% below 12 px | Best-practices penalty and readability risk |

### 3.3 Fixed frontend defects

- Static mode detection/loading.
- Stale static flags.
- Score/grade NaN.
- Fabricated KPI values, deltas, sparklines, fallback scores.
- Fake risk alerts, topology health, uptime, settings, integrations, infrastructure telemetry.
- Topology edges from internal relations.
- Risk feed “Live” label in static mode.
- Compliance bar animation nondeterminism.

---

## 4. Test and quality analysis

Coverage (Python, `--cov=apkg`):

| Area | Coverage | Assessment |
|---|---:|---|
| **Total** | **65%** | Fair |
| Core analyzers/scoring/smells | 70–96% | Good |
| PDF classic exporters | 82–99% | Good |
| Modern PDF/Playwright | 5–14% | Environment-dependent, under-tested |
| `server/routes/ai.py` | 59% | Needs contract tests |
| `server/routes/git_routes.py` | 17% | High risk |
| `server/routes/exports.py` | 35% | Boundary tests exist, not full matrix |

Frontend:
- 6 Vitest files, 16 tests: timeline, static mode, `useTimeline`, timeline view empty state.
- No component tests for dashboard, topology, settings, integrations, or export flows.
- No E2E browser test suite checked in.

**Recommendation:** add coverage gates per package (not just global), API contract tests, and Playwright E2E for the four primary journeys.

---

## 5. Technical verdict

The backend core is the strongest part of the product. The main technical risks are:

1. **Bundle/performance architecture** — requires real code splitting.
2. **Server/workspace test gaps** — persistence and API boundaries are the least tested and most dangerous.
3. **Schema drift** — multiple model shapes cause subtle, user-visible wrongness.
4. **Optional dependency semantics** — “not installed” must never look like “clean”.
5. **Mandatory auth and RBAC** - token auth exists but is opt-in; the UI/API should not imply shared deployment readiness until roles and audit logging exist.

None of these require a rewrite. They require disciplined hardening.
