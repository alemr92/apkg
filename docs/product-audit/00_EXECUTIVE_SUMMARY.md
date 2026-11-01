# APKG Product Audit — Executive Summary

**Product:** APKG — AI Project Knowledge Generator  
**Version audited:** 2.6.0 (`84d2640` plus post-audit hardening in the working tree)  
**Audit date:** 2026-10-24  
**License:** MIT  
**Audit type:** Source, runtime, API, browser, PDF, accessibility, performance, and security review.

---

## Verdict

APKG is a **credible local architecture-intelligence workbench** with a genuinely useful deterministic core. It can analyze Java/Spring repositories, produce a structured model, render an interactive workspace, compare snapshots, and export reports without requiring an LLM.

It is **not yet a production-ready multi-user platform**. The most important blockers are the absence of authorization/RBAC, the 6.4 MB single-file static artifact that produces poor mobile performance, incomplete test coverage in server/workspace code, optional-analysis features that are silently unavailable in this environment, and several product surfaces that previously displayed invented data. Server-served builds now split into route chunks: initial JS is **203.83 kB** raw / **65.89 kB** gzip.

Optional bearer authentication (`APKG_API_TOKEN`) and an optional filesystem allowlist (`APKG_ALLOWED_ROOTS`) now exist, but both are opt-in and neither replaces project-scoped authorization.

**Recommendation:** conditional go for **single-user, local, or consultant-controlled use**. No-go for an internet-exposed or multi-tenant deployment until the P0/P1 items in the roadmap are closed.

| Dimension | Rating | Basis |
|---|---|---|
| Functional value | Good | 44 API operations, deterministic Java analysis, dashboard, exports, Git comparison |
| Correctness / trust | Fair → Good | Several silent-zero and fabricated-data defects fixed in this audit |
| Security | Fair (local only) | Optional bearer token, path allowlist, hardened refactor; no RBAC or audit log |
| UX / visual | Good | Coherent dark workspace; Lighthouse accessibility 100; small-text and mobile performance issues |
| Performance | Fair | Server mode initial JS **203.83 kB** (65.89 kB gzip); static single-file artifact **6,440.36 kB**; mobile Lighthouse still poor for the artifact |
| Test depth | Fair | 1,074 Python tests pass, ~66% coverage; 16 frontend tests; critical UI paths not covered |
| Operability | Fair | Workspace-local storage, minimal schema migrations, optional auth/allowlist, soft-failing optional dependencies |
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
15. **Optional API authentication.** `APKG_API_TOKEN` protects `/api/*` and the analysis WebSocket; the dashboard forwards `VITE_APKG_API_TOKEN`. Health/docs stay public for readiness and local exploration.
16. **Optional filesystem allowlist.** `APKG_ALLOWED_ROOTS` confines project registration and synchronous/async Git endpoints. Symlinks are resolved before comparison.
17. **Atomic workspace writes.** Model, snapshot, and project metadata JSON are written to a same-directory temp file and `os.replace`d, preventing truncated files after a crash.
18. **Integration boundary tightened.** Mock tokens require `APKG_ALLOW_MOCK_INTEGRATIONS=1`; providers are limited to GitHub/Jira/Slack; unsupported names return HTTP 400; Slack validation no longer sends a test message.
19. **WebSocket path corrected.** The analysis socket is now exposed at `/ws/analysis/{id}` (matching the Vite proxy and client) instead of the accidental `/api/ws/...` path, and it honors the API token.
20. **CORS wildcard guarded.** `CORS_ORIGINS=*` no longer combines with credentials; the response omits `Access-Control-Allow-Credentials`.
21. **PDF dates relabelled honestly.** Report date fields now say “Fecha del análisis” because they show the model’s analysis timestamp, not the PDF generation time.
22. **Maintainability no longer duplicates complexity.** The serialized value is now the explicit mean of complexity and cohesion (`cohesion` is also exposed), and the UI tooltip states that it is a proxy rather than a full index.
23. **`apkg open` now opens the artifact it names.** It resolves the generated dashboard/report, launches the default browser, and fails with a clear message when nothing exists.
24. **README describes the current UI.** Replaced the obsolete Streamlit command with the React/Vite workspace and fixed the unclosed code fence in the API example.
25. **Analysis startup failures are visible.** If the worker queue rejects a job, the analysis status becomes `failed` and the API returns 500 instead of leaving it permanently “running”.
26. **Legacy charts no longer fabricate data.** `#/legacy` now plots measured confidence and per-entity TCC cohesion, uses real score dimensions in its radar, and shows the detected stack instead of hardcoded technology chips.
27. **Project cards no longer invent scores.** Missing score/risk/class values render as `—`, and the hardcoded “hace 2 h” timestamp is replaced by the real analysis date.
28. **Analysis failures show the real reason.** The API’s `error` field is normalized into the `message` the UI already reads, instead of falling back to “Analysis failed”.
29. **Failed analyses survive a reload.** Loading a project with a failed analysis restores the failed state and reason instead of showing an empty model.
30. **Static artifact lists its embedded project.** `/projects` reads the `staticProject` fallback, so the standalone build shows one project instead of “0 projects imported”.
31. **Legacy mode no longer falls back to fictional data.** Removed the mock “Spring Basic” model; a failed load now leaves an empty model and the error instead of showing invented metrics.
32. **Project cards show the real path and hide unsupported static deletion.** The synthetic `apkg/<name>` path was replaced with `project.path`, and static cards no longer expose a delete action that would call a nonexistent API.
33. **Analysis and watch re-check the path allowlist.** Stored project paths are revalidated at trigger time, closing the gap where a project registered before `APKG_ALLOWED_ROOTS` was set could still be analyzed.
34. **Static mode no longer offers fake project creation.** The import tile is hidden in the read-only artifact, and opening a user-created static entry no longer substitutes the embedded model.
35. **Project import requires a real local path.** The form no longer invents `C:\dev\projects\<name>`; the path is required, and the folder picker explains that browsers hide absolute paths.
36. **Dashboard KPIs match what they count.** “Servicios” actually summed classes and is now “Clases analizadas”; average health shows `—` instead of `0%` when no project has a score.
37. **Settings shows real workspace facts.** Removed the invented “Admin User / admin@apkg.io” profile and the “Slack Connected / Email Enabled” notification claims; the page now reports mode, origin, and that sign-in is not implemented.
38. **Recommendations no longer claim AI authorship.** A missing reasoning string now says it was derived from the architecture analysis, which matches deterministic runs.
39. **Dead duplicate routers removed.** Seven unused copies under `apkg/workspace/` (AI, analysis, analysis-ext, exports, integrations, projects, vulnerabilities) duplicated the real server routes; deleting them removes a security trap and raises measured coverage to 65%.
40. **Server builds split their JavaScript.** Route-level lazy loading and a lazy legacy dashboard cut initial API-mode JS from 6,439 kB to **203.83 kB** (65.89 kB gzip); the single-file artifact stays monolithic by design.
41. **Legacy no longer crashes without an embedded summary.** It renders an empty state instead of throwing on `hasEnrichedAnalysis`, and `npm run build:static` makes the artifact build explicit and reminds to restore generated files.
42. **Non-loopback binds fail closed without a token.** `start_server` refuses `0.0.0.0`/LAN hosts unless `APKG_API_TOKEN` is set; five unit tests cover loopback detection and the guard.
43. **Semgrep absence is visible in the UI.** When the model reports `semgrep_status.available === false`, the overview shows an “incomplete security findings” banner instead of implying a clean scan.
44. **Destructive actions are auditable.** Project deletion, analysis starts, refactor writes, and integration changes append JSONL entries to `~/.apkg/audit.log`; tokens are never recorded, and failures cannot break the action.
45. **Reports no longer invent history.** The table starts empty, sizes are measured from the generated file, and the Semgrep-unavailable warning appears next to the reports it affects.
46. **The audit trail is readable.** `GET /api/audit` returns the newest entries so operators can inspect destructive actions without opening the JSONL file.
47. **WebSockets no longer carry the master token in URLs.** They exchange it for a 30-second single-use ticket bound to one project; the direct token is rejected. This is a breaking change for old clients.
48. **Credential files are owner-only on POSIX.** `projects.db` and `audit.log` are chmod `0600`; tokens remain plaintext inside the database.
49. **Mock-token guidance matches the server.** The Settings dialog now says `APKG_ALLOW_MOCK_INTEGRATIONS=1` is required instead of suggesting a token that normally fails.

---

## Evidence highlights

### Tests and build

| Check | Result | Status |
|---|---|---|
| Python suite | **1,074 passed, 4 skipped** in 206.20 s | Verified |
| Python coverage | **66%** overall (`20,703` statements, `7,126` missed; full run after hardening) | Verified |
| Frontend tests | **16 passed** across 6 Vitest files | Verified |
| Production build (embedded model) | JS **6,440.36 kB** (1,593.73 kB gzip), CSS 138.39 kB | Verified |
| Production build (API mode) | JS **5,530.39 kB** (1,522.49 kB gzip) | Verified |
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
| `technical-report.pdf` | 66 | 184,641 | Footer/version/date-label corrected; regenerated |
| `audit-modern-fallback.pdf` (Playwright) | 10 | 437,476 | Mojibake and stale `v1.1.0` fixed; date label corrected; regenerated |

The PDFs prove that optional Playwright rendering works in this environment. The default remains ReportLab/offline-first.

---

## Top five next improvements

1. **Shrink the single-file static artifact.** Server builds are now split (203.83 kB initial JS); the artifact still embeds the whole model and every view in one 6.4 MB chunk by design. Add a compressed/lazy model loader or a multi-file artifact mode, then re-measure mobile LCP.
2. **Make authentication mandatory and add authorization.** Token auth now exists but is opt-in. Generate a token on first run, require it for non-loopback binds, add project-scoped roles, audit logging, and short-lived WebSocket tickets instead of query-string tokens.
3. **Make optional analysis trustworthy.** Install/verify Semgrep in CI or expose an explicit “not installed” badge in the UI; add SCA/dependency vulnerability scanning; add a real Java parser fixture matrix (records, sealed classes, annotations, generics, multi-module builds).
4. **Raise test depth on the server and workspace layers.** `workspace/*` and several server modules are at 0–32% coverage. Add contract tests for every one of the 44 operations, persistence migrations, worker crash/restart, and export boundaries.
5. **Finish or remove the half-built product surfaces.** Replace the remaining mock/partial settings and integration screens with real workflows or remove them from navigation. Add runtime telemetry only when a real collector exists; otherwise keep the current “No runtime telemetry” state.

---

## Go / no-go

| Scenario | Decision |
|---|---|
| Local developer analyzes their own Spring repository | **Go** |
| Consultant runs APKG on a trusted laptop and exports PDFs | **Go**, with refactor disabled |
| Shared internal server used by multiple teams | **No-go** until RBAC, audit logging, mandatory token/allowlist configuration, and Postgres storage are verified |
| Internet-facing SaaS | **No-go** |

No push, tag, release, or deployment was performed. The audit changes are committed locally after the 15 documents are written.
