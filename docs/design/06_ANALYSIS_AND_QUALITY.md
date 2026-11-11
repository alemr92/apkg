# 06 · Análisis y calidad

**Commit:** `5a277d2` — `feat(quality): redesign analysis, risks and recommendations views`
**Vistas:** Clases, Riesgos, Salud técnica, Recomendaciones, Línea de tiempo
**Ajustes de datos:** `useAnalysisModel`, `lib/timeline`, `KPICardsSection`

## 1. Clases y componentes

- Fuente: `universal.classes` (37 clases reales).
- Columnas: nombre, tipo, paquete, métodos, LOC, complejidad, acoplamiento y riesgo.
- **LOC** se calcula desde `source_span` (`end_line - start_line + 1`), no desde el campo `lines_of_code` de entidad, que podía ser incorrecto.
- **Complejidad** suma la complejidad ciclomática de los métodos reales.
- **Acoplamiento** suma `fan_in + fan_out`.
- **Riesgo** se deriva de `smell_analysis.smells` por entidad.
- Tipos traducidos: Controlador, Servicio, Repositorio, DTO, Entidad, Clase.
- Claves de React corregidas con `paquete + nombre + índice`.

## 2. Riesgos y hallazgos

- Fuente: `smell_analysis.smells` (**68 hallazgos reales**), no el campo parcial `architecture_analysis.smells.detected` (1).
- Distribución real: **62 críticos**, **6 medios**, **8 entidades afectadas**.
- KPIs, donut, búsqueda, filtro por severidad y drawer.
- Descripciones normalizadas para singular/plural (“1 problema detectado”).
- Sin recomendaciones inventadas ni tendencias.

## 3. Salud y preparación técnica

- Se eliminaron las afirmaciones de cumplimiento SOC2, ISO 27001, NIST, PCI DSS e HIPAA.
- Se muestran **6 dimensiones reales** del modelo: capas, acoplamiento, modularidad, cohesión, mantenibilidad y complejidad.
- Preparación global: 70/100, calculada a partir de las dimensiones.
- Indicadores verificables: clases, endpoints, hallazgos y entidades.
- La vista declara explícitamente que no es una certificación normativa.

## 4. Recomendaciones

- Fuente: `architecture_analysis.insights` + `summary.insights`, con fallback a riesgos reales.
- Filtros por categoría: Arquitectura, Seguridad, Rendimiento, Refactorización, Cumplimiento, Riesgo, Observación, Fortaleza.
- Impacto y esfuerzo con etiquetas en español e iconos Lucide (sin emojis).
- Acciones reales: previsualizar cambio, descartar, consultar y anotar revisión.
- El asistente responde con el contexto del modelo; no promete IA generativa.
- Títulos del backend normalizados (`Score:` → `Puntuación:`).
- Estado vacío y errores en español.

## 5. Línea de tiempo

- Fuente: `GET /api/projects/{id}/timeline`.
- Una versión por día; versiones, score, delta y cambios estructurales.
- **Sin métricas fabricadas:** si la API no envía `complexity_score`, `coupling_score`, etc., no se muestran pills; antes se rellenaban con el score global.
- El último snapshot usa el conteo real de hallazgos del modelo (68) en lugar del campo resumido `smells_count` (1).
- Gráfico de barras con `maxBarSize` para que un único punto no ocupe todo el ancho.
- Comparación de ramas real con git; si solo existe una rama, la UI lo indica.

## 6. Integridad del modelo

`useAnalysisModel` ahora calcula `LOC` así:

1. `LOC` / `loc` explícito.
2. `source_span` de la clase o entidad.
3. `lines_of_code` como último recurso.

Esto corrige los totales de topología (959 LOC reales) y las tarjetas de servicios, y evita que un archivo de 121 líneas se muestre como 70.

## 7. Evidencia

- `docs/design/evidence/sections/classes.png`
- `docs/design/evidence/sections/risks.png`
- `docs/design/evidence/sections/compliance.png`
- `docs/design/evidence/sections/ai-insights.png`
- `docs/design/evidence/sections/timeline.png`

Todas las capturas: 0 px de overflow horizontal y 0 errores de consola.
