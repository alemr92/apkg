# Testing and Quality Audit

**Environment:** Python 3.14.0, pytest 9.1.1, coverage 7.1.0; Node 22.12.0, Vitest 2.1.9.  
**Evidence:** `evidence/pytest-coverage.txt`, command output in this audit.

---

## 1. Results

| Suite | Result | Duration |
|---|---|---|
| Python | **1,054 passed, 4 skipped** | 173.87 s |
| Python coverage | **63%** (`21,305` statements, `7,833` missed) | - |
| Frontend | **16 passed, 6 files** | 3.71 s |
| Production build | Success; single 6.4 MB JS chunk (static model) / 5.5 MB (API mode) | 23.27 s / 30.34 s |
| Static artifact smoke test | No console errors; score 86/B; 22 nodes/5 connections | Manual |

### Test files

- 39 Python test files, ~9,558 LOC.
- Golden tests for `spring-basic`.
- Integration pipeline tests.
- API contract tests.
- Analyzer, parser, scoring, smells, exporters, workspace, worker, Git, security regressions.
- API auth, path policy, integration boundary, analysis WebSocket, and atomic workspace writes.
- Frontend: `staticMode`, `timeline`, `useTimeline`, `TimelineView`, `analysisStatus`, `useAnalysisModel`.

### Skips

Four tests are skipped. They were not individually triaged in this audit; skipped tests should be either justified with a reason or removed.

---

## 2. Coverage analysis

| Area | Coverage | Assessment |
|---|---:|---|
| **Total** | **63%** | Fair |
| Core analysis / scoring / smells | 70–96% | Good |
| Legacy PDF exporter | 82% | Good |
| Audit PDF (ReportLab) | 96% | Good |
| Technical PDF (ReportLab) | 99% | Good |
| Modern PDF exporters | 5–14% | Poor; browser-dependent |
| `server/routes/ai.py` | 59% | Weak |
| `server/routes/exports.py` | 35% | Boundary-only |
| `server/routes/git_routes.py` | 17% | High risk |
| `workspace/projects.py` | 0% | High risk |
| `workspace/ai.py` | 0% | High risk |
| `workspace/exports.py` | 0% | High risk |
| `workspace/integrations.py` | 0% | High risk |

Coverage is a proxy, not a quality guarantee. The most concerning gap is that the **persistence and API boundary** — where data loss and security bugs live — is the least covered.

---

## 3. Regression tests added

`tests/test_security_regressions.py` covers:

1. Refactor disabled by default (HTTP 403).
2. Preview does not write.
3. Apply creates a backup and sanitizes newline injection.
4. Refactor never falls back outside the project root.
5. Export rejects a client-supplied model (HTTP 422).
6. HTML sanitizer escapes model strings and title; Mermaid strict.
7. Git comparison unwraps the pipeline envelope and extracts real metrics.
8. Branch analysis returns the model, not the envelope.
9. Git history collects commit files.
10. Worker watcher lifecycle and Semgrep status propagation.

`tests/test_insight_generator.py` adds two tests for `overall_score`/`overall_grade` and dataclass/dict dimension shapes.

Post-audit hardening tests:

- `tests/test_api_auth.py`: token disabled/enabled, health public, 401 on wrong/absent token, CORS preflight, wildcard-origin credential guard.
- `tests/test_path_policy.py`: allowlist parsing, inside/outside project registration, Git endpoint rejection, analysis-trigger re-check, path normalization.
- `tests/test_integrations.py`: mock tokens rejected by default, explicit opt-in, unsupported providers rejected, provider list limited to GitHub/Jira/Slack, Slack validation sends no test message, and Jira rejects cleartext HTTP.
- `tests/test_analysis_websocket.py`: `/ws/analysis/{id}` is available outside `/api`; token is required and accepted when configured.
- `tests/test_workspace_atomic_writes.py`: atomic replacement leaves complete JSON and no temp files; model and snapshot writes use the same path.
- `tests/test_enricher_score.py`: maintainability is the documented complexity+cohesion proxy, not a duplicate of complexity.
- `tests/test_cli.py`: `apkg open` launches the generated dashboard and fails clearly when the artifact is missing.
- `tests/test_analysis_trigger.py`: a worker submission failure marks the analysis status `failed` instead of leaving it stuck in `running`.

`dashboard-ui/src/lib/staticMode.test.ts` covers:
- embedded-model detection,
- JSON health response treated as live,
- failed health response treated as static.

---

## 4. Determinism

**Verified:**
- Core analysis is deterministic and LLM-free.
- Static artifact renders the same score/entities/connections on reload.
- Compliance bars no longer animate, so screenshots are stable.
- No console errors in the final static artifact.

**Not verified:**
- Determinism across machines/JDK versions.
- Determinism of Semgrep findings (tool absent).
- Determinism of PDF byte output across browsers/fonts (visual output can vary).
- Git snapshot IDs/fingerprints across time zones.

**Recommendation:** add a golden-model fixture and compare normalized JSON (excluding timestamps/paths) in CI.

---

## 5. Missing test layers

| Layer | Status | Risk |
|---|---|---|
| Unit tests | Good in core | Some modules untested |
| API contract tests | Partial | 42 operations, not all covered |
| Persistence/migration tests | Missing | Upgrades and data loss |
| Worker crash/restart tests | Partial | Stale jobs |
| E2E browser tests | Missing | UI regressions |
| Visual regression tests | Manual screenshots only | Layout drift |
| Accessibility tests (axe/Playwright) | Missing | WCAG regressions |
| Performance budgets | Missing | Bundle regressions |
| Load/soak tests | Missing | Large repos/concurrency |
| Security tests | Partial | Refactor/export/XSS covered; auth/path allowlist not |
| SCA/dependency audit | Missing | Supply chain |

---

## 6. Quality recommendations

1. **Set package-level coverage gates:** `apkg/workspace` ≥ 70%, `apkg/server` ≥ 70%, global ≥ 70%.
2. **Add API contract tests for all 42 operations**, including error paths and `extra="forbid"` boundaries.
3. **Add migration tests** from v1 and v2 fixtures.
4. **Add Playwright E2E** for import → analyze → overview → topology → export.
5. **Add axe accessibility checks** for overview, settings, and reports.
6. **Add deterministic model snapshot tests** with normalized paths/timestamps.
7. **Add bundle-size and Lighthouse CI budgets.**
8. **Triage the four skipped tests** and document why they are skipped.
9. **Install Semgrep in CI** or add an explicit “optional tool unavailable” test matrix.
10. **Add a large-repository benchmark** (5K files) to validate the README claim.

---

## 7. Testing verdict

The test suite is **broad and useful**, especially for the analysis engine. It is not yet a release gate for a shared product. The audit added focused regressions for the most dangerous defects, but the workspace/server layers need contract, migration, and E2E coverage before APKG can claim production readiness.
