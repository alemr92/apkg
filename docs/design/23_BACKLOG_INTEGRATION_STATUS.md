# 23 · Estado real de integración del backlog 21

**Fecha:** 4 de diciembre de 2026
**Base:** `b2929bb4` + integraciones de este pase
**Referencia:** el contenido original de `21_PROJECT_WIDE_EVOLUTION_BACKLOG.md` vive en el historial (`git show 7cc15ebe:docs/design/21_PROJECT_WIDE_EVOLUTION_BACKLOG.md`).

## Por qué existe este documento

El backlog 21 se eliminó en `9a09f32c` asumiendo que estaba cerrado. La auditoría de código demuestra que una parte importante se había ejecutado, pero otra parte existía como **módulo aislado sin ningún llamador real**: detectores con tests unitarios que nunca llegaban al modelo, exportadores que la UI no usaba, hooks y componentes de diseño presentes solo en tests o en la galería.

Este documento separa tres cosas para no volver a confundirlas:

1. lo que ya está integrado de extremo a extremo;
2. lo que este pase ha conectado con el producto real;
3. lo que sigue pendiente, con evidencia y prioridad.

## Integrado en este pase

| ID | Qué faltaba | Qué se hizo | Evidencia |
| --- | --- | --- | --- |
| AN-08 | `detect_duplication` solo se ejecutaba en tests | El pipeline lo ejecuta sobre el árbol real y guarda `duplication_analysis` | `apkg/analysis/quality_signals.py`, `apkg/pipeline/pipeline.py`, `tests/test_quality_signals_integration.py` |
| AN-09 | `detect_dead_code` no se llamaba nunca | El pipeline lo ejecuta sobre el modelo enriquecido y guarda `dead_code_analysis` | igual que AN-08 |
| TR-07/estado | Un fallo de detección podía parecer “sin hallazgos” | `quality_signals_status` distingue `available` de `error` | `quality_signals.py`, `RisksView.tsx` |
| RP-15 | `FindingsCSVExporter` existía sin ruta ni botón | Ruta `GET /api/projects/{id}/export/findings.csv`, cliente API y descarga desde Exportar | `apkg/server/routes/exports.py`, `dashboard-ui/src/lib/api.ts`, `ExportView.tsx` |
| RP-04 | SARIF y CSV ignoraban código muerto y duplicación | Colector único `collect_model_findings` para todos los exportadores | `apkg/exporters/findings.py`, `tests/test_findings_export.py` |
| BE-17 | `export_workspace_backup` / `restore_workspace_backup` no tenían comando | `apkg backup`, `apkg restore` con checksums y verificación | `apkg/cli/__init__.py`, `tests/test_cli_backup_and_diagnostics.py` |
| PKG-07 | `export_diagnostic_bundle` no se usaba | `apkg diagnostics` con redacción de secretos | igual que BE-17 |
| SEC-09 / PKG-08 | `cleanup_workspace_data` no se usaba | `apkg cleanup` con `--keep-db` | igual que BE-17 |
| DS-07 | `DataTable2026` solo aparecía en la galería | `ClassesView` usa la tabla común con densidad, columnas, vacío y teclado | `dashboard-ui/src/components/views/ClassesView.tsx` |
| UX-05 | `useSavedViews` no tenía consumidor | Presets de búsqueda y tipo en `ClassesView`, persistidos por proyecto | `ClassesView.tsx`, `useSavedViews.ts` |
| DS-06 | `FormField` solo aparecía en tests | El selector tipográfico de Ajustes usa el campo accesible | `SettingsView.tsx` |
| I18N-02 | La tabla común tenía textos fijos en inglés | Claves `dataTable.*` en `es` y `en` | `translations.ts`, `DataTable2026.tsx` |
| UX-15 (UI) | Parte del drill-down ya existía | Se conserva el filtro por severidad desde el donut y la leyenda | `RisksView.test.tsx` |

## Cómo verificarlo

```powershell
python -m pytest tests/test_quality_signals_integration.py tests/test_findings_export.py tests/test_cli_backup_and_diagnostics.py tests/test_sarif_and_gate_routes.py -q
cd dashboard-ui
npm run typecheck
npx vitest run src/components/views/ClassesView.test.tsx src/components/views/RisksView.test.tsx src/components/ui/DataTable2026.test.tsx src/i18n/translations.test.ts
```

## Sigue pendiente (prioridad alta)

| ID | Estado real | Evidencia |
| --- | --- | --- |
| TR-01 / BE-01 | Parcial: las rutas que devuelven `Response`, `FileResponse` o streaming no declaran `response_model`; el resto sí | `grep response_model apkg/server/routes/*.py` |
| TR-05 / UX-14 | Parcial: `RouteState` se usa en Compliance, Export y el shell; la mayoría de vistas mantiene estados locales | matriz de vistas |
| FE-01 / FE-03 | Pendiente: 8 archivos de vista superan 600 líneas (`ProjectHub` 791, `AIInsightsView` 784, `ServiceDetailPage` 737, `ArchitectureView` 694, `TopologyView` 623, `TimelineView` 621, `SettingsView` 608, `ServicesView` 608) | inventario `src` |
| FE-16 | Pendiente y empeorado: el uso de `any` creció con las nuevas vistas y tipos generados | auditoría `src` |
| AN-16 | Pendiente: no hay acoplamiento temporal ni Bus Factor; `GitHotspotAnalyzer` no los calcula | `apkg/git/git_hotspots.py` |
| AN-10 | Parcial: hay regla de `catch` vacío, pero no detección general de fugas de recursos | `apkg/rules/sonar_rules.py` |
| RP-05 / RP-06 / RP-07 | Pendiente: informes en un solo idioma, sin PDF/UA y sin previsualización previa a exportar | `apkg/exporters/pdf_*`, `ExportView.tsx` |
| UX-09 / UX-10 / UX-11 | Pendiente: previsualización de informes, comparación guiada y ajustes por proyecto | `ReportsView.tsx`, `CompareView.tsx`, `SettingsView.tsx` |
| IN-06 | Pendiente de decisión: Jira y Slack solo guardan credenciales; no hay sincronización real | `IntegrationsView.tsx`, rutas de integraciones |
| A11Y-06 / A11Y-08 / A11Y-09 / A11Y-10 | Pendiente: reflow 200–400 %, anuncio de errores de formulario, landmarks/skip link y teclado en grafos | `src/components` |
| SEC-05 / SEC-06 | Pendiente: CSP sigue en report-only y no hay job de auditoría de dependencias en CI | `apkg/server`, `.github/workflows` |

## Sigue pendiente (prioridad media/baja)

- **Diseño:** DS-02, DS-03, DS-05, DS-08, DS-09, DS-10, DS-11, DS-13, DS-14, DS-15, DS-16, DS-17, DS-18.
- **Frontend:** FE-08, FE-10, FE-11, FE-12, FE-14, FE-15, FE-17.
- **Backend:** BE-04, BE-05, BE-06, BE-07, BE-08, BE-11, BE-15, BE-16, BE-18.
- **Internacionalización:** I18N-01 (quedan literales en español fuera del diccionario, sobre todo en la galería dev), I18N-04, I18N-06, I18N-07, I18N-09, I18N-10.
- **Testing:** QA-03, QA-04, QA-06, QA-07, QA-10, QA-13, QA-14.
- **Documentación:** DOC-02, DOC-04, DOC-05, DOC-06, DOC-07, DOC-08, DOC-12.
- **Empaquetado:** PKG-01 (Tauri sin validar), PKG-03, PKG-04.
- **Integraciones:** IN-07 (enlaces IDE fuera del inspector), IN-09, IN-12.
- **Analizadores:** AN-01, AN-02, AN-04, AN-07, AN-12.

## Regla para futuras iteraciones

Un item solo se marca como cerrado cuando el código tiene un llamador real en el pipeline, la API o una vista, y existe una prueba o medición que lo demuestre. Un módulo con test unitario pero sin consumidor es trabajo preparatorio, no una función entregada.
