# 08 · Informes, exportación y comparación

**Commit:** `2eeedc5` — `feat(delivery): redesign reports, exports and branch comparison`
**Vistas:** Informes, Exportar, Comparar

## 1. Informes

Se eliminaron las plantillas y programaciones inventadas. La vista usa **5 plantillas reales**:

| Plantilla | Contenido |
| --- | --- |
| Resumen del proyecto | Qué es, qué hace, tecnologías, estructura, métricas y estado |
| Onboarding | Entorno, ejecución, comprensión y primeros pasos |
| Arquitectura | Módulos, componentes, relaciones, diagramas, flujos y decisiones |
| JSON | Modelo de análisis completo |
| CSV | Tabla plana de entidades y hallazgos |

Además:

- Historial de informes generado **solo en la sesión del navegador**.
- Re-descarga real del PDF generado.
- Estado vacío explicativo.
- Aviso de Semgrep no disponible cuando aplica.
- Sin correos, destinatarios, programaciones ni envíos automáticos.

## 2. Exportar

- 3 PDF reales:
  - `audit` → **Resumen del proyecto**
  - `onboarding` → **Onboarding**
  - `technical` → **Arquitectura**
- Exportaciones adicionales reales: JSON, CSV, Markdown y HTML.
- Los PDF se generan desde el modelo persistido en el workspace, nunca desde un modelo enviado por el cliente.
- La UI explica que un fallo de PDF puede deberse a que el análisis no ha terminado o a que el backend no está disponible.

## 3. Comparar

- Solo comparación real de ramas git.
- Selección de rama base y rama a comparar.
- Delta de puntuación, componentes, clases, complejidad, hallazgos y endpoints.
- Recomendación de fusión basada en el delta real.
- Si solo existe una rama, el selector de comparación queda vacío y el estado lo explica.
- Se eliminaron los snapshots y diffs fabricados.

## 4. Verificación de PDF

Comprobación ejecutada contra la API real:

| Tipo | HTTP | Content-Type | Tamaño | Páginas | Cabecera |
| --- | --- | --- | --- | --- | --- |
| `audit` | 200 | `application/pdf` | 15.546 B | 7 | `%PDF-` |
| `onboarding` | 200 | `application/pdf` | 690.614 B | 314 | `%PDF-` |
| `technical` | 200 | `application/pdf` | 668.719 B | 305 | `%PDF-` |

Los tres documentos contienen `spring-rest-full`, la puntuación, clases, endpoints y hallazgos reales. La extracción de texto se realizó con `pypdf`; no se evaluó la calidad pixel-perfect de cada página.

## 5. Evidencia

- `docs/design/evidence/sections/reports.png`
- `docs/design/evidence/sections/export.png`
- `docs/design/evidence/sections/compare.png`

Validación: 0 px de overflow horizontal y 0 errores de consola.
