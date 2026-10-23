# Security Audit

**Scope:** API boundary, source-writing features, export rendering, credentials, local file access, browser rendering, and supply chain.  
**Threat model:** a local developer running APKG on a trusted machine, plus the failure mode where the API is accidentally exposed to a LAN or the internet.

---

## 1. Security posture

| Control | Status | Assessment |
|---|---|---|
| Authentication | **Missing** | No API keys, sessions, OAuth, or middleware |
| Authorization / RBAC | **Missing** | Any caller can read/delete any project |
| Network binding | Loopback by default | Primary mitigation; must not be changed casually |
| CORS | Explicit localhost defaults | `allow_credentials=True`; wildcard env is risky |
| TLS | Not provided | Expected to be terminated by a reverse proxy |
| Source-write safety | **Hardened** | Refactor disabled by default, project-confined, preview/confirm, backup |
| HTML/PDF injection | **Hardened** | Escaping + Mermaid strict; client model rejected |
| Path traversal | **Partially hardened** | Refactor confined; project/Git APIs still accept arbitrary local paths |
| Secrets at rest | **Plaintext** | SQLite `credentials.value`; no encryption/KMS |
| Audit logging | **Missing** | No record of who changed/deleted what |
| Rate limiting / DoS | **Missing** | Analysis and PDF endpoints can consume CPU/disk |
| Security headers | Missing | No CSP/HSTS/X-Content-Type-Options on the app |
| Dependency scanning | Missing | No SCA in product or CI evidence |

---

## 2. Findings

### S1 — No authentication or authorization (Critical if exposed, High locally)

**Evidence:** `apkg/server/app.py` registers routers without auth dependencies. The OpenAPI schema exposes **42 operations**, including destructive routes:

- `DELETE /api/projects/{project_id}`
- `POST /api/projects/{project_id}/analyze`
- `POST /api/projects/{project_id}/refactor` (now opt-in)
- `POST /api/settings/integrations`
- `DELETE /api/settings/integrations/{name}`

**Impact:** Any local process, browser extension, or LAN client that can reach the port can enumerate projects, read models, delete data, store credentials, and trigger analysis.

**Status:** open. Loopback binding is the only effective control.

**Remediation:**
1. Add a local API token generated on first run; require it on `/api/*`.
2. Add project-scoped roles before multi-user operation.
3. Bind to `127.0.0.1` explicitly in all launch scripts and document the risk of `0.0.0.0`.
4. Add audit logging for destructive and credential operations.

---

### S2 — Refactor endpoint could write outside the project (Fixed)

**Evidence:** `apkg/server/routes/ai.py` previously resolved a hardcoded recommendation ID to a Java filename and searched the filesystem. It could fall back to bundled examples or files outside the registered project.

**Fix applied:**
- Disabled unless `APKG_ENABLE_REFACTOR=1`.
- Target class must match `[A-Za-z_$][\w$]*\.java`.
- Search is confined to the resolved project root; symlinks are rejected; `_is_within()` enforces containment.
- Preview by default; `confirm=true` required to write.
- Client title/category are newline-sanitized before insertion.
- Backup is written under the project workspace.

**Remaining:** the endpoint still writes a comment into source code; it is not a full refactor engine. Keep disabled in shared environments.

---

### S3 — Export API accepted a client-supplied model (Fixed)

**Evidence:** `ExportRequest.model` was optional and used directly. The optional Playwright renderer executes HTML/JS, so a caller could inject markup or make the PDF diverge from persisted evidence.

**Fix applied:** `extra="forbid"` and the route always loads the persisted model. Regression test asserts HTTP 422 for the legacy payload.

---

### S4 — HTML/XSS/Mermaid injection in PDF rendering (Fixed)

**Evidence:** Playwright PDF generation renders model-derived strings into HTML; Mermaid used `securityLevel: 'loose'`.

**Fix applied:**
- Recursive `sanitize_for_html()` escapes strings.
- Report title is escaped.
- Mermaid uses `securityLevel: 'strict'`.
- Regression test covers `<script>` escaping and strict mode.

**Remaining:** the renderer still loads Tailwind and Mermaid from CDNs. A compromised CDN or an offline environment changes rendering behavior. For high-assurance use, vendor these assets and add a CSP.

---

### S5 — Arbitrary local paths via project and Git APIs (High if exposed)

**Evidence:**
- `POST /api/projects` accepts a filesystem path.
- `GET /api/git/pr-analysis`, `/git/compare`, `/git/evolution`, `/git/branches` accept a `path` query parameter.
- GitPython opens the repository with `search_parent_directories=True`.

**Impact:** An exposed API can be used to inspect arbitrary Git repositories readable by the service account, and analysis can be pointed at sensitive directories.

**Status:** open. Acceptable for a trusted local tool; not acceptable for shared deployment.

**Remediation:** restrict paths to an allowlisted workspace root, reject symlinks, and require a registered project ID instead of an arbitrary path.

---

### S6 — Integration validation is permissive and stores arbitrary credentials (Medium)

**Evidence:** `apkg/server/routes/integrations.py`:

- GitHub validation accepts any token starting with `apkg_mock_`.
- Jira validation only checks `atlassian.net`/`http://`, token length, and `@` in email; it makes no network request.
- Any provider name not GitHub/Slack/Jira falls through to `len(token) > 3` and is stored.
- Tokens are stored in plaintext in SQLite.
- Slack validation sends a test message to a webhook (a side effect), although the host is restricted to `hooks.slack.com` or a mock host.

**Status:** partially mitigated by UI now listing only GitHub/Jira/Slack. The API remains permissive.

**Remediation:** allowlist provider names, remove mock-token acceptance outside tests, store secrets in the OS keychain or encrypt with a local key, and never send test messages without explicit consent.

---

### S7 — CORS configuration can become unsafe (Medium)

**Evidence:** `CORS_ORIGINS` defaults to explicit localhost origins, but accepts a comma-separated env value. `allow_credentials=True` with `allow_methods=["*"]`.

**Impact:** A misconfigured wildcard origin plus credentials would allow hostile web origins to call the API from a browser.

**Remediation:** reject `*` when credentials are enabled; default to no CORS in production; document reverse-proxy origin.

---

### S8 — No rate limiting or resource quotas (Medium)

**Impact:** A caller can trigger repeated analyses, large PDF renders, or many snapshots and exhaust CPU/disk. Playwright renders are especially expensive.

**Remediation:** per-process semaphore, request timeouts, max repository size, max concurrent jobs, and disk quota.

---

### S9 — Supply chain visibility is missing (Medium)

**Evidence:** No SCA result, SBOM, lockfile audit, or CI dependency scan was found. `psycopg2` is imported by the PostgreSQL path but not declared in `pyproject.toml`.

**Remediation:** add `pip-audit`/`npm audit`/Trivy to CI, generate an SBOM, pin dependencies, and declare optional DB drivers in an extra.

---

### S10 — Missing browser security headers (Low / deployment-dependent)

**Evidence:** The FastAPI app does not add CSP, HSTS, `X-Content-Type-Options`, or frame-ancestors. The static bundle is served by a simple local server.

**Impact:** Mostly relevant if the app is reverse-proxied or embedded. The app uses no authentication cookies today, which limits classic CSRF impact.

**Remediation:** add headers at the reverse proxy or Starlette middleware; add CSP once CDN assets are vendored.

---

## 3. Positive security changes from this audit

- Source-writing endpoint now has a real safety model.
- Client model injection blocked at the API boundary.
- HTML escaping and strict Mermaid.
- Refactor path containment and backup.
- Semgrep failures no longer masquerade as clean scans.
- UI no longer claims integrations/settings that do not exist.

---

## 4. Security verdict

**For a local, single-user tool:** acceptable with refactor disabled and the API bound to loopback.

**For a shared server:** **not acceptable**. Authentication, project-scoped authorization, path allowlisting, secret protection, audit logging, and rate limits are mandatory before exposure.

No penetration test, dependency CVE scan, or fuzzing was performed. Those remain recommended next steps.
