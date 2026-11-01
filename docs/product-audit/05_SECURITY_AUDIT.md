# Security Audit

**Scope:** API boundary, source-writing features, export rendering, credentials, local file access, browser rendering, and supply chain.  
**Threat model:** a local developer running APKG on a trusted machine, plus the failure mode where the API is accidentally exposed to a LAN or the internet.

---

## 1. Security posture

| Control | Status | Assessment |
|---|---|---|
| Authentication | **Optional bearer token** | `APKG_API_TOKEN` protects `/api/*` when set; disabled by default for loopback workflows |
| Authorization / RBAC | **Missing** | Any authenticated caller can read/delete any project |
| Network binding | Loopback by default; guarded | `start_server` refuses a non-loopback host unless `APKG_API_TOKEN` is set |
| CORS | Explicit localhost defaults | Wildcard origin automatically disables credentials |
| TLS | Not provided | Expected to be terminated by a reverse proxy |
| Source-write safety | **Hardened** | Refactor disabled by default, project-confined, preview/confirm, backup |
| HTML/PDF injection | **Hardened** | Escaping + Mermaid strict; client model rejected |
| Path traversal | **Partially hardened** | Refactor confined; optional `APKG_ALLOWED_ROOTS` now guards project/Git APIs |
| Secrets at rest | **Plaintext, owner-only** | SQLite `credentials.value`; no encryption/KMS; DB and audit log are chmod `0600` on POSIX |
| Audit logging | **Partial** | Destructive actions append JSONL to `~/.apkg/audit.log` (project delete, analysis start, refactor apply, integration save/delete); readable via ``GET /api/audit`` (limit 1-500); no user identity yet |
| Rate limiting / DoS | **Missing** | Analysis and PDF endpoints can consume CPU/disk |
| Security headers | Missing | No CSP/HSTS/X-Content-Type-Options on the app |
| Dependency scanning | Missing | No SCA in product or CI evidence |

---

## 2. Findings

### S1 — No authorization/RBAC; optional bearer token now available (Critical if exposed, High locally)

**Evidence:** `apkg/server/app.py` registers routers without per-route authorization. The OpenAPI schema exposes **42 operations**, including destructive routes:

- `DELETE /api/projects/{project_id}`
- `POST /api/projects/{project_id}/analyze`
- `POST /api/projects/{project_id}/refactor` (now opt-in)
- `POST /api/settings/integrations`
- `DELETE /api/settings/integrations/{name}`

An optional bearer-token middleware now protects `/api/*` when `APKG_API_TOKEN` is set. `/api/health`, `/docs`, `/openapi.json`, and `/redoc` stay public; CORS preflight is allowed; the dashboard sends `VITE_APKG_API_TOKEN`; the analysis WebSocket requires a short-lived, single-use ticket issued by `POST /api/projects/{id}/ws-ticket`.

`VITE_APKG_API_TOKEN` is compiled into the frontend bundle. Use it only for trusted local/private builds, and do not publish a token-bearing static artifact. The WebSocket ticket is short-lived and single-use, so a logged URL is no longer a durable credential; the master token must not be placed in query strings.

**Impact:** Without a token, any local process, browser extension, or LAN client that can reach the port can enumerate projects, read models, delete data, store credentials, and trigger analysis. With a token, the boundary is authentication only: there are still no users, roles, project scoping, or audit records.

**Status:** **Partially mitigated.** Token auth is opt-in and off by default. Multi-user authorization remains open.

**Remediation:**
1. Generate a token on first run and require it by default before any non-loopback bind. (Non-loopback binds now fail closed without a token.)
2. Add project-scoped roles before multi-user operation.
3. Bind to `127.0.0.1` explicitly in all launch scripts and document the risk of `0.0.0.0`. (Default is `127.0.0.1`; non-loopback now requires a token.)
4. Add audit logging for destructive and credential operations. (Partial: local JSONL exists; identity and querying are still missing.)
5. Move tokens out of query strings (short-lived WebSocket tickets or subprotocol auth). (Done: 30 s single-use tickets.)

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

**Status:** **Partially hardened.** `APKG_ALLOWED_ROOTS` now restricts project registration, analysis/watch triggers, and all synchronous/async Git endpoints to configured roots (comma- or semicolon-separated). Analysis re-checks the stored path, so adding the allowlist after registration or editing the workspace directly cannot bypass it. It is opt-in; when unset, any local path is accepted for backwards compatibility.

**Remediation:** set `APKG_ALLOWED_ROOTS` before exposing the API, reject symlinks in project paths, and prefer a registered project ID over an arbitrary path. Regression tests cover inside/outside roots.

---

### S6 — Integration validation is permissive and stores arbitrary credentials (Medium)

**Evidence:** `apkg/server/routes/integrations.py`:

- GitHub validation accepts mock tokens only when `APKG_ALLOW_MOCK_INTEGRATIONS=1`.
- Jira validation is shape-only: it requires an `https://` URL with a host, a token longer than five characters, and an email containing `@`. It makes no network request.
- Provider names are now allowlisted to GitHub/Jira/Slack; unknown providers return HTTP 400.
- Tokens are stored in plaintext in SQLite.
- Slack validation is host/format-only and does not send a test message.

**Status:** **Partially mitigated.** Mock acceptance, provider allowlisting, and the Slack side effect are fixed; plaintext storage remains.

**Remediation:** store secrets in the OS keychain or encrypt with a local key. Use a real OAuth/API verification call only when the user explicitly requests a connection test.

---

### S7 — CORS configuration can become unsafe (Medium)

**Evidence:** `CORS_ORIGINS` defaults to explicit localhost origins, but accepts a comma-separated env value.

**Fix applied:** when the configured list contains `*`, credentials are automatically disabled instead of combining wildcard origins with credentialed requests. Regression test added.

**Remaining:** default to no CORS in production and document the reverse-proxy origin.

---

### S8 — No rate limiting or resource quotas (Medium)

**Impact:** A caller can trigger repeated analyses, large PDF renders, or many snapshots and exhaust CPU/disk. Playwright renders are especially expensive.

**Remediation:** per-process semaphore, request timeouts, max repository size, max concurrent jobs, and disk quota.

---

### S9 — Supply chain visibility is missing (Medium)

**Evidence:** No SCA result, SBOM, lockfile audit, or CI dependency scan was found. `psycopg2-binary` is now declared in the optional `postgres` extra, but the path is not exercised in tests.

**Remediation:** add `pip-audit`/`npm audit`/Trivy to CI, generate an SBOM, pin dependencies, and exercise the PostgreSQL path in a service container.

---

### S10 — Missing browser security headers (Low / deployment-dependent)

**Evidence:** The FastAPI app does not add CSP, HSTS, `X-Content-Type-Options`, or frame-ancestors. The static bundle is served by a simple local server.

**Impact:** Mostly relevant if the app is reverse-proxied or embedded. The app uses no authentication cookies today, which limits classic CSRF impact.

**Remediation:** add headers at the reverse proxy or Starlette middleware; add CSP once CDN assets are vendored.

---

## 3. Positive security changes from this audit

- Source-writing endpoint now has a real safety model.
- Optional bearer-token auth protects the API; WebSockets use single-use 30 s tickets when a token is configured.
- Optional filesystem allowlist constrains project and Git paths.
- Workspace JSON writes are atomic, so interrupted writes cannot leave truncated models.
- Client model injection blocked at the API boundary.
- HTML escaping and strict Mermaid.
- Refactor path containment and backup.
- Integration mock tokens require explicit opt-in; unsupported providers are rejected.
- CORS wildcard no longer enables credentials.
- Semgrep failures no longer masquerade as clean scans.
- UI no longer claims integrations/settings that do not exist.

---

## 4. Security verdict

**For a local, single-user tool:** acceptable with refactor disabled and the API bound to loopback. Set `APKG_API_TOKEN` when another local process or user shares the machine.

**For a shared server:** **not acceptable**. Project-scoped authorization, audit logging, secret protection, rate limits, and a mandatory path allowlist are still required before exposure.

No penetration test, dependency CVE scan, or fuzzing was performed. Those remain recommended next steps.
