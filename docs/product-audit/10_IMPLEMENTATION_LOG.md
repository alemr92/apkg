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
| Auth/RBAC | Large cross-cutting feature; needs product decision and migration plan |
| Score serialization (`maintainability = complexity`) | Changes report semantics and tests; documented as P1 |
| Full bundle split | Requires route refactor and performance budget; documented as top roadmap item |
| Postgres driver declaration | Optional path; should be added with tests |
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

**Final results:** 1,029 Python tests passed / 4 skipped; 12 Vitest tests passed; build succeeded; static artifact had zero console errors.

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
