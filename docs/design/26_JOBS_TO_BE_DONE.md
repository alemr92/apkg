# 26 · Jobs-to-be-done y mapa de rutas

**Fecha:** 12 de diciembre de 2026
**Base auditada:** `b11ba9d3`
**Regla:** la navegación se justifica por trabajo del usuario, no por vista. Cada job tiene una ruta principal, una métrica de éxito observable y enlaces a los ítems del roadmap 24 que lo completan.

---

## 1. Los cinco jobs

### JTBD-1 · «Quiero entender un repo que no conozco»

| | |
| --- | --- |
| Ruta principal | `/project/:id/snapshot/:sid/overview` → `architecture`, `topology`, `services` |
| Éxito observable | El usuario llega a una entidad concreta (servicio/clase) sin ayuda externa; deep link `?entity=` / `?finding=Entity:line` abre el detalle |
| Huecos | PROD-02 (onboarding medido), PROD-12 (`apkg demo` reproducible), FE-14 (golden model) |

### JTBD-2 · «Quiero saber qué está mal y qué hago primero»

| | |
| --- | --- |
| Ruta principal | `/project/:id/snapshot/:sid/risks` (+ `compliance`, `ai-insights`) |
| Éxito observable | El usuario abre un hallazgo con evidencia `file:line`, confianza y regla (`finding_id`, AN-14) y decide actuar o suprimir |
| Huecos | AN-15 (supresiones con caducidad), AN-16 (baseline), PROD-07 (bandeja de tareas), PROD-03 (revisión semanal) |

### JTBD-3 · «Quiero que el análisis se repita y bloquee regresiones»

| | |
| --- | --- |
| Ruta principal | CLI/API: `apkg analyze`, `GET /quality-gate`, `POST /export` (PDF/SARIF/CSV con `X-Checksum-Sha256`) |
| Éxito observable | CI falla con el gate; el artefacto descargado verifica su checksum |
| Huecos | PROD-09 (perfiles editables), EXP-05 (SARIF con baseline), INT-01 (GitHub Checks) |

### JTBD-4 · «Quiero entregar un informe defendible»

| | |
| --- | --- |
| Ruta principal | `/project/:id/snapshot/:sid/reports` · `/export` · `/reports` (global) |
| Éxito observable | PDF/SARIF/CSV descargado con procedencia (`rule_id/source/evidence/finding_id`) y checksum verificable |
| Huecos | EXP-01 (PDF/UA), EXP-02 (idioma del informe), EXP-03 (previsualización) |

### JTBD-5 · «Quiero comparar el antes/después sin perderme»

| | |
| --- | --- |
| Ruta principal | `/project/:id/snapshot/:sid/compare` · `timeline` |
| Éxito observable | «Qué empeoró y por qué» en ≤3 pasos, con delta de score y hallazgos nuevos (baseline) |
| Huecos | PROD-08 (comparación guiada), AN-10 (breaking changes), EXP-10 (informe de diff) |

---

## 2. Mapa ruta → job (router real, `WorkspaceApp.tsx`)

| Ruta | Vista | Job | Nota |
| --- | --- | --- | --- |
| `/` | `ProjectHub` | JTBD-1/5 | Entrada; recientes/favoritos = PROD-04 |
| `/projects` | `ProjectsPage` | JTBD-1 | Lista + registro |
| `/portfolio` | `PortfolioPage` | JTBD-5 | Cartera multi-proyecto |
| `/reports` | `ReportsPage` | JTBD-4 | Programación de informes |
| `/integrations` | `IntegrationsPage` | JTBD-3 | Credenciales locales; sync honesta (solo GitHub) |
| `/settings` | `SettingsPage` | — (plataforma) | Preferencias de workspace |
| `/project/:id/snapshot/:sid/*` | `ProjectDashboard` | JTBD-1…5 | 17 pestañas (abajo) |
| `…/services/:serviceId` | `ServiceDetailPage` | JTBD-1/2 | Detalle de servicio |

### Pestañas de `ProjectDashboard` (sidebar verificada)

| Grupo | Pestañas | Job dominante |
| --- | --- | --- |
| Panorama | `overview`, `timeline` | JTBD-1, JTBD-5 |
| Arquitectura | `architecture`, `architecture-explorer`, `topology`, `services`, `applications`, `infrastructure`, `classes` | JTBD-1 |
| Calidad | `risks`, `compliance`, `ai-insights` | JTBD-2 |
| Entrega | `reports`, `export`, `compare` | JTBD-3/4/5 |
| Sistema | `integrations`, `settings` | JTBD-3 / plataforma |

---

## 3. Métricas de éxito por job (objetivo 6 meses, roadmap 24 §5)

| Job | Métrica | Objetivo |
| --- | --- | --- |
| JTBD-1 | Tiempo al primer hallazgo (onboarding) | <10 min |
| JTBD-2 | Hallazgos con evidencia `file:line` | 100 % |
| JTBD-3 | Tiempo de análisis (repo 5k ficheros) | <90 s |
| JTBD-4 | Plantillas PDF/UA validadas | 100 % |
| JTBD-5 | Vistas con URL state compartible | 100 % |

---

## 4. Regla de navegación

Toda pestaña/ruta nueva debe declarar a qué JTBD sirve; si no sirve a ninguno de los cinco, no entra. Los huecos de la tabla §1 son la cola de producto priorizada (Olas 1–3 del doc 24), no una lista de deseos.
