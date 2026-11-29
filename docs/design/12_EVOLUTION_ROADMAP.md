# 12 — Roadmap de evolución de APKG

**Fecha:** 11 de noviembre de 2026 · **Actualizado:** 12 de noviembre de 2026
**Punto de partida:** rediseño premium cerrado, 17 secciones, 45 operaciones de API y tres PDF validados.
**Documento relacionado:** `11_FULL_APP_ANALYSIS.md` (hallazgos y puntos de mejora) y `13_APPLIED_IMPROVEMENTS.md` (evidencia de lo aplicado).
**Horizonte:** 12 meses, revisado al final de cada fase.

---

## 1. Visión

Convertir APKG en la herramienta de referencia para **entender, vigilar y mejorar** la arquitectura de un proyecto Java/Spring Boot desde el primer análisis hasta la operación continua, sin sacrificar la honestidad de los datos ni la capacidad de ejecutarse en local.

### Principios rectores

1. **Datos reales o nada.** Ninguna vista, informe o métrica sin fuente verificable.
2. **Entrega antes que superficie.** Un informe usable vale más que diez vistas nuevas.
3. **Una herramienta, un camino.** Un stack por problema: ReactFlow para grafos interactivos, Mermaid para diagramas declarativos, Recharts para series.
4. **Local-first, cloud-ready.** El producto debe funcionar sin servicios externos y escalar cuando existan.
5. **Accesible por defecto.** Contraste, teclado, semántica y movimiento reducido no son extras.
6. **Medir para decidir.** Cada fase tiene KPIs y cada mejora tiene evidencia.

---

## 2. Línea base y madurez

| Dimensión | Nivel actual | Objetivo a 12 meses |
| --- | --- | --- |
| Producto | 3/5 — cobertura amplia, acabado desigual | 4/5 — flujos completos y consistentes |
| Datos | 4/5 — modelo real y honesto | 5/5 — contrato tipado y validado |
| Diseño | 4/5 — sistema premium coherente | 5/5 — accesibilidad y regresión visual |
| Frontend | 3/5 — React 18 sólido, tipado parcial | 4/5 — TypeScript estricto y bundle controlado |
| Backend | 4/5 — pipeline modular y capacidades declaradas | 4/5 — observabilidad y jobs cancelables |
| Informes | 4/5 — moderno por defecto, breve y con fallback | 5/5 — deterministas, con TOC y presupuesto en CI |
| Calidad | 3/5 — CI de tests/build/bundle y smoke de API | 4/5 — E2E de rutas críticas y regresión visual |
| Operación | 3/5 — worker y jobs básicos | 4/5 — métricas, cancelación y reintentos con backoff aplicados |

### Deuda que condiciona el roadmap

- Sin regresión visual automatizada; el E2E de rutas críticas ya existe (4 rutas + exportaciones y PDFs).
- Cuatro librerías de grafos y una de iconos.
- Mezcla JS/JSX/TS sin `strict`.
- Presupuesto de PDF (páginas, tamaño, metadatos) fuera de CI.
- Observabilidad y cancelación de jobs pendientes.
- Analizadores opcionales no disponibles (Semgrep, PyDriller, Lizard, PostgreSQL, WeasyPrint); ya se declaran en `/api/capabilities`.

### Progreso aplicado (12 de noviembre de 2026)

| Mejora | Commit | Estado |
| --- | --- | --- |
| PDF moderno por defecto con fallback | `a6ebcc8` | ✅ Aplicado |
| Historial de informes en `localStorage` | `61e949d` | ✅ Aplicado |
| Endpoint de capacidades y matriz en Integraciones | `9e5eaaa` | ✅ Aplicado |
| Export SVG/PNG de diagramas Mermaid | `84dcd33` | ✅ Aplicado |
| Chunks de vendor y presupuesto de bundle | `4f5348c` | ✅ Aplicado |
| CI de frontend/backend y smoke de API | `d1848e8` | ✅ Aplicado |
| Comparación de snapshots | `7fd1a8c` | ✅ Aplicado |

La evidencia detallada, las mediciones y lo deliberadamente aplazado están en `13_APPLIED_IMPROVEMENTS.md`.

---

## 3. Fases

### Fase 0 — Estabilizar la entrega (nov–dic 2026, 6 semanas)

**Objetivo:** que lo que ya existe sea fiable, rápido y medible.

| ID | Entregable | Resultado esperado | Estado |
| --- | --- | --- | --- |
| F0-1 | PDF de onboarding reescrito a 20–40 páginas | Manual de incorporación usable | ✅ 48 páginas con el renderizador moderno |
| F0-2 | PDF de arquitectura reescrito a 30–60 páginas | Informe técnico legible | ✅ 30 páginas con el renderizador moderno |
| F0-3 | Renderizador moderno preferente con fallback | Mejor calidad por defecto sin romper offline | ✅ Aplicado |
| F0-4 | Smoke E2E de rutas, exportaciones y PDFs | Red de seguridad mínima | ✅ 7 pruebas: 4 rutas, exportaciones de cliente y los 3 PDF |
| F0-5 | CI con lint, tipos, unitarias, build y PDF smoke | Gate obligatorio en cada cambio | 🟡 CI de tests/build/bundle y E2E opcional; PDF smoke en local, faltan lint y tipos en CI |
| F0-6 | Presupuesto de bundle y carga diferida de Mermaid/Cytoscape | Reducción del coste inicial | ✅ Aplicado |
| F0-7 | Documentar el flujo modelo generado/estático | Eliminar el nullado manual para probar API | ✅ `14_MODEL_AND_API_CONTRACT.md`: modos, generación, restauración y tipos |
| F0-8 | TOC, bookmarks y metadatos en los tres PDF | Navegación y trazabilidad | ✅ Marcadores, autor y numeración |

**Criterio de salida:** tres PDF por debajo de 60 páginas (excepto apéndices opcionales), CI verde, bundle inicial por debajo del presupuesto acordado, E2E de 10 rutas críticas.

**KPIs:** PDF onboarding ≤ 40 páginas; PDF arquitectura ≤ 60; CI < 10 min; bundle inicial ≤ 250 KB gzip; 0 errores de consola en E2E.

---

### Fase 1 — Consolidar la plataforma (ene–mar 2027, 12 semanas)

**Objetivo:** reducir deuda estructural y hacer el código predecible.

| ID | Entregable | Resultado esperado |
| --- | --- | --- |
| F1-1 | ReactFlow como estándar de grafos interactivos | Un solo modelo mental y menos bundle — ✅ ReactFlow cubre topología, servicios y resumen |
| F1-2 | Mermaid como estándar de diagramas declarativos | C4 y secuencia consistentes |
| F1-3 | Retirada de vis-network de componentes activos | Menos duplicidad — ✅ sin referencias; la dependencia se purga con npm |
| F1-4 | Migración incremental a TypeScript estricto | Tipado en vistas y hooks |
| F1-5 | Tipos generados desde OpenAPI + validación | Contrato frontend/backend verificable — ✅ generador y prueba de deriva |
| F1-6 | Unificación de iconos en lucide-react | Menos dependencias |
| F1-7 | i18n con diccionario central | Textos consistentes y traducibles - ✅ aplicado en todas las vistas del panel, shell, páginas globales, exportación, informes y explorador C4 |
| F1-8 | Virtualización de tablas grandes | Rendimiento con proyectos grandes — ✅ tabla de Servicios con ventana de filas |
| F1-9 | Navegación por teclado en grafos | Accesibilidad real — ✅ Enter/Espacio activan nodos y Escape cierra el detalle |
| F1-10 | Regresión visual automatizada | Detecta cambios no intencionados — ✅ galería determinista y 8 capturas Playwright por plataforma |

**Criterio de salida:** un solo stack de grafos interactivos, `strict` activo en el perímetro migrado, tipos de API generados, i18n sin ternarios inline en vistas nuevas.

**KPIs:** 0 usos de vis-network en rutas activas; ≥ 80 % de vistas en TS; 0 textos hardcodeados en vistas migradas; presupuesto de bundle mantenido.

---

### Fase 2 — Inteligencia de producto (abr–jun 2027, 12 semanas)

**Objetivo:** que APKG no solo describa el presente, sino que explique la evolución y priorice el trabajo.

| ID | Entregable | Resultado esperado | Estado |
| --- | --- | --- | --- |
| F2-1 | Historial de informes persistido | Reutilizar y comparar exportaciones | ✅ `localStorage` por proyecto |
| F2-2 | Comparación de snapshots además de ramas | Ver qué cambió entre análisis | ✅ Aplicado |
| F2-3 | Matriz de capacidades de analizadores | Transparencia sobre Semgrep/PyDriller/Postgres | ✅ `GET /api/capabilities` |
| F2-4 | Recomendaciones con esfuerzo e impacto verificables | Priorización accionable | ✅ Esfuerzo/impacto/ROI/evidencia reales |
| F2-5 | Tendencias por dimensión y por capa | Detectar degradación temprana | ✅ Series reales de snapshots |
| F2-6 | Alertas de umbral (score, críticos, ciclos) | Vigilancia proactiva | ✅ Umbrales persistidos y panel de notificaciones |
| F2-7 | Observabilidad de jobs: correlación, métricas, cancelación | Operación fiable | ✅ Métricas, cancelación y reintentos con backoff |
| F2-8 | Export SVG/PNG unificado de diagramas | Compartir arquitectura fuera de APKG — ✅ helper común, Mermaid SVG/PNG y React Flow PNG |

**Criterio de salida:** historial persistente, comparación de snapshots, matriz de capacidades visible y alertas configurables.

**KPIs:** ≥ 90 % de jobs con traza correlacionada; comparación de snapshots en < 3 s para el proyecto de referencia; 0 recomendaciones sin fuente.

---

### Fase 3 — Escalar el producto (jul–dic 2027, 24 semanas)

**Objetivo:** llevar APKG de herramienta de proyecto a plataforma de cartera y operación.

| ID | Entregable | Resultado esperado |
| --- | --- | --- |
| F3-1 | Cartera comparativa entre proyectos | Priorizar inversión técnica — ✅ `/portfolio` con métricas reales, snapshots y tendencia por proyecto |
| F3-2 | Política de retención y baseline de snapshots | Historial sostenible — ✅ retención por proyecto, poda automática y baseline protegido |
| F3-3 | Informes programados y entrega | Informes en el momento adecuado — ✅ scheduler local, CRUD y registro en el historial |
| F3-4 | Retirada del dashboard clásico y `styles-legacy.css` | Menos deuda y bundle — ✅ `/legacy/*` redirige y la hoja legacy se eliminó |
| F3-5 | Endurecimiento de seguridad (CORS, tokens, traversal) | Despliegue seguro — ✅ token opcional, CORS restringido, cabeceras y pruebas de traversal |
| F3-6 | Documentación de arquitectura y ADRs | Mantenibilidad a largo plazo — ✅ 6 ADR en `docs/design/adr/` |
| F3-7 | Guía de contribución y plantillas de extensión | Ecosistema y nuevos analizadores — ✅ `CONTRIBUTING.md` con frontend, API, E2E, i18n y bundle |
| F3-8 | Evaluación de analizadores adicionales | Cobertura más allá de Java/Spring · ✅ TypeScript/JavaScript registrados, filtro por lenguaje y capacidades declaradas |

**Criterio de salida:** cartera operativa, retención definida, dashboard clásico retirado y documentación de arquitectura publicada.

**KPIs:** tiempo de análisis de cartera < 10 min para 10 proyectos; 0 dependencias legacy en rutas activas; cobertura de tests ≥ 70 % en módulos críticos.

---

## 4. Workstreams y responsabilidades

| Workstream | Alcance | Fases | Dueño sugerido |
| --- | --- | --- | --- |
| Producto y UX | Secciones, flujos, informes, accesibilidad | F0–F3 | Producto + Diseño |
| Frontend platform | Grafos, TypeScript, bundle, i18n | F0–F3 | Frontend lead |
| Análisis y datos | Pipeline, modelo, scoring, analizadores | F1–F3 | Backend/Data |
| Informes | PDF, HTML, plantillas, determinismo | F0, F2, F3 | Informes |
| Plataforma y operación | CI, observabilidad, seguridad, jobs | F0–F3 | Platform/DevOps |
| Calidad | Unitarias, E2E, visual, contratos | F0–F3 | QA + equipo |

---

## 5. Backlog consolidado

Prioridad: **P0** inmediata, **P1** 1–3 meses, **P2** 3–6 meses, **P3** 6–12 meses.
Impacto y esfuerzo: A/M/B (alto/medio/bajo).

| ID | Mejora | Fase | Prioridad | Impacto | Esfuerzo | Dependencias | Estado |
| --- | --- | --- | --- | --- | --- | --- | --- |
| M-01 | Reducir PDF onboarding/arquitectura | F0 | P0 | A | M | — | ✅ |
| M-02 | Renderizador moderno preferente | F0 | P0 | A | M | M-01 | ✅ |
| M-03 | Smoke E2E de rutas y exportaciones | F0 | P0 | A | M | CI | ✅ 8 pruebas incl. exportaciones, PDFs y redirección legacy |
| M-04 | Documentar modelo generado/estático | F0 | P0 | A | B | — | ✅ |
| M-05 | Presupuesto de bundle y lazy load | F0 | P0 | M | M | — | ✅ 1.450 KB / 200 KB por chunk |
| M-06 | Consolidar grafos y retirar vis-network | F1 | P1 | M | A | M-05 | ✅ ReactFlow, Mermaid y Cytoscape; vis-network sin referencias |
| M-07 | TypeScript estricto incremental | F1 | P1 | M | A | — | ⏳ |
| M-08 | Tipos desde OpenAPI y validación | F1 | P1 | M | M | M-07 | ✅ Generado; respuestas sin `response_model` quedan `unknown` |
| M-09 | Unificar iconos | F1 | P1 | B | B | — | ✅ |
| M-10 | i18n centralizado | F1 | P1 | M | M | — | ✅ Todas las vistas, shell, páginas globales, informes y explorador C4 en es/en con paridad de claves |
| M-11 | Virtualizar tablas | F1 | P1 | M | B | — | ✅ Servicios con ventana de filas |
| M-12 | Teclado en grafos | F1 | P1 | M | M | M-06 | ✅ Enter/Espacio y Escape en Topología y Servicios |
| M-13 | Matriz de capacidades de analizadores | F2 | P2 | M | M | — | ✅ |
| M-14 | Persistir historial de informes | F2 | P2 | M | M | — | ✅ Esquema v4, `GET/DELETE /api/reports`, descarga sin duplicar y sección en Informes |
| M-15 | Comparación de snapshots | F2 | P2 | M | M | M-14 | ✅ |
| M-16 | Observabilidad y cancelación de jobs | F2 | P2 | M | M | — | ✅ Métricas, cancelación y reintentos |
| M-17 | Regresión visual | F1 | P2 | M | M | M-03 | ✅ Galería dev y baselines por plataforma |
| M-18 | Cartera comparativa | F3 | P3 | B | A | M-15 | ✅ `/api/portfolio`, página Cartera y totales reales |
| M-19 | Export SVG/PNG unificado | F2 | P3 | B | B | M-06 | ✅ Mermaid SVG/PNG, React Flow PNG y estados honestos |
| M-20 | Retirar dashboard clásico | F3 | P3 | M | A | M-06 | ✅ 7 componentes y `styles-legacy.css` retirados |

---

## 6. KPIs y metas

| KPI | Línea base (12 nov 2026) | F0 | F1 | F2 | F3 |
| --- | --- | --- | --- | --- | --- |
| Páginas PDF onboarding | 48 (moderno) / 314 (fallback) | ≤ 40 / fallback documentado | ≤ 40 | ≤ 40 | ≤ 40 |
| Páginas PDF arquitectura | 30 (moderno) / 305 (fallback) | ≤ 60 / fallback documentado | ≤ 60 | ≤ 60 | ≤ 60 |
| Bundle total (gzip) | 1.533,0 KB; máximo 204,7 KB | Presupuesto definido | ≤ presupuesto | ≤ presupuesto | ≤ presupuesto |
| Rutas E2E cubiertas | 4 rutas + 3 flujos de exportación (7 pruebas) | 10 | 17 | 17 | 17 |
| Vistas en TS estricto | Parcial | — | ≥ 80 % | ≥ 90 % | 100 % |
| Cobertura unitaria crítica | Baja | — | ≥ 50 % | ≥ 60 % | ≥ 70 % |
| Jobs con traza correlacionada | 0 % | — | — | ≥ 90 % | ≥ 95 % |
| Errores de consola en E2E | Manual | 0 | 0 | 0 | 0 |
| Tiempo de CI | No medido | < 10 min | < 10 min | < 12 min | < 15 min |
| Dependencias de grafos | 4 | 4 | 2 | 2 | 2 |

---

## 7. Riesgos y mitigaciones

| Riesgo | Probabilidad | Impacto | Mitigación |
| --- | --- | --- | --- |
| El renderizador moderno falla en entornos sin Chromium | Media | Alto | Fallback automático a ReportLab, aviso en log, test de ambos caminos y matriz de capacidades |
| La migración a TypeScript ralentiza la entrega | Media | Medio | Migración incremental por vistas, sin big bang |
| La consolidación de grafos rompe vistas | Media | Alto | Contratos de datos estables y regresión visual |
| Los PDFs reducidos pierden contenido necesario | Media | Medio | Apéndices opcionales y enlaces al modelo completo |
| CI inestable por tests lentos | Media | Medio | Separar unitarias, E2E y PDF; caché de dependencias |
| Falta de tiempo del equipo | Alta | Alto | Priorizar P0/P1, posponer P3 sin comprometer calidad |
| Analizadores opcionales no disponibles | Alta | Medio | Matriz de capacidades y mensajes honestos |
| Crecimiento del modelo en proyectos grandes | Media | Alto | Virtualización, paginación y caché |

---

## 8. Secuencia de releases

| Release | Fecha objetivo | Contenido | Criterio de aceptación |
| --- | --- | --- | --- |
| `v2.7` | dic 2026 | F0 completo | PDFs breves ✅, CI verde 🟡, E2E básico 🟡 |
| `v2.8` | mar 2027 | F1 completo | Grafos consolidados, TS estricto, i18n |
| `v2.9` | jun 2027 | F2 completo | Historial persistente ✅, snapshots ✅, observabilidad ⏳ |
| `v3.0` | dic 2027 | F3 completo | Cartera, seguridad, documentación, legacy retirado |

Cada release requiere: changelog, evidencia visual, informe de métricas y actualización de esta documentación.

---

## 9. Gobernanza

### Definition of Done

Una mejora se considera terminada cuando:

1. Tiene fuente de datos real y documentada.
2. Tiene estados de carga, error y vacío.
3. Pasa lint, tipos, unitarias y build.
4. Tiene cobertura E2E si toca una ruta crítica.
5. Tiene evidencia visual antes/después si cambia la UI.
6. Actualiza la documentación de producto o arquitectura.
7. No introduce dependencias nuevas sin justificación y alternativa evaluada.

### Cadencia

- **Semanal:** revisión de avance y bloqueos por workstream.
- **Quincenal:** demo con datos reales y evidencia.
- **Mensual:** revisión de KPIs y repriorización del backlog.
- **Por fase:** retrospectiva, actualización del roadmap y decisión de continuidad.

### Criterios de repriorización

Se sube prioridad si: afecta a la confianza en los datos, bloquea una ruta crítica, rompe accesibilidad o incrementa el coste de forma desproporcionada.
Se baja prioridad si: no tiene usuario claro, duplica una capacidad existente o depende de una tecnología no disponible.

---

## 10. Fuera de alcance (12 meses)

- Sustituir el análisis estático por ejecución dinámica completa.
- Certificaciones normativas (SOC2, ISO, NIST, PCI, HIPAA) como promesa de producto.
- Edición colaborativa en tiempo real.
- Marketplace de plugins de terceros.
- Soporte de lenguajes distintos de Java/Spring sin un análisis de viabilidad previo.

---

## 11. Resumen ejecutivo del roadmap

| Fase | Foco | Duración | Resultado clave |
| --- | --- | --- | --- |
| F0 | Estabilizar entrega | 6 semanas | PDFs usables ✅, CI parcial 🟡, E2E mínimo ⏳ |
| F1 | Consolidar plataforma | 12 semanas | Menos deuda, tipado y accesibilidad |
| F2 | Inteligencia de producto | 12 semanas | Historial ✅, snapshots ✅ y observabilidad ⏳ |
| F3 | Escalar | 24 semanas | Cartera, seguridad y retirada de legacy |

El orden es deliberado: primero se protege la confianza en lo que ya existe, después se reduce el coste de cambio, luego se añade valor diferencial y solo al final se escala. Saltar fases multiplica el riesgo de repetir la deuda actual con más superficie. A 12 de noviembre de 2026, F0 y F2 están parcialmente adelantadas por las mejoras aplicadas; el E2E de rutas críticas ya existe, mientras que TypeScript estricto, consolidación de grafos, regresión visual y observabilidad siguen siendo las dependencias críticas.
                                                                                                                                       