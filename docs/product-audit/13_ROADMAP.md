# Product and Engineering Roadmap

**Horizon:** 90 days.  
**Assumption:** APKG remains local-first; shared deployment is a later, explicit decision.  
**Rule:** every item has an observable acceptance criterion.

---

## 1. Top five next improvements

| Rank | Improvement | Why | Effort | Acceptance |
|---|---|---|---|---|
| 1 | **Split the dashboard bundle** | Mobile performance 25 / LCP 34.7 s; blocks usability | M | Initial JS < 1.5 MB raw / < 450 kB gzip; mobile LCP < 2.5 s; Lighthouse perf ≥ 70 |
| 2 | **Add authentication + project-scoped authorization** | 42 unauthenticated operations; shared use unsafe | M | All `/api/*` requires a local token; project roles enforced; audit log for destructive actions |
| 3 | **Canonical model/score schema** | Maintainability duplicates complexity; shapes drift | S/M | One JSON Schema; round-trip tests; `maintainability` measured or explicitly `null` |
| 4 | **Make optional analysis visible and reliable** | Semgrep/PyDriller absence can look like “clean” | S | UI badge with available/unavailable/error; CI installs Semgrep; “0 findings” only when tool ran |
| 5 | **Raise server/workspace test depth** | 0–35% coverage where data loss lives | M | Workspace/server ≥ 70%; contract tests for all 42 ops; migration tests |

---

## 2. Days 0–30 — stabilize and make it fast

### P0 security

- [ ] Local API token generated on first run; `Authorization: Bearer` required.
- [ ] Bind explicitly to `127.0.0.1` in launch scripts; document `0.0.0.0` risk.
- [ ] Reject `CORS_ORIGINS=*` when credentials are enabled.
- [ ] Path allowlist for project/Git APIs.
- [ ] Add audit log for delete/analyze/refactor/integration changes.

**Acceptance:** unauthenticated request → 401; token request → 200; traversal attempt → 400; audit row written.

### P0 performance

- [ ] `React.lazy()` route/view imports.
- [ ] Manual vendor chunks: react, charts, topology, mermaid, legacy.
- [ ] Lazy-load model (runtime JSON or separate chunk).
- [ ] Remove vis-network or make it lazy; choose one graph library per view.
- [ ] Add bundle-size check to CI.

**Acceptance:** initial JS < 1.5 MB raw; mobile Lighthouse performance ≥ 70; zero console errors.

### P1 correctness and trust

- [ ] Fix `_serialize_score()` semantics; separate `maintainability` and `complexity`.
- [ ] Define `AnalysisModel` JSON Schema and validate at workspace write/read.
- [ ] Add `semgrep_status` badge to overview/reports.
- [ ] Add SCA (`pip-audit`, `npm audit`, Trivy) and SBOM.
- [ ] Regenerate demo model so PDF timestamps/version reflect current data.

**Acceptance:** score dimensions are independently measured; stale metadata cannot masquerade as fresh.

### P1 housekeeping

- [ ] Move `debug_*.py`, `check_*.py`, one-off `test_*.py` to `scripts/dev/` or delete.
- [ ] Archive root session summaries under `docs/history/`.
- [ ] Add a clean `npm run build:static` script.
- [ ] Document the tracked `src/generated/*` workflow and restore step.

---

## 3. Days 31–60 — reliability and evidence

### Reliability

- [ ] Atomic snapshot writes (temp dir + rename).
- [ ] Per-project analysis lock.
- [ ] Worker leases/heartbeats and startup reconciliation for stale jobs.
- [ ] Retry/cancel for analysis and PDF jobs.
- [ ] Disk quota and max repository size.

**Acceptance:** kill worker mid-analysis → no partial snapshot; restart reconciles; no duplicate concurrent analysis.

### Testing

- [ ] Contract tests for all 42 API operations (success + error).
- [ ] Migration tests from v1/v2 SQLite fixtures; Postgres smoke test.
- [ ] Playwright E2E: import → analyze → overview → topology → export.
- [ ] axe accessibility checks on overview/settings/reports.
- [ ] Visual regression baseline for static artifact.
- [ ] Large-repository benchmark (5K files) and memory profile.

**Acceptance:** coverage gates enforced; E2E green; benchmark recorded.

### Product honesty

- [ ] Optional-feature availability panel (Semgrep, PyDriller, Playwright, OpenAI).
- [ ] “Why is this score 40?” drill-down with weights and dimension evidence.
- [ ] Empty-state copy for infrastructure/settings that points to a real next action.
- [ ] PDF “generated at” uses actual generation time, not model metadata.

---

## 4. Days 61–90 — shared readiness (only if approved)

- [ ] RBAC: owner/editor/viewer per project.
- [ ] Postgres production path (`psycopg2` extra, migrations, pooling).
- [ ] Encrypted credential storage (OS keychain or app key).
- [ ] Scheduled/CI analysis and notification worker (only if implemented end-to-end).
- [ ] Report branding/templates (logo, palette, cover).
- [ ] Optional language expansion (Kotlin first, then .NET/Python) only after Java depth is proven.
- [ ] Managed retention/backup policy.

**Acceptance:** two users can work concurrently without lost writes; credentials are not plaintext; audit trail is queryable.

---

## 5. What not to build yet

| Idea | Why defer |
|---|---|
| Full automatic refactoring | Current annotation workflow is safe; real refactors need semantic parsing and review UX |
| Multi-tenant SaaS | Auth/RBAC/ops not ready |
| More dashboard screens | Performance and trust are the bottlenecks, not screen count |
| Another graph library | Already too many |
| LLM-first analysis | Contradicts the deterministic/offline differentiator |
| Mobile-native app | Web performance must be fixed first |

---

## 6. Success metrics

| Metric | Current | 30 days | 90 days |
|---|---:|---:|---:|
| Mobile Lighthouse performance | 25 | 55 | 70+ |
| Initial JS (raw) | 6.44 MB | 2.5 MB | < 1.5 MB |
| Mobile LCP | 34.7 s | 6 s | < 2.5 s |
| Python coverage | 63% | 68% | 75% |
| Workspace/server coverage | 0–35% | 50% | 70% |
| Unauthenticated API ops | 42 | 0 | 0 |
| Optional-tool status visible | No | Yes | Yes |
| E2E journeys | 0 | 1 | 4 |
| SCA in CI | No | Yes | Yes |

---

## 7. Release gates

A release may be tagged only when:

1. All tests pass and coverage gates hold.
2. Lighthouse mobile ≥ 70 on the static artifact.
3. No P0 security finding open.
4. Optional tools report availability explicitly.
5. PDFs are regenerated and text-verified.
6. `src/generated/*` is restored to the intended tracked state.
7. Changelog and audit docs are updated.

**Current status:** not release-ready for shared use. Release-ready for a local, trusted, single-user preview with the caveats in this audit.
