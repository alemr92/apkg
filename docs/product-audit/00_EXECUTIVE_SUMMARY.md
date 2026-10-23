# APKG Product Audit — Executive Summary

**Product:** APKG — AI Project Knowledge Generator  
**Version audited:** 2.6.0 (`9c662c9`, working tree with audit fixes)  
**Audit date:** 2026-10-22  
**License:** MIT  
**Audit type:** Source, runtime, API, browser, PDF, accessibility, performance, and security review.

---

## Verdict

APKG is a **credible local architecture-intelligence workbench** with a genuinely useful deterministic core. It can analyze Java/Spring repositories, produce a structured model, render an interactive workspace, compare snapshots, and export reports without requiring an LLM.

It is **not yet a production-ready multi-user platform**. The most important blockers are the absence of authentication/authorization, a 6.4 MB single-page bundle that produces poor mobile performance, incomplete test coverage in server/workspace code, optional-analysis features that are silently unavailable in this environment, and several product surfaces that previously displayed invented data.

**Recommendation:** conditional go for **single-user, local, or consultant-controlled use**. No-go for an internet-exposed or multi-tenant deployment until the P0/P1 items in the roadmap are closed.

| Dimension | Rating | Basis |
|---|---|---|
| Functional value | Good | 42 API operations, deterministic Java analysis, dashboard, exports, Git comparison |
| Correctness / trust | Fair → Good | Several silent-zero and fabricated-data defects fixed in this audit |
| Security | Fair (local only) | No auth layer; refactor endpoint hardened; local-only binding is the main control |
| UX / visual | Good | Coherent dark workspace; Lighthouse accessibility 100; small-text and mobile performance issues |
| Performance | Poor | 6,439.61 kB JS; mobile Lighthouse performance 25, LCP 34.7 s |
| Test depth | Fair | 1,029 Python tests pass, 63% coverage; 12 frontend tests; critical UI paths not covered |
| Operability | Fair | Workspace-local storage, minimal schema migrations, no auth, optional dependencies fail softly unless surfaced |
| Documentation | Fair | Strong README/architecture docs, but large amounts of root-level debug/session clutter |

---

## What this audit changed

The audit did not stop at findings. The following **verified** fixes are in the working tree:

1. **Refactor endpoint is no longer an unauthenticated arbitrary source writer.** Disabled by default; opt-in with `APKG_ENABLE_REFACTOR=1`; preview-first; requires `confirm=true`; validates the target class name; rejects symlinks and paths outside the project; writes a backup; inserts only a sanitized review annotation. Regression tests cover disablement, preview, apply, traversal/fallback, and newline injection.
2. **Export API rejects client-supplied models.** `ExportRequest` now uses `extra="forbid"`. PDFs are generated only from the persisted workspace model.
3. **Optional Playwright PDF rendering is hardened.** Model-derived strings are HTML-escaped; Mermaid runs with `securityLevel: 'strict'`.
4. **Modern PDF encoding and version metadata fixed.** Mojibake literals were replaced; the report now uses the running APKG version instead of stale model metadata.
5. **Technical PDF footer fixed.** It no longer says “Informe visual de onboarding”; cover/version now use `2.6.0`.
6. **Git comparison stops silently returning zeros.** Pipeline envelopes are unwrapped; summary extraction reads the real model shapes.
7. **Git hotspots now have real data.** `GitInfo.get_recent_commits()` supplies bounded commit/file history; the endpoint has a GitPython fallback for older snapshots.
8. **Semgrep failures are visible.** Timeout, non-zero exit, and missing CLI are recorded in `semgrep_status` and error collection instead of being reported as “0 findings”.
9. **Worker watcher lifecycle fixed.** The loop no longer captures stale state; exceptions are logged.
10. **Insight scoring fixed.** The generator now reads `overall_score`/`overall_grade`, supports dataclass and serialized dict shapes, and uses real dimensions. Regression tests added.
11. **Fabricated UI data removed.** Hardcoded deltas, random sparklines, invented scores, fake uptime, placeholder integrations, fake billing/team/API-key screens, fake runtime telemetry, and a fabricated topology “health” metric were removed or replaced with honest empty states.
12. **Static artifact fixed.** Embedded model detection no longer probes `/api/health`; score/grade/entity counts derive from the embedded model; stale static flags are cleared when a live API is present; static timeline works without API calls.
13. **Topology now renders internal calls.** Edges come from `model.relations.calls/dependencies`, not Java import lists. Verified static artifact: **22 nodes, 5 connections** (previously 0).
14. **Deterministic chart rendering.** Compliance bars disable animation so exported/screenshot artifacts are reproducible.

---

## Evidence highlights

### Tests and build

| Check | Result | Status |
|---|---|---|
| Python suite | **1,029 passed, 4 skipped** in 74.64 s | Verified |
| Python coverage | **63%** overall (`21,224` statements, `7,902` missed) | Verified |
| Frontend tests | **12 passed** across 4 Vitest files | Verified |
| Production build | JS **6,439.61 kB** (1,592.82 kB gzip), CSS 138.39 kB | Verified |
| Chunk warning | Single chunk > 2,000 kB | Verified |

### Static dashboard artifact

- Route: `#/project/static-project/snapshot/latest/overview`
- Embedded `spring-rest-full` model, score **86 / B**, maintainability **3%**, 27 entities, **22 topology nodes**, **5 connections**.
- **Zero console errors** after reload.
- Screenshot: `evidence/static-overview.png`.

### Lighthouse (static artifact)

| Category | Mobile | Desktop |
|---|---:|---:|
| Performance | **25** | **55** |
| Accessibility | **100** | **100** |
| Best practices | **79** | **81** |
| SEO | **90** | **90** |
| FCP | 34.2 s | 5.6 s |
| LCP | 34.7 s | 5.7 s |
| TBT | 4,150 ms | 120 ms |
| CLS | 0 | 0 |
| Total transfer | 6,613 KiB | 6,613 KiB |
| Unused JS | 3,821 KiB | 3,830 KiB |
| Console errors | 0 | 0 |

The gap is dominated by the monolithic embedded-model bundle, not by server latency. Best-practice deductions include localhost HTTP, missing source maps, and 11.26% of text below 12 px. Color contrast is **not** counted against accessibility by Lighthouse; axe contrast results for `oklch()` were treated as unreliable.

### PDFs

| Artifact | Pages | Bytes | Status |
|---|---:|---:|---|
| `audit-report.pdf` (ReportLab) | 6 | 14,067 | Text extraction verified |
| `onboarding-report.pdf` | 52 | 130,441 | Text extraction verified; header says onboarding correctly |
| `technical-report.pdf` | 66 | 184,636 | Footer/version fixed during audit |
| `audit-modern-fallback.pdf` (Playwright) | 10 | 437,482 | Mojibake and stale `v1.1.0` fixed; text extraction verified |

The PDFs prove that optional Playwright rendering works in this environment. The default remains ReportLab/offline-first.

---

## Top five next improvements

1. **Split the dashboard bundle and lazy-load the embedded model.** Target initial JS < 1.5 MB and mobile LCP < 4 s. Move React Flow, Cytoscape, Mermaid, Recharts, and the model behind route-level dynamic imports; add a compressed model loader.
2. **Add an authentication and authorization boundary.** Require a local token at minimum; add project-scoped roles before advertising multi-user use. Today any local process that can reach the API can read/delete projects and mutate workspace state.
3. **Make optional analysis trustworthy.** Install/verify Semgrep in CI or expose an explicit “not installed” badge in the UI; add SCA/dependency vulnerability scanning; add a real Java parser fixture matrix (records, sealed classes, annotations, generics, multi-module builds).
4. **Raise test depth on the server and workspace layers.** `workspace/*` and several server modules are at 0–32% coverage. Add contract tests for every one of the 42 operations, persistence migrations, worker crash/restart, and export boundaries.
5. **Finish or remove the half-built product surfaces.** Replace the remaining mock/partial settings and integration screens with real workflows or remove them from navigation. Add runtime telemetry only when a real collector exists; otherwise keep the current “No runtime telemetry” state.

---

## Go / no-go

| Scenario | Decision |
|---|---|
| Local developer analyzes their own Spring repository | **Go** |
| Consultant runs APKG on a trusted laptop and exports PDFs | **Go**, with refactor disabled |
| Shared internal server used by multiple teams | **No-go** until auth/RBAC, audit logging, and Postgres storage exist |
| Internet-facing SaaS | **No-go** |

No push, tag, release, or deployment was performed. The audit changes are committed locally after the 15 documents are written.
