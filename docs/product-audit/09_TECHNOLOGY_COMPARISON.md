# Technology Comparison

**Purpose:** decide what to retain, adopt, or defer for the next 12 months.  
**Method:** weighted scoring with explicit criteria; scores are 1–5 and judgment-based, informed by this audit’s runtime evidence. This is not a benchmark suite.

---

## 1. Scoring model

| Criterion | Weight | What a 5 means |
|---|---:|---|
| Functional value | 25 | Directly closes a high-value product gap |
| Precision / correctness | 20 | Produces accurate, low-false-positive results |
| Integration fit | 15 | Fits the existing Python/TypeScript architecture with little glue |
| License and cost | 15 | Permissive/free at expected scale; no commercial trap |
| Performance | 10 | Low runtime/CPU/bundle cost |
| Maturity | 10 | Stable, documented, widely used |
| Operability | 5 | Easy to install, run, upgrade, and support offline |

Weighted score = `Σ(weight × score) / 5`, giving a 0–100 result.

---

## 2. Weighted matrix

| Option | Category | F25 | P20 | I15 | L15 | Perf10 | M10 | Ops5 | **Score** | Decision |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| **React 18 + Vite** | UI | 5 | 4 | 5 | 5 | 3 | 5 | 5 | **92.0** | **Retain** |
| **ReportLab** | PDF | 4 | 4 | 5 | 5 | 5 | 5 | 5 | **91.0** | **Retain** |
| **SQLite workspace** | Storage | 4 | 4 | 5 | 5 | 5 | 5 | 5 | **91.0** | **Retain** |
| **React Flow** | Graph | 4 | 4 | 5 | 5 | 4 | 5 | 4 | **88.0** | **Retain** |
| **Playwright + Chromium** | PDF | 5 | 5 | 4 | 5 | 2 | 5 | 2 | **88.0** | **Retain optional** |
| **tree-sitter + custom rules** | Analysis | 4 | 4 | 5 | 5 | 5 | 3 | 5 | **87.0** | **Retain core** |
| **Semgrep OSS** | Analysis | 5 | 4 | 4 | 4 | 4 | 5 | 3 | **86.0** | **Adopt optional** |
| **Next.js** | UI | 5 | 4 | 3 | 5 | 4 | 5 | 3 | **86.0** | Defer |
| **Cytoscape.js** | Graph | 4 | 4 | 4 | 5 | 4 | 5 | 4 | **85.0** | Keep only if needed |
| **PMD + Checkstyle** | Analysis | 3 | 4 | 4 | 5 | 5 | 5 | 5 | **83.0** | Adopt as complementary |
| **Vue 3** | UI | 4 | 4 | 2 | 5 | 5 | 5 | 4 | **81.0** | Defer |
| **WeasyPrint** | PDF | 4 | 4 | 4 | 5 | 3 | 4 | 4 | **81.0** | Defer |
| **JavaParser sidecar** | Analysis | 4 | 5 | 2 | 5 | 3 | 5 | 3 | **80.0** | Defer unless semantic precision is required |
| **SvelteKit** | UI | 4 | 4 | 2 | 5 | 5 | 4 | 3 | **78.0** | Defer |
| **vis-network** | Graph | 3 | 3 | 4 | 5 | 3 | 4 | 4 | **72.0** | Phase out |
| **CodeQL** | Analysis | 5 | 5 | 2 | 2 | 2 | 5 | 2 | **73.0** | Do not embed |
| **SonarQube** | Analysis | 4 | 4 | 2 | 3 | 2 | 5 | 2 | **67.0** | Do not embed |

Scores are rounded to one decimal. A ±1 change in any criterion shifts the total by 2–5 points; treat differences under ~5 points as a tie.

---

## 3. Category decisions

### 3.1 Analysis engine — retain tree-sitter, adopt Semgrep as optional, defer JavaParser/CodeQL

**Retain: tree-sitter + custom Spring rules (87).**

- It is the only option already integrated with the model and deterministic pipeline.
- Fast, offline, permissive license, no JVM requirement.
- Weakness: syntactic, not semantic. Generics, annotations, and cross-file type resolution are limited.
- Maturity is the lowest score (3); pin grammar versions and add fixture coverage.

**Adopt: Semgrep OSS (86) as an optional signal, not a hard dependency.**

- High functional value for security/smell rules.
- Good precision for curated rules; poor if rules are noisy.
- Python integration is straightforward (subprocess JSON).
- LGPL license is acceptable for CLI use.
- Operability is the weak point: not installed here; 120 s timeout; rules management.
- **Decision:** keep optional, surface availability/status, never report “0 findings” when the tool is missing.

**Adopt: PMD/Checkstyle (83) as complementary Java linting.**

- Mature, fast, permissive, easy to run in CI.
- Lower architectural insight than APKG’s graph analysis, but strong style/bug rules.
- Best used as a separate CI signal, not embedded in the model.

**Defer: JavaParser sidecar (80).**

- Highest precision for Java semantics, but requires a JVM service, adds deployment complexity, and duplicates tree-sitter.
- Revisit only if APKG needs type resolution, symbol binding, or reliable multi-module analysis.

**Do not embed: CodeQL (73) / SonarQube (67).**

- Excellent depth, but heavy infrastructure, license/ops constraints, and poor fit for an offline desktop tool.
- Integrate via exported SARIF/report if an enterprise customer already runs them.

### 3.2 UI — retain React 18 + Vite

**Retain: React 18 + Vite (92).**

- No SSR requirement; Vite is simple and fast for local tools.
- Largest ecosystem for the existing graph/chart components.
- Performance score is only 3 because the current build is monolithic, not because React is slow. Fix with code splitting.

**Defer Next.js (86), SvelteKit (78), Vue 3 (81).**

- A migration would cost months and not fix the actual bundle problem.
- Next.js adds server/runtime complexity that APKG does not need for a local workspace.
- Svelte/Vue would reduce runtime weight but require rewriting all chart/graph integrations.

### 3.3 Graph visualization — retain React Flow, phase out vis-network

**Retain: React Flow (88).** Best integration with the current overview/topology and React state. Lazy-load it off the overview route.

**Keep only if a concrete use case exists: Cytoscape.js (85).** Strong for large graphs and layouts, but redundant with React Flow. Choose one per view.

**Phase out: vis-network (72).** Lowest score, extra bundle weight, no unique capability identified.

### 3.4 PDF — retain ReportLab default, keep Playwright optional

**Retain: ReportLab (91).** Offline, fast, deterministic enough, no browser dependency; ideal default.

**Retain optional: Playwright/Chromium (88).** Best visual fidelity and HTML/CSS reuse; high install/operability cost. Keep behind `APKG_PDF_RENDERER` and document the ~100 MB browser download.

**Defer: WeasyPrint (81).** Good CSS support, but another native dependency and less ecosystem familiarity than Playwright. Revisit if a pure-Python HTML renderer is required.

### 3.5 Storage — retain SQLite, defer Postgres

**Retain: SQLite (91).** Perfect for a local single-user tool; zero operations; file-based backup.

**Defer: PostgreSQL (90).** The adapter exists and `psycopg2-binary` is now declared in the `postgres` extra, but there is no multi-user RBAC and the path is untested. Adopt only when APKG becomes a shared service.

---

## 4. Recommended stack

| Layer | Keep | Add | Remove / defer |
|---|---|---|---|
| Analysis | tree-sitter + Spring rules | Semgrep optional, PMD/Checkstyle in CI | JavaParser, CodeQL, SonarQube embedding |
| UI | React 18 + Vite | Route-level splitting, performance budgets | Next.js/Svelte/Vue migration |
| Graph | React Flow | Lazy loading | vis-network; minimize Cytoscape |
| PDF | ReportLab | Playwright optional | WeasyPrint |
| Storage | SQLite | Migrations + backups | Postgres until multi-user |

---

## 5. Sensitivity and caveats

- Scores are **not** vendor benchmarks. They reflect fit for APKG’s current local-first product.
- If APKG pivots to a hosted SaaS, PostgreSQL and an auth provider rise sharply; SQLite and local-only assumptions fall.
- If APKG targets enterprises already using SonarQube/CodeQL, integration via SARIF may be more valuable than embedding either tool.
- The biggest score driver is **integration fit**, not raw capability. A theoretically superior tool that requires a JVM service or a commercial license is a poor fit today.

---

## 6. Verdict

**Do not replace the core stack.** The highest-return investments are:

1. **Split the React bundle** (retain React, fix delivery).
2. **Add Semgrep as an optional, visible signal** (not a silent dependency).
3. **Keep ReportLab as default and Playwright as optional.**
4. **Keep SQLite until auth/multi-user exists.**
5. **Remove redundant graph libraries.**

This preserves APKG’s differentiators — deterministic, offline, architecture-first — while closing the biggest capability and performance gaps.
