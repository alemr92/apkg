# 29 · Modelo de amenazas (STRIDE)

Modelo local-first mono-usuario: APKG escucha en `127.0.0.1` por defecto,
no tiene cuentas ni multi-tenancy, y no envía telemetría (verificado por
test, SEC-16). Este documento mapea cada superficie a amenazas STRIDE y
al control **ya implementado** que las mitiga; lo que no está mitigado se
declara como riesgo residual, no se disimula.

## Superficies y controles

### 1. API HTTP local (`:4200`)

| STRIDE | Amenaza | Control real |
| --- | --- | --- |
| S (Suplantación) | Otro proceso local o web maliciosa llama a la API | Token opcional `APKG_API_TOKEN` (Bearer) + tickets WS/SSE cortos (`ws_tickets`) |
| T (Manipulación) | Sobrescribir modelos/snapshots ajenos | Modo solo-lectura `APKG_READ_ONLY=1`; escrituras atómicas (temp + `os.replace` + fsync) |
| R (Repudio) | Acciones sin traza | Auditoría consultable (`audit.py`, WS-10) por actor/acción/fecha |
| I (Divulgación) | Fuga de secretos en logs/respuestas | `redact_sensitive()` en logs y diagnósticos; secretos cifrados AES-256-GCM (`enc:v2:`) |
| D (Denegación) | Bombardeo de peticiones | Rate limit configurable (`APKG_RATE_LIMIT_PER_MIN`) con `Retry-After` (API-06) |
| E (Elevación) | Rutas fuera del árbol permitido | `ensure_path_allowed` + allowlist `APKG_ALLOWED_ROOTS` (API-12) |

### 2. Workspace local (`~/.apkg`)

| STRIDE | Amenaza | Control real |
| --- | --- | --- |
| T | Corrupción por crash/corte | Escrituras atómicas; `apkg recover` + `integrity_check` (WS-12) |
| D | Disco lleno / BD abultada | Retención por tamaño (WS-05), `apkg compact` VACUUM (WS-14) |
| E | Otro usuario local lee la BD | Clave `0600`; la BD es legible solo por el propietario en POSIX (en Windows manda ACL del perfil) |
| I | Robo de la clave de cifrado | Clave separada de la BD; rotación transaccional `apkg rotate-key` (SEC-02) |

### 3. Análisis de repositorios no confiables

| STRIDE | Amenaza | Control real |
| --- | --- | --- |
| E | Código analizado ejecuta algo | Análisis estático: no se ejecuta el código analizado; Semgrep sandboxeado (SEC-06: env mínimo, `--metrics=off`, timeout) |
| T | Symmetries/symlinks que escapan del árbol | Scanner con exclusiones configurables (AN-21); rutas validadas contra allowlist |
| I | Secretos del repo filtrados a informes | Secret scanner AN-06 con redacción (nunca imprime el valor); insecure-config AN-23 con valores redactados |

### 4. Integraciones salientes (GitHub/Jira/Slack/Sonar/IA)

| STRIDE | Amenaza | Control real |
| --- | --- | --- |
| S | Token robado/reutilizado | Credenciales cifradas en reposo; rotación SEC-02 |
| T | Webhooks falsos | Sin webhooks entrantes por defecto; validación de token solo saliente |
| I | SSRF a red interna | Guardia SSRF (`apkg/server/ssrf.py`, SEC-05): bloqueo de IPs privadas/reservadas y allowlist de hosts |
| D | Endpoint externo colgado | Timeouts en clientes; la UI degrada a «no disponible» |

### 5. Exportaciones (PDF/CSV/SARIF/ZIP/bundle)

| STRIDE | Amenaza | Control real |
| --- | --- | --- |
| T | Artefacto manipulado en tránsito | `X-Checksum-Sha256` en cada export (EXP-16); `SHA256SUMS` dentro de bundles (WS-08) |
| I | Fuga de rutas absolutas | Modelos servidos con rutas relativas al proyecto; diagnósticos redactados (OPS-14 §7) |
| R | Exportación sin origen | `finding_id` determinista y procedencia `rule_id/source/evidence/confidence` (AN-14) en cada hallazgo |

### 6. Frontend (Vite/React)

| STRIDE | Amenaza | Control real |
| --- | --- | --- |
| T | XSS por datos del modelo | Escape en render; HTML de informes generado por exportadores propios |
| I | CSP demasiado estricta que rompe Vite | CSP report-only por defecto (API-11), `enforce`/`off` explícitos por env |
| D | Chunk obsoleto tras redeploy | Recuperación de chunk con recarga (FE-10) |
| E | Clickjacking local | Sin embedding cross-origin previsto; superficie loopback |

## Riesgos residuales declarados

- **Loopback ≠ autenticación fuerte**: cualquier proceso del mismo usuario
  puede llamar a la API si no hay token; en multi-usuario compartido hay
  que fijar `APKG_API_TOKEN`.
- **La clave `.apkg.key` protege en reposo, no contra memoria comprometida**:
  un proceso con acceso al usuario puede leerla.
- **Windows**: permisos `0600` son best-effort; la protección real es la ACL
  del perfil de usuario.
- **SBOM sin licencias** (AN-07): los lockfiles no traen licencias; no se
  inventan. La auditoría de vulnerabilidades corre en CI (SEC-08), no en
  tiempo de análisis.
- **PDFs en español** hasta EXP-02b: el idioma se declara (`/Lang`,
  `Content-Language`) y otros idiomas se rechazan con 422, no se simulan.

## Verificación

- Telemetría cero: `tests/test_zero_telemetry.py` (SEC-16).
- Auditoría de dependencias: `pip-audit` bloqueante en CI (SEC-08).
- Claims documentales: `python scripts/check_docs_claims.py`.
