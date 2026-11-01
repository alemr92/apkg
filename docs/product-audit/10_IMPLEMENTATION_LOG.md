# Implementation Log

**Scope:** safe, verified improvements made during this audit.  
**Rule:** no push, no release, no destructive Git operations.  
**Baseline:** `9c662c9` on `master`.

---

## 1. P0 — Trust and security

### 1.1 Refactor endpoint hardened

**Files:** `apkg/server/routes/ai.py`, `tests/test_security_regressions.py`

**Before:** unauthenticated endpoint could write Java files based on hardcoded demo IDs and search outside the project.

**After:**
- Disabled unless `APKG_ENABLE_REFACTOR=1`.
- `RefactorRequest` validates IDs/title lengths and adds `dry_run`/`confirm`.
- Target class regex: `[A-Za-z_$][\w$]*\.java`.
- `find_class_file()` resolves under the project root, skips symlinks, and no longer falls back to examples.
- Newline sanitization prevents source-code injection.
- Apply requires `confirm=true`; backup is written under the workspace.
- Response includes a unified diff, `requires_confirmation`, and `backup`.

**Tests:** 4 regression tests (disabled, preview, apply/backup, outside-root rejection).

### 1.2 Export boundary closed

**Files:** `apkg/server/routes/exports.py`, `tests/test_security_regressions.py`

**Before:** `ExportRequest.model` accepted a client-supplied model and passed it to the renderer.

**After:** `model_config = ConfigDict(extra="forbid")`; the route always loads the persisted workspace model. Legacy payloads fail with 422.

### 1.3 PDF rendering sanitized

**Files:** `apkg/exporters/pdf_playwright_exporter.py`, `tests/test_security_regressions.py`

- Recursive `sanitize_for_html()` escapes all model strings.
- Report title escaped.
- Mermaid `securityLevel: 'strict'`.
- Regression tests assert `<script>` escaping and strict mode.

---

## 2. P1 — Silent correctness failures

### 2.1 Insight score/grade fixed

**Files:** `apkg/insights/insight_generator.py`, `tests/test_insight_generator.py`

- Reads `overall_score`/`overall_grade` as well as legacy `overall`/`grade`.
- Supports dataclass and serialized dict dimension shapes.
- Uses actual dimension scores instead of placeholders.

**Verified:** live `spring-basic-audit` insight now says `Arquitectura necesita mejoras (Score: 40/100, Grado: F)`.

### 2.2 Git comparison no longer returns zeros

**Files:** `apkg/git_integration/git_compare.py`, `tests/test_security_regressions.py`

- `_analyze_branch()`/`_analyze_commit()` return `result["model"]`.
- `_extract_summary()` tolerates envelope or bare model and reads classes/methods/smells/endpoints/score from the real model shapes.

### 2.3 Git hotspots populated

**Files:** `apkg/git_integration/git_info.py`, `apkg/server/routes/ai.py`

- Added bounded `get_recent_commits(max_count=50)` with changed files.
- `get_full_info()` now includes `recent_commits`.
- Hotspot endpoint computes on demand for older snapshots and normalizes path separators/suffix matches.

### 2.4 Semgrep failures visible

**Files:** `apkg/semgrep/scanner.py`, `apkg/pipeline/pipeline.py`

- `last_error` records missing CLI, timeout (120 s), non-zero exit, empty output, and parse failures.
- Pipeline stores `semgrep_status = {available, error}` and raises an error code when the tool is present but fails.

### 2.5 Worker watcher lifecycle

**File:** `apkg/worker/worker_manager.py`

- Removed stale loop-variable capture.
- Unexpected exceptions are logged.
- Regression coverage in `tests/test_security_regressions.py`.

---

## 3. P1 — Static artifact and dashboard trust

### 3.1 Static mode

**Files:** `dashboard-ui/src/lib/staticMode.ts`, `dashboard-ui/src/WorkspaceApp.tsx`, `dashboard-ui/src/hooks/useAnalysisModel.ts`, `dashboard-ui/src/hooks/useTimeline.ts`, `dashboard-ui/src/lib/staticMode.test.ts`

- Embedded `apkgModel` returns static immediately; no `/api/health` probe.
- No sibling `model.json` fetch when embedded.
- Score/grade/class counts derived from `architecture_score` and entity counts.
- Static timeline built locally.
- Stale `isStaticMode`/`staticProject` flags cleared when live API is available.
- Tests mock the generated module to exercise API detection without the embedded build.

### 3.2 Fabricated data removed

**Files (selection):**
- `dashboard-ui/src/pages/ProjectDashboard.jsx`
- `dashboard-ui/src/components/widgets/KPICardsSection.tsx`
- `dashboard-ui/src/components/widgets/RiskAlertFeed.tsx`
- `dashboard-ui/src/components/charts/TopologyCard.tsx`
- `dashboard-ui/src/components/views/TopologyView.tsx`
- `dashboard-ui/src/components/views/InfrastructureView.tsx`
- `dashboard-ui/src/components/views/SettingsView.tsx`
- `dashboard-ui/src/components/views/IntegrationsView.tsx`
- `dashboard-ui/src/components/views/RisksView.tsx`
- `dashboard-ui/src/components/views/ServicesView.tsx`
- `dashboard-ui/src/components/views/AIInsightsView.tsx`
- `dashboard-ui/src/components/charts/ArchitectureEvolutionChart.tsx`
- `dashboard-ui/src/components/ModernHero.jsx`
- `dashboard-ui/src/components/layout/NewSidebar.tsx`
- `dashboard-ui/src/components/ui/KpiCard2026.tsx`

Changes:
- Removed hardcoded deltas, random sparklines, invented fallback scores.
- Replaced fake uptime with API connection status.
- Removed topology `health: 95 - complexity`.
- Replaced infrastructure telemetry with static inventory + “No runtime telemetry”.
- Replaced fake profile/team/billing/API-key/notification panels with explicit unavailable states.
- Limited integrations to GitHub/Jira/Slack validation and stated no sync worker.
- Corrected “Score” to “Complexity” in services.
- Risk feed says “Static model”.

### 3.3 Topology connections

**Files:** `dashboard-ui/src/components/charts/TopologyCard.tsx`, `dashboard-ui/src/components/views/TopologyView.tsx`

- Edges now come from `model.relations.calls` and `model.relations.dependencies`, not only `entity.dependencies` (imports).
- Added ID normalization/de-duplication for system and layer modes.
- Static artifact verified at **22 nodes · 5 connections**.

### 3.4 Deterministic charts

**File:** `dashboard-ui/src/components/charts/ComplianceBars.tsx`

- `isAnimationActive={false}` so bars render consistently in screenshots/artifacts.

---

## 4. P1 — PDF quality

### 4.1 Modern PDF encoding/version

**Files:** `apkg/exporters/pdf_audit_report_exporter_modern.py`, `apkg/exporters/pdf_technical_report_exporter_modern.py`

- Replaced mojibake literals (`Ã³`, `Ã­`, `Â©`, etc.) with correct Spanish text.
- Version now uses `APKG_VERSION` instead of stale `summary.traceability.apkg_version`.

### 4.2 Technical PDF footer/cover

**Files:** `apkg/exporters/pdf_report_exporter.py`, `apkg/exporters/pdf_technical_report_exporter.py`

- `_ReportDocTemplate` accepts `page_title`; `_footer()` uses it.
- Technical report passes `"Documentación Técnica APKG"`.
- Cover and key-value version use `APKG_VERSION`.

**Verified:** first page now reads `Documentación Técnica APKG · Generado por APKG v2.6.0`; cover shows `APKG v2.6.0`.

---

## 5. What was intentionally not changed

| Item | Why |
|---|---|
| Auth/RBAC | Token auth added, but full RBAC is a large cross-cutting feature that needs a product decision and migration plan |
| Full maintainability index | Now an explicit proxy (complexity+cohesion); a standards-based index would need Halstead/readability inputs |
| Full bundle split | Requires route refactor and performance budget; documented as top roadmap item |
| Real Semgrep/PyDriller installation | Environment/tooling decision; status is now explicit |
| Removal of legacy dashboard | Product decision; kept at `#/legacy` |
| Report branding/templates | Cosmetic; lower priority than correctness |

---

## 6. Verification commands

```powershell
# Python
python -m pytest -q
python -m pytest -q --cov=apkg --cov-report=term:skip-covered

# Frontend
cd dashboard-ui
npm test
$env:APKG_MODEL_PATH='C:\dev\apkg\demo-output\analysis\model.json'
npm run build

# Static artifact
# serve dashboard-ui/dist on http://127.0.0.1:8000
# open #/project/static-project/snapshot/latest/overview

# Lighthouse
lighthouse http://127.0.0.1:8000/#/project/static-project/snapshot/latest/overview ^
  --output=json --output-path=docs/product-audit/evidence/lighthouse-overview-mobile-final.json
```

**Final results:** 1,054 Python tests passed / 4 skipped; 16 Vitest tests passed; build succeeded; static artifact had zero console errors.

---

## 7. Change risk assessment

| Change | Risk | Mitigation |
|---|---|---|
| Refactor endpoint | Low | Disabled by default; 4 regressions; backup |
| Export boundary | Low | `extra="forbid"`; test |
| PDF sanitization | Low | Escaping + tests |
| Insight fields | Low | 2 tests + live verification |
| Git comparison | Medium | Regression + real model shapes; no live remote test |
| Hotspots | Medium | Bounded history; fallback; no load test |
| Static mode | Medium | Vitest + browser verification |
| UI fabrication removal | Low/Medium | Visual review; honest empty states |
| Topology edges | Low | Static 5 connections verified |
| PDF text fixes | Low | Text extraction verified |
| Optional bearer auth | Low/Medium | Off by default; 4 regression tests; no RBAC |
| Path allowlist | Low | Opt-in; 5 tests; resolves symlinks |
| Atomic writes | Low | 2 tests; same-directory replace |
| Integration gating | Low | 4 tests; no sync worker |
| WebSocket path/auth | Low | TestClient connect/auth tests |

---

## 8. Rollback

All changes are ordinary source edits. To roll back a single area:

```powershell
git checkout -- <path>
```

Before committing, `dashboard-ui/src/generated/*` must be restored to the tracked sample state; otherwise a 1.5 MB demo model would be committed accidentally.

---

## 9. Commit plan

Atomic commits are preferred:

1. `fix(security): harden refactor, export, and PDF boundaries`
2. `fix(correctness): unwrap git envelopes, populate hotspots, surface Semgrep`
3. `fix(dashboard): static mode, topology edges, remove fabricated data`
4. `fix(pdf): correct encoding, version, and technical footer`
5. `test: add security and insight regressions`
6. `docs(product-audit): add 15-part audit and evidence`

No push.

---

## 10. Post-audit hardening (after `84d2640`)

These changes were made in a second iteration after the audit commit.

### 10.1 Optional bearer authentication

**Files:** `apkg/server/app.py`, `apkg/server/routes/analysis.py`, `dashboard-ui/src/lib/api.ts`, `dashboard-ui/.env.example`, `tests/test_api_auth.py`, `tests/test_analysis_websocket.py`

- `APKG_API_TOKEN` protects `/api/*` with an exact `Bearer` token.
- `/api/health`, `/docs`, `/openapi.json`, and `/redoc` remain public.
- CORS preflight is allowed before the token check.
- The dashboard forwards `VITE_APKG_API_TOKEN` on REST and WebSocket calls.
- WebSocket auth uses a query parameter because browsers cannot set custom headers on upgrades; this is documented as a follow-up (short-lived tickets preferred).
- Disabled by default; all existing tests still pass.

### 10.2 Optional filesystem allowlist

**Files:** `apkg/server/path_policy.py`, `apkg/server/routes/projects.py`, `apkg/server/routes/git_routes.py`, `tests/test_path_policy.py`

- `APKG_ALLOWED_ROOTS` accepts comma- or semicolon-separated roots.
- Project creation and every synchronous/async Git endpoint resolve the path and reject anything outside the roots with HTTP 403.
- `HTTPException` is re-raised instead of being converted to a generic 500.
- Unset by default to preserve local behavior.

### 10.3 Atomic workspace writes

**Files:** `apkg/workspace/manager.py`, `tests/test_workspace_atomic_writes.py`

- Model, snapshot, and project metadata JSON use a same-directory temp file, `fsync`, and `os.replace`.
- A crash or full disk cannot leave a half-written JSON document that later parses as corrupt.
- Tests verify replacement and absence of temp files.

### 10.4 Integration boundary

**Files:** `apkg/server/routes/integrations.py`, `apkg/workspace/integrations.py`, `tests/test_integrations.py`

- Mock GitHub/Slack tokens require `APKG_ALLOW_MOCK_INTEGRATIONS=1`.
- Providers are limited to GitHub/Jira/Slack; unknown names return HTTP 400.
- Integration list matches the UI.
- Slack validation is host/format-only; it never sends a test webhook message.
- Jira validation is shape-only and rejects cleartext `http://` endpoints; it stores credentials without claiming a live connection test.
- The duplicate `apkg/workspace/integrations.py` router received the same hardening so it cannot bypass the boundary if it is ever mounted. (Superseded: all dead `apkg/workspace/*` route copies were deleted in 10.23.)
- Plaintext token storage remains open.

### 10.5 WebSocket path and CORS

- Moved the analysis WebSocket to `/ws/analysis/{project_id}` via a separate router included without the `/api` prefix, matching the client and Vite proxy.
- `CORS_ORIGINS=*` now disables credentials instead of combining wildcard origins with credentialed requests.

### 10.6 PDF and UI honesty

- Modern/classic report date labels now say “Fecha del análisis” because the value is the model’s analysis timestamp.
- Regenerated `technical-report.pdf` (66 pages, 184,641 bytes) and `audit-modern-fallback.pdf` (10 pages, 437,476 bytes).
- Maintainability tooltip now states that APKG derives the indicator from cohesion/complexity and does not compute a full maintainability index.

### 10.7 Dependency and test updates

- Added `postgres = ["psycopg2-binary>=2.9.0"]` optional extra.
- Added 24 Python regression tests across auth, path policy, integrations, WebSocket, atomic writes, score serialization, analysis startup, and CLI open.
- Final results: **1,054 passed, 4 skipped**; **16 Vitest tests passed**; static build **6,439.53 kB** JS / **1,593.04 kB** gzip.

### 10.8 Maintainability semantics

**Files:** `apkg/enrichment/enricher.py`, `dashboard-ui/src/i18n/translations.ts`, `tests/test_enricher_score.py`

- Removed the `maintainability = complexity` duplicate.
- `maintainability` is now the mean of measured complexity and cohesion, and `cohesion` is serialized explicitly.
- UI tooltip states that this is a proxy and that APKG does not compute a full maintainability index.
- Regression test asserts the value differs from complexity and follows cohesion.

### 10.9 Analysis startup failure

**Files:** `apkg/server/routes/analysis.py`, `tests/test_analysis_trigger.py`

- A rejected worker submission (for example, a full or stopped queue) now marks the analysis status as `failed` and returns HTTP 500 with a stable message.
- Previously the analysis status stayed in `running`, so every retry returned HTTP 409 and progress looked permanently stuck.
- Regression test mocks a failing submit and asserts the failed status is observable.

### 10.10 Legacy chart honesty

**Files:** `dashboard-ui/src/components/ChartsSection.jsx`, `dashboard-ui/src/components/DashboardHome.jsx`, `dashboard-ui/src/lib/uiCopy.js`

- Removed `maintainability: 100 - index * 4` from the legacy trend chart.
- The chart now plots measured confidence and per-entity TCC cohesion.
- The radar uses real score dimensions and no longer includes hardcoded benchmark values.
- Technology chips come from `technology_stack`/detected languages, not a fixed React/Tailwind list.
- Production static build regenerated with the demo model: **6,439.53 kB** JS / **1,593.04 kB** gzip.

### 10.11 Project-card defaults

**Files:** `dashboard-ui/src/pages/ProjectHub.tsx`, `dashboard-ui/src/pages/ProjectsPage.tsx`

- Removed fallbacks that displayed `88%` health, `3` risks, `14` services/classes, and `hace 2 h` when the API had no value.
- Missing values now render as `—`; the language falls back to `Desconocido`; the timestamp uses `last_analysis_at`.
- KPI aggregation ignores unscored projects instead of injecting `88`, `14`, or `3`.

### 10.12 Analysis failure reason

**Files:** `dashboard-ui/src/lib/analysisStatus.ts`, `dashboard-ui/src/lib/api.ts`, `dashboard-ui/src/lib/analysisStatus.test.ts`

- The server reports failed analyses in `error`; the hook read `message`, so users saw only the generic “Analysis failed”.
- `getAnalysisStatus` now normalizes `error` into `message`, preserving an explicit `message` when present.
- Three Vitest cases cover failure normalization, explicit messages, and successful status without a message.

### 10.13 Persisted failure on reload

**Files:** `dashboard-ui/src/hooks/useAnalysisModel.ts`, `dashboard-ui/src/hooks/useAnalysisModel.test.ts`

- Loading a project whose analysis had already failed now restores `analysisStatus = failed` and the server-provided reason.
- Previously the hook only checked `running`; a page reload fell through to an empty model with no error.
- The new hook test mocks a 404 model and a failed status with `message: 'queue is full'` and asserts the error is surfaced.

### 10.14 Static projects page

**Files:** `dashboard-ui/src/pages/ProjectsPage.tsx`

- Static artifacts store the embedded project in `staticProject`; `ProjectsPage` only read `staticProjects`, so `/projects` reported “0 projects imported”.
- The page now falls back to `staticProject` when the list is empty in static mode.
- Playwright confirms `/projects` shows `spring-rest-full`, 86%, and zero console errors.

### 10.15 Legacy mock fallback

**Files:** `dashboard-ui/src/LegacyDashboard.jsx`, `dashboard-ui/src/data/mockModel.js` (deleted)

- `#/legacy` started with a fictional “Spring Basic” model and reused it whenever `/analysis/model.json` failed.
- The initial state is now an empty normalized model, and `loadAnalysisModel` no longer receives a fallback.
- A failed load shows the empty state and error instead of invented scores, counts, or maintainability values.

### 10.16 Project-card path and static delete

**Files:** `dashboard-ui/src/pages/ProjectHub.tsx`, `dashboard-ui/src/pages/ProjectsPage.tsx`

- Cards displayed `apkg/<name>` regardless of the real project path; they now render `project.path` or `—`.
- Static cards no longer show the delete menu, which previously called the API and failed silently.
- Playwright confirms `/projects` shows `examples\spring-rest-full` and zero console errors.

### 10.17 Analysis allowlist re-check

**Files:** `apkg/server/routes/analysis.py`, `tests/test_path_policy.py`

- `APKG_ALLOWED_ROOTS` was enforced when registering a project and on Git endpoints, but not when triggering analysis or watching an already-registered project.
- `trigger_analysis` and `start_watching` now resolve and validate the stored path before submitting work.
- Regression test registers a project outside the allowlist and asserts HTTP 403, no worker submission, and no stale active job.
- Python suite: **1,054 passed, 4 skipped**; coverage **65%** (`20,587` statements).

### 10.18 Static mode is read-only

**Files:** `dashboard-ui/src/pages/ProjectHub.tsx`, `dashboard-ui/src/hooks/useAnalysisModel.ts`

- The import tile and its GitHub/local copy were still shown in static mode, even though the artifact cannot analyze or persist projects.
- Static mode now hides the tile, and the empty state explains that only the embedded analysis exists.
- Opening a user-created static entry no longer falls back to the embedded model under another project’s name.
- Playwright confirms the embedded project still loads with zero console errors.

### 10.19 Import requires an explicit path

**Files:** `dashboard-ui/src/pages/ProjectHub.tsx`

- An empty path silently became `C:\dev\projects\<name>`, registering a directory the user never chose.
- The path is now required, the server call receives only the typed value, and the dead static branch was removed because the artifact is read-only.
- The folder picker no longer pretends to supply a path: browsers only expose the folder name, so it fills the name and asks for the path to be pasted.

### 10.20 Honest project KPIs

**Files:** `dashboard-ui/src/pages/ProjectHub.tsx`, `dashboard-ui/src/components/views/ArchitectureView.tsx`

- The “Servicios” KPI summed `classes_count`, so it showed classes under the wrong label; it is now “Clases analizadas”.
- Average health rendered `0%` when no project had a score; it now renders `—`.
- Architecture headers fell back to the literal project name `ecommerce-api`; they now render `—`.

### 10.21 Settings without invented identity

**Files:** `dashboard-ui/src/pages/SettingsPage.tsx`

- The page claimed a user (`Admin User`, `admin@apkg.io`, `Workspace Owner`) and notification state (`Email Alerts: Enabled`, `Slack Notifications: Connected`) that APKG does not store or implement.
- It now reports runtime facts: static artifact vs local server, the current origin, and that sign-in is not implemented. The fake notifications section is gone.

### 10.22 Recommendation attribution

**Files:** `dashboard-ui/src/components/views/AIInsightsView.tsx`

- Insights without a reasoning field were filled with “AI-generated recommendation based on architecture analysis”, even when the deterministic pipeline produced them.
- The fallback is now “Derived from architecture analysis” (ES/EN) and follows the active locale.

### 10.23 Remove dead duplicate route modules

**Files:** `apkg/workspace/{ai,analysis,analysis_ext,exports,integrations,projects,vulnerabilities}.py` (deleted)

- These seven modules were stale copies of the routers in `apkg/server/routes/`; nothing imported them, but three were byte-identical and the rest had drifted, creating a risk that future fixes would patch the wrong copy.
- `apkg/workspace/database.py` and `manager.py` remain: they are the real persistence layer and are imported by the server.
- Python suite: **1,054 passed, 4 skipped**; coverage rises from **63% to 65%** (`20,587` statements, `7,115` missed) because uncovered dead code is gone.

### 10.24 Split server bundles, lazy-load legacy

**Files:** `dashboard-ui/vite.config.js`, `dashboard-ui/src/App.jsx`

- `inlineDynamicImports` is now enabled only when `APKG_MODEL_PATH` is set (static artifact); server builds split route chunks.
- `LegacyDashboard` is loaded with `React.lazy()` and a Suspense fallback.
- API-mode initial JS: **6,439 kB → 203.83 kB** raw (**65.89 kB** gzip); legacy is a 791.48 kB on-demand chunk.
- Static artifact remains one 6,439.94 kB file because it embeds the model and must stay self-contained.

### 10.25 Static build script and legacy null-summary crash

**Files:** `dashboard-ui/scripts/build-static.mjs`, `dashboard-ui/package.json`, `dashboard-ui/src/LegacyDashboard.jsx`

- `npm run build:static` fails clearly without `APKG_MODEL_PATH` and reminds to restore `src/generated/*`.
- Legacy mode crashed with `Cannot read properties of null (reading 'hasEnrichedAnalysis')` when `apkgSummary` was absent; it now falls back to an empty normalized summary.
- Verified with a Playwright run against the API-mode build: `/legacy` renders its empty state, no page error.

### 10.26 Fail closed on non-loopback binds

**Files:** `apkg/server/app.py`, `tests/test_server_bind.py`

- `start_server` defaulted to `127.0.0.1` but accepted `--host 0.0.0.0` without requiring authentication.
- `ensure_safe_bind` now raises `SystemExit` for any non-loopback host when `APKG_API_TOKEN` is empty.
- Tests cover IPv4/IPv6/localhost detection, rejection without a token, and acceptance with one.

### 10.27 Surface Semgrep availability

**Files:** `dashboard-ui/src/components/views/OverviewDashboard.tsx`

- The model already records `semgrep_status`, but the dashboard never showed it, so a missing scanner looked like a clean result.
- The overview now renders an amber banner when `available === false`, including the reported error.
- Python suite: **1,064 passed, 4 skipped**, coverage **65%** (`20,636` statements).

### 10.28 Audit log for destructive actions

**Files:** `apkg/workspace/audit.py`, `apkg/server/routes/{projects,analysis,ai,integrations}.py`, `tests/test_audit_log.py`

- Destructive and credential-adjacent actions now append one JSONL line to `~/.apkg/audit.log`: project delete, analysis start, refactor apply, integration save/delete.
- Entries carry a UTC timestamp, action, optional project id, and a 500-character detail; **tokens and credential values are never written**.
- `record_event` accepts the manager's home so tests and alternative homes never write to the real user directory; failures are logged and do not break the completed action.
- Six tests cover appending, ordering, truncation, the `APKG_HOME` fallback, and a route-level check that the GitHub token never appears in the log.

### 10.29 Remove fabricated report rows and show Semgrep status in Reports

**Files:** `dashboard-ui/src/components/views/ReportsView.tsx`

- The reports table started with two invented rows (fixed names, dates, and sizes) even though nothing had been generated.
- It now starts empty, and every generated row's size comes from the actual blob length instead of template-specific constants.
- Reports shows the same amber "Semgrep unavailable" warning as the overview, because its PDFs include security findings.

### 10.30 Read-only audit log endpoint

**Files:** `apkg/workspace/audit.py`, `apkg/server/routes/audit.py`, `apkg/server/app.py`, `tests/test_audit_log.py`

- `read_events` parses the JSONL log, skips malformed or non-object lines, and returns the newest entries in chronological order.
- `GET /api/audit?limit=100` exposes them (1-500), behind the same bearer-token middleware as every other `/api` route.
- Tests cover ordering/limits, a corrupt line, a missing log, the endpoint response, and limit validation.