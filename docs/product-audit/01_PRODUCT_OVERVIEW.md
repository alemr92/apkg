# APKG Product Overview

**Document status:** verified from source, README, live API, and browser sessions.  
**Product version:** 2.6.0.

---

## 1. What APKG is

APKG (AI Project Knowledge Generator) is a **deterministic static-analysis and architecture-intelligence tool for Java/Spring Boot repositories**. It scans source, builds a structured knowledge model, enriches it with graph and quality metrics, and presents the result through a web workspace and exportable documents.

The product’s strongest claim is also its most defensible one: **the core does not require an LLM**. The name contains “AI”, but the analysis pipeline, scoring, smells, topology, and reports are generated from source code and graph rules. OpenAI is optional and used only for the chat assistant when a token is configured.

### Core value proposition

1. **Understand an unfamiliar Java/Spring repository quickly.**
2. **See architecture, dependencies, endpoints, risks, and smells in one place.**
3. **Compare snapshots over time and export onboarding/technical/audit reports.**
4. **Keep analysis private and reproducible** — local files, local workspace, deterministic outputs.

---

## 2. Primary users and jobs

| Persona | Job to be done | What APKG gives them | Current friction |
|---|---|---|---|
| Developer joining a project | “What is this codebase and where do I start?” | Overview, topology, entity inventory, technical PDF, timeline | Static/live mode ambiguity was a defect; now fixed. Large bundle makes first load slow. |
| Tech lead / architect | “Is the architecture degrading?” | Score, dimensions, smells, risks, Git comparison, trends | Some metrics are proxies; scoring semantics need documentation. |
| Consultant / auditor | “Produce an evidence-backed report.” | Audit PDF, onboarding PDF, technical PDF, screenshots | PDF styling/branding is limited; model timestamps can be stale. |
| Engineering manager | “Which projects need attention?” | Portfolio summary, project hub | Portfolio metrics are basic; no teams, RBAC, or scheduled analysis. |
| Platform engineer | “Run this in CI or on a server.” | CLI, JSON model, API | Optional token/allowlist; no migrations; optional tools (Semgrep, PyDriller, Playwright) are not bundled. |

---

## 3. Feature inventory and status

Status definitions: **Verified** = exercised in this audit against source/runtime/tests; **Partial** = works but with important limits; **Mock/removed** = previously fabricated, now removed or honest empty state; **Missing** = not implemented.

| Capability | Status | Evidence / notes |
|---|---|---|
| Java/Spring source scanning | Verified | Tree-sitter Java; deterministic pipeline; `spring-basic-audit` analyzed in ~seconds |
| Structured knowledge model | Verified | `universal.classes`, entities, endpoints, relations, architecture analysis |
| Architecture score (0–100, grade) | Verified / Partial | Works; maintainability is now a documented complexity+cohesion proxy, but legacy/enriched shapes still differ |
| Smell detection | Verified | God class, fat controller, long method, cyclic dependency, layer violation |
| Graph metrics / hotspots | Verified | NetworkX centrality; `graph_metrics` present |
| Interactive workspace | Verified | Live API and static artifact both load |
| Topology graph | Verified after fix | Static 22 nodes / 5 connections; internal calls now rendered |
| Timeline / snapshots | Verified | Static model gets a deterministic one-point timeline; live API supports snapshots |
| Git comparison | Partial | Pipeline envelope and summary extraction fixed; branch/commit comparison tested with mocks, not a full remote clone |
| Git hotspots | Partial | Real commit history via GitPython; bounded to 50 commits; not PyDriller |
| Export PDF / HTML / CSV / JSON | Verified | ReportLab default; Playwright optional; server rejects client-supplied models |
| Modern PDF rendering | Verified in this environment | Playwright + Chromium produced 10-page audit PDF; optional dependency |
| AI chat | Partial | Deterministic local fallback verified in code; OpenAI path requires a stored token and network; not required |
| Integrations | Partial | GitHub/Jira/Slack credential validation only; no sync/notification worker |
| Settings | Partial | Appearance works; profile/team/billing/API keys/notifications are explicitly marked unavailable |
| Refactor automation | Partial / opt-in | Safe review annotation only; disabled by default; not an automatic architecture fixer |
| Worker / file watcher | Partial | Lifecycle bug fixed and covered; long-running behavior not soak-tested |
| Semgrep scanning | Environment-blocked | CLI not installed; failure is now surfaced instead of silently returning zero |
| PyDriller history | Missing / not used | GitPython fallback used; PyDriller absent |
| Runtime telemetry | Missing | Infrastructure view explicitly says no runtime telemetry |
| Authentication / RBAC | Partial | Optional `APKG_API_TOKEN` bearer auth and `APKG_ALLOWED_ROOTS`; no RBAC/audit log; loopback binding remains the default boundary |
| Multi-user / teams | Missing | No user model, invitations, roles, or audit log |
| Billing | Missing | Removed from UI as unavailable |
| Dependency/SCA scanning | Missing | No OWASP Dependency-Check, Trivy, or equivalent |

---

## 4. End-to-end user journeys

### 4.1 Analyze a local repository

1. Start the API (`uvicorn apkg.server.app:app`) and dashboard (`npm run dev`).
2. Import a repository path in the UI or call `POST /api/projects`.
3. Trigger `POST /api/projects/{id}/analyze`.
4. Pipeline scans, parses, classifies, scores, and persists a model.
5. Workspace opens the latest snapshot.

**Verified:** `spring-basic-audit` produced score **39.83 / F**, 5 classes, 5 endpoints, and a corrected insight sentence.

### 4.2 Explore the dashboard

- Overview: score, dimensions, hotspots, risks, topology preview, timeline.
- Architecture/Services/Applications: entity inventories and static risk indicators.
- Infrastructure: deterministic stack inventory, explicitly **not** runtime telemetry.
- Topology: model nodes and internal call edges.
- Risks/Compliance/AI Insights: evidence-backed panels and deterministic assistant.
- Reports: export formats.

**Verified:** live API overview, infrastructure, topology, risks, services, settings, AI insights, architecture; zero console errors.

### 4.3 Compare versions

- `GET /api/git/compare` and `POST /api/git/compare/async` compare snapshots or branches.
- Comparison uses the model envelope correctly after the audit fix.

**Partial:** unit regressions cover envelope unwrapping and branch analysis with mocks; no live remote repository comparison was performed.

### 4.4 Export a report

- `POST /api/projects/{id}/export` with `type=audit|onboarding|technical`.
- The server loads the persisted model; client-supplied models are rejected.
- Default renderer is ReportLab; `APKG_PDF_RENDERER=modern|playwright|html` enables the optional HTML/Chromium path.

**Verified:** all four PDFs in `docs/product-audit/evidence/`.

### 4.5 Standalone artifact

- Build with `APKG_MODEL_PATH` to embed a model.
- Static mode bypasses `/api/health`, loads no `model.json`, derives project metadata, and renders a local timeline.
- The artifact is a single HTML/JS/CSS bundle suitable for offline review.

**Verified:** 22 nodes, 5 connections, score 86/B, zero console errors.

---

## 5. Differentiation

| Differentiator | Strength | Caveat |
|---|---|---|
| Deterministic, no-LLM core | Strong privacy/reproducibility story | “AI” branding oversells the default path |
| Java/Spring-specific knowledge model | Better than generic code search | Java-only; no Kotlin, .NET, Python, TypeScript analysis |
| Architecture-first UI | Attractive and coherent | Bundle size undermines the experience on mobile |
| Exportable audit + onboarding + technical reports | Useful consulting artifact | Visual polish and branding are limited; model timestamps may be stale |
| Local workspace / file-based storage | Easy to run, easy to inspect | No migrations, concurrency story, or multi-user support |

---

## 6. Product maturity assessment

APKG behaves like a **strong internal tool approaching beta**, not a finished commercial platform.

- **Product fit:** clear for Java/Spring architecture reviews and onboarding.
- **Reliability:** good on the deterministic path; optional paths need better availability signaling.
- **Scalability:** single-user, file-backed workspace; not tested for concurrent analyses.
- **Trust:** improved materially in this audit by removing fabricated UI data and fixing silent-zero paths.
- **Commercial readiness:** blocked by auth, performance, support/operability, and incomplete surfaces.

The next product milestone should not be “more screens”. It should be **trustworthy optional analysis, a fast artifact, and a defensible security boundary**.
