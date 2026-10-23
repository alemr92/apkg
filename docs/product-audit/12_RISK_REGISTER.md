# Risk Register

**Scale:** Likelihood 1–5 × Impact 1–5.  
**Bands:** 1–4 Low, 5–9 Medium, 10–16 High, 17–25 Critical.  
**Status:** Open, Mitigated, Accepted, Deferred.

| ID | Risk | L | I | Score | Status | Owner | Mitigation / next action |
|---|---|---:|---:|---:|---|---|---|
| R1 | No authentication/authorization on 42 API operations | 4 | 5 | **20** | Open | Backend | Add local API token + project-scoped RBAC + audit log; keep loopback binding meanwhile |
| R2 | 6.4 MB monolithic bundle causes 25 mobile Lighthouse / 34.7 s LCP | 5 | 4 | **20** | Open | Frontend | Route-level dynamic imports, split vendors, lazy model, performance budgets |
| R3 | Score schema drift (`maintainability = complexity`) misleads users | 4 | 4 | **16** | Open | Analysis | Define canonical schema; fix serialization; add JSON Schema validation |
| R4 | Project/Git APIs accept arbitrary local paths | 3 | 5 | **15** | Open | Backend | Workspace-root allowlist; registered project IDs only |
| R5 | Credentials stored in plaintext SQLite | 3 | 4 | **12** | Open | Backend | OS keychain or encrypted store; document workspace sensitivity |
| R6 | Optional Semgrep/PyDriller absence looks like “clean” | 4 | 3 | **12** | Mitigated (visibility) | Analysis | `semgrep_status` now propagates; add UI badge and CI install |
| R7 | Server/workspace coverage 0–32% | 4 | 3 | **12** | Open | QA | Contract tests + migration tests + coverage gates |
| R8 | Worker crash leaves stale running jobs | 3 | 4 | **12** | Partial | Backend | Startup reconciliation; job leases/heartbeats |
| R9 | Snapshot writes are not atomic | 3 | 4 | **12** | Open | Backend | Temp dir + atomic rename; per-project lock |
| R10 | PDF timestamp/version can reflect stale model metadata | 4 | 2 | **8** | Partial (version fixed) | Reports | Use generation time for “Fecha Generación”; validate metadata freshness |
| R11 | No SCA/SBOM; `psycopg2` undeclared | 3 | 3 | **9** | Open | Platform | pip-audit/npm audit/Trivy in CI; declare optional DB extra |
| R12 | Permissive integration validation / mock token path | 3 | 3 | **9** | Partial | Backend | Provider allowlist; remove mock acceptance outside tests; no side-effect validation |
| R13 | No rate limits/resource quotas | 3 | 3 | **9** | Open | Backend | Semaphore, timeouts, max repo size, disk quota |
| R14 | Refactor endpoint misused despite safety model | 2 | 4 | **8** | Mitigated | Product | Disabled by default; document as annotation-only |
| R15 | Root-level debug/session clutter and stale docs | 4 | 1 | **4** | Open | Maintainers | Move to `scripts/dev/` or delete; add CONTRIBUTING hygiene |
| R16 | Mixed i18n / hardcoded English labels | 3 | 1 | **3** | Accepted | Frontend | Complete translation pass |
| R17 | Legacy dashboard and redundant graph libraries increase maintenance | 3 | 2 | **6** | Accepted | Product | Retain `#/legacy`; remove one graph stack if possible |
| R18 | PDF/report branding is weak compared with UI | 3 | 1 | **3** | Accepted | Product | Template/brand pass after performance work |
| R19 | Model/analysis timestamps stale in demo artifact | 3 | 1 | **3** | Accepted | Docs | Regenerate demo model or label as sample |
| R20 | No multi-process concurrency test | 3 | 3 | **9** | Open | QA | Soak test two analyses + two API workers |

---

## Top risks in plain language

1. **If you expose the API, you have no security boundary.** This is the only risk that can turn a local tool into a data-loss or credential-theft incident.
2. **The dashboard is too heavy to be pleasant on mobile.** Users may never see the great analysis because the first paint takes too long.
3. **The score can say “maintainability 100” while cohesion is 3%.** That is a semantic bug, not a visual one; it undermines trust in the core score.
4. **The least-tested code is the code that stores and deletes user data.** Coverage is 0% in several workspace modules.
5. **“No findings” can mean “tool not installed”.** Visibility was improved for Semgrep, but the UI still needs a prominent status.

---

## Residual risk after this audit

The audit materially reduced:

- arbitrary source writes (R14),
- export model injection (new control),
- silent Git zeros,
- hidden Semgrep failures,
- fabricated UI data,
- static-mode brokenness,
- PDF text/version errors.

It did **not** reduce the two largest risks: **auth** (R1) and **bundle performance** (R2). Those are the gating items for any broader deployment.

---

## Risk acceptance

For a **single trusted user on a loopback-bound laptop**, the current residual risk is acceptable with:

- refactor disabled,
- no untrusted browser extensions,
- no LAN exposure,
- workspace directory treated as sensitive,
- PDFs reviewed before sharing.

For anything else, R1/R2/R3/R7 must be closed first.
