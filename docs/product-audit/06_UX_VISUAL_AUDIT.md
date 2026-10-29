# UX and Visual Audit

**Method:** browser sessions at desktop and mobile widths, Playwright viewport measurement, screenshots, Lighthouse, and source review.  
**Primary artifact:** static workspace with embedded `spring-rest-full` model (deterministic, no API noise).  
**Evidence:** `docs/product-audit/evidence/*.png`.

---

## 1. Visual identity

APKG presents a **dark, dense, operations-console aesthetic**: near-black surfaces, violet/sky/emerald accents, compact KPI cards, and graph-heavy views. The look is coherent and differentiated from generic admin dashboards.

Strengths:
- Consistent card/border/shadow system.
- Strong hierarchy in the overview and topology.
- Good use of accent color for categories (controllers/services/repositories/DTOs).
- Dark theme works well for architecture review and screenshots.
- Static-mode badge is visible and no longer masquerades as a live connection.

Weaknesses:
- Density is high and text is often 9–11 px.
- Some labels are English inside a Spanish UI.
- The dashboard is visually richer than the depth of the underlying data in several views.
- Empty states introduced by honesty fixes leave large blank areas in Infrastructure and Settings.

---

## 2. Screens reviewed

| Screen | Evidence | Assessment |
|---|---|---|
| Live overview | `live-overview.png` | Coherent; score 40/F, risk alert present |
| Static overview | `static-overview.png` | Score 86/B, 22 nodes/5 connections, no console errors |
| Live infrastructure | `live-infrastructure.png` | Honest but sparse; “No runtime telemetry” |
| Static/live topology | `live-topology.png` | Dense graph; internal edges now render |
| Risks | `live-risks.png` | Clear static-risk treatment |
| Services | `live-services.png` | Entity cards; “Complexity” label corrected |
| Settings | `live-settings.png` | Honest unavailable panels; large empty space |
| AI insights | `live-ai-insights.png` | Deterministic assistant and recommendations |
| Architecture | `live-architecture.png` | Dimension/score presentation |
| Legacy dashboard | `legacy-dashboard.png` | Retained compatibility view; visually older |
| Mobile overview | `playwright-mobile.png` | Layout fits 390 px; single column |
| Mobile static | `static-overview-mobile.png` | Chrome headless crop artifact; Playwright confirms no horizontal overflow |

---

## 3. Responsive behavior

**Measured with Playwright at 390 × 844:**

- `window.innerWidth`: 390
- `document.documentElement.scrollWidth`: 390
- `body.scrollWidth`: 390
- `main.scrollWidth`: 390
- First card: 366 px wide, left 12 px, right 378 px

**Conclusion:** the app is responsive at 390 px and does **not** horizontally overflow. The earlier Chrome headless `--window-size=390` screenshot appeared cropped because the headless window size did not map cleanly to the layout viewport; that screenshot should not be used as evidence of a responsive bug.

Remaining mobile concerns:
- Data-dense graphs (React Flow/Cytoscape) are usable but cramped.
- Small text becomes harder to read on mobile.
- The initial load is very slow on throttled mobile (Lighthouse 25).
- Some tables/cards scroll horizontally inside their own containers; acceptable but not ideal.

---

## 4. Accessibility

### Lighthouse result

- Accessibility: **100 / 100** on the final static artifact (mobile and desktop).
- Best practices: 79 mobile / 81 desktop.
- SEO: 90 / 90.

### Manual/source observations

Positive:
- Semantic buttons and labels in the main flows.
- Focus-visible styles exist for many controls.
- Charts have textual labels and nearby numeric summaries.
- Empty states are now explicit instead of fake data.
- The risk feed no longer claims “Live” in static mode.

Gaps:
- **11.26% of text is below 12 px** (Lighthouse `font-size` audit). This is a best-practices deduction and a readability issue, especially for older users.
- No formal screen-reader walkthrough was performed.
- No formal WCAG 2.2 AA audit was performed.
- Color contrast was not independently measured; axe results for `oklch()` were unreliable, so Lighthouse is the source of truth.
- Motion is used in charts and transitions; `prefers-reduced-motion` handling was not verified across all components.
- Some icon-only controls rely on `title`/tooltip rather than an accessible name.

**Recommendation:** raise the minimum body/meta text to 12 px, add an accessibility regression test with axe for static pages, and test keyboard navigation for topology/settings modals.

---

## 5. Content and trust issues fixed

The visual audit found that several screens looked more capable than the product was. These were fixed:

| Screen | Prior issue | Current state |
|---|---|---|
| Overview KPIs | Hardcoded deltas, random sparklines, fake fallback scores | Real model values or zero/explicit missing metric |
| Sidebar | Fake uptime percentage | API connection status |
| Risk feed | “Live” label in static mode | “Static model” |
| Topology | Fabricated per-node “health %” | LOC + methods only |
| Infrastructure | Hardcoded CPU/memory/latency telemetry | Static stack inventory + “No runtime telemetry” |
| Settings | Fake profile/team/billing/API keys/notifications | Explicit “not implemented” panels |
| Integrations | Placeholder tokens and unvalidated providers | GitHub/Jira/Slack validation only; no sync claim |
| Legacy charts | Index-based “maintainability” and hardcoded stack chips | Score dimensions, per-entity TCC cohesion, detected stack; invented radar benchmark removed |
| Project cards | Missing metrics defaulted to 88% health, 3 risks, 14 services and “hace 2 h” | Missing values show `—`; timestamp uses `last_analysis_at` |
| Project import modal | GitHub/ZIP selectors had no implementation | Only the implemented local-path flow is offered; the limitation is stated |
| Static projects page | Reported “0 projects imported” despite the embedded model | Reads the `staticProject` fallback and lists the embedded project |
| Legacy fallback | Fictional “Spring Basic” model shown when loading failed | Empty model plus error; mock data file removed |
| Project-card path | Synthetic `apkg/<name>` path and a static delete that called the API | Real `project.path`; delete hidden in static mode |
| Static creation | Import tile implied analysis was possible in the read-only artifact | Tile and empty-state copy now explain the embedded-only limit |
| Import path | Empty path silently defaulted to `C:\dev\projects\<name>` | Path is required; no invented location; picker explains the browser limit |
| Dashboard KPIs | “Servicios” counted classes; health showed `0%` with no scores | Relabeled to “Clases analizadas”; missing average renders `—` |
| Settings | Invented admin identity and “Connected” notifications | Shows real mode/origin and states that sign-in is not implemented |
| AI insights | Missing reasoning was labeled “AI-generated” even in deterministic runs | Labeled as derived from the architecture analysis |
| Services | “Score: 0” implying quality | “Complexity: 0” |
| Static mode | “Live” / broken score / 0 connections | Honest static badge, score 86/B, 5 connections |

This is the single biggest UX improvement in the audit: **the interface no longer lies about data it does not have.**

---

## 6. Visual defects observed and fixed

1. **Static mode showed `NaN` for maintainability.** Fixed with a cohesion-aware fallback.
2. **Compliance bars appeared empty in some captures.** Recharts animation was disabled for deterministic rendering.
3. **Topology showed “0 connections” despite internal calls.** Fixed by using model relations.
4. **Static artifact showed “Live” risk feed.** Fixed label.
5. **Settings/profile/team/billing looked functional but discarded input.** Replaced with honest panels.
6. **Infrastructure looked like monitoring.** Replaced with static inventory.
7. **Mobile Chrome headless crop.** Not a product bug; validated with Playwright.

Remaining visual defects:
- `MANTENIBILIDAD` is still a proxy (cohesion/complexity) rather than a directly measured dimension, but the tooltip now says so explicitly. A future schema should either measure it or rename it.
- The static overview still shows a one-point “Trends over time” chart, which is truthful but visually uninformative.
- Empty infrastructure/settings panels are honest but aesthetically unfinished.
- PDF covers are functional but not brand-consistent with the dark UI.
- Some English labels remain in the Spanish UI.

---

## 7. UX verdict

The workspace is **visually strong enough for demos and consulting**, and materially more trustworthy after the audit. The main UX risk is now performance: a beautiful dashboard that takes ~35 seconds to become interactive on a throttled mobile profile will lose users before they see the value.

**Priority:** performance and legibility before adding more screens.
