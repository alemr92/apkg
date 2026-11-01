# Architecture Decision Records (ADRs)

**Project:** APKG 2.6.0  
**Date:** 2026-10-24  
**Status vocabulary:** Accepted, Superseded, Deferred.

---

## ADR-001 — Keep APKG local-first and defer authentication to a dedicated milestone

**Status:** Superseded by ADR-016 for authentication; the local-first and no-RBAC posture remains accepted with risk.

**Context:** APKG exposes 44 API operations with no auth. The server binds to loopback, and the product is used by a single developer/consultant on a trusted machine.

**Decision:** Do not bolt on a half-designed auth system during this audit. Keep loopback binding as the control, document the risk, and make authentication the #2 roadmap item.

**Consequences:**
- Local use remains simple.
- Shared/LAN/internet use is explicitly unsupported.
- Any deployment guide must warn against `0.0.0.0` and untrusted browser extensions.
- This ADR must be superseded before advertising multi-user support.

---

## ADR-002 — Keep the classic dashboard at `#/legacy`

**Status:** Accepted.

**Context:** The v2.6 workspace is the primary UI, but the legacy dashboard still has compatibility value and is reachable.

**Decision:** Retain `#/legacy`; do not delete it during the audit. Do not invest new features in it.

**Consequences:**
- Users retain a fallback.
- Extra maintenance and bundle weight remain.
- A future ADR should decide whether to remove it after usage data or a migration path exists.

---

## ADR-003 — Retain React 18 + Vite as the UI stack

**Status:** Accepted.

**Context:** The product is a local SPA with heavy graph/chart interaction. React has the best integration fit for the existing components. The performance problem is the monolithic bundle, not the framework.

**Decision:** Keep React 18 + Vite. Invest in route-level splitting, lazy loading, and performance budgets rather than a framework migration.

**Consequences:**
- No rewrite cost.
- The team must enforce bundle budgets.
- Next.js/Svelte/Vue remain deferred; revisit only if requirements change to SSR or a much smaller runtime.

---

## ADR-004 — ReportLab remains the default PDF renderer; Playwright stays opt-in

**Status:** Accepted.

**Context:** ReportLab is offline, fast, and has no browser dependency. Playwright produces better visual fidelity but requires Chromium (~100 MB) and is slower.

**Decision:** Default to ReportLab. Enable Playwright only via `APKG_PDF_RENDERER=modern|playwright|html`. Surface renderer availability/errors.

**Consequences:**
- Core exports work in air-gapped environments.
- Visual parity between default and modern PDFs is not guaranteed.
- Modern PDF tests remain environment-dependent.

---

## ADR-005 — Static artifacts embed the model and bypass API detection

**Status:** Accepted.

**Context:** A standalone dashboard artifact is a key differentiator. Previously it still probed `/api/health` and tried to load `model.json`, causing 404s and zeroed metrics.

**Decision:** If `apkgModel` exists, the app is static by construction: no health probe, no sibling model fetch, derive score/grade/entities from the embedded model, build a local timeline. Clear stale static flags when a live API is available.

**Consequences:**
- Offline artifact works with zero console errors.
- Static bundle is larger (model included).
- A build with a model must not be mistaken for a live build; the badge makes the mode explicit.

---

## ADR-006 — Refactoring is opt-in, preview-first, project-confined, and annotation-only

**Status:** Accepted.

**Context:** The previous endpoint could write source files without auth and used hardcoded recommendation IDs. APKG does not have a semantic refactoring engine.

**Decision:**
- Disable by default (`APKG_ENABLE_REFACTOR=1` to enable).
- Preview by default; apply requires `confirm=true`.
- Resolve only a valid Java class name inside the project; reject symlinks/outside paths.
- Sanitize newlines; write a backup; insert only a review annotation.
- Return a unified diff.

**Consequences:**
- Safe but limited capability.
- Users expecting automatic architecture fixes will be disappointed; documentation must be explicit.
- No arbitrary code generation is possible through this endpoint.

---

## ADR-007 — Remove fabricated UI data rather than fill gaps with plausible values

**Status:** Accepted.

**Context:** The UI showed hardcoded deltas, random sparklines, fake uptime, invented fallback scores, fake settings/team/billing, placeholder integrations, and hardcoded infrastructure telemetry.

**Decision:** Remove fabricated data. Show zero, an explicit “not measured”, or an unavailable panel. Never invent operational or quality metrics.

**Consequences:**
- Some screens look sparse.
- Trust improves; users can distinguish measured data from absent data.
- Future features must provide real data or stay hidden.

---

## ADR-008 — Lighthouse is the accessibility source of truth; axe contrast is unreliable for `oklch()`

**Status:** Accepted.

**Context:** axe/Lighthouse color-contrast results disagreed on `oklch()`-based colors.

**Decision:** Use Lighthouse accessibility score as the primary automated signal. Do not claim WCAG certification from axe contrast results. Manual screen-reader testing remains required for a formal claim.

**Consequences:**
- Accessibility 100 is reported for Lighthouse, not as a legal certification.
- Color changes must be checked visually and with computed contrast where supported.
- A future design-token audit should standardize contrast.

---

## ADR-009 — Use Playwright for responsive screenshots and viewport measurements

**Status:** Accepted.

**Context:** Chrome headless `--window-size=390` produced a cropped screenshot that looked like a horizontal-overflow bug. Playwright measured `scrollWidth = 390` and rendered correctly.

**Decision:** Use Playwright Python/Chromium for mobile/desktop screenshots and DOM measurements. Do not use raw Chrome window-size captures as responsive evidence.

**Consequences:**
- Screenshots are reliable and reproducible.
- Adds a dev/test dependency on Playwright.
- The old bad mobile screenshot was removed from evidence.

---

## ADR-010 — Use `--violet-solid` for solid accent surfaces with white text

**Status:** Accepted.

**Context:** The `--violet` token is designed for accents on dark surfaces; using it as a solid button background produced poor contrast with white text.

**Decision:** Use `--violet-solid` for solid violet surfaces that carry white text. Keep `--violet` for borders, icons, and translucent highlights.

**Consequences:**
- Better contrast and consistency.
- Design tokens must be documented so future components do not regress.

---

## ADR-011 — PDF exports use only the persisted workspace model

**Status:** Accepted.

**Context:** The export API accepted a client-supplied model, which could inject HTML into the Playwright renderer and diverge from stored evidence.

**Decision:** `ExportRequest` forbids extra fields and always loads the model from the workspace. Renderers receive sanitized model strings.

**Consequences:**
- Clients cannot export arbitrary models.
- Legacy clients sending `model` receive 422 and must be updated.
- Export evidence is reproducible from the stored snapshot.

---

## ADR-012 — Sanitize model-derived HTML and run Mermaid in strict mode

**Status:** Accepted.

**Context:** Repository names, entity names, and source snippets are untrusted; the Playwright renderer executes JavaScript.

**Decision:** Recursively escape model strings before HTML interpolation; set Mermaid `securityLevel: 'strict'`; vendor CDN assets for high-assurance use.

**Consequences:**
- XSS surface is materially reduced.
- Some rich formatting in model strings is rendered as text, which is intentional.
- CDN dependency remains a residual risk; CSP/vendoring is future work.

---

## ADR-013 — Use a weighted, fit-oriented technology score

**Status:** Accepted.

**Context:** The audit needed a defensible comparison across analysis, UI, graph, PDF, and storage options.

**Decision:** Score 1–5 on functional value (25), precision (20), integration (15), license/cost (15), performance (10), maturity (10), operability (5). Weighted score = Σ(weight × score) / 5.

**Consequences:**
- Decisions are transparent and revisitable.
- Scores are judgments, not benchmarks; differences under ~5 points are ties.
- A SaaS pivot would change the weights and winners (notably Postgres/auth).

---

## ADR-014 — Do not commit historical recovery material or build-generated models

**Status:** Accepted.

**Context:** The working tree contains `recovered/`, `docs/recovery/`, and generated `src/generated/*` files populated by the static build.

**Decision:** Do not commit `recovered/`, historical recovery evidence, `node_modules`, or build-generated model artifacts. Restore `dashboard-ui/src/generated/*` to the tracked sample state before committing audit changes.

**Consequences:**
- Commit history stays clean and reproducible.
- Static artifact builds remain a local/release step.
- Evidence lives under `docs/product-audit/evidence/` intentionally, not in generated source.

---

## ADR-015 — Treat `docs/recovery/` as historical context, not verified truth

**Status:** Accepted.

**Context:** Existing recovery reports were optimistic and contained claims that did not match the current source/runtime.

**Decision:** Use them only as context. Every audit claim must be verified against source, tests, runtime, HTTP, PDFs, or screenshots. Label partial/untested/environment-blocked claims explicitly.

**Consequences:**
- Some previously “completed” features are reclassified as partial or missing.
- The audit is more honest but less flattering.
- Future docs should link to reproducible evidence.

---

## ADR-016 — Optional bearer token rather than a half-built user system

**Status:** Accepted.

**Context:** ADR-001 deferred auth, but an API with destructive operations is unsafe if accidentally exposed. A full user/RBAC system is not justified for the current single-user product.

**Decision:** Add an opt-in `APKG_API_TOKEN` bearer check on `/api/*` and the analysis WebSocket. Keep health/docs public for readiness and exploration. Expose `VITE_APKG_API_TOKEN` to the dashboard. Do not claim multi-user authorization; RBAC and audit logging remain roadmap items.

**Consequences:**
- Local default behavior is unchanged.
- Operators can add a real authentication boundary without a schema migration.
- Tokens are static and sent in a WebSocket query string; both need improvement before shared deployment.
- A token is only authentication, not authorization: any token holder can access every project.

---

## ADR-017 — Optional filesystem allowlist for project and Git paths

**Status:** Accepted.

**Context:** Project registration and Git endpoints accept arbitrary local paths, which is convenient on a trusted laptop and dangerous on a shared host.

**Decision:** Add `APKG_ALLOWED_ROOTS` (comma/semicolon separated). When set, resolve the requested path and reject anything outside those roots with HTTP 403. Apply it to project creation and all synchronous/async Git endpoints. Leave it unset by default.

**Consequences:**
- Existing local workflows keep working.
- Exposed deployments can constrain readable/analyzable paths without code changes.
- A registered project ID is still preferable to an arbitrary path; symlink rejection at registration remains future work.

---

## ADR-018 — Atomic JSON writes for workspace state

**Status:** Accepted.

**Context:** Model, snapshot, and metadata writes used `Path.write_text`, which can leave truncated JSON after a crash or full disk.

**Decision:** Write to a same-directory temp file, flush/fsync, and `os.replace` the target. Apply to model, snapshot, and project metadata writes. Tests verify complete replacement and temp cleanup.

**Consequences:**
- No partial JSON visible to readers after a crash.
- Same-directory temp files require write permission in the workspace (already required).
- Concurrent writers still need a per-project lock; atomic replace prevents torn files, not lost updates.

---

## ADR-019 — Maintainability is an explicit proxy, not a measured index

**Status:** Accepted.

**Context:** `_serialize_score()` mapped `maintainability` directly to `complexity`, so a high complexity score inflated maintainability and contradicted cohesion. APKG has no Halstead/readability/duplication model that would justify a full maintainability index.

**Decision:** Expose `maintainability` as the mean of the measured complexity and cohesion scores, add `cohesion` explicitly to the serialized dimensions, and state the proxy in the UI tooltip and documentation. Do not claim a full maintainability index.

**Consequences:**
- The value is no longer a duplicate of complexity and responds to cohesion.
- It is still a proxy, not a standards-based maintainability index.
- A future schema should either compute a real index or rename the field.

---

## Decision summary

| ADR | Decision | Status |
|---|---|---|
| 001 | Local-first, defer auth | Superseded by 016 (auth); local-first retained |
| 002 | Keep `#/legacy` | Accepted |
| 003 | Retain React + Vite | Accepted |
| 004 | ReportLab default, Playwright opt-in | Accepted |
| 005 | Static artifact embeds model | Accepted |
| 006 | Refactor opt-in/annotation-only | Accepted |
| 007 | Remove fabricated UI data | Accepted |
| 008 | Lighthouse a11y source of truth | Accepted |
| 009 | Playwright for responsive evidence | Accepted |
| 010 | `--violet-solid` for solid accents | Accepted |
| 011 | Persisted-model-only exports | Accepted |
| 012 | HTML escaping + Mermaid strict | Accepted |
| 013 | Weighted tech scoring | Accepted |
| 014 | No recovery/generated commits | Accepted |
| 015 | Recovery docs are historical | Accepted |
| 016 | Optional bearer token | Accepted |
| 017 | Optional path allowlist | Accepted |
| 018 | Atomic workspace JSON writes | Accepted |
| 019 | Maintainability is an explicit proxy | Accepted |
