# Performance Audit

**Primary subject:** production static artifact served at `http://127.0.0.1:8000`.  
**Tools:** Lighthouse 12.8.2 (mobile simulated + desktop preset), Vite build output, bundle inspection, browser console.  
**Evidence:** `evidence/lighthouse-overview-mobile-final.json`, `evidence/lighthouse-overview-desktop-final.json`.

---

## 1. Headline results

| Metric | Mobile | Desktop |
|---|---:|---:|
| Performance score | **25** | **55** |
| Accessibility | 100 | 100 |
| Best practices | 79 | 81 |
| SEO | 90 | 90 |
| FCP | **34.2 s** | **5.6 s** |
| LCP | **34.7 s** | **5.7 s** |
| TBT | **4,150 ms** | **120 ms** |
| CLS | 0 | 0 |
| Speed Index | 34.2 s | 5.6 s |
| Time to Interactive | **40.9 s** | **6.8 s** |
| Main-thread work | 11.7 s | 3.1 s |
| JS bootup | 1.7 s | 0.4 s |
| Total transfer | **6,613 KiB** | 6,613 KiB |
| Unused JS | **3,821 KiB** | 3,830 KiB |
| DOM size | 975 elements | 979 elements |
| Console errors | 0 | 0 |

The gap is not backend latency. It is **client-side JavaScript weight and parse/execute cost**, amplified by mobile CPU/network throttling.

---

## 2. Bundle analysis

### Production output

| Asset | Raw | Gzip |
|---|---:|---:|
| `index-*.js` (static model) | **6,440.68 kB** | **1,593.78 kB** |
| `index-*.js` (API mode, no model) | **203.83 kB** | **65.89 kB** |
| `LegacyDashboard-*.js` (lazy) | 791.48 kB | 219.72 kB |
| `index-*.css` | 138.39 kB | 22.05 kB |
| Total transfer reported by Lighthouse | 6,613 KiB | — |

### Embedded model

`dashboard-ui/src/generated/apkg-model.js` is **1,579,505 bytes** before minification; `apkg-summary.js` is **172,402 bytes**. The model is a JavaScript module, so it must be downloaded, parsed, and compiled before the dashboard can derive score/entities.

### Libraries on the initial path

- React 18 + React DOM
- React Router
- Zustand + React Query
- Recharts
- React Flow
- Cytoscape + cose-bilkent/dagre/fcose
- vis-network
- Mermaid
- Framer Motion
- Radix, cmdk, lucide, html-to-image

Several of these are only needed on specific routes (topology, reports, legacy). Server-served API builds now split route and vendor chunks; the static artifact inlines them into one file by design.

### Build warning

Vite reports a single chunk larger than 2,000 kB. There are **no source maps** in `dist/`, which is a best-practices deduction and makes production debugging harder.

---

## 3. Main-thread and rendering

- Main-thread work is **11.7 s** on mobile; bootup is 1.7 s.
- LCP element takes 34.7 s under throttling, consistent with “wait for the bundle, then render the first large card”.
- CLS is 0 — layout is stable.
- The DOM is ~975 nodes, moderate but not the primary bottleneck.
- 11.26% of text is below 12 px; not a performance metric, but a best-practices and legibility issue.

---

## 4. Backend performance

Not benchmarked in depth during this audit. Observations:

- Analysis of a small Spring project completes quickly (seconds).
- README claims “5K files in under 120 seconds”; **untested** here.
- PDF generation:
  - ReportLab audit: 6 pages, 14 KB, fast/offline.
  - ReportLab technical: 66 pages, 184 KB.
  - Playwright audit: 10 pages, 437 KB, browser startup dominates.
- SQLite queries are simple and indexed for snapshot time; no large-dataset benchmark was run.
- Semgrep adds up to 120 s when installed; it is not available here.

**Recommendation:** add a benchmark fixture set (small/medium/large Spring repos) and track analysis wall time, peak memory, model size, and snapshot write time.

---

## 5. Root causes

1. **No route-level code splitting.** Everything ships in one chunk.
2. **Model as JS module.** It cannot be streamed/parsed lazily and inflates the main bundle.
3. **Redundant graph libraries.** React Flow + Cytoscape + vis-network all ship even when only one view is used.
4. **Mermaid on the initial path.** Large parser/renderer loaded even on overview.
5. **No compression strategy at the static server.** Gzip is reported by Lighthouse as transfer size; ensure Brotli and cache headers in real deployments.
6. **No source maps in production.** Hurts debugging, not runtime, but affects best practices.

---

## 6. Recommended performance plan

### P0 — Split the bundle

- [x] Convert routes/views to `React.lazy()` dynamic imports (API builds split; artifact stays single-file).
- [x] Keep the legacy dashboard out of the initial chunk.
- [ ] Create explicit vendor chunks for charts/topology/mermaid.
- [ ] Reduce the static artifact's embedded-model cost.
- Target met for server mode: initial JS **203.83 kB raw / 65.89 kB gzip**.
- Static artifact remains ~6.4 MB because the model and all views are inlined in one file.

### P0 — Load the model outside the main bundle

Options, in order:

1. Fetch a compressed `model.json` (Brotli/gzip) at runtime with a loading skeleton.
2. Put the model in a Web Worker and transfer a normalized, minimal view model.
3. If a single-file artifact is required, lazy-import the model chunk after first paint.

### P1 — Remove redundant visualization stacks

Pick **one** primary graph library (React Flow is the current default) and make Cytoscape/vis-network lazy or remove them. Document the use case for each.

### P1 — Defer Mermaid

Render Mermaid only in the reports/architecture-diagram route, using a dynamic import. Add a textual fallback while loading.

### P1 — Performance budgets in CI

| Budget | Target |
|---|---:|
| Initial JS (gzip) | < 450 kB |
| Initial CSS (gzip) | < 40 kB |
| LCP (mobile) | < 2.5 s |
| TBT (mobile) | < 200 ms |
| CLS | < 0.1 |
| Lighthouse performance (mobile) | ≥ 70 |

Fail CI if a budget regresses by more than 10%.

### P2 — Server and PDF

- Cache repeated analyses by repository fingerprint.
- Add a concurrency semaphore for analysis and Playwright.
- Stream large PDFs instead of buffering in memory.
- Add Brotli and immutable cache headers for hashed assets.

---

## 7. Performance verdict

The dashboard is **functionally rich but performance-poor on mobile**. The single-chunk build is the dominant cause; the embedded model and graph libraries amplify it. This is fixable without a rewrite and should be the #1 product investment after security.

**Current state:** acceptable on a fast desktop for a local demo.  
**Target state:** interactive in under 3 seconds on a mid-range phone and under 1 second on a local desktop.
