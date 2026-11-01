# Iteration Notes — Compact Working Record

**Purpose:** keep the current audit/iteration state in one short file so future work does not require rereading the whole repository. Update this file instead of duplicating long analysis in chat.

## Current verified state

  Item   Value  
 --- --- 
  Base commit   Current `master` HEAD; no push  
  Working tree   Iteration changes committed; only intentional untracked inputs remain  
  Python   **1,074 passed, 5 skipped** in 196.96 s  
  Coverage   **65%** (`20,712` statements, `7,130` missed)  
  Frontend   **16 Vitest tests passed**, 6 files, 4.41 s  
  Static artifact   `dashboard-ui/dist/`; JS 6,440.68 kB (1,593.78 kB gzip)  
  Live project   `spring-basic-audit`: 40/F, 3 nodes/2 connections, zero console errors  
  Static model   86/B, maintainability proxy 3%, 22 nodes/5 connections  

Evidence: `docs/product-audit/evidence/pytest-coverage.txt` (UTF-8), Lighthouse JSON, screenshots, PDFs.

## Hardening completed in this iteration

1. Optional bearer auth for `/api/*`; health/docs public; CORS preflight allowed.
2. Optional `APKG_ALLOWED_ROOTS` path confinement for project, analysis/watch, and Git endpoints.
3. Atomic workspace JSON writes.
4. WebSocket moved to `/ws/analysis/{id}` and token-checked.
5. Integration provider allowlist, mock-token gate, no Slack test-message side effect, HTTPS-only Jira shape check.
6. Duplicate `apkg/workspace/integrations.py` hardened too (later deleted with the other dead route copies).
7. CORS wildcard no longer enables credentials.
8. Optional `postgres` extra.
9. Honest PDF date labels; PDFs regenerated.
10. Maintainability is an explicit complexity+cohesion proxy (`cohesion` serialized), not a duplicate of complexity.
11. `apkg open --path` actually opens the artifact.
12. README now documents the React/Vite workspace, not Streamlit.
13. Analysis worker-submission failures mark the analysis status `failed` instead of leaving it `running`.
14. Legacy charts use measured dimensions, TCC cohesion, and detected stack.
15. Project cards show `—` for missing metrics instead of invented 88%/3/14 values and “hace 2 h”.
16. Project import modal only offers the implemented local-path flow; GitHub/ZIP selector removed and the limitation is stated.
17. Analysis failure `error` is normalized to `message`, so the UI shows the real reason instead of a generic failure.
18. Loading a project with a failed analysis restores the failed state and reason instead of falling through to an empty model.
19. Static `/projects` now lists the embedded project instead of reporting zero imports.
20. Legacy mode no longer falls back to the fictional “Spring Basic” mock model; failures show an empty model and the error.
21. Project cards show the real `project.path` and hide delete in static mode, where no delete API exists.
22. Analysis/watch triggers re-check `APKG_ALLOWED_ROOTS` against the stored project path before submitting work.
23. Static mode is read-only: the import tile is hidden and arbitrary static entries no longer inherit the embedded model.
24. Project import requires an explicit local path; the `C:\dev\projects\<name>` fallback and the dead static-creation branch are gone.
25. Project KPIs now match what they count: “Clases analizadas” instead of an incorrect “Servicios”, and `—` instead of `0%` for missing average health.
26. Settings no longer invents an admin identity or “Connected” notifications; it reports the real mode, origin, and missing sign-in.
27. Insight text no longer claims AI authorship when the deterministic pipeline produced it.
28. Removed seven dead `apkg/workspace/*` route copies that duplicated `apkg/server/routes/*`, eliminating a wrong-file fix trap and lifting coverage to 65%.
29. Server builds now split route chunks and lazy-load the legacy dashboard: initial JS drops to **203.83 kB** (65.89 kB gzip).
30. Added `npm run build:static`, which refuses to build without `APKG_MODEL_PATH` and prints the generated-file restore command.
31. Fixed the legacy dashboard crash when no embedded summary/model exists; it now renders an empty state instead of throwing.
32. Non-loopback binds now fail closed unless `APKG_API_TOKEN` is set.
33. Overview shows an “incomplete security findings” banner when Semgrep is unavailable.
34. Destructive actions now append a JSONL audit entry to `~/.apkg/audit.log` (project delete, analysis start, refactor apply, integration save/delete) without storing credentials.
35. Reports no longer lists two invented example reports or fabricated sizes; sizes come from the generated blob and the empty state is real. Reports also shows the Semgrep-unavailable banner.
36. The audit log is readable through `GET /api/audit` (newest first, 1-500 entries); malformed lines are skipped.
37. WebSockets now authenticate with a single-use 30 s ticket bound to the project (`POST /api/projects/{id}/ws-ticket`); the master token is rejected on upgrade. Breaking for clients that passed `?token=`.
38. Credential-bearing files (`projects.db`, `audit.log`) are chmod `0600` on POSIX; Windows relies on profile ACLs.
39. The GitHub mock-token hint now states that `APKG_ALLOW_MOCK_INTEGRATIONS=1` is required instead of advertising a normally failing path.

## Residual blockers / not verified

- Semgrep CLI and PyDriller are not installed; Semgrep is mock-tested; Git hotspots use the GitPython fallback.
- OpenAI chat path is not tested (no token/network); deterministic fallback is source-verified.
- Large-repository performance and concurrency/soak are not measured.
- Screen-reader WCAG audit not performed; Lighthouse is the accessibility source of truth.
- Remote Git comparison not exercised.
- PostgreSQL path is declared but not installed/exercised.
- Browser/dev-server state is not persistent; static artifact exists.

## Next safe candidates (ranked)

  Candidate   Risk   Notes  
 --- --- --- 
  Canonical `AnalysisModel` JSON Schema + round-trip validation   Medium   Legacy/enriched dimension shapes still drift; do not silently coerce.  
  Per-project analysis lock / stale-job reconciliation   Medium   In-memory check is not process-safe; needs worker lease design.  
  Per-route authorization/RBAC   High   Out of single-user scope; needs product decision.  
  Static artifact size / lazy model   Medium   Server split is done; the single-file artifact is still 6.4 MB and needs a compressed or multi-file mode.  
  Audit log identity/query API   Low   JSONL exists; entries lack user identity and there is no read endpoint.  
  Dependency scanner (SCA)   Medium   Currently explicitly missing; do not fake results.  
  PDF timestamp vs model timestamp in demo data   Low   Evidence PDFs use old demo model; label is now honest.  

## Do not commit

- `recovered/`
- `docs/recovery/`
- `APKG_REIMPLEMENTATION_GUIDE.md`
- `node_modules/`
- Generated `dashboard-ui/src/generated/*` changes from builds (restore tracked sample)

## Finalization checklist

1. Run `pytest -q --cov=apkg --cov-report=term-missing`, then convert evidence to UTF-8 (PowerShell `Tee-Object` writes UTF-16).
2. Run `npm test -- --run` in `dashboard-ui`.
3. Update test counts/coverage in `00`, `04`, `08`, `10`, `11`.
4. `git status`; restore generated model files if dirty.
5. Stage only curated source/tests/docs/evidence; verify PDFs show `- -` in `git diff --cached --numstat`.
6. Commit locally; do not push/tag/release.
