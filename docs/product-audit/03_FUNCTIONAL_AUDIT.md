# Functional Audit

**Scope:** Every user-facing capability reachable from the workspace, CLI, and API.  
**Method:** Source inspection, API calls, browser sessions, screenshots, unit/integration tests, and PDF text extraction.  
**Labels:** **Verified**, **Partial**, **Missing**, **Environment-blocked**.

---

## 1. Functional scorecard

| Area | Capability | Status | Evidence |
|---|---|---|---|
| Onboarding | Import local repository | Verified | `POST /api/projects`; live `spring-basic-audit` registered |
| Analysis | Java/Spring scan | Verified | Score 39.83/F, 5 classes, 5 endpoints |
| Analysis | Deterministic output | Verified | Same model shape/fingerprint on repeat runs; no mandatory network |
| Analysis | Semgrep rules | Environment-blocked | CLI absent; status now explicit |
| Analysis | Git hotspots | Partial | GitPython history bounded to 50 commits; no PyDriller |
| Model | Structured JSON | Verified | `model.json` with entities, relations, score, insights |
| Dashboard | Live overview | Verified | Screenshot `live-overview.png` |
| Dashboard | Static/offline artifact | Verified | `static-overview.png`, 22 nodes, 5 connections |
| Dashboard | Topology | Verified after fix | Internal calls now produce edges |
| Dashboard | Timeline | Verified | Static one-point timeline; live snapshot timeline |
| Dashboard | Risks/compliance | Partial | Static risk indicators, no runtime risk feed |
| Dashboard | Infrastructure | Partial | Deterministic stack inventory only, explicitly no telemetry |
| Dashboard | Services/applications | Partial | Entity tables and static risk; some metrics are proxies |
| AI | Deterministic assistant | Verified | Query matching over model/smells/cycles |
| AI | OpenAI mode | Untested | Requires stored token/network; not required for core |
| Git | Snapshot compare | Verified via tests | Envelope unwrapping + summary extraction |
| Git | Branch/commit compare | Partial | Mocked regression only; no live remote clone |
| Exports | PDF/HTML/CSV/JSON | Verified | Four PDFs; API tests |
| Exports | Modern Playwright PDF | Verified in this environment | 10-page audit PDF |
| Settings | Appearance | Verified | Theme controls |
| Settings | Profile/team/billing/API keys/notifications | Missing | Replaced with honest “not implemented” panels |
| Integrations | GitHub/Jira/Slack credential validation | Partial | Server validation; no sync/notification worker |
| Refactor | Safe review annotation | Partial, opt-in | Disabled by default; preview/confirm/backup |
| Admin | Auth/RBAC/audit log | Partial | Optional bearer token; no RBAC or audit log |
| Ops | Worker/watcher | Partial | Lifecycle fixed; no soak test |
| Ops | Multi-project portfolio | Partial | Basic summary; no scheduled analysis |
| Ops | Vulnerability/SCA | Missing | No dependency scanner |

---

## 2. Detailed journeys and observed behavior

### 2.1 Import and analyze

**Flow:** create project → analyze → poll status → open snapshot.

**Observed:** A live analysis of `spring-basic-audit` completed and persisted a model. The overview showed **40/100**, grade **F**, **5 classes**, **5 endpoints**. The insight text was initially wrong because the generator read stale/incorrect fields; after the fix it reads:

> “Arquitectura necesita mejoras (Score: 40/100, Grado: F)”

**Remaining issues:**
- Analysis progress is coarse; long runs depend on polling.
- No cancellation endpoint was found.
- Semgrep absence is now recorded, but the UI does not yet show a prominent “Semgrep unavailable” badge on the overview.
- Analysis of very large repositories was not load-tested.

### 2.2 Static artifact

**Flow:** build with `APKG_MODEL_PATH` → serve `dist/` → open static route.

**Observed final state:**
- Project name: `spring-rest-full`.
- Score **86/B**.
- Maintainability **3%** (cohesion-derived fallback).
- **27** entities, **22** topology nodes, **5** connections.
- Risk feed: “No active risk alerts”, label **Static model** (not “Live”).
- Zero console errors.

**Fixed defects:**
- Embedded model still probed `/api/health` and produced a 404.
- Static app tried to load a sibling `model.json`.
- Score/grade/class counts were zero because the code expected a different model shape.
- Timeline attempted API calls.
- Stale `sessionStorage` static flags persisted even after a live API became available.
- `Maintainability` became `NaN` when only a cohesion object existed.
- Topology displayed zero connections despite internal relations.

### 2.3 Topology

**Problem:** Edges were built from `entity.dependencies`, which are Java imports (e.g. `java.util.List`, Spring annotations), not internal class calls. Result: “22 nodes · 0 connections”.

**Fix:** add edges from `model.relations.calls` and `model.relations.dependencies` in both `TopologyCard` and `TopologyView` (system and layer modes), with ID normalization and de-duplication.

**Verified:** static artifact now reports **22 nodes · 5 connections**. The live model has 2 internal calls (`UserController → UserService`, `UserService → UserRepository`); the same code path is used.

**Remaining:** the topology detail panel no longer fabricates a “health %”; it shows LOC and method count. Edges are limited to known nodes, so external libraries are intentionally not drawn.

### 2.4 Settings and integrations

Before the audit, several screens simulated features that did not exist:

- Profile: invented name/email and a Save button that did nothing.
- Team: fictitious teammates and a nonfunctional invite.
- Billing: fake “PRO PLAN $49/month” and next billing date.
- API keys: generated a random display string in browser memory; no access control.
- Notifications: toggles stored in session storage; no sender.
- Integrations: listed providers whose tokens were merely stored if longer than three characters.
- Infrastructure: displayed hardcoded CPU/memory/latency as if live.

**Current state:**
- Profile/team/billing/API keys/notifications show explicit “not implemented” panels.
- Integrations list only **GitHub, Jira, Slack** (providers with server validation) and state that no sync/notification worker exists.
- The project import modal only offers the implemented local-path flow; the former GitHub/ZIP selectors were removed and the limitation is stated.
- Infrastructure shows a deterministic stack inventory and “No runtime telemetry”.

This is more honest but less “complete”. The product decision is deliberate: **do not fake enterprise features**.

### 2.5 AI assistant

- If `openai_token` is configured, the server calls `api.openai.com` (`gpt-4o-mini`) with a 10-second timeout.
- On failure, it silently falls back to deterministic model querying.
- The fallback handles smells, cycles, score/health, class names, and a general help response.

**Status:** deterministic path **Verified** in source; OpenAI path **Untested** (no token/network test). The fallback is not a general natural-language assistant; it is intent matching over the model.

### 2.6 Exports

- `POST /api/projects/{id}/export` accepts `type` only; `extra="forbid"` rejects a client model.
- ReportLab is the default; Playwright is opt-in.
- HTML counterpart is sanitized before optional rendering.

**Verified artifacts:**
- Audit PDF: 6 pages, 14,067 bytes.
- Onboarding PDF: 52 pages, 130,441 bytes.
- Technical PDF: 66 pages, 184,641 bytes; footer/version fixed; date labelled “Fecha del análisis”.
- Modern audit PDF: 10 pages, 437,476 bytes; mojibake and stale `v1.1.0` fixed; date labelled “Fecha del análisis”.

**Remaining:** reports use the model’s analysis timestamp, which can be stale if the model is old; the label is now accurate. PDFs are functional but not brand-polished.

### 2.7 Refactor assistant

The previous endpoint could write source files based on hardcoded recommendation IDs and had no auth. It is now:

1. Disabled unless `APKG_ENABLE_REFACTOR=1`.
2. Preview by default (`dry_run=true`).
3. Requires `confirm=true` to write.
4. Resolves only a class file inside the registered project.
5. Rejects symlinks and paths outside the root.
6. Sanitizes newlines to prevent code injection.
7. Creates a backup in the workspace.
8. Inserts only a review annotation, not an architectural rewrite.

**Status:** safe but limited. It should be described as a **review annotation workflow**, not automatic refactoring.

---

## 3. Functional defects fixed in this audit

| # | Defect | Impact | Fix |
|---|---|---|---|
| F1 | Static build still called `/api/health` | Guaranteed 404/errors | Early embedded-model detection |
| F2 | Static build attempted `model.json` fetch | 404/noise | Skip when embedded model exists |
| F3 | Static score/grade/class counts were zero | Misleading empty dashboard | Derive from architecture score/entities |
| F4 | Static timeline called live API | Empty/error timeline | Build local timeline |
| F5 | Stale static flags persisted | Live API invisible after artifact | Clear flags when API live |
| F6 | Maintainability `NaN` | Broken KPI | Cohesion-aware fallback |
| F7 | Topology 0 connections | Wrong architecture picture | Use internal relations |
| F8 | Fabricated topology health | False precision | Removed |
| F9 | Risk feed said “Live” in static mode | False freshness | “Static model” |
| F10 | Insight score/grade read wrong fields | Wrong recommendation text | Correct fields + regression tests |
| F11 | Git comparison returned zeros | Useless compare | Unwrap pipeline envelope |
| F12 | Hotspots always empty | Missing feature | Bounded GitPython history |
| F13 | Semgrep failure hidden | False “clean” result | Explicit status/error |
| F14 | Fake settings/team/billing/API keys | Trust erosion | Honest unavailable panels |
| F15 | Fake integration providers | False capability | Limit to validated providers |
| F16 | Fake infrastructure telemetry | False operational data | Static inventory + disclaimer |
| F17 | PDF footer/version/mojibake | Unprofessional/incorrect reports | Fixed + regenerated |

---

## 4. Missing capabilities (not defects, product gaps)

1. Authentication, RBAC, audit log.
2. Multi-user/team workspaces, invitations.
3. Scheduled/CI analysis and notifications.
4. Real runtime telemetry (APM/trace ingestion exists as an endpoint but no collector/UI story).
5. Dependency/SCA vulnerability scanning.
6. Kotlin/.NET/Python/TypeScript language support.
7. Cancellation and pause/resume for long analyses.
8. Migration framework for workspace schema.
9. Report branding/templates.
10. Fine-grained diff drill-down between snapshots.

---

## 5. Functional verdict

The **deterministic analysis → model → workspace → export** path is real and useful. The audit materially improved trust by removing fabricated values and fixing silent-zero behavior. The remaining functional risk is not the core; it is the expectation gap around optional analysis, enterprise settings, and multi-user operation.

**Recommendation:** market APKG as a local architecture workbench and reporting tool. Do not market the refactor endpoint as automatic remediation, the integrations as sync connectors, or the infrastructure view as monitoring.
