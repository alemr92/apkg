# Product

<!-- impeccable:product-schema 1 -->

## Platform

desktop (Tauri shell + Python sidecar) and local web workspace — see Operating Context

## Users

Developers and software architects working locally on their own repositories. The primary scene is a solo developer or small team inspecting a codebase they own or are joining: onboarding to an unfamiliar system, reviewing architecture risk before a change, preparing a report for a team, or checking a pull request's architectural impact.

## Product Purpose

APKG turns a repository into a persistent, navigable knowledge model: entities, dependencies, endpoints, flows, quality signals and evidence. Success means a user can answer — with file-and-line evidence, never invented data — what this system is, where its risks are, what changed, and what to do next, then export that answer as a report others can trust.

## Positioning

Local-first and deterministic by default. APKG does not phone home, does not simulate analyzers that are not installed, and does not label untranslated or unmeasured output as if it were real. Every finding carries rule, source, confidence and evidence; every unavailable capability is declared unavailable. That verifiability is the product's differentiator against dashboards that render plausible numbers.

## Operating Context

Runs on the developer's machine as an independent desktop app: the Tauri shell (`src-tauri/`) spawns the bundled Python sidecar (PyInstaller) on a free loopback port, waits for health, injects `window.__APKG_CONFIG__` and kills it on close — installers NSIS + MSI are produced by `tauri build`. The same engine also serves the local web workspace (API 4200 + Vite 5174) and the CLI (`apkg analyze/compare/mcp`). No Rust reimplementation of the engine. Workflows: import a project (local path or HTTPS URL), run analysis in the worker queue, explore overview/architecture/services/risks/classes/timeline/compare, export PDF/CSV/SARIF/JSON/SBOM, optionally publish or notify through explicitly configured integrations. Languages analyzed today (13, all announced by `/api/v1/capabilities` with goldens + pipeline E2E): Java, Python, TypeScript/JavaScript, Go, Rust, C, C++, Kotlin, C#, PHP, Ruby, Swift.

## Capabilities and Constraints

- Deterministic static analysis with tree-sitter parsers, incremental per-file reuse, stage checkpoints, persistent job queue and resumable retries.
- Workspace with SQLite by default (PostgreSQL parity verified live against PG 16.2), FTS search, tags, suppressions with expiry, baselines, snapshots and diffs.
- Scoped API tokens (read/write/admin), `/api/v1` canonical with deprecated legacy mount, idempotency keys, checksummed exports.
- Reports in Spanish and English for the ReportLab PDFs (Playwright HTML path is Spanish-only and is never labeled English); editable templates select sections and cover copy.
- Integrations are honest: GitHub PR/release paths exist with dry-run defaults, Slack/Jira store credentials without claiming sync unless a real send path exists, Sonar imports metrics when configured, optional LLM chat only with an explicitly configured provider.
- Hard limits (see `docs/design/22_HONEST_LIMITS.md`): no cloud multi-tenancy, no telemetry by default, no simulated results for missing tools.

## Brand Commitments

Name and identity: **APKG — Architecture Intelligence**. The user supplied four visual references in `examples/` (futuristic dashboard / floating UI studies) and explicitly pinned the direction for the redesign: warm operational glass ("Cristal cálido operativo"), rail-first navigation, large calm surfaces, ink-dark accent, high-contrast data. The desktop packaging decision is bound: Tauri shell + Python sidecar, not a Rust rewrite of the engine.

## Evidence on Hand

- Real analyzed examples under `examples/` (spring-basic, spring-medium, spring-rest-full, spring-security) plus the user's four reference images.
- Measured baselines: API cold start ~1.9 s, dashboard TTI ~0.7 s, UI-lite model −57% bytes, detector precision benchmark P=1.0/R=0.5 on labeled fixtures (`docs/design/evidence/precision_benchmark.json`).
- No testimonials, customer logos, pricing or benchmark claims exist and none may be invented.

## Product Principles

1. Real data or nothing: unavailable is a valid, visible answer.
2. Every claim traceable to file, line, rule and confidence.
3. Local-first: the repository and workspace stay on the user's machine unless the user explicitly publishes.
4. Close the loop: analyze → understand → decide → act → verify, in one surface, without dead ends.
5. Depth before surface: a control that does nothing is worse than no control.
