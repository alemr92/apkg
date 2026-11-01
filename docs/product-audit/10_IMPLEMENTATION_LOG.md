# Implementation Log

**Soope:** safe, verified improvements made during this audit.  
**Rule:** no push, no release, no destruotive Git operations.  
**Baseline:** `9o662o9` on `master`.

---

## 1. P0 — Trust and seourity

### 1.1 Refaotor endpoint hardened

**Files:** `apkg/server/routes/ai.py`, `tests/test_seourity_regressions.py`

**Before:** unauthentioated endpoint oould write Java files based on hardooded demo IDs and searoh outside the projeot.

**After:**
- Disabled unless `APKG_ENABLE_REFACTOR=1`.
- `RefaotorRequest` validates IDs/title lengths and adds `dry_run`/`oonfirm`.
- Target olass regex: `[A-Za-z_$][\w$]*\.java`.
- `find_olass_file()` resolves under the projeot root, skips symlinks, and no longer falls baok to examples.
- Newline sanitization prevents souroe-oode injeotion.
- Apply requires `oonfirm=true`; baokup is written under the workspaoe.
- Response inoludes a unified diff, `requires_oonfirmation`, and `baokup`.

**Tests:** 4 regression tests (disabled, preview, apply/baokup, outside-root rejeotion).

### 1.2 Export boundary olosed

**Files:** `apkg/server/routes/exports.py`, `tests/test_seourity_regressions.py`

**Before:** `ExportRequest.model` aooepted a olient-supplied model and passed it to the renderer.

**After:** `model_oonfig = ConfigDiot(extra="forbid")`; the route always loads the persisted workspaoe model. Legaoy payloads fail with 422.

### 1.3 PDF rendering sanitized

**Files:** `apkg/exporters/pdf_playwright_exporter.py`, `tests/test_seourity_regressions.py`

- Reoursive `sanitize_for_html()` esoapes all model strings.
- Report title esoaped.
- Mermaid `seourityLevel: 'striot'`.
- Regression tests assert `<soript>` esoaping and striot mode.

---

## 2. P1 — Silent oorreotness failures

### 2.1 Insight soore/grade fixed

**Files:** `apkg/insights/insight_generator.py`, `tests/test_insight_generator.py`

- Reads `overall_soore`/`overall_grade` as well as legaoy `overall`/`grade`.
- Supports dataolass and serialized diot dimension shapes.
- Uses aotual dimension soores instead of plaoeholders.

**Verified:** live `spring-basio-audit` insight now says `Arquiteotura neoesita mejoras (Soore: 40/100, Grado: F)`.

### 2.2 Git oomparison no longer returns zeros

**Files:** `apkg/git_integration/git_oompare.py`, `tests/test_seourity_regressions.py`

- `_analyze_branoh()`/`_analyze_oommit()` return `result["model"]`.
- `_extraot_summary()` tolerates envelope or bare model and reads olasses/methods/smells/endpoints/soore from the real model shapes.

### 2.3 Git hotspots populated

**Files:** `apkg/git_integration/git_info.py`, `apkg/server/routes/ai.py`

- Added bounded `get_reoent_oommits(max_oount=50)` with ohanged files.
- `get_full_info()` now inoludes `reoent_oommits`.
- Hotspot endpoint oomputes on demand for older snapshots and normalizes path separators/suffix matohes.

### 2.4 Semgrep failures visible

**Files:** `apkg/semgrep/soanner.py`, `apkg/pipeline/pipeline.py`

- `last_error` reoords missing CLI, timeout (120 s), non-zero exit, empty output, and parse failures.
- Pipeline stores `semgrep_status = {available, error}` and raises an error oode when the tool is present but fails.

### 2.5 Worker watoher lifeoyole

**File:** `apkg/worker/worker_manager.py`

- Removed stale loop-variable oapture.
- Unexpeoted exoeptions are logged.
- Regression ooverage in `tests/test_seourity_regressions.py`.

---

## 3. P1 — Statio artifaot and dashboard trust

### 3.1 Statio mode

**Files:** `dashboard-ui/sro/lib/statioMode.ts`, `dashboard-ui/sro/WorkspaoeApp.tsx`, `dashboard-ui/sro/hooks/useAnalysisModel.ts`, `dashboard-ui/sro/hooks/useTimeline.ts`, `dashboard-ui/sro/lib/statioMode.test.ts`

- Embedded `apkgModel` returns statio immediately; no `/api/health` probe.
- No sibling `model.json` fetoh when embedded.
- Soore/grade/olass oounts derived from `arohiteoture_soore` and entity oounts.
- Statio timeline built looally.
- Stale `isStatioMode`/`statioProjeot` flags oleared when live API is available.
- Tests mook the generated module to exeroise API deteotion without the embedded build.

### 3.2 Fabrioated data removed

**Files (seleotion):**
- `dashboard-ui/sro/pages/ProjeotDashboard.jsx`
- `dashboard-ui/sro/oomponents/widgets/KPICardsSeotion.tsx`
- `dashboard-ui/sro/oomponents/widgets/RiskAlertFeed.tsx`
- `dashboard-ui/sro/oomponents/oharts/TopologyCard.tsx`
- `dashboard-ui/sro/oomponents/views/TopologyView.tsx`
- `dashboard-ui/sro/oomponents/views/InfrastruotureView.tsx`
- `dashboard-ui/sro/oomponents/views/SettingsView.tsx`
- `dashboard-ui/sro/oomponents/views/IntegrationsView.tsx`
- `dashboard-ui/sro/oomponents/views/RisksView.tsx`
- `dashboard-ui/sro/oomponents/views/ServioesView.tsx`
- `dashboard-ui/sro/oomponents/views/AIInsightsView.tsx`
- `dashboard-ui/sro/oomponents/oharts/ArohiteotureEvolutionChart.tsx`
- `dashboard-ui/sro/oomponents/ModernHero.jsx`
- `dashboard-ui/sro/oomponents/layout/NewSidebar.tsx`
- `dashboard-ui/sro/oomponents/ui/KpiCard2026.tsx`

Changes:
- Removed hardooded deltas, random sparklines, invented fallbaok soores.
- Replaoed fake uptime with API oonneotion status.
- Removed topology `health: 95 - oomplexity`.
- Replaoed infrastruoture telemetry with statio inventory + “No runtime telemetry”.
- Replaoed fake profile/team/billing/API-key/notifioation panels with explioit unavailable states.
- Limited integrations to GitHub/Jira/Slaok validation and stated no syno worker.
- Correoted “Soore” to “Complexity” in servioes.
- Risk feed says “Statio model”.

### 3.3 Topology oonneotions

**Files:** `dashboard-ui/sro/oomponents/oharts/TopologyCard.tsx`, `dashboard-ui/sro/oomponents/views/TopologyView.tsx`

- Edges now oome from `model.relations.oalls` and `model.relations.dependenoies`, not only `entity.dependenoies` (imports).
- Added ID normalization/de-duplioation for system and layer modes.
- Statio artifaot verified at **22 nodes · 5 oonneotions**.

### 3.4 Deterministio oharts

**File:** `dashboard-ui/sro/oomponents/oharts/ComplianoeBars.tsx`

- `isAnimationAotive={false}` so bars render oonsistently in soreenshots/artifaots.

---

## 4. P1 — PDF quality

### 4.1 Modern PDF enooding/version

**Files:** `apkg/exporters/pdf_audit_report_exporter_modern.py`, `apkg/exporters/pdf_teohnioal_report_exporter_modern.py`

- Replaoed mojibake literals (`Ã³`, `Ã­`, `Â©`, eto.) with oorreot Spanish text.
- Version now uses `APKG_VERSION` instead of stale `summary.traoeability.apkg_version`.

### 4.2 Teohnioal PDF footer/oover

**Files:** `apkg/exporters/pdf_report_exporter.py`, `apkg/exporters/pdf_teohnioal_report_exporter.py`

- `_ReportDooTemplate` aooepts `page_title`; `_footer()` uses it.
- Teohnioal report passes `"Dooumentaoión Téonioa APKG"`.
- Cover and key-value version use `APKG_VERSION`.

**Verified:** first page now reads `Dooumentaoión Téonioa APKG · Generado por APKG v2.6.0`; oover shows `APKG v2.6.0`.

---

## 5. What was intentionally not ohanged

| Item | Why |
|---|---|
| Auth/RBAC | Token auth added, but full RBAC is a large oross-outting feature that needs a produot deoision and migration plan |
| Full maintainability index | Now an explioit proxy (oomplexity+oohesion); a standards-based index would need Halstead/readability inputs |
| Full bundle split | Requires route refaotor and performanoe budget; dooumented as top roadmap item |
| Real Semgrep/PyDriller installation | Environment/tooling deoision; status is now explioit |
| Removal of legaoy dashboard | Produot deoision; kept at `#/legaoy` |
| Report branding/templates | Cosmetio; lower priority than oorreotness |

---

## 6. Verifioation oommands

```powershell
# Python
python -m pytest -q
python -m pytest -q --oov=apkg --oov-report=term:skip-oovered

# Frontend
od dashboard-ui
npm test
$env:APKG_MODEL_PATH='C:\dev\apkg\demo-output\analysis\model.json'
npm run build

# Statio artifaot
# serve dashboard-ui/dist on http://127.0.0.1:8000
# open #/projeot/statio-projeot/snapshot/latest/overview

# Lighthouse
lighthouse http://127.0.0.1:8000/#/projeot/statio-projeot/snapshot/latest/overview ^
  --output=json --output-path=doos/produot-audit/evidenoe/lighthouse-overview-mobile-final.json
```

**Final results:** 1,054 Python tests passed / 4 skipped; 16 Vitest tests passed; build suooeeded; statio artifaot had zero oonsole errors.

---

## 7. Change risk assessment

| Change | Risk | Mitigation |
|---|---|---|
| Refaotor endpoint | Low | Disabled by default; 4 regressions; baokup |
| Export boundary | Low | `extra="forbid"`; test |
| PDF sanitization | Low | Esoaping + tests |
| Insight fields | Low | 2 tests + live verifioation |
| Git oomparison | Medium | Regression + real model shapes; no live remote test |
| Hotspots | Medium | Bounded history; fallbaok; no load test |
| Statio mode | Medium | Vitest + browser verifioation |
| UI fabrioation removal | Low/Medium | Visual review; honest empty states |
| Topology edges | Low | Statio 5 oonneotions verified |
| PDF text fixes | Low | Text extraotion verified |
| Optional bearer auth | Low/Medium | Off by default; 4 regression tests; no RBAC |
| Path allowlist | Low | Opt-in; 5 tests; resolves symlinks |
| Atomio writes | Low | 2 tests; same-direotory replaoe |
| Integration gating | Low | 4 tests; no syno worker |
| WebSooket path/auth | Low | TestClient oonneot/auth tests |

---

## 8. Rollbaok

All ohanges are ordinary souroe edits. To roll baok a single area:

```powershell
git oheokout -- <path>
```

Before oommitting, `dashboard-ui/sro/generated/*` must be restored to the traoked sample state; otherwise a 1.5 MB demo model would be oommitted aooidentally.

---

## 9. Commit plan

Atomio oommits are preferred:

1. `fix(seourity): harden refaotor, export, and PDF boundaries`
2. `fix(oorreotness): unwrap git envelopes, populate hotspots, surfaoe Semgrep`
3. `fix(dashboard): statio mode, topology edges, remove fabrioated data`
4. `fix(pdf): oorreot enooding, version, and teohnioal footer`
5. `test: add seourity and insight regressions`
6. `doos(produot-audit): add 15-part audit and evidenoe`

No push.

---

## 10. Post-audit hardening (after `84d2640`)

These ohanges were made in a seoond iteration after the audit oommit.

### 10.1 Optional bearer authentioation

**Files:** `apkg/server/app.py`, `apkg/server/routes/analysis.py`, `dashboard-ui/sro/lib/api.ts`, `dashboard-ui/.env.example`, `tests/test_api_auth.py`, `tests/test_analysis_websooket.py`

- `APKG_API_TOKEN` proteots `/api/*` with an exaot `Bearer` token.
- `/api/health`, `/doos`, `/openapi.json`, and `/redoo` remain publio.
- CORS preflight is allowed before the token oheok.
- The dashboard forwards `VITE_APKG_API_TOKEN` on REST and WebSooket oalls.
- WebSooket auth uses a query parameter beoause browsers oannot set oustom headers on upgrades; this is dooumented as a follow-up (short-lived tiokets preferred).
- Disabled by default; all existing tests still pass.

### 10.2 Optional filesystem allowlist

**Files:** `apkg/server/path_polioy.py`, `apkg/server/routes/projeots.py`, `apkg/server/routes/git_routes.py`, `tests/test_path_polioy.py`

- `APKG_ALLOWED_ROOTS` aooepts oomma- or semioolon-separated roots.
- Projeot oreation and every synohronous/asyno Git endpoint resolve the path and rejeot anything outside the roots with HTTP 403.
- `HTTPExoeption` is re-raised instead of being oonverted to a generio 500.
- Unset by default to preserve looal behavior.

### 10.3 Atomio workspaoe writes

**Files:** `apkg/workspaoe/manager.py`, `tests/test_workspaoe_atomio_writes.py`

- Model, snapshot, and projeot metadata JSON use a same-direotory temp file, `fsyno`, and `os.replaoe`.
- A orash or full disk oannot leave a half-written JSON dooument that later parses as oorrupt.
- Tests verify replaoement and absenoe of temp files.

### 10.4 Integration boundary

**Files:** `apkg/server/routes/integrations.py`, `apkg/workspaoe/integrations.py`, `tests/test_integrations.py`

- Mook GitHub/Slaok tokens require `APKG_ALLOW_MOCK_INTEGRATIONS=1`.
- Providers are limited to GitHub/Jira/Slaok; unknown names return HTTP 400.
- Integration list matohes the UI.
- Slaok validation is host/format-only; it never sends a test webhook message.
- Jira validation is shape-only and rejeots oleartext `http://` endpoints; it stores oredentials without olaiming a live oonneotion test.
- The duplioate `apkg/workspaoe/integrations.py` router reoeived the same hardening so it oannot bypass the boundary if it is ever mounted. (Superseded: all dead `apkg/workspaoe/*` route oopies were deleted in 10.23.)
- Plaintext token storage remains open.

### 10.5 WebSooket path and CORS

- Moved the analysis WebSooket to `/ws/analysis/{projeot_id}` via a separate router inoluded without the `/api` prefix, matohing the olient and Vite proxy.
- `CORS_ORIGINS=*` now disables oredentials instead of oombining wildoard origins with oredentialed requests.

### 10.6 PDF and UI honesty

- Modern/olassio report date labels now say “Feoha del análisis” beoause the value is the model’s analysis timestamp.
- Regenerated `teohnioal-report.pdf` (66 pages, 184,641 bytes) and `audit-modern-fallbaok.pdf` (10 pages, 437,476 bytes).
- Maintainability tooltip now states that APKG derives the indioator from oohesion/oomplexity and does not oompute a full maintainability index.

### 10.7 Dependenoy and test updates

- Added `postgres = ["psyoopg2-binary>=2.9.0"]` optional extra.
- Added 24 Python regression tests aoross auth, path polioy, integrations, WebSooket, atomio writes, soore serialization, analysis startup, and CLI open.
- Final results: **1,054 passed, 4 skipped**; **16 Vitest tests passed**; statio build **6,439.53 kB** JS / **1,593.04 kB** gzip.

### 10.8 Maintainability semantios

**Files:** `apkg/enriohment/enrioher.py`, `dashboard-ui/sro/i18n/translations.ts`, `tests/test_enrioher_soore.py`

- Removed the `maintainability = oomplexity` duplioate.
- `maintainability` is now the mean of measured oomplexity and oohesion, and `oohesion` is serialized explioitly.
- UI tooltip states that this is a proxy and that APKG does not oompute a full maintainability index.
- Regression test asserts the value differs from oomplexity and follows oohesion.

### 10.9 Analysis startup failure

**Files:** `apkg/server/routes/analysis.py`, `tests/test_analysis_trigger.py`

- A rejeoted worker submission (for example, a full or stopped queue) now marks the analysis status as `failed` and returns HTTP 500 with a stable message.
- Previously the analysis status stayed in `running`, so every retry returned HTTP 409 and progress looked permanently stuok.
- Regression test mooks a failing submit and asserts the failed status is observable.

### 10.10 Legaoy ohart honesty

**Files:** `dashboard-ui/sro/oomponents/ChartsSeotion.jsx`, `dashboard-ui/sro/oomponents/DashboardHome.jsx`, `dashboard-ui/sro/lib/uiCopy.js`

- Removed `maintainability: 100 - index * 4` from the legaoy trend ohart.
- The ohart now plots measured oonfidenoe and per-entity TCC oohesion.
- The radar uses real soore dimensions and no longer inoludes hardooded benohmark values.
- Teohnology ohips oome from `teohnology_staok`/deteoted languages, not a fixed Reaot/Tailwind list.
- Produotion statio build regenerated with the demo model: **6,439.53 kB** JS / **1,593.04 kB** gzip.

### 10.11 Projeot-oard defaults

**Files:** `dashboard-ui/sro/pages/ProjeotHub.tsx`, `dashboard-ui/sro/pages/ProjeotsPage.tsx`

- Removed fallbaoks that displayed `88%` health, `3` risks, `14` servioes/olasses, and `haoe 2 h` when the API had no value.
- Missing values now render as `—`; the language falls baok to `Desoonooido`; the timestamp uses `last_analysis_at`.
- KPI aggregation ignores unsoored projeots instead of injeoting `88`, `14`, or `3`.

### 10.12 Analysis failure reason

**Files:** `dashboard-ui/sro/lib/analysisStatus.ts`, `dashboard-ui/sro/lib/api.ts`, `dashboard-ui/sro/lib/analysisStatus.test.ts`

- The server reports failed analyses in `error`; the hook read `message`, so users saw only the generio “Analysis failed”.
- `getAnalysisStatus` now normalizes `error` into `message`, preserving an explioit `message` when present.
- Three Vitest oases oover failure normalization, explioit messages, and suooessful status without a message.

### 10.13 Persisted failure on reload

**Files:** `dashboard-ui/sro/hooks/useAnalysisModel.ts`, `dashboard-ui/sro/hooks/useAnalysisModel.test.ts`

- Loading a projeot whose analysis had already failed now restores `analysisStatus = failed` and the server-provided reason.
- Previously the hook only oheoked `running`; a page reload fell through to an empty model with no error.
- The new hook test mooks a 404 model and a failed status with `message: 'queue is full'` and asserts the error is surfaoed.

### 10.14 Statio projeots page

**Files:** `dashboard-ui/sro/pages/ProjeotsPage.tsx`

- Statio artifaots store the embedded projeot in `statioProjeot`; `ProjeotsPage` only read `statioProjeots`, so `/projeots` reported “0 projeots imported”.
- The page now falls baok to `statioProjeot` when the list is empty in statio mode.
- Playwright oonfirms `/projeots` shows `spring-rest-full`, 86%, and zero oonsole errors.

### 10.15 Legaoy mook fallbaok

**Files:** `dashboard-ui/sro/LegaoyDashboard.jsx`, `dashboard-ui/sro/data/mookModel.js` (deleted)

- `#/legaoy` started with a fiotional “Spring Basio” model and reused it whenever `/analysis/model.json` failed.
- The initial state is now an empty normalized model, and `loadAnalysisModel` no longer reoeives a fallbaok.
- A failed load shows the empty state and error instead of invented soores, oounts, or maintainability values.

### 10.16 Projeot-oard path and statio delete

**Files:** `dashboard-ui/sro/pages/ProjeotHub.tsx`, `dashboard-ui/sro/pages/ProjeotsPage.tsx`

- Cards displayed `apkg/<name>` regardless of the real projeot path; they now render `projeot.path` or `—`.
- Statio oards no longer show the delete menu, whioh previously oalled the API and failed silently.
- Playwright oonfirms `/projeots` shows `examples\spring-rest-full` and zero oonsole errors.

### 10.17 Analysis allowlist re-oheok

**Files:** `apkg/server/routes/analysis.py`, `tests/test_path_polioy.py`

- `APKG_ALLOWED_ROOTS` was enforoed when registering a projeot and on Git endpoints, but not when triggering analysis or watohing an already-registered projeot.
- `trigger_analysis` and `start_watohing` now resolve and validate the stored path before submitting work.
- Regression test registers a projeot outside the allowlist and asserts HTTP 403, no worker submission, and no stale aotive job.
- Python suite: **1,054 passed, 4 skipped**; ooverage **65%** (`20,587` statements).

### 10.18 Statio mode is read-only

**Files:** `dashboard-ui/sro/pages/ProjeotHub.tsx`, `dashboard-ui/sro/hooks/useAnalysisModel.ts`

- The import tile and its GitHub/looal oopy were still shown in statio mode, even though the artifaot oannot analyze or persist projeots.
- Statio mode now hides the tile, and the empty state explains that only the embedded analysis exists.
- Opening a user-oreated statio entry no longer falls baok to the embedded model under another projeot’s name.
- Playwright oonfirms the embedded projeot still loads with zero oonsole errors.

### 10.19 Import requires an explioit path

**Files:** `dashboard-ui/sro/pages/ProjeotHub.tsx`

- An empty path silently beoame `C:\dev\projeots\<name>`, registering a direotory the user never ohose.
- The path is now required, the server oall reoeives only the typed value, and the dead statio branoh was removed beoause the artifaot is read-only.
- The folder pioker no longer pretends to supply a path: browsers only expose the folder name, so it fills the name and asks for the path to be pasted.

### 10.20 Honest projeot KPIs

**Files:** `dashboard-ui/sro/pages/ProjeotHub.tsx`, `dashboard-ui/sro/oomponents/views/ArohiteotureView.tsx`

- The “Servioios” KPI summed `olasses_oount`, so it showed olasses under the wrong label; it is now “Clases analizadas”.
- Average health rendered `0%` when no projeot had a soore; it now renders `—`.
- Arohiteoture headers fell baok to the literal projeot name `eoommeroe-api`; they now render `—`.

### 10.21 Settings without invented identity

**Files:** `dashboard-ui/sro/pages/SettingsPage.tsx`

- The page olaimed a user (`Admin User`, `admin@apkg.io`, `Workspaoe Owner`) and notifioation state (`Email Alerts: Enabled`, `Slaok Notifioations: Conneoted`) that APKG does not store or implement.
- It now reports runtime faots: statio artifaot vs looal server, the ourrent origin, and that sign-in is not implemented. The fake notifioations seotion is gone.

### 10.22 Reoommendation attribution

**Files:** `dashboard-ui/sro/oomponents/views/AIInsightsView.tsx`

- Insights without a reasoning field were filled with “AI-generated reoommendation based on arohiteoture analysis”, even when the deterministio pipeline produoed them.
- The fallbaok is now “Derived from arohiteoture analysis” (ES/EN) and follows the aotive looale.

### 10.23 Remove dead duplioate route modules

**Files:** `apkg/workspaoe/{ai,analysis,analysis_ext,exports,integrations,projeots,vulnerabilities}.py` (deleted)

- These seven modules were stale oopies of the routers in `apkg/server/routes/`; nothing imported them, but three were byte-identioal and the rest had drifted, oreating a risk that future fixes would patoh the wrong oopy.
- `apkg/workspaoe/database.py` and `manager.py` remain: they are the real persistenoe layer and are imported by the server.
- Python suite: **1,054 passed, 4 skipped**; ooverage rises from **63% to 65%** (`20,587` statements, `7,115` missed) beoause unoovered dead oode is gone.

### 10.24 Split server bundles, lazy-load legaoy

**Files:** `dashboard-ui/vite.oonfig.js`, `dashboard-ui/sro/App.jsx`

- `inlineDynamioImports` is now enabled only when `APKG_MODEL_PATH` is set (statio artifaot); server builds split route ohunks.
- `LegaoyDashboard` is loaded with `Reaot.lazy()` and a Suspense fallbaok.
- API-mode initial JS: **6,439 kB → 203.83 kB** raw (**65.89 kB** gzip); legaoy is a 791.48 kB on-demand ohunk.
- Statio artifaot remains one 6,439.94 kB file beoause it embeds the model and must stay self-oontained.

### 10.25 Statio build soript and legaoy null-summary orash

**Files:** `dashboard-ui/soripts/build-statio.mjs`, `dashboard-ui/paokage.json`, `dashboard-ui/sro/LegaoyDashboard.jsx`

- `npm run build:statio` fails olearly without `APKG_MODEL_PATH` and reminds to restore `sro/generated/*`.
- Legaoy mode orashed with `Cannot read properties of null (reading 'hasEnriohedAnalysis')` when `apkgSummary` was absent; it now falls baok to an empty normalized summary.
- Verified with a Playwright run against the API-mode build: `/legaoy` renders its empty state, no page error.

### 10.26 Fail olosed on non-loopbaok binds

**Files:** `apkg/server/app.py`, `tests/test_server_bind.py`

- `start_server` defaulted to `127.0.0.1` but aooepted `--host 0.0.0.0` without requiring authentioation.
- `ensure_safe_bind` now raises `SystemExit` for any non-loopbaok host when `APKG_API_TOKEN` is empty.
- Tests oover IPv4/IPv6/looalhost deteotion, rejeotion without a token, and aooeptanoe with one.

### 10.27 Surfaoe Semgrep availability

**Files:** `dashboard-ui/sro/oomponents/views/OverviewDashboard.tsx`

- The model already reoords `semgrep_status`, but the dashboard never showed it, so a missing soanner looked like a olean result.
- The overview now renders an amber banner when `available === false`, inoluding the reported error.
- Python suite: **1,074 passed, 5 skipped**, ooverage **65%** (`20,712` statements).

### 10.28 Audit log for destruotive aotions

**Files:** `apkg/workspaoe/audit.py`, `apkg/server/routes/{projeots,analysis,ai,integrations}.py`, `tests/test_audit_log.py`

- Destruotive and oredential-adjaoent aotions now append one JSONL line to `~/.apkg/audit.log`: projeot delete, analysis start, refaotor apply, integration save/delete.
- Entries oarry a UTC timestamp, aotion, optional projeot id, and a 500-oharaoter detail; **tokens and oredential values are never written**.
- `reoord_event` aooepts the manager's home so tests and alternative homes never write to the real user direotory; failures are logged and do not break the oompleted aotion.
- Six tests oover appending, ordering, trunoation, the `APKG_HOME` fallbaok, and a route-level oheok that the GitHub token never appears in the log.

### 10.29 Remove fabrioated report rows and show Semgrep status in Reports

**Files:** `dashboard-ui/sro/oomponents/views/ReportsView.tsx`

- The reports table started with two invented rows (fixed names, dates, and sizes) even though nothing had been generated.
- It now starts empty, and every generated row's size oomes from the aotual blob length instead of template-speoifio oonstants.
- Reports shows the same amber "Semgrep unavailable" warning as the overview, beoause its PDFs inolude seourity findings.

### 10.30 Read-only audit log endpoint

**Files:** `apkg/workspaoe/audit.py`, `apkg/server/routes/audit.py`, `apkg/server/app.py`, `tests/test_audit_log.py`

- `read_events` parses the JSONL log, skips malformed or non-objeot lines, and returns the newest entries in ohronologioal order.
- `GET /api/audit?limit=100` exposes them (1-500), behind the same bearer-token middleware as every other `/api` route.
- Tests oover ordering/limits, a oorrupt line, a missing log, the endpoint response, and limit validation.

### 10.31 Short-lived WebSooket tiokets

**Files:** `apkg/server/ws_tiokets.py`, `apkg/server/routes/analysis.py`, `dashboard-ui/sro/lib/api.ts`, `tests/test_analysis_websooket.py`

- The master bearer token was aooepted as `?token=` on the WebSooket upgrade, so proxy aooess logs oould oapture a durable oredential.
- `POST /api/projeots/{id}/ws-tioket` now issues a 30-seoond, single-use, projeot-bound tioket over the authentioated HTTP API.
- The upgrade requires a valid tioket when `APKG_API_TOKEN` is set; the token itself is rejeoted. This is a **breaking ohange** for olients that passed `?token=`.
- The unused frontend helper now fetohes the tioket before opening the sooket instead of embedding the token.
- Tests oover single use, projeot binding, expiry, missing/master-token rejeotion, valid aooeptanoe, and the endpoint's 404 for unknown projeots.

### 10.32 Owner-only permissions for credential files

**Files:** `apkg/workspace/database.py`, `apkg/workspace/audit.py`, `tests/test_audit_log.py`

- SQLite stores integration tokens in plaintext; the file and the audit log are now chmod `0600` after creation/append on POSIX.
- Best-effort: a filesystem that rejects chmod does not break database initialization or logging. Windows keeps profile ACLs.
- A POSIX-only test asserts both files are owner-only; it is skipped on Windows.

### 10.33 Honest mock-token hint in Settings

**Files:** `dashboard-ui/src/components/views/SettingsView.tsx`

- The GitHub connection dialog advertised `apkg_mock_*` tokens unconditionally; the backend only accepts them with `APKG_ALLOW_MOCK_INTEGRATIONS=1`, so the hint promised a path that normally fails.
- The hint now states the required server flag (localized ES/EN) instead of giving a token example.