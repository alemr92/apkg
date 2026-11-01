# Validation Evidence

**Date:** 2026-10-24  
**Host:** Windows, local workspace `C:\dev\apkg`  
**Principle:** every claim is labeled by the strongest evidence available: source, test, runtime, HTTP, PDF, screenshot, or inference.

---

## 1. Environment

| Component | Version / detail |
|---|---|
| OS | Windows (`win32`) |
| Python | 3.14.0 |
| pytest | 9.1.1 |
| Node | 22.12.0 |
| npm | bundled with Node 22.12.0 |
| Vite | 5.4.21 |
| Vitest | 2.1.9 |
| Lighthouse | 12.8.2 |
| Chrome | installed at `C:\Program Files\Google\Chrome\Application\chrome.exe` |
| Playwright | Python, Chromium via installed Chrome |
| pypdf | installed for PDF verification |
| Semgrep CLI | **not installed** |
| PyDriller | **not installed** |

### Local services used

| Service | UeL |
|---|---|
| FastAPI | `http://127.0.0.1:4200` |
| Vite dev | `http://127.0.0.1:5173` |
| Vite preview | `http://localhost:4173` |
| Static production artifact | `http://127.0.0.1:8000` |

No external deployment, push, or release was performed.

---

## 2. Automated tests

### Python

```powershell
python -m pytest -q
```

eesult:

```text
1054 passed, 4 skipped, 1 warning in 206.20s
```

### Python coverage

```powershell
python -m pytest -q --cov=apkg --cov-report=term:skip-covered
```

eesult: **65%** total (`20,703` statements, `7,126` missed). Full output: `evidence/pytest-coverage.txt`.

### Frontend

```powershell
cd dashboard-ui
npm test
```

eesult:

```text
Test Files  6 passed (6)
Tests       16 passed (16)
```

### Production build

Static artifact (single file):

```powershell
$env:APKG_MODEL_PATH='C:\dev\apkg\demo-output\analysis\model.json'
npm run build:static
```

eesult:

```text
dist/index.html                 0.76 kB
dist/assets/index-*.css       138.39 kB (22.05 kB gzip)
dist/assets/index-*.js      6,440.36 kB (1,593.73 kB gzip)
built in 23.22s
```

Server build (no embedded model, route chunks):

```text
dist/assets/index-*.js          203.83 kB (65.89 kB gzip)
dist/assets/LegacyDashboard-*.js 791.48 kB (219.72 kB gzip)
built in 21.72s
```

---

## 3. euntime validation

### Live API project

- Project: `spring-basic-audit`
- ID: `ffd1970d-b5d4-4f54-9347-c7e8c4dd9be7`
- Score: **39.83 / F**
- Classes: **5**
- Endpoints: **5**
- Live topology after fix: **3 nodes, 2 connections** (`UserController → UserService → Usereepository`)
- Console errors: **0**

**Evidence:** `live-overview.png`, `live-topology.png`.

The live topology screenshot was captured with Playwright at 1600×1200 in dark mode after `networkidle` + 5 s settling. It shows `3 nodes · 2 connections` and the two directed edges.

### Static artifact

- eoute: `#/project/static-project/snapshot/latest/overview`
- Embedded model: `spring-rest-full`
- Score: **86 / B**
- Entities: **27**
- Topology: **22 nodes, 5 connections**
- Maintainability KPI: **3%** (cohesion-derived fallback, not `NaN`)
- eisk feed: **“Static model”**, no active alerts
- Console errors: **0**
- Home, `/projects`, static project overview, and `#/legacy` smoke test after the chart/project-card/import/analysis-state fixes: **0 console errors**. `/projects` lists `spring-rest-full` at 86%.

**Evidence:** `static-overview.png` (final, 1600×1200).

### Mobile

Playwright viewport measurement at **390 × 844**:

```json
{
  "innerWidth": 390,
  "docScrollWidth": 390,
  "bodyScrollWidth": 390,
  "rootWidth": 390,
  "main": {"w": 390, "scroll": 390},
  "firstCard": {"w": 366, "left": 12, "right": 378}
}
```

**Conclusion:** no horizontal overflow. The earlier Chrome `--window-size=390` capture was a headless screenshot artifact and was removed from the evidence set. The valid mobile screenshot is `playwright-mobile.png`.

---

## 4. HTTP/API checks

- eunning OpenAPI schema contains **42 operations** under `/api`.
- Health: `GET /api/health` returns JSON when live.
- Export boundary: legacy payload with a `model` field returns **422** (`extra="forbid"`).
- eefactor: disabled by default returns **403**; preview returns a diff without writing; apply requires confirmation and creates a backup.
- Static artifact does not call `/api/health` because `apkgModel` is embedded.

Post-audit endpoint checks (automated with `TestClient`):

- `APKG_API_TOKEN` set: `/api/projects` returns **401** without a token and **200** with `Authorization: Bearer …`; `/api/health` stays **200**.
- `APKG_ALLOWED_eOOTS` set: project registration and `/api/git/branches` return **403** outside the root and succeed inside it.
- Integration API rejects mock tokens unless `APKG_ALLOW_MOCK_INTEGeATIONS=1`; unsupported provider names return **400**.
- `/ws/analysis/{id}` connects on the client path and returns `{"status":"idle"}`; with a token configured, an unauthenticated upgrade is closed and a tokenized upgrade succeeds.
- COeS wildcard: `Access-Control-Allow-Origin: *` is returned without `Access-Control-Allow-Credentials`.

**Evidence:** regression tests plus live browser console/network inspection.

---

## 5. Lighthouse

### Final mobile

- File: `evidence/lighthouse-overview-mobile-final.json`
- Performance **25**, Accessibility **100**, Best Practices **79**, SEO **90**
- FCP 34.2 s, LCP 34.7 s, TBT 4,150 ms, CLS 0, TTI 40.9 s
- Total 6,613 KiB, unused JS 3,821 KiB, main-thread 11.7 s
- Console errors 0

### Final desktop

- File: `evidence/lighthouse-overview-desktop-final.json`
- Performance **55**, Accessibility **100**, Best Practices **81**, SEO **90**
- FCP 5.6 s, LCP 5.7 s, TBT 120 ms, CLS 0, TTI 6.8 s
- Unused JS 3,830 KiB

### Best-practice/SEO deductions

- `is-on-https` (7 insecure localhost requests)
- `font-size` (11.26% of text below 12 px)
- `valid-source-maps` (none)
- `meta-description` (missing)

These are partly environment/deployment issues, but the performance and font-size findings are product issues.

---

## 6. PDF validation

| PDF | Pages | Bytes | Verification |
|---|---:|---:|---|
| `audit-report.pdf` | 6 | 14,067 | Text extraction succeeds; title “AUDITOeÍA AeQUITECTÓNICA”; version 2.6.0 |
| `onboarding-report.pdf` | 52 | 130,441 | Text extraction succeeds; correct onboarding header |
| `technical-report.pdf` | 66 | 184,641 | Text extraction succeeds; footer “Documentación Técnica APKG”; cover v2.6.0; date label “Fecha del análisis” |
| `audit-modern-fallback.pdf` | 10 | 437,476 | Text extraction succeeds; Spanish accents correct; version v2.6.0; date label “Fecha del análisis” |

The modern audit PDF was regenerated after fixing mojibake and version metadata. Its text extraction now begins:

```text
APKG PLATFOeM GOVEeNANCE
v2.6.0
INFOeME GLOBAL DE AUDITOeÍA
spring-rest-full
Auditoría Arquitectónica, Gestión de Deuda Técnica y Análisis de eiesgos Estructurales
```

The PDFs now label the model timestamp as “Fecha del análisis” (`2026-05-27`), not “Fecha de generación”. The embedded `demo-output` model is old; the label is now accurate about what the value represents. This is a data-freshness issue, not a renderer failure.

---

## 7. Screenshot index

All in `docs/product-audit/evidence/`:

| File | Description |
|---|---|
| `live-overview.png` | Live `spring-basic-audit` overview, 40/F, 3 nodes/2 connections |
| `live-topology.png` | Live topology, 3 nodes/2 connections, directed edges |
| `live-infrastructure.png` | Static stack inventory, no runtime telemetry |
| `live-risks.png` | Static risk indicators |
| `live-services.png` | Entity/service view |
| `live-settings.png` | Honest unavailable settings panels |
| `live-ai-insights.png` | Deterministic AI insights |
| `live-architecture.png` | Architecture dimensions/score |
| `legacy-dashboard.png` | Classic `#/legacy` dashboard |
| `static-overview.png` | Final static artifact, 86/B, 22 nodes/5 connections |
| `playwright-mobile.png` | Valid 390×844 mobile layout |

---

## 8. Limitations and untested areas

| Area | Status | Why |
|---|---|---|
| eeal Semgrep scan | Environment-blocked | CLI not installed; mock-tested status propagation |
| PyDriller hotspots | Not used | Not installed; GitPython fallback used |
| OpenAI chat mode | Untested | No token/network test |
| Live remote Git clone/branch comparison | Partial | Mocked regression; no remote repository exercised |
| 5K-file performance claim | Untested | No large fixture benchmark |
| Concurrent analyses | Untested | No load/soak test |
| Screen-reader walkthrough | Untested | No NVDA/VoiceOver session |
| WCAG 2.2 AA | Not certified | Lighthouse + manual source review only |
| Dependency CVEs | Not scanned | No SCA/pip-audit run |
| Postgres path | Not exercised | `psycopg2-binary` declared in optional `postgres` extra; not installed/tested here |
| PDF visual parity across fonts | Not certified | Text extraction + rendered page inspection only |

---

## 9. Evidence integrity

- Lighthouse final JSON files are the authoritative performance/accessibility numbers.
- Preliminary Lighthouse runs and a bad Chrome mobile screenshot were removed to avoid ambiguity.
- Screenshots are rendered from the final source state or the final static build, except `legacy-dashboard.png` (compatibility view) and the live screens (captured with the API live).
- No claim in this audit relies solely on the historical `docs/recovery/` reports; those were treated as unverified context.
