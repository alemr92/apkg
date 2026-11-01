# Risk Register

**Scale:** Likelihood 1–5 × Impact 1–5.  
**Bands:** 1–4 Low, 5–9 Medium, 10–16 High, 17–25 Critical.  
**Status:** Open, Mitigated, Accepted, Deferred.

| ID | Risk | L | I | Score | Status | Owner | Mitigation / next action |
|---|---|---:|---:|---:|---|---|---|
| R1 | No authorization/RBAC on 44 API operations; bearer token is opt-in | 4 | 5 | **20** | Partial | Backend | Token exists; require it for non-loopback, add project-scoped RBAC + audit log |
| R2 | 6.4 MB single-file artifact causes 25 mobile Lighthouse / 34.7 s LCP; server mode now starts at 203.83 kB | 4 | 4 | **16** | Partial | Frontend | Lazy model/artifact mode, compressed model, performance budgets |
| R3 | Score schema shapes drift; maintainability is a proxy, not a measured index | 3 | 4 | **12** | Partial | Analysis | Proxy documented; define canonical JSON Schema and round-trip tests |
| R4 | Project/Git APIs accept arbitrary local paths by default | 3 | 5 | **15** | Partial | Backend | `APKG_ALLOWED_ROOTS` exists; set it before exposure; registered project IDs only |
| R5 | Credentials stored in plaintext SQLite (owner-only files) | 2 | 4 | **8** | Partial | Backend | DB and audit log are chmod 0600 on POSIX; OS keychain/encryption still pending |
| R6 | Optional Semgrep/PyDriller absence looks like “clean” | 4 | 3 | **12** | Mitigated (visibility) | Analysis | `semgrep_status` now propagates; add UI badge and CI install |
| R7 | Server/workspace coverage 0–32% | 4 | 3 | **12** | Partial | QA | Contract tests + migration tests + coverage gates |
| R8 | Worker crash leaves stale running jobs | 3 | 4 | **12** | Partial | Backend | Startup reconciliation; job leases/heartbeats |
| R9 | Torn workspace writes after a crash | 3 | 4 | **12** | Mitigated | Backend | Same-directory temp + `os.replace`; tests added; per-project lock still advisable |
| R10 | PDF timestamp/version can reflect stale model metadata | 4 | 2 | **8** | Mitigated (labels/version) | Reports | Labels now say “Fecha del análisis”; regenerate demo model periodically |
| R11 | No SCA/SBOM; optional Postgres path unexercised | 3 | 3 | **9** | Partial | Platform | pip-audit/npm audit/Trivy in CI; `postgres` extra declared; test with service container |
| R12 | Permissive integration validation / mock token path | 2 | 3 | **6** | Partial | Backend | Provider allowlist, mock gate, no-side-effect Slack validation, and HTTPS-only Jira shape checks added; plaintext storage and no live OAuth verification remain |
| R13 | No rate limits/resource quotas | 3 | 3 | **9** | Open | Backend | Semaphore, timeouts, max repo size, disk quota |
| R14 | Refactor endpoint misused despite safety model | 2 | 4 | **8** | Mitigated | Product | Disabled by default; document as annotation-only |
| R15 | Root-level debug/session clutter and stale docs | 4 | 1 | **4** | Open | Maintainers | Move to `scripts/dev/` or delete; add CONTRIBUTING hygiene |
| R16 | Mixed i18n / hardcoded English labels | 3 | 1 | **3** | Accepted | Frontend | Complete translation pass |
| R17 | Legacy dashboard and redundant graph libraries increase maintenance | 3 | 2 | **6** | Accepted | Product | Retain `#/legacy`; remove one graph stack if possible |
| R18 | PDF/report branding is weak compared with UI | 3 | 1 | **3** | Accepted | Product | Template/brand pass after performance work |
| R19 | Model/analysis timestamps stale in demo artifact | 3 | 1 | **3** | Accepted | Docs | Regenerate demo model or label as sample |
| R20 | No multi-process concurrency test | 3 | 3 | **9** | Open | QA | Soak test two analyses + two API workers |
| R21 | WebSocket token was passed in the query string | 1 | 3 | **3** | Mitigated | Backend | Single-use 30 s tickets bound to one project; master token rejected on the upgrade |

---

## Top risks in plain language

1. **If you expose the API, enable the token and path allowlist, and still assume there is no user-level security boundary.** Optional auth reduces casual access, but RBAC and audit logging are missing.
2. **The dashboard is too heavy to be pleasant on mobile.** Users may never see the great analysis because the first paint takes too long.
3. **Maintainability is now an explicit proxy, not a measured index.** The old `maintainability = complexity` duplicate is gone; the value is the mean of complexity and cohesion and the UI says so. A canonical schema is still needed.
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
- PDF text/version errors,
- truncated workspace writes,
- unrestricted project/Git paths when the allowlist is configured,
- mock integration tokens outside tests.

It did **not** eliminate the two largest risks: **authorization/RBAC** (R1) and **bundle performance** (R2). Those are the gating items for any broader deployment.

---

## Risk acceptance

For a **single trusted user on a loopback-bound laptop**, the current residual risk is acceptable with:

- refactor disabled,
- `APKG_API_TOKEN` set if other local users/processes are untrusted,
- `APKG_ALLOWED_ROOTS` set if the API is reachable beyond loopback,
- no untrusted browser extensions,
- no LAN exposure,
- workspace directory treated as sensitive,
- PDFs reviewed before sharing.

For anything else, R1/R2/R3/R7 must be closed first.
