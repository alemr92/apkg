# 25 · Estudio de evolución tecnológica

**Fecha:** 12 de diciembre de 2026
**Base auditada:** `b8aa25aa` (API 2.6.0)
**Pregunta:** ¿merece la pena migrar APKG a Rust (u otra tecnología más actual), migrarlo parcialmente, o mantener el stack actual y optimizarlo?

---

## 1. Resumen ejecutivo

**Decisión: NO migrar el producto a Rust. Mantener Python + React, optimizar los cuellos de botella reales y reservar Rust para tres usos acotados y medibles.**

La evidencia medida en el propio repositorio es concluyente: el motor de análisis Python procesa el ejemplo bundled (`examples/spring-rest-full`, 30 ficheros Java) en **0,59 s** de extremo a extremo (`scanner 0,01 / parser 0,16 / analyzer 0,00 / model 0,34 / enrichment 0,04 / quality_signals 0,02`), mientras que el comando CLI completo `apkg analyze` tarda **38–58 s**. La diferencia no está en el lenguaje de programación: está en (1) la etapa Git de `GitInfo` (9,9 s del total de 11,1 s del pipeline completo), (2) la construcción del dashboard estático (`npm run build` dentro de `run_analyze`) y (3) la generación de los tres PDF con ReportLab/Playwright.

Reescribir 55.478 líneas de Python y 36.180 de TypeScript en Rust no atacaría ninguno de esos tres costes. Lo que sí rentabiliza es atacar cada uno donde vive:

| Cuello de botella medido | Causa real | Fix correcto | Ganancia esperada |
| --- | --- | --- | --- |
| Etapa Git de 9,9 s en el pipeline | `GitInfo.get_full_info()` recorre commits con GitPython en Python puro | Limitar commits recuperados y usar `git log --numstat` por subprocess, o caché por HEAD | Pipeline completo de ~11 s a ~1,5 s |
| `npm run build` dentro de `run_analyze` (~35–45 s) | Se recompila el dashboard React en cada análisis CLI | Extraer el build a un paso opcional (`--no-dashboard`) y reutilizar `dist/` | De ~45 s a <1 s cuando no se pide dashboard |
| Tres PDF generados siempre | ReportLab + Playwright en serie | Generar bajo demanda según `export` pedido; PDF moderno solo si está disponible | Exportación mínima de segundos a <1 s |

Los tres usos de Rust que sí merecen prototipo medido se detallan en §5.

---

## 2. Punto de situación verificado (no aspiracional)

| Capa | Hecho medido | Evidencia |
| --- | --- | --- |
| Backend | 201 ficheros `.py`, 55.478 líneas | `apkg/` |
| Tests backend | 159 ficheros `.py`, 26.578 líneas | `tests/` |
| Frontend | 198 ficheros `.ts/.tsx`, 36.180 líneas | `dashboard-ui/src/` |
| Fichero más grande (backend) | `apkg/exporters/pdf_report_exporter.py` (156 KB) y el legacy `apkg/dashboard/app.py` (130 KB, sin llamadores) | `apkg/exporters`, `apkg/dashboard` |
| Fichero más grande (UI) | `dashboard-ui/src/i18n/translations.ts` (167 KB): diccionario tipado, no lógica | `src/i18n/` |
| Rust actual | Carcasa Tauri de 212 bytes (`main.rs`): abre una ventana; no hay lógica de análisis | `src-tauri/` |
| Parsing | tree-sitter nativo ya es Rust/C compilado: el coste de parseo en Python es la envoltura, no el algoritmo | `apkg/parsers/` (java 22 KB, python 21 KB, typescript 23 KB) |
| Motor completo (ejemplo 30 Java) | **0,59 s** sin git/semgrep/PDF/build | Medición `Pipeline(enable_cache=False, enable_git=False, enable_semgrep=False)` |
| Pipeline completo (mismo ejemplo) | 11,08 s, de los cuales **9,90 s (89 %) son la etapa Git** | `analysis_report.json` de la corrida CLI |
| CLI `analyze` completo | 38,7 s (`run_analyze`) a 58,1 s (`python -m apkg analyze`) | Medición local, 12 dic 2026 |
| Dashboard estático generado | `index.html` autocontenido de 8,0 MB (JS inlined 7,9 MB) | Salida CLI en `%TEMP%\apkg-bench-spring` |
| Pruebas | Backend ~1.470 casos; frontend 227 casos / 68 ficheros; todo verde salvo el fallo histórico de tipos ya corregido | Suite completa 6 dic 2026 |
| API | 64 rutas OpenAPI, envelope de error único, tipos generados y verificados en CI | `tests/test_openapi_types.py` |
| Dependencias opcionales | Semgrep, Lizard, WeasyPrint, Playwright, PostgreSQL: declaradas en `/api/capabilities`, nunca simuladas | `apkg/server/app.py` |

**Lectura:** APKG ya es un producto con motor determinista, contrato tipado, worker con reintentos y cancelación cooperativa, workspace con migraciones probadas e informes reales. El problema no es «Python es lento»; es «hay tres etapas caras que se ejecutan siempre aunque el usuario no las haya pedido».

---

## 3. Dónde gastaría Rust si se migrara — y por qué no renta

### 3.1 Reescritura total (backend en Rust, API en Axum)

- **Coste:** reescribir ~55.000 líneas de Python (parsers, analyzer, grafo, smells, scoring, exportadores, workspace) y mantener paridad con 1.470 tests. Estimación honesta: 4–8 meses de un desarrollador senior, con riesgo alto de divergencia semántica en los parsers.
- **Beneficio:** el parseo con tree-sitter nativo ya corre en Rust/C desde Python; el análisis de grafos y smells sobre diccionarios Python es O(n) con constantes pequeñas a la escala actual (miles de entidades). La ganancia práctica en el ejemplo bundled sería pasar de 0,59 s a quizás 0,2 s: **invisible para el usuario**.
- **Veredicto:** no renta. El motor no es el cuello de botella; migrarlo es pagar el coste máximo para atacar el problema mínimo.

### 3.2 Reescritura del frontend (frameworks Rust/WASM tipo Leptos/Yew)

- El frontend actual es React 18 + Vite + TypeScript estricto, con 227 tests, bundle con chunks evaluados y accesibilidad axe en CI. Un framework WASM perdería Recharts/ReactFlow/Mermaid (ecosistema maduro), obligaría a reimplementar 19 vistas y no mejoraría el TTI de forma relevante: el bundle ya se sirve troceado (`vendor-charts`, `vendor-graphs`, Mermaid lazy).
- **Veredicto:** no renta. La evolución correcta es seguir optimizando chunks y virtualizando listas (ítems FE del roadmap 24), no cambiar de paradigma.

### 3.3 Sustituir Python por Go u otro runtime

Mismo razonamiento que Rust total: el coste dominante no es el runtime, es I/O (git, build de Vite, renderizado PDF). Cambiar de lenguaje no elimina ni uno solo de esos tres costes.

---

## 4. Optimizaciones con retorno medido (hacer primero)

Estas tres no requieren cambiar de lenguaje y eliminan el 95 % del tiempo percibido:

1. **GitInfo acotado.** `get_full_info()` recupera ramas, tags, autores, hotspots y estadísticas sin límite práctico de commits. Acotar a los últimos N commits (configurable, defecto 200) y cachear por `HEAD` SHA. Es el fix de mayor retorno: 9,9 s → <0,5 s en el ejemplo.
2. **Dashboard del CLI bajo demanda.** `run_analyze` invoca `npm run build` siempre que hay `npm` en el PATH. Añadir opción `--no-dashboard` (y reutilizar una construcción previa si `dist/` existe y no cambió el código UI). El análisis `Pipeline.run` nunca debe depender de Node.
3. **PDF bajo demanda.** Generar solo el informe pedido en cada contexto (CLI: ninguno por defecto salvo flags; API: el tipo solicitado). Hoy se producen los tres PDFs + HTML + Confluence + Mermaid + OpenAPI en cada `analyze` de CLI.

Con estos tres cambios, el «primer análisis» de un repo pequeño pasa de ~45 s percibidos a **~2 s**: la diferencia entre «funciona» y «funciona rápido» sin tocar el lenguaje.

**Implementado en esta pasada:**

- `apkg analyze --no-dashboard` (omite el build de Vite embebido): 38,7 s → **21,4 s** sobre `examples/spring-rest-full`.
- `GitInfo.get_recent_commits` con un único `git log --name-only` (0,6 s para 50 commits frente a 6,3 s de GitPython por-commit): etapa git del pipeline 5,8–9,9 s → ~1,3 s.
- `apkg analyze --no-pdfs` (omite los tres PDF; siguen disponibles bajo demanda vía API): CLI completo `--no-dashboard --no-pdfs` en **4,2 s** sobre el ejemplo (pipeline 2,1 s).

Las tres optimizaciones del §4 quedan cerradas sin cambiar de lenguaje; el siguiente cuello medido es irrelevante a esta escala (motor 0,59 s).

---

## 5. Dónde Rust SÍ puede rentar (prototipos medidos, no reescrituras)

| Prototipo | Problema que ataca | Criterio de éxito medible antes de adoptarlo |
| --- | --- | --- |
| **RUST-1: walker/escáner nativo** (binario `apkg-scan` usando `ignore` + `rayon`) | Recorrer monorepos de 50k ficheros y respetar `.gitignore` sin coste Python | ≥3× más rápido que `os.walk` en un fixture de 50k archivos, con la misma lista ordenada de salidas |
| **RUST-2: extracción Git por lotes** (`gix`/`git2` leyendo log+numstat en un proceso) | La etapa Git de 9,9 s y futuros detectores de cambio (roadmap AN-02/03) | Mismo JSON que `GitInfo` acotado en <1 s para 10k commits |
| **RUST-3: shell de escritorio con sidecar** | Empaqueter la API Python junto al binario Tauri con auto-actualización y arranque controlado | Instalador firmado <50 MB y arranque a UI en <3 s |

Ninguno bloquea el roadmap: son mejoras locales sustituibles detrás de la misma interfaz (`Scanner`, `GitInfo`, proceso externo). Si el prototipo no bate el criterio, se descarta sin coste de migración.

**La puerta de entrada ya existe y es la correcta:** la carcasa Tauri actual (212 bytes) es exactamente el sitio donde un shell Rust aporta valor — empaquetado, ventana, actualización — sin invadir el motor de análisis.

---

## 6. Evolución recomendada por horizontes

### Horizonte 1 (0–3 meses): velocidad percibida y contrato

1. GitInfo acotado + caché por HEAD (§4.1).
2. `--no-dashboard` en CLI y PDF bajo demanda (§4.2–4.3).
3. `schema_version` en el modelo con JSON Schema publicado y validación en pipeline (MODEL-01/02 del roadmap 24): es el requisito para que cualquier componente futuro —Rust incluido— sea intercambiable sin romper la UI.
4. Unicidad de `Finding` con `evidence/confidence/source/rule_id` homogéneos (MODEL-04): un solo contrato para smells, vulns, duplicación y código muerto.

**EXP-02b (pendiente explícito, no fingido):** el diccionario de informes PDF en inglés. Auditoría dic-2026: ~650 literales en español en `pdf_report_exporter` (298), `pdf_onboarding_report_exporter` (144) y `pdf_technical_report_exporter_modern` (114) sin infraestructura i18n. Mientras tanto, `ExportRequest.lang` declara el idioma real (`/Lang` + `Content-Language`) y rechaza con 422 cualquier idioma sin copy real (`apkg/exporters/report_locale.py`).

### Horizonte 2 (3–6 meses): escala y producto profundo

1. Multi-lenguaje real por análisis (AN-01 del roadmap 24): hoy el pipeline filtra al lenguaje dominante; es una limitación de diseño, no de lenguaje.
2. Detectores de cambio: acoplamiento temporal y bus factor sobre git (AN-02/03) — aquí el prototipo RUST-2 es el candidato natural si GitPython acotado no basta.
3. Baseline, supresiones con caducidad y reglas de arquitectura YAML (AN-09/15/16): cierran el ciclo de calidad.

### Horizonte 3 (6–12 meses): escala y distribución

1. Prototipo RUST-1 solo si aparece un caso real de monorepo >20k ficheros donde `os.walk` duela.
2. Shell Tauri con sidecar (RUST-3): instaladores firmados y auto-update.
3. Postgres con paridad de suite (WS-09) solo con demanda multi-instalación validada; SQLite sigue siendo la elección correcta para local-first mono-usuario.

---

## 7. Qué NO hacer

- **No reescribir el motor en Rust.** Serían meses para ganar décimas en la etapa que ya tarda 0,59 s.
- **No cambiar el frontend a WASM.** Se perdería el ecosistema (Recharts, ReactFlow, Mermaid) y 227 tests por una ganancia no medida.
- **No perseguir rendimiento sin fixture.** Toda optimización nueva entra con benchmark en CI (PERF-01 del roadmap 24) o no entra.
- **No introducir microservicios.** Un proceso Python con worker en pool es la arquitectura adecuada para local-first mono-usuario; partirla añadiría operacionalidad sin usuarios que la justifiquen.

---

## 8. Conclusión

APKG no tiene un problema de tecnología; tiene tres problemas de alcance (git sin acotar, build de UI anidado y PDF siempre) que se resuelven con ingeniería de producto, no con un cambio de lenguaje. Rust tiene sitio en APKG —la carcasa de escritorio ya lo usa y el escáner/git son candidatos serios—, pero como herramienta acotada con criterio de éxito medido, no como migración total.

**La evolución correcta es: Python optimizado y contrato versionado primero; Rust donde mida mejor después.**
