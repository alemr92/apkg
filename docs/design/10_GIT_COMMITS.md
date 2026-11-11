# 10 · Commits

**Rama:** `master`
**Política:** un commit por feature, Conventional Commits, sin push y sin cambios de remoto.
**Estado:** 8 commits de producto + 1 commit de documentación.

## 1. Secuencia

| # | Hash | Commit | Alcance | Cambios |
| --- | --- | --- | --- | --- |
| 1 | `133e8ec` | `feat(design): introduce premium design system tokens and primitives` | Tokens, primitivas, tipografía, overrides base | 5 archivos · +737 / −305 |
| 2 | `9f3ac37` | `feat(layout): unify the workspace shell and project navigation` | Shell global, sidebar, topbar, layouts | 10 archivos · +587 / −556 |
| 3 | `ccecf08` | `feat(welcome): redesign project selection as a premium welcome experience` | Bienvenida y selección de proyecto | 1 archivo · +567 / −330 |
| 4 | `7a23681` | `feat(dashboard): implement premium overview` | Vista general, charts, widgets, topología del overview | 18 archivos · +1310 / −932 |
| 5 | `5a277d2` | `feat(quality): redesign analysis, risks and recommendations views` | Clases, riesgos, salud, recomendaciones, timeline, integridad de datos | 11 archivos · +1648 / −1579 |
| 6 | `fd17b77` | `feat(architecture): redesign system, topology and C4 views` | Arquitectura, C4, topología, servicios, aplicaciones, infraestructura | 8 archivos · +1658 / −1470 |
| 7 | `2eeedc5` | `feat(delivery): redesign reports, exports and branch comparison` | Informes, exportación, comparación real de ramas | 3 archivos · +579 / −694 |
| 8 | `c127bf1` | `feat(workspace): localize navigation and redesign settings` | Ajustes, integraciones, navegación en español | 5 archivos · +607 / −593 |
| 9 | _(este commit)_ | `docs(design): add frontend redesign dossier and evidence` | Documentación 00–10 y capturas | dossier completo |

## 2. Verificación por hito

| Commit | Vitest | Build | Capturas | Notas |
| --- | --- | --- | --- | --- |
| `133e8ec` | — | — | — | Base del sistema |
| `9f3ac37` | — | — | — | Shell |
| `ccecf08` | — | — | 5 breakpoints | Sin login falso |
| `7a23681` | 16/16 | OK | 5 breakpoints + sección | Overview real |
| `5a277d2` | 16/16 | OK | 5 secciones | Integridad 62/68 |
| `fd17b77` | 16/16 | OK | 6 secciones | LOC desde `source_span` |
| `2eeedc5` | 16/16 | OK | 3 secciones | 3 PDF reales |
| `c127bf1` | 16/16 | OK | 2 secciones | Navegación ES |

La verificación final acumulada se ejecutó después del último commit de producto:

```text
Test Files  6 passed (6)
Tests       16 passed (16)
npm run build → OK
git diff --check → sin errores
```

## 3. Archivos deliberadamente excluidos

Estos archivos pertenecen al usuario o a trabajo previo y **no** se incluyeron en los commits:

- `propuestas/`
- `dashboards_examples/`
- `recovered/`
- `docs/recovery/`
- `APKG_REIMPLEMENTATION_GUIDE.md`

También se excluyeron los archivos generados:

- `dashboard-ui/src/generated/apkg-model.js`
- `dashboard-ui/src/generated/apkg-summary.js`

Ambos se anularon temporalmente para validar contra la API real y se restauraron con `git checkout --` antes de los commits.

## 4. Estado del repositorio

- `master` está por delante de `origin/master`; **no se hizo push**.
- No se ejecutaron `reset --hard`, `clean`, `checkout` de trabajo del usuario ni cambios de remoto.
- `git diff --check` no reporta errores de whitespace.

## 5. Commits posteriores al dossier

| Hash | Mensaje | Alcance |
| --- | --- | --- |
| `df07725` | `feat(workspace): allow forcing live API mode during development` | `VITE_APKG_FORCE_API=true` para probar la API real sin anular el modelo generado |
| `6d518cb` | `docs(product): add full application analysis and evolution roadmap` | `11_FULL_APP_ANALYSIS.md` y `12_EVOLUTION_ROADMAP.md` |
