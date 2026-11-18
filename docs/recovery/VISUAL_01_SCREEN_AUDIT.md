# VISUAL_01_SCREEN_AUDIT.md

## Auditoría visual en navegador real

- **Fecha:** 2026-10-21
- **Navegador:** Microsoft Edge, Playwright headless
- **Resoluciones:** 1440x900, 1280x720, 390x844
- **URL:** `http://127.0.0.1:8099/index.html`
- **Modelo:** `spring-rest-full` (37 clases, 27 endpoints)
- **Resultado global:** **29/29 comprobaciones PASS**, 0 errores de página, 0 errores de consola, 0 respuestas >= 400.

---

## 1. Navegación y secciones

Se hizo clic real en cada entrada del sidebar y se verificó visibilidad, altura, texto y ausencia de overflow horizontal.

| Sección | ID | Resultado | Evidencia |
|---|---|---|---|
| Dashboard | `home` | PASS | `1440-home.png` |
| Health Score | `score` | PASS | `1440-score.png` |
| Risks & Smells | `risks` | PASS | `1440-risks.png` |
| Architecture | `architecture` | PASS | `1440-architecture.png` |
| Metrics | `advanced-metrics` | PASS | `1440-advanced-metrics.png` |
| Sequences | `sequences` | PASS | `1440-sequences.png` |
| Performance | `performance` | PASS | `1440-performance.png` |
| Controllers | `controllers` | PASS | `1440-controllers.png` |
| Services | `services` | PASS | `1440-services.png` |
| Repositories | `repositories` | PASS | `1440-repositories.png` |
| DTOs | `dtos` | PASS | `1440-dtos.png` |

El header permaneció visible con **bottom = 65 px** en todas las secciones. `docScrollWidth` fue 1440 en viewport 1440 y 1280 en viewport 1280; no hubo scroll horizontal.

---

## 2. Interacciones verificadas

| Interacción | Resultado | Detalle |
|---|---|---|
| Render inicial | PASS | Root con contenido, `body_len` 15.400 |
| Tema claro/oscuro | PASS | Cambia `document.documentElement.dark` |
| Cambio ES/EN | PASS | Texto de interfaz cambia |
| Búsqueda "Admin" | PASS | Acepta texto y muestra coincidencias |
| Focus Mode | PASS | Abre overlay y permite cerrarlo |
| Recarga | PASS | Dashboard y Controllers se restauran |
| Modal de entidad | PASS | Abre desde fila de `AdminController` |
| Expansión de métodos | PASS | 5 botones de método visibles |
| Modal de método | PASS | `getDashboardStats`, tipo `GET`, path `/stats`, datos resueltos |
| Diagrama Mermaid | PASS | 1 SVG renderizado, sin error |
| Menú Export | PASS | JSON, CSV y Print/Save PDF presentes |
| Export JSON | PASS | `spring-rest-full.json`, 668.474 bytes |
| Export CSV | PASS | `spring-rest-full-entities.csv`, 5.496 bytes |
| Print/Save PDF | PASS | `window.print()` invocado |
| Móvil 390 px | PASS | Sin overflow horizontal; sidebar oculto |
| Sidebar móvil | PASS | Abre y navega a Controllers |
| Cierre de sidebar móvil | PASS | Se cierra tras seleccionar |
| Escritorio 1280 px | PASS | Sin overflow horizontal |

Capturas adicionales:

- `1440-dark.png`
- `1440-search-admin.png`
- `1440-focus-mode.png`
- `1440-entity-modal.png`
- `1440-method-modal.png`
- `1440-sequence-diagram.png`
- `1440-export-menu.png`
- `390-home.png`
- `390-sidebar.png`
- `390-controllers.png`
- `1280-home.png`

---

## 3. Datos visibles en el dashboard

Después de corregir la normalización del modelo y del resumen:

| Indicador | Valor visible | Coincidencia con backend |
|---|---|---|
| Total Classes | 37 | Sí (`classes_count`) |
| REST Endpoints | 27 | Sí (`endpoints_count`) |
| Architecture Score | 70 | Métrica de arquitectura del `SUMMARY.json` |
| Controllers | 6 | Sí |
| Services | 9 | Sí |
| Repositories | 4 | Sí |
| DTOs | 8 | Sí |
| Code Smells | 18 | Métrica de resumen arquitectónico |
| Hotspots | 3 | Métrica de resumen arquitectónico |

El score del proyecto devuelto por la API (`44.07`, grade `F`) y el Architecture Score del dashboard (`70`) corresponden a métricas distintas. No deben presentarse como equivalentes.

---

## 4. Incidencia visual encontrada y resuelta

La primera corrida mostró un error global de Mermaid en la parte inferior de la página, lo que además permitía el scroll del documento y ocultaba el header (`headerBottom = 0`).

Causa raíz:

- El generador de secuencias construía la flecha de retorno como `--->` / `--->>`.
- Mermaid consideraba el diagrama inválido e inyectaba un SVG de error fuera del panel.
- Ese elemento expandía el documento y afectaba al scroll y a la medición del header.

Corrección:

- `apkg/flows/sequence_analyzer.py` genera ahora `Client->>AdminController` y `AdminController-->>Client`.
- Se verificó el render final: 1 SVG, sin overlay de error, `headerBottom = 65`.

---

## 5. Cobertura no incluida

- No existe selector de vistas C4 en la UI; las vistas `landscape/system/container/component/dependency/context/flow` funcionan por API, pero no se navegan desde la pantalla.
- No hay pantalla funcional de Architecture Doctor V2; el endpoint responde y se prueba por API.
- No hay pantalla funcional de Settings/Integrations; el endpoint de integraciones responde, pero el sidebar no abre un formulario operativo.
- El grade de arquitectura aparece como `—` porque el resumen no entrega ese campo. Es una limitación de datos, no un fallo de render.

Evidencia completa: `docs/recovery/evidence/visual/audit.json`.
