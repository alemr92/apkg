# Análisis exhaustivo del chat y plan de implementación

## APKG, la herramienta de tests y el contexto profesional de Alejandro

| Campo | Valor |
|---|---|
| **Archivo de entrega** | `ANALISIS_EXHAUSTIVO_CHAT_Y_PLAN_DE_IMPLEMENTACION.md` |
| **Versión del documento** | 2.1 — 40 tareas, estado del repositorio y criterios globales de V1 |
| **Fecha del análisis original** | 2026-10-21 |
| **Fecha de esta revisión** | 2026-10-22 |
| **Conversación analizada** | `https://chatgpt.com/share/6ad8c9ab-5e3c-83ed-8f97-55514d194754` |
| **Título confirmado** | `Explicación objetivos carrera` |
| **Periodo real de la conversación** | 2026-05-12 11:56 UTC a 2026-07-28 06:17 UTC |
| **Cobertura** | 246 nodos lineales: 22 mensajes de usuario, 42 de asistente (24 visibles, 10 de contexto editable, 8 de código), 155 de herramienta y 26 de sistema |
| **Fuente primaria** | Payload decodificado de la vista compartida (`chatgpt-decoded.json`) |
| **Fuente auxiliar** | Export completo local `recovered/ChatGPT-Explicación objetivos carrera-20261021-1726.md` |
| **Evidencia del repositorio** | `C:\dev\apkg`, versión `2.6.0`, validación E2E del 2026-10-21 |
| **Idioma del entregable** | Español, UTF-8, Markdown |
| **Destinatario** | Otra IA o un equipo técnico que deba ejecutar el plan sin haber leído el chat |

> **Advertencia de alcance:** este documento no es una transcripción literal ni un resumen superficial. Es una reconstrucción razonada de requisitos, decisiones, contradicciones, tareas y criterios de verificación. No afirma que APKG esté implementado, desplegado o validado por el mero hecho de que el chat lo describa. La validación real del repositorio actual se trata como evidencia separada en la [sección 26](#26-estado-actual-del-proyecto-y-del-repositorio).

> **Nota de cobertura de la vista pública:** la página del enlace compartido renderiza en el DOM solo **6 mensajes** (los últimos del hilo). El payload de la vista compartida contiene la conversación completa de **246 nodos**, que es la fuente realmente analizada. El export local se usó para contraste legible. Esta distinción es importante: quien abra el enlace en un navegador sin inspeccionar el payload verá menos conversación de la que se analiza aquí. Los detalles están en la [sección 2](#2-fuentes-cobertura-y-límites-de-acceso).

---

## Resumen ejecutivo

La conversación contiene cuatro hilos que no deben confundirse:

1. **Carrera profesional:** explicación del variable 60/20/20 y de cuatro objetivos individuales.
2. **APKG:** herramienta de análisis de repositorios Java/Spring para generar conocimiento, documentación y diagramas.
3. **Generador de tests:** segunda herramienta, separada de APKG y situada en V4.
4. **Herramienta privada:** comparación solicitada el 28 de julio, hoy bloqueada porque su contenido no es accesible.

La decisión más importante es la congelación de V1 del 13 de mayo de 2026: **Java/Spring, tree-sitter exclusivamente, Python 3.10+, pipeline síncrono, máximo 5.000 archivos y 2 minutos, confidence determinista, fingerprints canónicos, migraciones, errores explícitos y ningún LLM**. Las propuestas anteriores de parser híbrido, async, multilingüismo, RAG o generación de tests quedan subordinadas a esa decisión.

El entregable contiene **100 requisitos estables** y **40 tareas** (33 recuperadas del chat y del análisis original, más 7 derivadas de esta auditoría), cada una con su ficha de 16 apartados. La conclusión operativa es construir primero el núcleo determinista y verificable; la IA, la UI avanzada, el PDF, el multi-repo y el generador de tests son capas posteriores.

Los bloqueos principales son:

- el contenido de `Perfecto.odt`, del PDF del 13 de mayo y de `Pegado text(23).txt` no es accesible;
- el canvas y los archivos `sandbox:` no se pueden auditar;
- no hay decisión cerrada sobre PDF y dashboard en V1;
- el repositorio actual está validado E2E, pero no certificado requisito por requisito;
- la herramienta privada no se puede analizar sin fuente legible;
- **el repositorio actual (`2.6.0`) contradice la congelación de V1 del chat**: ya incluye LLM, multilingüismo, worker, PDF y dashboard, y no contiene la carpeta `schema/` que el prompt de V1 exige.

### Hallazgos críticos de la revisión 2026-10-22

1. **Cobertura real del enlace:** la vista pública renderiza 6 mensajes; el payload compartido contiene 246 nodos. El análisis se ha hecho sobre el payload completo, no solo sobre lo visible. No debe confundirse “lo que ve un visitante” con “lo que contiene la conversación”.
2. **El repositorio no es el V1 del chat:** `pyproject.toml` declara `2.6.0`; existen `apkg/workspace/ai.py` y `apkg/server/routes/ai.py` con llamadas a OpenAI (`gpt-4o-mini`), un `LanguageRegistry` con parser Python, `worker/job_queue.py`, exportadores PDF y un dashboard React/Vite. El chat había congelado V1 como Java only, síncrono, sin LLM y sin PDF/UI obligatorios.
3. **La carpeta `schema/` no existe en el repo:** el prompt de V1 exige un JSON Schema completo y validable. El repo declara un esquema mínimo embebido en `apkg/model/model_builder.py` (`schema_version` 1.0), pero no el contrato formal versionado que el plan requiere.
4. **La validación E2E no equivale a cumplimiento de requisitos:** 36/36 API E2E, 29/29 auditoría visual y 991 tests pasados demuestran que el repo funciona en el escenario validado; no demuestran que los 100 requisitos del chat estén implementados ni que el producto sea el V1 congelado.
5. **Los artefactos del chat siguen sin verificarse:** PDF, TXT, canvas y adjuntos no son descargables o están redactados. No se ha inventado su contenido.
6. **Se añaden 7 tareas derivadas** (`TASK-034`–`TASK-040`) para cubrir huecos reales: política de datos, multi-módulo, accesibilidad, licencia/SBOM, caché, piloto real y doctor de entorno. Están marcadas como derivadas, no como peticiones del usuario.

### Índice

- [Resumen ejecutivo](#resumen-ejecutivo)
- [1. Propósito, alcance y método](#1-propósito-alcance-y-método)
- [2. Fuentes, cobertura y límites de acceso](#2-fuentes-cobertura-y-límites-de-acceso)
- [3. Inventario cronológico de la conversación](#3-inventario-cronológico-de-la-conversación)
- [4. Mapa temático](#4-mapa-temático-de-la-conversación)
- [5. Contexto profesional: objetivos de carrera](#5-contexto-profesional-objetivos-de-carrera)
- [6. Definición del producto APKG](#6-definición-del-producto-apkg)
- [7. La segunda herramienta: generación de tests](#7-la-segunda-herramienta-generación-de-tests)
- [8. Requisitos funcionales](#8-requisitos-funcionales)
- [9. Requisitos no funcionales](#9-requisitos-no-funcionales)
- [10. Requisitos técnicos y de arquitectura](#10-requisitos-técnicos-y-de-arquitectura)
- [11. Requisitos del knowledge model y de datos](#11-requisitos-del-knowledge-model-y-de-datos)
- [12. Requisitos de seguridad y privacidad](#12-requisitos-de-seguridad-y-privacidad)
- [13. Requisitos de experiencia, operación y análisis competitivo](#13-requisitos-de-experiencia-operación-y-análisis-competitivo)
- [14. Requisitos de calidad, testing y evaluación](#14-requisitos-de-calidad-testing-y-evaluación)
- [15. Requisitos de roadmap y control de alcance](#15-requisitos-de-roadmap-y-control-de-alcance)
- [16. Matriz de decisiones](#16-matriz-de-decisiones)
- [17. Contradicciones, cambios y decisiones obsoletas](#17-contradicciones-cambios-y-decisiones-obsoletas)
- [18. Inventario de tareas](#18-inventario-de-tareas)
- [19. Grafo de dependencias](#19-grafo-de-dependencias)
- [20. Tarjetas de tareas](#20-tarjetas-de-tareas)
- [21. Matriz de trazabilidad requisito → tarea → verificación](#21-matriz-de-trazabilidad-requisito--tarea--verificación)
- [22. Matriz de verificación](#22-matriz-de-verificación)
- [23. Plan de ejecución por fases](#23-plan-de-ejecución-por-fases)
- [24. Riesgos, vacíos y preguntas abiertas](#24-riesgos-vacíos-y-preguntas-abiertas)
- [25. Anexos, evidencia y cierre](#25-anexos-evidencia-y-cierre)
- [26. Estado actual del proyecto y del repositorio](#26-estado-actual-del-proyecto-y-del-repositorio)
- [27. Restricciones y condiciones obligatorias consolidadas](#27-restricciones-y-condiciones-obligatorias-consolidadas)
- [28. Errores conocidos y problemas pendientes](#28-errores-conocidos-y-problemas-pendientes)
- [29. Funcionalidades y requisitos potencialmente olvidados](#29-funcionalidades-y-requisitos-potencialmente-olvidados)
- [30. Criterios globales de aceptación de V1](#30-criterios-globales-de-aceptación-de-v1)
- [31. Instrucciones maestras para la IA que continuará el proyecto](#31-instrucciones-maestras-para-la-ia-que-continuará-el-proyecto)
- [32. Checklist global de finalización](#32-checklist-global-de-finalización)
- [33. Glosario y referencias](#33-glosario-y-referencias)

### Correspondencia con la estructura obligatoria del encargo

| Sección exigida | Dónde se desarrolla | Cobertura |
|---|---|---|
| 1. Metadatos y alcance | Ficha inicial + [§1](#1-propósito-alcance-y-método) + [§2](#2-fuentes-cobertura-y-límites-de-acceso) | Completa |
| 2. Resumen ejecutivo | [Resumen ejecutivo](#resumen-ejecutivo) | Completa |
| 3. Estado actual del proyecto | [§26](#26-estado-actual-del-proyecto-y-del-repositorio) + [§22.2](#222-evidencia-del-repositorio-actual-separada-del-plan) | Completa, con evidencia separada |
| 4. Objetivo final del usuario | [§1.1](#11-propósito) + [§5.3](#53-relación-con-apkg) + [§6](#6-definición-del-producto-apkg) | Completa |
| 5. Contexto completo y antecedentes | [§5](#5-contexto-profesional-objetivos-de-carrera) + [§6](#6-definición-del-producto-apkg) + [§10](#10-requisitos-técnicos-y-de-arquitectura) | Completa |
| 6. Inventario cronológico | [§3](#3-inventario-cronológico-de-la-conversación) | Completa |
| 7. Requisitos funcionales | [§8](#8-requisitos-funcionales) | 18 requisitos |
| 8. Requisitos no funcionales | [§9](#9-requisitos-no-funcionales) | 12 requisitos |
| 9. Restricciones y condiciones obligatorias | [§27](#27-restricciones-y-condiciones-obligatorias-consolidadas) | Completa |
| 10. Arquitectura y contexto técnico | [§10](#10-requisitos-técnicos-y-de-arquitectura) + [§6.4](#64-entradas-y-salidas) | Completa |
| 11. Inventario completo de tareas | [§18](#18-inventario-de-tareas) | 40 tareas (33 originales + 7 derivadas) |
| 12. Fichas de análisis de cada tarea | [§20](#20-tarjetas-de-tareas) | 40 fichas |
| 13. Matriz de trazabilidad | [§21](#21-matriz-de-trazabilidad-requisito--tarea--verificación) | Completa |
| 14. Dependencias y orden de ejecución | [§19](#19-grafo-de-dependencias) + [§23](#23-plan-de-ejecución-por-fases) | Completa |
| 15. Decisiones y alternativas descartadas | [§16](#16-matriz-de-decisiones) + [§17](#17-contradicciones-cambios-y-decisiones-obsoletas) | Completa |
| 16. Contradicciones y cambios de criterio | [§17](#17-contradicciones-cambios-y-decisiones-obsoletas) | Completa |
| 17. Errores conocidos y problemas pendientes | [§28](#28-errores-conocidos-y-problemas-pendientes) | Completa |
| 18. Riesgos técnicos y funcionales | [§24.1](#241-registro-de-riesgos) | 14 riesgos |
| 19. Pruebas y estrategia de validación | [§14](#14-requisitos-de-calidad-testing-y-evaluación) + [§22](#22-matriz-de-verificación) | Completa |
| 20. Criterios globales de aceptación | [§30](#30-criterios-globales-de-aceptación-de-v1) + [§23.4](#234-definition-of-done-de-v1) | Completa |
| 21. Funcionalidades potencialmente olvidadas | [§29](#29-funcionalidades-y-requisitos-potencialmente-olvidados) | Completa |
| 22. Preguntas abiertas | [§24.3](#243-preguntas-que-debe-responder-el-propietario) | Completa |
| 23. Instrucciones maestras para la IA | [§31](#31-instrucciones-maestras-para-la-ia-que-continuará-el-proyecto) | Completa |
| 24. Checklist global | [§32](#32-checklist-global-de-finalización) | Completa |
| 25. Glosario y referencias | [§33](#33-glosario-y-referencias) | Completa |

---

## 1. Propósito, alcance y método

### 1.1 Propósito

Producir una guía normativa y trazable para que otra IA pueda:

1. Entender qué se habló realmente en la conversación, incluido el contexto de carrera y la segunda herramienta de tests.
2. Separar decisiones cerradas por el usuario de propuestas del asistente, ideas descartadas y afirmaciones no verificadas.
3. Implementar APKG V1 sin reintroducir el alcance que el propio usuario congeló el 13 de mayo de 2026.
4. Verificar cada entrega con pruebas, presupuestos de rendimiento, contratos de datos y evidencia reproducible.
5. Posponer explícitamente lo que pertenece a V2, V3 o V4.
6. Analizar la herramienta privada del 28 de julio solo cuando se disponga de su contenido; no inventarlo.

### 1.2 Alcance incluido

- Las 22 intervenciones del usuario y las 24 respuestas visibles del asistente.
- Los 8 mensajes de código y los 155 mensajes de herramienta, incluidos los errores y las salidas redactadas.
- Los artefactos declarados: PDF, TXT, documento maestro, canvas y archivos `sandbox:/mnt/data/...`.
- Los tres archivos adjuntos, aunque su contenido no sea accesible.
- La validación del repositorio `C:\dev\apkg` como evidencia posterior y separada.
- El objetivo profesional de Alejandro y su relación, no equivalencia automática, con APKG.

### 1.3 Alcance excluido

- No se reconstruye el contenido de archivos inaccesibles.
- No se atribuye al usuario ninguna decisión que solo propuso el asistente.
- No se certifica ninguna implementación por una afirmación textual.
- No se modifica código, no se crea ninguna rama, no se hace commit, push ni publicación.
- No se usa la validación del repo actual para “demostrar” que el chat se ejecutó; son dos fuentes distintas.

### 1.4 Método de análisis

1. Se abrió la página pública y se confirmó su título.
2. Se comprobó que la vista DOM era insuficiente para inventariar toda la conversación.
3. Se descargó y decodificó el payload de React Router.
4. Se reconstruyó el `linear_conversation` completo: **246 nodos**.
5. Se separaron usuarios, asistentes, mensajes de sistema, herramientas, código y contexto editable.
6. Se leyeron todos los mensajes visibles de usuario y asistente.
7. Se inspeccionaron metadatos de adjuntos, citas, errores de herramienta y redacciones.
8. Se contrastaron las decisiones con el repositorio actual, sin mezclar ambas evidencias.
9. Se asignaron identificadores estables y se construyeron las matrices de trazabilidad y verificación.

### 1.5 Regla de precedencia documental

Cuando dos pasajes entren en conflicto, se aplica este orden:

1. Corrección explícita y posterior del usuario.
2. Bloque de congelación de alcance de V1 del 13 de mayo de 2026 (MSG 80).
3. Requisitos que el usuario incorporó expresamente a su prompt.
4. Decisiones aceptadas implícitamente y no contradichas después.
5. Recomendaciones del asistente marcadas como propuestas.
6. Ideas anteriores a la congelación de alcance.

> **Consecuencia práctica:** la recomendación temprana de “tree-sitter + JavaParser” queda subordinada a la decisión posterior del usuario: **tree-sitter únicamente en V1**. Lo mismo ocurre con async, multilingüismo, RAG, LLM y generación de tests.

### 1.6 Etiquetas de estado

| Etiqueta | Significado exacto en este documento |
|---|---|
| `CONFIRMADO` | El usuario lo dijo, lo pidió o lo incorporó a su especificación. |
| `DECLARADO` | El asistente afirmó haber hecho algo, sin evidencia independiente suficiente. |
| `PROPUESTO` | Idea o recomendación del asistente no aceptada explícitamente por el usuario. |
| `VERIFICADO` | Comprobado contra el repositorio o una evidencia ejecutada y localizable. |
| `PENDIENTE DE VERIFICAR` | Requiere acceso, ejecución o auditoría adicional. |
| `CONTRADICTORIO` | Dos fuentes o momentos del chat no son compatibles sin una resolución. |
| `DESCARTADO` | El usuario o una decisión posterior lo excluyó del alcance. |
| `NO DETERMINABLE` | No hay información suficiente para afirmar ni negar. |

### 1.7 Resultado esperado de este documento

Al terminar, el ejecutor debe poder responder sin ambigüedad:

- qué se decidió y qué solo se propuso;
- qué pertenece a V1 y qué está fuera;
- qué archivo, contrato o prueba produce cada tarea;
- cómo demostrar que un requisito se cumple;
- qué falta por culpa de información inaccesible;
- qué no debe hacer para no destruir el repositorio ni el alcance.

---

## 2. Fuentes, cobertura y límites de acceso

### 2.1 Fuente principal

| Elemento | Valor |
|---|---|
| URL | `https://chatgpt.com/share/6ad8c9ab-5e3c-83ed-8f97-55514d194754` |
| Título | `Explicación objetivos carrera` |
| IDs de conversación | `6ad8c9ab-5e3c-83ed-8f97-55514d194754` |
| Nodo actual | `6150c2d7-96ae-4980-b16b-ef04a09d888e` |
| Nodos lineales del payload | 246 |
| Mensajes renderizados en el DOM | **6** (solo la parte final del hilo) |
| Mensajes de usuario | 22 |
| Mensajes de asistente | 42 |
| Mensajes de herramienta | 155 |
| Mensajes de sistema | 26 |
| Nodo raíz | 1 (`client-created-root`) |
| Fecha de creación | 2026-05-12 11:56 UTC, según el mensaje inicial |
| Último mensaje | 2026-07-28 06:17 UTC |

**Método de recuperación:** la página pública se abrió en un navegador real; el DOM solo mostró 6 mensajes. Para recuperar el resto se decodificó el payload de React Router de la propia vista compartida (`chatgpt-decoded.json`) y se contrastó con el export local. Los recuentos de 22/42/155/26 son la mitad de las apariciones de `role` en el JSON porque cada nodo declara el rol en `author` y en `message`; el total coincide con 245 nodos más la raíz. Esta explicación evita que el lector interprete los recuentos como una estimación.

### 2.2 Desglose de los 42 mensajes de asistente

| Tipo | Cantidad | Uso en este análisis |
|---|---:|---|
| Texto visible | 24 | Decisiones, explicaciones, propuestas y afirmaciones. |
| Contexto editable por el modelo | 10 | Sin contenido útil; no se usan como evidencia. |
| Código | 8 | Intentos reales de generar PDF, TXT, DOCX, ZIP u otros artefactos. |
| Total | 42 | Incluye respuestas y llamadas a herramientas. |

### 2.3 Fuentes auxiliares

| Fuente | Uso | Nivel |
|---|---|---|
| `chatgpt-decoded.json` | Payload decodificado con IDs, tiempos, metadatos y adjuntos. | Fuente primaria de reconstrucción. |
| `chat-core.txt` | Transcripción legible de usuario y asistente. | Derivada. |
| `chat-visible.txt` | Transcripción con herramientas, errores y redacciones. | Derivada. |
| `docs/recovery/VISUAL_04_FINAL_VALIDATION.md` | Validación real del repo actual. | Evidencia separada. |
| `docs/recovery/evidence/visual/audit.json` | Auditoría visual 29/29. | Evidencia separada. |
| `docs/recovery/evidence/logs/api-e2e-postfix.log` | API E2E 36/36. | Evidencia separada. |
| `docs/recovery/evidence/logs/pytest-final.log` | 991 tests pasados, 4 omitidos. | Evidencia separada. |

### 2.4 Limitaciones de acceso

| Artefacto | Identificador | Tamaño / fecha | Estado | Consecuencia |
|---|---|---:|---|---|
| `Perfecto.odt` | `file_00000000a0d871f8bee094806f0589b3` | 57.625 bytes; 12 may 2026 15:48 UTC | `PENDIENTE DE VERIFICAR` | No se conoce su contenido; solo se sabe que el asistente lo revisó y citó fragmentos sin mostrar el texto. |
| `Documento sin título (1).pdf` | `file_00000000815071f48d4e1a2169facb1f` | 1.957.886 bytes; 13 may 2026 05:14 UTC | `PENDIENTE DE VERIFICAR` | No se puede comprobar si el prompt resume todo el PDF o si quedaron decisiones fuera. |
| `Pegado text(23).txt` | `file_00000000cadc8243821796df891e873b`; `library_file_id`: `libfile_730310f62a3c8191b934a429f7f1a923` | 27.766 bytes; 28 jul 2026 06:17 UTC | `PENDIENTE DE VERIFICAR` | No se sabe qué herramienta privada era ni qué documentación contenía. |
| Canvas `Documento creado` | Sin ID visible | Creado/actualizado 12 may y 13 may | `NO DETERMINABLE` | `canmore.create_textdoc` y `canmore.update_textdoc` están redactados; el canvas compartido no permite extraer el texto. |
| PDF de guía | `sandbox:/mnt/data/guia_ai_project_knowledge_generator.pdf` | Generado 12 may 2026 14:12 UTC | `DECLARADO` | La salida de herramienta confirma creación en esa ruta; el enlace no es descargable desde la vista compartida. |
| TXT de conversación | `sandbox:/mnt/data/conversacion_completa_chat.txt` | Generado 12 may 2026 14:15 UTC | `DECLARADO` | La salida de herramienta confirma creación; no se pudo inspeccionar su contenido. |
| Documento maestro final | Canvas y posibles archivos | 12 may 2026 19:55–20:01 UTC | `NO DETERMINABLE` | Hay afirmaciones de creación, pero el contenido final completo no está en el transcript visible. |

### 2.5 Qué no se ha inventado

No se ha reconstruido:

- el texto de `Perfecto.odt`;
- el texto del PDF del 13 de mayo;
- el contenido de `Pegado text(23).txt`;
- el nombre de la herramienta privada;
- el contenido del canvas;
- el contenido de los archivos `sandbox:`;
- métricas de negocio que no fueron aportadas.

Todo ello queda marcado como `PENDIENTE DE VERIFICAR` o `NO DETERMINABLE`, no como dato.

---

## 3. Inventario cronológico de la conversación

### 3.1 Las 22 intervenciones del usuario

| # | MSG | Fecha y hora UTC | Intervención resumida | Estado |
|---:|---:|---|---|---|
| 1 | 4 | 2026-05-12 11:56 | Pide explicar sus objetivos de carrera de Indra/Minsait. | `CONFIRMADO` |
| 2 | 8 | 2026-05-12 12:41 | Propone una herramienta que reciba una carpeta y genere documentación, arquitectura, conexiones, endpoints y onboarding. | `CONFIRMADO` |
| 3 | 11 | 2026-05-12 13:27 | Añade una segunda herramienta de tests unitarios, integración y Karate. | `CONFIRMADO` |
| 4 | 14 | 2026-05-12 13:29 | Pregunta cómo plantear el desarrollo con Copilot, empezando por documentación y luego tests. | `CONFIRMADO` |
| 5 | 16 | 2026-05-12 14:02 | Añade regresión, privacidad, interfaz, detección de lenguaje y de construcción, MVP documental y decisión de lenguaje/arquitectura. | `CONFIRMADO` |
| 6 | 20 | 2026-05-12 14:08 | Pregunta qué decisiones de arquitectura quedan. | `CONFIRMADO` |
| 7 | 22 | 2026-05-12 14:11 | Pide un PDF que organice todo lo hablado como guía de desarrollo. | `CONFIRMADO` |
| 8 | 27 | 2026-05-12 14:14 | Pide exportar el chat a TXT. | `CONFIRMADO` |
| 9 | 30 | 2026-05-12 14:14 | Aclara que no quiere un TXT literal de toda la conversación. | `CONFIRMADO` |
| 10 | 34 | 2026-05-12 15:48 | Sube `Perfecto.odt` y pide revisar el plan ampliado con Copilot. | `CONFIRMADO`; contenido no accesible |
| 11 | 43 | 2026-05-12 15:50 | Pide rellenar lo que falta y generar un PDF final. | `CONFIRMADO` |
| 12 | 53 | 2026-05-12 15:57 | Insiste: “Generamelo”. | `CONFIRMADO` |
| 13 | 58 | 2026-05-12 19:52 | Repite la petición de completar el documento y generar PDF. | `CONFIRMADO` |
| 14 | 64 | 2026-05-12 19:54 | Pregunta si puede generarlo con la versión normal de ChatGPT. | `CONFIRMADO` |
| 15 | 66 | 2026-05-12 19:55 | Autoriza escribir el contenido si no se puede generar el PDF. | `CONFIRMADO` |
| 16 | 68 | 2026-05-12 19:58 | Pega las mejoras del asistente y pide integrarlas. | `CONFIRMADO` |
| 17 | 71 | 2026-05-12 19:59 | Pide un archivo consolidado y extendido, en cualquier formato. | `CONFIRMADO` |
| 18 | 76 | 2026-05-12 20:00 | Pide poner la información en ficheros de salida. | `CONFIRMADO` |
| 19 | 80 | 2026-05-13 05:14 | Prompt definitivo de APKG v1.0, con 25 peligros y decisiones críticas. | `CONFIRMADO`; adjunto no accesible |
| 20 | 224 | 2026-05-13 05:15 | Reclama: “Vale pero me generas lo que te he pedido?” | `CONFIRMADO` |
| 21 | 227 | 2026-05-13 05:16 | Exige español y el fichero entero. | `CONFIRMADO` |
| 22 | 233 | 2026-07-28 06:17 | Sube documentación de una herramienta privada y pregunta qué puede adoptar para su generador de documentación/PDF. | `CONFIRMADO`; contenido no accesible |

### 3.2 Hitos del asistente y de las herramientas

| MSG | Fecha UTC | Hito | Evidencia | Estado |
|---:|---|---|---|---|
| 7 | 2026-05-12 11:56 | Explica el variable 60/20/20 y los cuatro objetivos individuales. | Texto visible. | `DECLARADO` como interpretación. |
| 10 | 2026-05-12 12:41 | Define APKG, propone stack y separa análisis determinista de IA. | Texto visible. | `PROPUESTO`. |
| 13 | 2026-05-12 13:27 | Convierte las dos herramientas en una suite de aceleradores. | Texto visible. | `PROPUESTO`. |
| 15 | 2026-05-12 13:29 | Recomienda usar Copilot con contexto persistente, no pedir la plataforma completa. | Texto visible. | `PROPUESTO`. |
| 19 | 2026-05-12 14:02 | Fija pipeline, detección de build, privacidad, UI y Python. | Texto visible. | `PROPUESTO` con aceptación parcial del usuario. |
| 21 | 2026-05-12 14:08 | Enumera decisiones abiertas: ejecución, persistencia, plugins, IA, concurrencia, seguridad. | Texto visible. | `PROPUESTO`. |
| 24–25 | 2026-05-12 14:12 | Código ReportLab y salida: PDF generado en `/mnt/data/...`. | `execution_output` con estado `success`. | `DECLARADO`; archivo no inspeccionado. |
| 26 | 2026-05-12 14:12 | Ofrece el enlace al PDF. | Texto visible. | `DECLARADO`. |
| 29–32 | 2026-05-12 14:15 | Código de exportación y salida: TXT generado. | `execution_output` con estado `success`. | `DECLARADO`; archivo no inspeccionado. |
| 33 | 2026-05-12 14:15 | Ofrece el enlace al TXT. | Texto visible. | `DECLARADO`. |
| 42 | 2026-05-12 15:48 | Revisa `Perfecto.odt`; elogia determinismo, knowledge model y golden tests; propone mejoras. | Texto visible con citas inválidas al archivo. | `DECLARADO`; contenido del ODT no verificable. |
| 52, 57, 63 | 2026-05-12 15:51–19:52 | Tres fallos de la herramienta de análisis/PDF. | Texto visible. | `CONFIRMADO`. |
| 65 | 2026-05-12 19:54 | Reconoce que solo puede escribir el contenido, no generar el PDF. | Texto visible. | `CONFIRMADO`. |
| 67 | 2026-05-12 19:55 | Escribe el documento maestro en texto: 37 secciones. | Texto visible de 11.122 caracteres. | `DECLARADO` como documento, no como archivo. |
| 70 | 2026-05-12 19:58 | Integra mejoras: knowledge graph, sesiones, fingerprints, semantic layer, sin Neo4j. | Texto visible. | `PROPUESTO`. |
| 73–75 | 2026-05-12 19:59–20:00 | Intenta crear un canvas y afirma haber generado el documento maestro. | `canmore.create_textdoc` redactado. | `DECLARADO`; canvas no verificable. |
| 77–79 | 2026-05-12 20:00 | Código para MD/TXT/DOCX/ZIP; la herramienta falla antes de ejecutar. | `system_error` explícito. | `CONFIRMADO` como fallo. |
| 223 | 2026-05-13 05:14 | Critica el prompt y recomienda ADR, non-goals, presupuestos, patrones, trust levels y análisis previo. | Texto visible. | `PROPUESTO`. |
| 226, 228, 230 | 2026-05-13 05:15–05:16 | Crea y actualiza un textdoc. | Llamadas redactadas. | `NO DETERMINABLE`. |
| 232 | 2026-05-13 05:16 | Afirma haber generado el fichero completo en español. | Texto visible, sin adjunto descargable. | `DECLARADO`. |
| 245 | 2026-07-28 06:17 | Responde a la herramienta privada con un marco de análisis, pero pide de nuevo el nombre/documentación. | Texto visible. | `PROPUESTO`; no analiza el adjunto. |

### 3.3 Lectura de la cronología

La conversación tiene tres bloques claramente distintos:

1. **Carrera y génesis del producto** (12 de mayo, mañana).
2. **Diseño, documentos, fallos de herramientas y congelación de V1** (12 de mayo, tarde, y 13 de mayo).
3. **Comparación con una herramienta privada** (28 de julio).

El tercer bloque no continúa técnicamente el diseño: vuelve a abrir una pregunta de producto. Por eso no debe usarse para reescribir V1 sin una decisión nueva del usuario.

---

## 4. Mapa temático de la conversación

| Tema | Dónde aparece | Qué se decidió | Qué queda abierto |
|---|---|---|---|
| Variable y objetivos de carrera | MSG 4–7 | Explicación 60/20/20 y cuatro objetivos individuales. | Cómo demostrar impacto comercial real. |
| APKG: documentación automática | MSG 8–10 | Producto de análisis estructural para onboarding. | Nombre definitivo y propietario del producto. |
| Segunda herramienta de tests | MSG 11–13 | Tests unitarios, integración, Karate y regresión. | Es V4, no V1; no hay especificación detallada. |
| Uso de Copilot | MSG 14–15 | Documento de contexto, iteraciones pequeñas, ejemplos reales. | No se define un repositorio documental formal. |
| Privacidad y proveedor de IA | MSG 16–21 | Local-first; proveedor abstracto; no enviar el repo completo. | En V1 no hay LLM; el proveedor es futuro. |
| Interfaz | MSG 16–21 | CLI y dashboard mínimo; no UI avanzada. | El usuario no votó explícitamente entre CLI y web. |
| Detección de lenguaje y build | MSG 16–19 | Detectar Java, Maven/Gradle, Docker, Helm, etc. | En V1 solo Java/Spring. |
| Decisiones de arquitectura | MSG 20–21 | Modelo canónico, ejecución local, full scan, plugins, Mermaid. | Persistencia, concurrencia y seguridad se difieren. |
| Documento maestro | MSG 22–79 | Se escriben secciones y se intentan PDF/TXT/canvas. | No hay artefacto final verificable. |
| Congelación de V1 | MSG 80 | Java only, tree-sitter only, Python 3.10+, sync, 5.000 archivos, 2 minutos, sin LLM. | Confirmar si PDF y UI son obligatorios en V1. |
| Herramienta privada | MSG 233–245 | No copiar código; adoptar ideas por categorías. | Identidad y contenido de la herramienta. |

### 4.1 Temas que no deben mezclarse

- **APKG** no es la herramienta de tests. Comparten el knowledge graph, pero son productos separados.
- **La guía generada por ChatGPT** no es APKG. Es documentación sobre APKG.
- **El PDF de la guía** no es una salida del producto APKG.
- **La validación del repo actual** no es una prueba de que el chat se haya implementado.
- **La herramienta privada** no es una fuente de requisitos hasta que se acceda a su contenido.

---

## 5. Contexto profesional: objetivos de carrera

### 5.1 Estructura retributiva confirmada

El documento de carrera aportado por el usuario establece:

- **60% objetivos de Grupo Indra:** contratación, ventas y EBIT.
- **20% objetivos de Negocio:** contratación, ventas y margen de contribución de Desarrollo de Soluciones.
- **20% objetivos individuales:** cuatro objetivos, 5% cada uno.
- Escala: mínimo = 80% de cumplimiento; normal = 100%; máximo = 120%.
- En individuales: mínimo = 25%; normal = 100%; máximo = 120%.
- Es requisito estar de alta a 31 de diciembre para tener derecho al variable.

Esto es `CONFIRMADO` por MSG 4.

### 5.2 Los cuatro objetivos individuales

| Objetivo | Texto oficial resumido | Nivel máximo | Lectura operativa |
|---|---|---|---|
| 1. IA y agentes | Crear o desplegar al menos dos agentes internos que aumenten productividad y margen. | Impacto real en cuenta de resultados. | Herramientas reutilizables, no demos. |
| 2. Productivizar servicios | Industrializar o activar comercialmente al menos dos soluciones empaquetadas. | Impacto real en ventas y margen. | Convertir lo artesanal en producto repetible. |
| 3. Transversalizar conocimiento | Capitalizar experiencias y llevarlas a otros proyectos o unidades. | Impacto real en ventas y margen. | Que otros usen lo construido. |
| 4. Control de proyectos | Mejorar calidad del dato, KPIs, Rolling Forecast, anticipación de UVI, costes y recursos. | Mejora notable en al menos dos parámetros. | Gobierno y visibilidad, no solo documentación. |

#### 5.2.1 Requisitos de carrera

| ID | Requisito | Estado | Fuente | Criterio de aceptación |
|---|---|---|---|---|
| `REQ-CAR-001` | Entender la estructura retributiva 60% Grupo, 20% Negocio y 20% Individual, incluidos los umbrales de consecución. | `CONFIRMADO` | MSG 4 | El usuario puede explicar qué parte depende de qué y cómo se calcula el variable. |
| `REQ-CAR-002` | Explicar los cuatro objetivos individuales de 5% y sus niveles mínimo, normal y máximo. | `CONFIRMADO` | MSG 4, 7 | Cada objetivo tiene una interpretación operativa y una evidencia asociada. |
| `REQ-CAR-003` | Crear o desplegar al menos dos agentes internos de IA con impacto real en productividad y margen. | `CONFIRMADO` como objetivo oficial | MSG 4 | Existen dos agentes/herramientas en uso y evidencia de ahorro o impacto. |
| `REQ-CAR-004` | Industrializar o activar comercialmente al menos dos soluciones empaquetadas. | `CONFIRMADO` como objetivo oficial | MSG 4 | Existe oferta, reutilización y evidencia comercial o de industrialización. |
| `REQ-CAR-005` | Transversalizar conocimiento y experiencias hacia otros proyectos o unidades. | `CONFIRMADO` como objetivo oficial | MSG 4 | Otro equipo adopta o reutiliza el conocimiento generado. |
| `REQ-CAR-006` | Mejorar la calidad del dato, KPIs, Rolling Forecast, anticipación de UVI, costes y recursos. | `CONFIRMADO` como objetivo oficial | MSG 4 | Se demuestra mejora en al menos dos parámetros medibles. |

### 5.3 Relación con APKG

| Objetivo | Contribución potencial de APKG | Evidencia necesaria | Advertencia |
|---|---|---|---|
| 1. IA y agentes | APKG puede ser uno de los agentes/herramientas; el generador de tests podría ser el segundo. | Demo, usuarios reales, horas ahorradas, margen. | El chat no define si “agente” incluye una herramienta CLI. `NO DETERMINABLE`. |
| 2. Productivizar servicios | Paquetizar APKG como acelerador de documentación/onboarding. | Oferta, precio, cliente, reutilización. | Un repositorio técnico no demuestra activación comercial. |
| 3. Transversalización | Aplicarlo a 2–3 proyectos y compartir outputs. | Proyectos, feedback, reutilización. | Requiere adopción externa, no solo código. |
| 4. Control de proyectos | Detectar arquitectura, dependencias, riesgos y documentación faltante. | KPIs de calidad, forecast, UVI. | APKG no sustituye el control económico ni los datos de proyecto. |

**Estado:** la relación es `PROPUESTA` por el asistente y `CONFIRMADA` solo como intención del usuario al elegir el proyecto. No se puede afirmar que APKG, por sí solo, garantice ninguno de los cuatro objetivos.

### 5.4 Lectura crítica del encaje profesional

El asistente afirmó que APKG “toca casi los cuatro objetivos”. Es una hipótesis razonable, pero exige matices:

- Para el objetivo 1, hace falta evidencia de uso y ahorro, no solo existencia.
- Para el objetivo 2, hace falta empaquetado, propuesta y, idealmente, venta.
- Para el objetivo 3, hace falta que otro equipo lo adopte.
- Para el objetivo 4, hace falta integrarlo con datos de proyecto y demostrar mejora de KPIs.

Por tanto, el plan incluye `TASK-033`, que convierte esta relación en un cuadro de métricas y evidencia, en lugar de dejarla como relato.

---

## 6. Definición del producto APKG

### 6.1 Definición operativa

APKG (**AI Project Knowledge Generator**) es una herramienta local que analiza un repositorio Java/Spring Boot y produce un modelo de conocimiento estructurado, trazable y reproducible, a partir del cual genera documentación técnica y diagramas para onboarding, arquitectura y mantenimiento.

### 6.2 Qué problema resuelve

| Problema | Consecuencia | Capacidad de APKG |
|---|---|---|
| Documentación inexistente o desactualizada | Onboarding lento y dependencia de personas. | Extraer estructura y generar documentación base. |
| Arquitectura invisible | Riesgos, acoplamientos y dependencias no comprendidos. | Modelar componentes, relaciones y dependencias. |
| Conocimiento tribal | “Solo una persona entiende este servicio”. | Explicitar controllers, services, repos, endpoints y DTOs. |
| Cambios sin trazabilidad | Regresiones y drift arquitectónico. | Fingerprints, snapshots y comparación futura. |
| Mala calidad de datos de proyecto | Decisiones y forecast poco fiables. | Análisis técnico repetible como insumo, no como sustituto. |

### 6.3 Usuarios objetivo

- Desarrollador nuevo en un proyecto.
- Tech lead o arquitecto.
- Consultor que necesita entender un legacy.
- Equipo de preventa que necesita un mapa técnico.
- Responsable de calidad o governance.

### 6.4 Entradas y salidas

| Tipo | V1 | Futuro |
|---|---|---|
| Entrada | Ruta local a una carpeta Java/Spring. | ZIP, Git, múltiples repos. |
| Salida | Markdown, Mermaid, JSON, informe de análisis. | PDF, HTML, Confluence, dashboard avanzado. |
| Ejecución | CLI y, si se confirma, API local con dashboard mínimo. | API service, workers, integraciones. |
| IA | Ninguna. | Enriquecimiento LLM, RAG, chat. |

### 6.5 Principio central

> **El producto no es GPT. El producto es el modelo de conocimiento estructural determinista.**

La IA, cuando llegue, solo puede resumir, redactar, explicar o enriquecer. No puede decidir la estructura técnica ni sustituir el parsing.

### 6.6 V1: qué incluye y qué no

**Incluye:**

- Java/Spring Boot.
- tree-sitter.
- Python 3.10+.
- pipeline síncrono.
- máximo 5.000 archivos.
- máximo 2 minutos.
- confidence determinista.
- fingerprints canónicos.
- migraciones.
- errores de parsing explícitos.
- Markdown, Mermaid y JSON.
- informe de análisis previo.

**No incluye:**

- multi-lenguaje;
- workers async;
- Neo4j;
- RAG;
- embeddings;
- generación de tests;
- UI avanzada;
- despliegue Kubernetes;
- procesamiento distribuido;
- inferencia semántica de dominio;
- LLM;
- análisis en vivo.

### 6.7 Nombre y posicionamiento

El nombre técnico es **APKG**. El asistente propuso nombres comerciales como Code2Docs AI, ArchMind, Cloud Knowledge Assistant, Project Insight AI o Architecture Discovery Agent. Ninguno fue elegido por el usuario. Por tanto:

- `APKG` = nombre confirmado en el prompt.
- Los nombres comerciales = `PROPUESTOS`, no adoptados.

---

## 7. La segunda herramienta: generación de tests

### 7.1 Qué pidió el usuario

Una herramienta separada que genere:

- tests unitarios;
- tests de integración;
- pruebas Karate;
- tests de regresión.

También pidió que APKG tenga sus **propios** tests de regresión para no romper la herramienta.

### 7.2 Qué propuso el asistente

- Reutilizar el knowledge graph de APKG.
- Detectar JUnit 5, Mockito, SpringBootTest, Testcontainers, Karate, WireMock y RestAssured.
- Generar tests y ejecutar un ciclo **Generate → Validate → Fix**.
- Considerar que un test que compila y pasa vale mucho más que uno generado sin validación.

### 7.3 Decisión de alcance

| Elemento | Decisión | Estado |
|---|---|---|
| Generador de tests dentro de APKG V1 | No incluir. | `DESCARTADO` para V1. |
| Generador de tests como producto separado | V4, reutilizando el grafo. | `PROPUESTO` y compatible con el roadmap. |
| Tests de regresión de APKG | Obligatorios desde V1. | `CONFIRMADO`. |
| Karate | Futuro, no V1. | `DESCARTADO` de V1. |
| Ejecución automática de tests generados | Futuro; requiere sandbox y validación. | `PENDIENTE DE VERIFICAR`. |

### 7.4 Diferencia crítica

No es lo mismo:

1. **Tests de APKG:** garantizan que APKG no regrese.
2. **Generador de tests para otros proyectos:** es un producto distinto.

El chat mezcla ambas ideas en algunos momentos. El plan las separa para evitar que el generador de tests contamine el V1 de APKG.

### 7.5 Requisitos futuros del generador de tests

- Debe partir del modelo de conocimiento, no de prompts sueltos.
- Debe declarar el framework y la versión objetivo.
- Debe generar código compilable o marcar el fallo.
- Debe ejecutar en un entorno controlado.
- Debe evitar secretos y datos reales.
- Debe producir un informe de cobertura y limitaciones.
- No debe ejecutar código de un repositorio no confiable sin aislamiento.

Estos requisitos se planifican en `TASK-029`, no en V1.

---

## 8. Requisitos funcionales

> **Cómo leer las tablas:** el estado se refiere al nivel de decisión en el chat, no al estado del código. Un requisito `CONFIRMADO` puede seguir sin implementar. La verificación se planifica en la [sección 22](#22-matriz-de-verificación).

### 8.1 Capacidades del producto

| ID | Requisito | Decisión / estado | Fuente | Criterio de aceptación |
|---|---|---|---|---|
| `REQ-FUN-001` | Aceptar como entrada una carpeta local de proyecto. | `CONFIRMADO` para V1; ZIP/Git quedan fuera. | MSG 8, 16 | El comando acepta una ruta existente y falla con error claro si no existe o no es un directorio. |
| `REQ-FUN-002` | Recorrer el árbol del proyecto aplicando exclusiones. | `CONFIRMADO`; `.apkgignore` es propuesta aceptada en el prompt. | MSG 16, 80 | El scanner no entra en `node_modules`, `target`, `dist`, `coverage` ni `generated` por defecto; `.apkgignore` se respeta. |
| `REQ-FUN-003` | Detectar lenguaje, build system, framework e infraestructura. | `CONFIRMADO` para Java/Spring y build; infraestructura es V1 parcial. | MSG 16, 19, 80 | Detecta Java, Maven/Gradle, Spring Boot y artefactos de infraestructura soportados, con evidencia de archivo. |
| `REQ-FUN-004` | Parsear clases Java/Spring: controllers, services, repositories, entities y DTOs. | `CONFIRMADO`. | MSG 8, 15, 80 | El modelo contiene esas entidades cuando existen y cada una referencia su archivo y línea. |
| `REQ-FUN-005` | Extraer endpoints con método HTTP, ruta, request, response, autenticación y errores cuando sean detectables. | `CONFIRMADO` para ruta/método; lo demás es `PROPUESTO`/parcial. | MSG 8, 15, 80 | Cada endpoint tiene método, ruta, controller, archivo y línea; los campos no detectables se marcan como desconocidos, no se inventan. |
| `REQ-FUN-006` | Componer rutas de clase y método, incluyendo múltiples mappings y variantes. | `CONFIRMADO` como necesidad técnica; la casuística avanzada es `PROPUESTO`. | MSG 80 | Un endpoint con `@RequestMapping` de clase y `@GetMapping` de método produce la ruta completa; los casos no soportados generan warning. |
| `REQ-FUN-007` | Detectar dependencias externas: bases de datos, Kafka, Rabbit, Redis, S3, Feign, APIs externas. | `CONFIRMADO` como objetivo; V1 se limita a lo detectable estáticamente. | MSG 8, 10, 80 | Cada dependencia detectada indica tipo, evidencia y confianza; una dependencia inferida se marca como tal. |
| `REQ-FUN-008` | Detectar eventos, topics, productores y consumidores. | `PROPUESTO`; se difiere a V2. | MSG 67, 70, 80 | En V2, un topic detectado tiene publisher/consumer o se marca como no determinado. |
| `REQ-FUN-009` | Construir un modelo de arquitectura con módulos, capas, componentes y relaciones. | `CONFIRMADO` como objetivo; el grafo es propuesta aceptada. | MSG 8, 21, 67, 70 | El modelo permite consultar qué componente llama a cuál y con qué evidencia. |
| `REQ-FUN-010` | Generar documentación técnica y material de onboarding. | `CONFIRMADO`. | MSG 8, 15, 16 | Se genera al menos un README técnico, una vista de arquitectura y una guía de onboarding a partir del modelo. |
| `REQ-FUN-011` | Generar diagramas Mermaid de arquitectura y dependencias. | `CONFIRMADO` para Mermaid básico; diagramas avanzados son futuros. | MSG 10, 15, 80 | El `.mmd` renderiza sin errores en Mermaid y respeta los límites de nodos/aristas. |
| `REQ-FUN-012` | Exportar Markdown, Mermaid y JSON. | `CONFIRMADO`. | MSG 80 | Los tres formatos se generan desde el mismo modelo y son consistentes entre sí. |
| `REQ-FUN-013` | Emitir un informe de análisis antes de la documentación. | `PROPUESTO` por el asistente; el usuario lo incorpora al prompt como requisito de errores. | MSG 80, 223 | El informe muestra archivos escaneados, parseados, fallidos, ignorados, warnings y confianza media. |
| `REQ-FUN-014` | Trazar cada artefacto a archivo, línea y regla de detección. | `PROPUESTO` por el asistente; aceptado en el prompt como explainability. | MSG 42, 80 | Todo endpoint, entidad y relación tiene `source_files`, `source_lines` y `detection_rule`. |
| `REQ-FUN-015` | Calcular confianza por artefacto y agregarla de forma explícita. | `CONFIRMADO` en el prompt de V1. | MSG 80 | La misma entrada produce el mismo score; el breakdown es visible y usa la estrategia definida. |
| `REQ-FUN-016` | Exportar la documentación a PDF. | `PENDIENTE DE VERIFICAR`; el usuario llama a APKG “generador de documentación de pdf”, pero el prompt V1 solo exige MD/Mermaid/JSON. | MSG 233 | Si se confirma, el PDF se genera desde el mismo modelo y mantiene trazabilidad; si no, se declara fuera de V1. |
| `REQ-FUN-017` | Detectar cómo se construye y ejecuta la aplicación: Maven/Gradle, Docker, compose, Helm, pipelines. | `CONFIRMADO` como necesidad de contexto; V1 solo con detectores soportados. | MSG 16, 19 | El informe indica build system, artefactos y comandos detectados, sin ejecutarlos. |
| `REQ-FUN-018` | Detectar configuración de autenticación/autorización y endpoints protegidos. | `PROPUESTO`; V1 parcial. | MSG 10, 80 | Si se detecta Spring Security, se marca el endpoint como protegido o desconocido; no se infiere seguridad inexistente. |

### 8.2 Límites funcionales que deben quedar visibles

- No se promete “documentación perfecta”; se promete documentación **derivada de evidencia**.
- No se promete detectar código generado, reflexión, proxies o anotaciones custom no soportadas.
- No se promete análisis runtime.
- No se promete ejecutar el proyecto analizado.
- No se promete que un diagrama sea completo si se superan los límites.

---

## 9. Requisitos no funcionales

| ID | Requisito | Decisión / estado | Fuente | Criterio de aceptación |
|---|---|---|---|---|
| `REQ-NF-001` | V1 solo Java/Spring Boot. | `CONFIRMADO`. | MSG 80 | El pipeline rechaza o ignora otros lenguajes con estado `UNSUPPORTED`, sin intentar analizarlos. |
| `REQ-NF-002` | Máximo 5.000 archivos por análisis. | `CONFIRMADO`. | MSG 80 | Al superar el límite se emite un error claro antes de consumir tiempo indefinido. |
| `REQ-NF-003` | Máximo 2 minutos para el análisis completo en el límite de 5.000 archivos. | `CONFIRMADO`. | MSG 80 | Un benchmark reproducible termina por debajo de 120 s o falla con diagnóstico de presupuesto. |
| `REQ-NF-004` | Python 3.10 o superior. | `CONFIRMADO`. | MSG 80 | La instalación y la CI cubren 3.10, 3.11 y 3.12 como mínimo. |
| `REQ-NF-005` | Pipeline síncrono en V1. | `CONFIRMADO`. | MSG 80 | Un comando ejecuta scan→parse→analyze→export de forma secuencial y devuelve un resultado final. |
| `REQ-NF-006` | Salida determinista para la misma entrada y versión. | `CONFIRMADO`. | MSG 80 | Dos ejecuciones producen JSON canónico y fingerprints idénticos. |
| `REQ-NF-007` | No perder datos en silencio. | `CONFIRMADO`. | MSG 80 | Todo archivo fallido tiene estado, código de error y motivo; nunca desaparece sin registro. |
| `REQ-NF-008` | Instalación en menos de 2 minutos y tasa de éxito superior al 95% en el entorno objetivo. | `CONFIRMADO` como objetivo; `PENDIENTE DE VERIFICAR` en entornos reales. | MSG 80 | Prueba de instalación limpia en Windows/Linux con wheel precompilado; se registra tiempo y resultado. |
| `REQ-NF-009` | Presupuestos de rendimiento explícitos. | `PROPUESTO`; recomendado por el asistente y coherente con el prompt. | MSG 223 | Startup < 2 s; scan 1.000 archivos < 10 s; parse 5.000 < 90 s; export < 5 s. |
| `REQ-NF-010` | Memoria pico < 1,5 GB y uso < 4 cores en el caso de referencia. | `PROPUESTO`. | MSG 223 | La medición se captura en benchmark; si se supera, se documenta y se corrige o se ajusta el presupuesto. |
| `REQ-NF-011` | Ejecución local-first y stateless por defecto. | `CONFIRMADO` como principio de privacidad; la persistencia es opcional. | MSG 16, 21, 80 | El análisis no envía código a la red; no requiere base de datos para producir salidas. |
| `REQ-NF-012` | V1 en 12 semanas, 6 sprints de 2 semanas. | `CONFIRMADO`. | MSG 80 | El plan de ejecución tiene 6 sprints con entregables y gates verificables. |

---

## 10. Requisitos técnicos y de arquitectura

| ID | Requisito | Decisión / estado | Fuente | Criterio de aceptación |
|---|---|---|---|---|
| `REQ-TEC-001` | Usar únicamente `tree-sitter-java` como parser Java en V1. | `CONFIRMADO`; sustituye la propuesta híbrida anterior. | MSG 80 | No hay dependencia de JavaParser, Spoon ni compilador Java en V1. |
| `REQ-TEC-002` | Distribuir tree-sitter como wheel precompilado, no compilar desde fuente en instalación. | `CONFIRMADO`. | MSG 80 | `pip install` no requiere toolchain C/C++ en el entorno soportado. |
| `REQ-TEC-003` | Ofrecer Docker como alternativa de instalación. | `CONFIRMADO`. | MSG 80 | Un Dockerfile reproducible ejecuta el análisis sin instalar Python en el host. |
| `REQ-TEC-004` | Exponer una API local si se mantiene el dashboard. | `PROPUESTO`; no está claro que sea obligatoria en V1. | MSG 19, 67 | Si existe, la API solo escucha en localhost por defecto y no transmite código. |
| `REQ-TEC-005` | La CLI es la interfaz principal de V1. | `PROPUESTO` por el asistente; coherente con el prompt y con el foco en parsing. | MSG 42, 70 | Existe un comando único documentado para analizar una ruta y producir salidas. |
| `REQ-TEC-006` | Dashboard React mínimo, no una UI avanzada. | `PROPUESTO`; aparece en el documento maestro, pero el usuario no lo cerró. | MSG 19, 67 | Si se implementa, solo visualiza resultados; no contiene lógica de parsing. |
| `REQ-TEC-007` | Separar scanner, detectors, parsers, analyzers, graph, exporters, diagrams y API. | `CONFIRMADO` como arquitectura modular. | MSG 15, 19, 67 | Cada módulo tiene una responsabilidad y no importa capas superiores. |
| `REQ-TEC-008` | Definir interfaces/Protocols y estructuras inmutables. | `PROPUESTO`; el prompt pide decisiones y contratos. | MSG 80, 223 | Los componentes cumplen Protocols y los datos del modelo son frozen/serializables. |
| `REQ-TEC-009` | Usar grafo en memoria y serialización JSON; no Neo4j en V1. | `CONFIRMADO` por la decisión del prompt y la recomendación posterior. | MSG 70, 80 | No hay dependencia de Neo4j ni base de grafos externa. |
| `REQ-TEC-010` | No usar LangChain ni vector DB en V1. | `CONFIRMADO` por no-LLM/no-RAG. | MSG 70, 80, 223 | El árbol de dependencias de V1 no incluye LangChain, Chroma, Qdrant ni pgvector. |
| `REQ-TEC-011` | No usar LLM, embeddings ni RAG en V1. | `CONFIRMADO`. | MSG 80 | El pipeline V1 funciona completamente offline; no hay claves ni llamadas a modelos. |
| `REQ-TEC-012` | No ejecutar código del repositorio analizado. | `CONFIRMADO` como regla de seguridad. | MSG 21 | No se ejecutan `mvn`, `gradle`, `npm`, jars, scripts ni contenedores del repo. |
| `REQ-TEC-013` | Construir diagramas desde el knowledge model, no desde el parser. | `PROPUESTO`; recomendación aceptada en el prompt. | MSG 223 | El generador Mermaid consume el modelo y no vuelve a leer Java. |
| `REQ-TEC-014` | Si hay caché, invalidarla con reglas explícitas. | `PROPUESTO`; no es obligatoria en V1. | MSG 42, 80 | Una entrada invalidada no reutiliza AST, fingerprints ni documentación obsoleta. |
| `REQ-TEC-015` | Dejar un registro de plugins/analyzers preparado para V2, sin implementar multilingüismo. | `PROPUESTO`. | MSG 21, 70 | Existe un contrato de extensión documentado; no hay plugins de otros lenguajes en V1. |

---

## 11. Requisitos del knowledge model y de datos

| ID | Requisito | Decisión / estado | Fuente | Criterio de aceptación |
|---|---|---|---|---|
| `REQ-KM-001` | Especificar el knowledge model v1.0 con JSON Schema completo. | `CONFIRMADO`. | MSG 80 | El schema valida un `model.json` real y rechaza campos/tipos inválidos. |
| `REQ-KM-002` | Modelar como mínimo Controller, Service, Repository, DTO, Entity y Endpoint. | `CONFIRMADO` para las entidades principales; Entity/DTO según el prompt. | MSG 80 | Cada tipo tiene definición, campos obligatorios y procedencia. |
| `REQ-KM-003` | Incluir `schema_version` en el archivo de modelo. | `CONFIRMADO`. | MSG 80 | Todo `model.json` declara versión; el cargador la lee antes de validar. |
| `REQ-KM-004` | Incluir un framework de migraciones automáticas. | `CONFIRMADO`. | MSG 80 | Un modelo antiguo se migra sin crash y el resultado se valida contra el schema actual. |
| `REQ-KM-005` | Canonicalizar JSON de forma determinista. | `CONFIRMADO`. | MSG 80 | `canonical_json(obj)` produce bytes idénticos para el mismo contenido, con orden de claves y floats definidos. |
| `REQ-KM-006` | Calcular fingerprints jerárquicos con SHA-256. | `CONFIRMADO`. | MSG 80 | Existen hashes de repo, entidades, endpoints, relaciones y eventos; son estables entre ejecuciones. |
| `REQ-KM-007` | Calcular confidence con reglas explícitas y agregación MIN. | `CONFIRMADO`. | MSG 80 | El score no es inventado ni aleatorio; el breakdown explica cada componente. |
| `REQ-KM-008` | Incluir procedencia y regla de detección en cada artefacto. | `CONFIRMADO` en el prompt. | MSG 42, 80 | Un endpoint sin archivo/línea no se considera completo. |
| `REQ-KM-009` | Distinguir niveles de confianza: verificado, inferencia fuerte, inferencia débil y desconocido. | `PROPUESTO` por el asistente; el prompt exige transparencia. | MSG 223 | El consumidor puede filtrar por trust level y entender qué es inferido. |
| `REQ-KM-010` | Definir estados de parsing: DISCOVERED, PARSED, PARTIAL, UNPARSEABLE, IGNORED, UNSUPPORTED. | `PROPUESTO`; coherente con el requisito de errores explícitos. | MSG 80, 223 | Todo archivo tiene uno de esos estados y un motivo cuando no es PARSED. |
| `REQ-KM-011` | Definir política de estabilidad: PATCH aditivo, MINOR opcional, MAJOR breaking. | `PROPUESTO`; el prompt pide versionado y migraciones. | MSG 223 | Los cambios de schema se clasifican y las migraciones respetan la política. |
| `REQ-KM-012` | Gobernar cambios del modelo con RFC, revisión y compatibilidad. | `PROPUESTO`. | MSG 42, 70 | Ningún campo se añade sin RFC y sin prueba de compatibilidad. |

---

## 12. Requisitos de seguridad y privacidad

| ID | Requisito | Decisión / estado | Fuente | Criterio de aceptación |
|---|---|---|---|---|
| `REQ-SEC-001` | Procesar el repositorio localmente por defecto. | `CONFIRMADO`. | MSG 16, 21, 80 | El análisis V1 no requiere red y no sube archivos. |
| `REQ-SEC-002` | No ejecutar código, builds, contenedores ni scripts del repositorio analizado. | `CONFIRMADO`. | MSG 21 | El proceso solo lee archivos; no hay `subprocess` sobre el repo. |
| `REQ-SEC-003` | Evitar secretos en documentación, logs y JSON; redactar patrones sensibles. | `PROPUESTO`; el prompt pide responder qué pasa con secretos. | MSG 80 | Un archivo con claves de ejemplo no vuelca el valor completo; se marca `REDACTED`. |
| `REQ-SEC-004` | Abstraer el proveedor LLM y usar token de archivo o login cuando exista IA. | `PROPUESTO` para V3; no aplica a V1. | MSG 16, 19 | El proveedor no está hardcodeado y las credenciales no se escriben en el modelo. |
| `REQ-SEC-005` | No enviar el repositorio completo al LLM; enviar contexto estructurado y minimizado. | `PROPUESTO` para V3. | MSG 10, 19, 21 | El payload al modelo contiene fragmentos seleccionados, no el árbol completo. |
| `REQ-SEC-006` | Validar prompts y datos contra inyección de prompts en V3. | `PROPUESTO` para V3; explícitamente fuera de V1. | MSG 80 | Patrones prohibidos, sanitización y validación de salida están documentados y probados. |
| `REQ-SEC-007` | Registrar auditoría de prompts ejecutados en V3. | `PROPUESTO` para V3. | MSG 80 | Cada llamada tiene trace ID, versión de prompt y resultado, sin secretos. |
| `REQ-SEC-008` | No publicar código, resultados ni documentos sin acción explícita del usuario. | `CONFIRMADO` como restricción del trabajo actual. | Contexto de la tarea | No hay commit, push, despliegue ni envío externo automático. |

---

## 13. Requisitos de experiencia, operación y análisis competitivo

### 13.1 Experiencia de usuario

| ID | Requisito | Decisión / estado | Fuente | Criterio de aceptación |
|---|---|---|---|---|
| `REQ-UX-001` | Ofrecer una CLI clara para analizar y exportar. | `PROPUESTO`; interfaz principal recomendada. | MSG 42, 70 | `apkg analyze <ruta> --out <dir>` produce salidas y un resumen legible. |
| `REQ-UX-002` | Ofrecer un dashboard mínimo si se confirma la UI. | `PROPUESTO`. | MSG 19, 67 | El dashboard muestra tecnologías, arquitectura, endpoints, dependencias y documentos. |
| `REQ-UX-003` | Visualizar diagramas y relaciones sin convertir la UI en el producto. | `PROPUESTO`. | MSG 19 | Los diagramas se renderizan desde Mermaid y no bloquean la CLI. |
| `REQ-UX-004` | Mostrar errores accionables con código, archivo y sugerencia. | `PROPUESTO`; el prompt exige error reporting. | MSG 80 | Un fallo de parseo incluye `PARSE_00x`, ruta, causa y siguiente paso. |
| `REQ-UX-005` | Organizar la documentación para onboarding, no como volcado técnico. | `CONFIRMADO` como objetivo del producto. | MSG 8, 16 | El README responde qué es, cómo se ejecuta, módulos, endpoints, dependencias y riesgos. |
| `REQ-UX-006` | Permitir imprimir o exportar a PDF si el usuario lo requiere. | `PENDIENTE DE VERIFICAR`. | MSG 233 | Si se implementa, el PDF conserva secciones, diagramas y trazabilidad. |

### 13.2 Operación

| ID | Requisito | Decisión / estado | Fuente | Criterio de aceptación |
|---|---|---|---|---|
| `REQ-OPS-001` | Registrar logs, métricas y tiempos por fase. | `PROPUESTO`; el prompt pide observabilidad. | MSG 80 | El análisis emite duración de scan, parse, analyze y export. |
| `REQ-OPS-002` | Distribuir en wheel/paquete instalable y, opcionalmente, Docker. | `CONFIRMADO`. | MSG 80 | Instalación limpia reproducible en el entorno soportado. |
| `REQ-OPS-003` | Mantener una imagen Docker reproducible. | `CONFIRMADO` como alternativa. | MSG 80 | El contenedor ejecuta el mismo análisis y no requiere secretos. |
| `REQ-OPS-004` | Soportar actualización de modelos antiguos mediante migraciones. | `CONFIRMADO`. | MSG 80 | Un modelo v1.0 se carga en la versión actual y se valida. |
| `REQ-OPS-005` | Publicar documentación de uso, FAQ y troubleshooting. | `PROPUESTO`; el prompt lo exige. | MSG 80 | Existen guías de instalación, CLI, errores y límites. |

### 13.3 Análisis de la herramienta privada

| ID | Requisito | Decisión / estado | Fuente | Criterio de aceptación |
|---|---|---|---|---|
| `REQ-TOOL-001` | Analizar la herramienta privada por categorías, no copiar código propietario. | `CONFIRMADO` como enfoque del asistente; el usuario no lo rebatió. | MSG 245 | La comparación produce adoptar/mejorar/descartar con justificación. |
| `REQ-TOOL-002` | Identificar la herramienta y obtener evidencia suficiente: nombre, PDF, capturas o documentación. | `PENDIENTE DE VERIFICAR`. | MSG 233, 245 | Existe una fuente legible y citable antes de emitir conclusiones. |
| `REQ-TOOL-003` | Comparar funcionalidades, UX, diagramas, modelo, parsers y flujo de análisis. | `PROPUESTO`. | MSG 245 | Cada categoría tiene recomendación y encaje en V1/V2/V3/V4. |
| `REQ-TOOL-004` | No incorporar nada a V1 sin decisión explícita posterior. | `CONFIRMADO` por control de alcance. | MSG 80, 245 | Toda adopción queda como propuesta priorizada, no como cambio silencioso. |

---

## 14. Requisitos de calidad, testing y evaluación

| ID | Requisito | Decisión / estado | Fuente | Criterio de aceptación |
|---|---|---|---|---|
| `REQ-CAL-001` | Usar golden tests desde el inicio. | `CONFIRMADO` como principio. | MSG 19, 42 | Cada repo de referencia tiene salida esperada versionada. |
| `REQ-CAL-002` | Mantener repositorios de referencia: pequeño, medio, Kafka y roto. | `PROPUESTO`; el prompt pide ejemplos. | MSG 80, 223 | Los cuatro escenarios existen y se ejecutan en CI. |
| `REQ-CAL-003` | Probar determinismo: mismo input, mismo JSON, mismos hashes. | `CONFIRMADO`. | MSG 80 | Dos ejecuciones comparadas byte a byte en el modelo canónico. |
| `REQ-CAL-004` | Probar errores: archivo corrupto, encoding, timeout, límite, lenguaje no soportado. | `CONFIRMADO` como necesidad de failure modes. | MSG 80 | Cada caso produce estado y código, no una excepción sin contexto. |
| `REQ-CAL-005` | Ejecutar benchmarks de rendimiento y memoria. | `PROPUESTO`; presupuestos del prompt. | MSG 80, 223 | Se registran tiempos, memoria y CPU en el caso de 5.000 archivos. |
| `REQ-CAL-006` | Probar en Python 3.10, 3.11 y 3.12. | `PROPUESTO`; coherente con “3.10+”. | MSG 80 | La matriz CI pasa en las tres versiones. |
| `REQ-CAL-007` | Definir expectativas de cobertura, sin usar el porcentaje como sustituto de calidad. | `PROPUESTO`. | MSG 80 | Cobertura mínima acordada y casos críticos cubiertos por pruebas de comportamiento. |
| `REQ-CAL-008` | Tener Definition of Done y checklist de release. | `CONFIRMADO` como entregable del prompt. | MSG 80 | Ningún release se declara sin checklist firmada y evidencia adjunta. |

---

## 15. Requisitos de roadmap y control de alcance

| ID | Requisito | Decisión / estado | Fuente | Criterio de aceptación |
|---|---|---|---|---|
| `REQ-ROAD-001` | V1: 12 semanas, Java/Spring, sync, tree-sitter, sin LLM. | `CONFIRMADO`. | MSG 80 | El plan tiene 6 sprints y no introduce dependencias prohibidas. |
| `REQ-ROAD-002` | V2: multilingüismo, eventos y async, tras estabilizar V1. | `CONFIRMADO` como dirección; detalle `PROPUESTO`. | MSG 80 | V2 no empieza hasta que V1 pase sus gates. |
| `REQ-ROAD-003` | V3: domain intelligence, multi-repo y LLM. | `CONFIRMADO` como dirección; detalle `PROPUESTO`. | MSG 80 | Cada capacidad nueva tiene ADR y no rompe V1. |
| `REQ-ROAD-004` | V4: generación de tests y governance. | `CONFIRMADO` como dirección; el generador de tests es un producto separado. | MSG 11, 80 | No contamina V1; reutiliza el modelo. |
| `REQ-ROAD-005` | Los non-goals de V1 son explícitos y bloqueantes. | `CONFIRMADO` por el prompt y la recomendación del asistente. | MSG 80, 223 | Cualquier petición fuera de alcance se rechaza o se pospone con justificación. |
| `REQ-ROAD-006` | Definir gates de release y KPIs de éxito. | `PROPUESTO`. | MSG 80, 223 | Un release candidate solo pasa si cumple rendimiento, tests, instalación y documentación. |

---

## 16. Matriz de decisiones

### 16.1 Decisiones cerradas o principales

| ID | Decisión | Alternativas consideradas | Elección | Estado | Justificación | Consecuencia |
|---|---|---|---|---|---|---|
| `DEC-01` | Lenguaje de plataforma | Java, Python, .NET | Python 3.10+ | `CONFIRMADO` | Ecosistema de parsing, tree-sitter, tooling y rapidez de MVP. | Menos afinidad con el stack habitual del usuario, pero menor coste de implementación. |
| `DEC-02` | Parser Java | tree-sitter, JavaParser, híbrido, Spoon | tree-sitter-java únicamente | `CONFIRMADO`; sustituye la propuesta híbrida. | Código incompleto, sin compilación, distribución más simple. | Menor precisión semántica; se compensa con heurísticas y confidence. |
| `DEC-03` | Modelo de ejecución | Sync, async, workers | Síncrono en V1 | `CONFIRMADO` | Menos estados, menos errores, suficiente para 5.000 archivos. | El diseño debe permitir jobs en V2, pero no implementarlos. |
| `DEC-04` | Cobertura de lenguajes | Java only, multi-language | Java/Spring only | `CONFIRMADO` | Evita dispersión y permite profundidad real. | Node, Python, Go y .NET quedan para V2. |
| `DEC-05` | Salidas V1 | MD, JSON, Mermaid, PDF, HTML, Confluence | Markdown, Mermaid y JSON | `CONFIRMADO` para MD/JSON/Mermaid; PDF `PENDIENTE`. | Formatos suficientes para onboarding y automatización. | PDF y conectores son posteriores o condicionales. |
| `DEC-06` | Modelo interno | AST directo, clases ad hoc, JSON Schema | Knowledge model canónico con JSON Schema | `CONFIRMADO` | Es el producto y permite testear, exportar y migrar. | Requiere gobernanza y migraciones desde el día uno. |
| `DEC-07` | Persistencia del grafo | Neo4j, base relacional, memoria | Grafo en memoria + JSON | `CONFIRMADO` | Menos infraestructura y suficiente para V1. | No hay consultas Cypher ni persistencia distribuida. |
| `DEC-08` | IA en V1 | OpenAI, Azure, Ollama, ninguna | Ninguna | `CONFIRMADO`. | Reduce coste, superficie de ataque y variabilidad. | La capa LLM es V3 y opcional. |
| `DEC-09` | Interfaz | Solo CLI, solo web, ambas | CLI primero; dashboard mínimo si se confirma | `PROPUESTO` | El valor está en el análisis, no en la UI. | La UI no puede bloquear la entrega de V1. |
| `DEC-10` | Distribución | Source, wheel, Docker, binario | Wheel precompilado + Docker opcional | `CONFIRMADO`. | Instalación reproducible y menor fricción. | Hay que probar instalación limpia en Windows y Linux. |
| `DEC-11` | Límites | Sin límite, 1.000, 5.000, 10.000 | 5.000 archivos y 2 minutos | `CONFIRMADO`. | Presupuesto manejable y honesto. | Se rechazan repos mayores con error claro. |
| `DEC-12` | Confidence | Media, MIN, suma ponderada, inventada | MIN con reglas explícitas | `CONFIRMADO`. | Un artefacto es tan fiable como su componente menos fiable. | Se necesita breakdown y tests de reproducibilidad. |
| `DEC-13` | Fingerprints | Hash de bytes, hash de AST, canónico | SHA-256 sobre JSON canónico jerárquico | `CONFIRMADO`. | Estabilidad y comparabilidad. | Hay que definir floats, orden y timestamps. |
| `DEC-14` | Versionado | Sin migraciones, migraciones manuales, automáticas | `schema_version` + migradores automáticos | `CONFIRMADO`. | El modelo sobrevivirá a cambios. | Cada cambio relevante requiere migrador y test. |
| `DEC-15` | Multi-repo | Inferencia, manifest, ninguno | Manifest explícito; nunca inferir | `PROPUESTO` y fuera de V1. | Evita relaciones especulativas. | Se implementará en V3 si se mantiene la decisión. |
| `DEC-16` | Generación de tests | Dentro de APKG V1, producto separado, no hacerlo | Producto separado, V4 | `CONFIRMADO` como separación; V4 es propuesta. | No contamina V1 y reutiliza el grafo. | Requiere un proyecto o módulo independiente. |
| `DEC-17` | PDF | Salida V1, impresión del navegador, futuro | `PENDIENTE DE VERIFICAR` | `PENDIENTE`. | El usuario lo menciona, pero el prompt V1 no lo exige. | No se debe prometer PDF hasta aclararlo. |
| `DEC-18` | Herramienta privada | Copiar código, copiar ideas, ignorar | Copiar ideas arquitectónicas, no código | `CONFIRMADO` como enfoque. | Evita propiedad intelectual y mantiene identidad. | Requiere análisis comparativo, hoy bloqueado. |

### 16.2 Decisiones abiertas que el ejecutor no debe resolver por su cuenta

| ID | Pregunta | Por qué importa | Estado |
|---|---|---|---|
| `OPEN-01` | ¿El PDF es un entregable obligatorio de APKG V1 o solo del documento de guía? | Cambia el alcance del exporter y de la UI. | `PENDIENTE DE VERIFICAR` |
| `OPEN-02` | ¿La UI web es obligatoria en V1 o basta CLI? | Afecta a API, React, pruebas visuales y tiempo. | `PENDIENTE DE VERIFICAR` |
| `OPEN-03` | ¿La entrada ZIP/Git forma parte de V1? | El usuario habló de carpeta, ZIP y Git en distintos momentos. | `CONTRADICTORIO`; V1 se interpreta como carpeta local. |
| `OPEN-04` | ¿Qué herramienta privada se está comparando? | Sin nombre ni contenido no hay análisis posible. | `NO DETERMINABLE` |
| `OPEN-05` | ¿Se permite algún LLM local opcional en V1? | El prompt dice “no LLM”; no debe relativizarse. | `DESCARTADO` para V1. |
| `OPEN-06` | ¿Qué métricas concretas demostrarán el objetivo profesional? | Sin métricas no se puede acreditar impacto. | `PENDIENTE DE VERIFICAR` |
| `OPEN-07` | ¿El repositorio actual es la línea base o se reimplementa V1? | El repo ya está muy avanzado y no coincide exactamente con el V1 del chat. | `PENDIENTE DE VERIFICAR`; detalle en `OPEN-08`, no se resuelve por separado. |
| `OPEN-08` | ¿Cuál de las tres hipótesis de línea base se adopta: H1 repo = V1, H2 repo = V2+ y V1 es un perfil, H3 re-scope de V1 a la realidad del repo? | Cambia todo el plan: alcance, requisitos, gates, esfuerzo y qué se conserva del repo. | `PENDIENTE DE VERIFICAR`; bloquea la ejecución de `TASK-001`, `TASK-032` y `TASK-034`–`TASK-040`. |
| `OPEN-09` | ¿La llamada real a OpenAI del repo es una función aceptada, una deuda a retirar o una capacidad de V3 que debe quedar aislada y apagada por defecto? | Contradice `DEC-08` y `REQ-TEC-011`; no se puede declarar V1 sin resolverlo. | `CONTRADICTORIO`; requiere decisión del propietario. |

---

## 17. Contradicciones, cambios y decisiones obsoletas

### 17.1 Tabla de contradicciones

| ID | Contradicción | Evidencia | Resolución | Estado final |
|---|---|---|---|---|
| `C-01` | tree-sitter solo vs tree-sitter + JavaParser | MSG 42/67 recomiendan híbrido; MSG 80 ordena tree-sitter únicamente. | Prevalece la decisión posterior del usuario. | `RESUELTO`: tree-sitter only en V1. |
| `C-02` | Pipeline async vs síncrono | MSG 21/42 consideran jobs; MSG 80 congela síncrono. | Prevalece MSG 80. | `RESUELTO`: sync en V1, hooks para V2. |
| `C-03` | Multilenguaje en V1 vs Java only | MSG 19/67 mencionan multi-language; MSG 80 lo prohíbe. | Prevalece MSG 80. | `RESUELTO`: Java only. |
| `C-04` | LLM/OpenAI en la arquitectura vs “no LLM en V1” | MSG 10/19/67; MSG 80. | Prevalece MSG 80. | `RESUELTO`: sin LLM en V1. |
| `C-05` | React pronto vs CLI primero | MSG 19/67 incluyen React; MSG 42/70 recomiendan CLI y UI mínima. | Se adopta CLI como principal y UI mínima condicional. | `RESUELTO` como propuesta, no como requisito cerrado. |
| `C-06` | UI avanzada vs dashboard mínimo | MSG 67 incluye dashboard; MSG 223 excluye UI avanzada. | No hay contradicción real: dashboard mínimo sí, UI avanzada no. | `RESUELTO`: mínimo, read-only. |
| `C-07` | Generación de tests en APKG vs producto separado | MSG 11–13 y MSG 67 la mezclan; MSG 80 la pone en V4. | Producto separado, V4. | `RESUELTO`: fuera de V1. |
| `C-08` | “Genera PDF” vs fallo de herramienta | MSG 22/26/43/75/232 piden o afirman PDF; MSG 52/57/63/79 muestran fallos. | No se puede verificar el archivo final. | `CONTRADICTORIO` en evidencia, resuelto como `NO DETERMINABLE`. |
| `C-09` | Adjunto de la herramienta privada vs asistente pide documentación | MSG 233 adjunta TXT; MSG 245 pide nombre/PDF/capturas. | El asistente no analizó el adjunto o no lo consideró suficiente. | `CONTRADICTORIO`; el contenido es `PENDIENTE`. |
| `C-10` | Canvas “documento creado” vs contenido inaccesible | MSG 73/75/226/228/230/232. | No hay texto recuperable. | `NO DETERMINABLE`. |
| `C-11` | TXT literal vs resumen estructurado | MSG 27 pide TXT; MSG 30 rechaza el literal; MSG 29/31 generan un resumen. | Se genera un resumen, no una transcripción literal. | `RESUELTO`, aunque el usuario no validó el archivo. |
| `C-12` | Documento único vs fases | MSG 22/71 piden “todo”; MSG 80 divide en sprints. | El plan usa fases, y el documento debe ser acumulativo. | `RESUELTO` por estructura de plan. |
| `C-13` | 2 minutos vs 5.000 archivos | MSG 80 fija ambos; no hay benchmark en el chat. | Es un objetivo de rendimiento, no una medición. | `PENDIENTE DE VERIFICAR`. |
| `C-14` | “El producto no es GPT” vs provider abstraction futura | MSG 67/70 y MSG 80. | La abstracción es para V3, no para V1. | `RESUELTO` por alcance. |
| `C-15` | “Herramienta privada” vs pedir que se la envíen | MSG 233/245. | El asistente no tenía acceso útil al contenido. | `NO DETERMINABLE`. |
| `C-16` | “Ningún LLM en V1” vs llamada real a OpenAI en el repo | MSG 80 exige V1 sin LLM; `apkg/workspace/ai.py` y `apkg/server/routes/ai.py` leen un token y llaman a `https://api.openai.com/v1/chat/completions` con `gpt-4o-mini`. | No hay corrección posterior del usuario en el chat. El repo contradice el alcance congelado. | `CONTRADICTORIO`; requiere decisión del propietario (¿V1 obsoleto o función a retirar/aislar?). |
| `C-17` | “Java only, síncrono, sin PDF/UI obligatorios” vs repo multilenguaje, worker, PDF y dashboard | MSG 80; repo con `LanguageRegistry`, `PythonParser`, `worker/job_queue.py`, exportadores PDF y `dashboard-ui/`. | El repo evolucionó más allá del V1 del chat, pero no hay ADR que lo declare. | `CONTRADICTORIO`; el repo es, de hecho, una línea V2+ o un prototipo ampliado. |
| `C-18` | JSON Schema formal vs esquema embebido | MSG 80 exige `schema/` y JSON Schema completo; el repo no tiene `schema/` y declara un esquema mínimo en `apkg/model/model_builder.py`. | El contrato existe de forma parcial, pero no como artefacto versionado y validable independientemente. | `PENDIENTE DE VERIFICAR`; gap de arquitectura, no solo de documentación. |

### 17.2 Decisiones obsoletas que no deben resucitarse en V1

- Añadir JavaParser “porque tree-sitter no basta”.
- Introducir workers, colas o Celery “porque suena enterprise”.
- Añadir RAG “porque es diferencial”.
- Analizar Node/Python “porque el detector ya lo detecta”.
- Generar tests “porque el grafo ya existe”.
- Usar Neo4j “porque el modelo es un grafo”.
- Añadir una UI compleja antes de estabilizar el parser.
- Añadir LLM para “mejorar la redacción” en V1.
- Inferir relaciones multi-repo sin manifest.
- Presentar el PDF/canvas como entregable verificado.

### 17.3 Cambios que sí deben sobrevivir

- El knowledge model como núcleo.
- La separación entre capa determinista y capa IA futura.
- La trazabilidad y el confidence.
- Los golden tests.
- La instalación simple.
- La degradación elegante.
- El análisis local-first.
- La documentación orientada a onboarding.

---

## 18. Inventario de tareas

### 18.1 Criterios de prioridad

- **P0:** bloquea la arquitectura o la release.
- **P1:** necesaria para V1.
- **P2:** mejora V1, puede posponerse si el gate de tiempo aprieta.
- **V2/V3/V4:** explícitamente fuera de V1.
- **BLOQUEADA:** requiere información o acceso inexistente.

### 18.2 Las 40 tareas

| ID | Tarea | Fase | Prioridad | Depende de | Requisitos principales | Estado real |
|---|---|---|---|---|---|---|
| `TASK-001` | Congelar alcance, ADR y non-goals | Fase 0 | P0 | — | ROAD-001, ROAD-005, NF-001, TEC-010, TEC-011 | No ejecutada en el chat; el prompt la exige. |
| `TASK-002` | Definir patrones soportados, trust levels y parse states | Fase 0 | P0 | TASK-001 | KM-009, KM-010, TEC-015, NF-001 | Parcialmente descrita; no formalizada. |
| `TASK-003` | Crear repos de referencia y salidas ideales | Fase 0 | P0 | TASK-001, TASK-002 | CAL-001, CAL-002 | Propuesta; no hay repos verificados en el chat. |
| `TASK-004` | Especificar JSON Schema del knowledge model v1.0 | Fase 1 | P0 | TASK-001, TASK-002, TASK-003 | KM-001, KM-002, KM-003 | Descripción conceptual; schema completo no visible. |
| `TASK-005` | Implementar validación, migraciones y estabilidad | Fase 1 | P0 | TASK-004 | KM-003, KM-004, KM-011, KM-012, OPS-004 | No verificable en el chat. |
| `TASK-006` | Implementar scanner, `.apkgignore` y límites | Fase 1 | P0 | TASK-001, TASK-003 | FUN-001, FUN-002, NF-002 | No verificable en el chat. |
| `TASK-007` | Implementar detección de lenguaje, build, framework e infraestructura | Fase 1 | P0 | TASK-006 | FUN-003, FUN-017, NF-001 | No verificable en el chat. |
| `TASK-008` | Implementar parser tree-sitter Java y extracción de clases | Fase 2 | P0 | TASK-006, TASK-007 | FUN-004, TEC-001, TEC-002 | No verificable en el chat. |
| `TASK-009` | Implementar analizadores de endpoints, rutas, DTOs y dependencias | Fase 2 | P0 | TASK-008 | FUN-005, FUN-006, FUN-007, FUN-018 | No verificable en el chat. |
| `TASK-010` | Implementar confidence y procedencia | Fase 2 | P0 | TASK-004, TASK-009 | FUN-014, FUN-015, KM-007, KM-008, KM-009 | Reglas descritas; implementación no visible. |
| `TASK-011` | Implementar JSON canónico y fingerprints jerárquicos | Fase 2 | P0 | TASK-004, TASK-005, TASK-010 | NF-006, KM-005, KM-006 | Decisión clara; no verificable. |
| `TASK-012` | Implementar grafo de conocimiento y relaciones | Fase 2 | P0 | TASK-004, TASK-009 | FUN-009, TEC-009 | Propuesta; no verificable. |
| `TASK-013` | Implementar orquestador síncrono, presupuesto y timeouts | Fase 2 | P0 | TASK-006–TASK-009, TASK-012 | NF-003, NF-005, TEC-007, TEC-008, TEC-014 | No verificable en el chat. |
| `TASK-014` | Implementar modelo de errores, parse states e informe de análisis | Fase 2 | P0 | TASK-008, TASK-009, TASK-013 | FUN-013, NF-007, KM-010, UX-004 | Recomendado; no verificado. |
| `TASK-015` | Implementar exporter Markdown y onboarding | Fase 3 | P0 | TASK-004, TASK-009, TASK-010, TASK-012 | FUN-010, FUN-012, UX-005 | No verificable. |
| `TASK-016` | Implementar diagramas Mermaid por capas con límites | Fase 3 | P1 | TASK-012, TASK-015 | FUN-011, TEC-013 | No verificable. |
| `TASK-017` | Implementar exporter JSON y CLI | Fase 3 | P0 | TASK-004, TASK-010, TASK-011, TASK-012, TASK-014 | FUN-012, TEC-005, UX-001 | No verificable. |
| `TASK-018` | Implementar API local y dashboard mínimo | Fase 3 | P2 | TASK-015, TASK-016, TASK-017 | TEC-004, TEC-006, UX-002, UX-003 | Condicional; el usuario no cerró la UI. |
| `TASK-019` | Crear benchmarks de rendimiento y memoria | Fase 4 | P0 | TASK-013, TASK-014, TASK-017 | NF-003, NF-009, NF-010, CAL-005 | No verificable. |
| `TASK-020` | Crear golden tests, determinismo y pruebas de error | Fase 4 | P0 | TASK-003, TASK-015, TASK-016, TASK-017 | CAL-001–CAL-004, CAL-006, CAL-007, NF-006, NF-007 | No verificable. |
| `TASK-021` | Empaquetar wheel, Docker e instalación limpia | Fase 5 | P0 | TASK-017, TASK-020 | NF-008, TEC-002, TEC-003, OPS-002, OPS-003 | No verificable. |
| `TASK-022` | Implementar observabilidad | Fase 4 | P1 | TASK-013, TASK-014 | OPS-001 | No verificable. |
| `TASK-023` | Implementar seguridad, privacidad y redacción | Fase 4 | P0 | TASK-006, TASK-014, TASK-017 | SEC-001, SEC-002, SEC-003, SEC-008, NF-011, TEC-012 | Reglas claras; no verificable. |
| `TASK-024` | Preparar release V1, documentación, DoD y demo | Fase 5 | P0 | TASK-018–TASK-023 | NF-012, CAL-008, OPS-005, ROAD-001, ROAD-006 | No verificable. |
| `TASK-025` | Implementar export PDF si se confirma | Fase 3/5 | P2 | TASK-015, TASK-016, TASK-018 | FUN-016, UX-006 | `PENDIENTE DE VERIFICAR`; no asumir. |
| `TASK-026` | V2: multilingüismo, eventos y async | V2 | Futuro | TASK-024 | FUN-008, ROAD-002 | No iniciado; fuera de V1. |
| `TASK-027` | V3: LLM, provider abstraction y defensa de prompt injection | V3 | Futuro | TASK-024 | SEC-004–SEC-007, ROAD-003 | No iniciado; fuera de V1. |
| `TASK-028` | V3: multi-repo por manifest y domain intelligence | V3 | Futuro | TASK-024, TASK-027 | ROAD-003, DEC-15 | No iniciado; fuera de V1. |
| `TASK-029` | V4: generador de tests separado | V4 | Futuro | TASK-024 | ROAD-004 | No iniciado; producto separado. |
| `TASK-030` | V4: rules engine y governance arquitectónica | V4 | Futuro | TASK-024, TASK-028 | ROAD-004 | No iniciado; fuera de V1. |
| `TASK-031` | Analizar la herramienta privada sin copiar código | Investigación | P2 | Acceso a TOOL-002 | TOOL-001–TOOL-004 | `BLOQUEADA`: falta contenido útil. |
| `TASK-032` | Cerrar gaps del repositorio actual antes de producción | Hardening | P1 | TASK-024 | OPS-005, ROAD-006 | Parcialmente verificada; condiciones abiertas. |
| `TASK-033` | Convertir objetivos de carrera en métricas y evidencia | Negocio | P1 | — | CAR-001–CAR-006, ROAD-006 | No ejecutada. |
| `TASK-034` | Definir política de datos, retención y telemetría | Fase 4 | P1 | TASK-017, TASK-023 | NF-011, SEC-001, SEC-003, KM-012 | **Derivada.** No solicitada explícitamente; no ejecutada. |
| `TASK-035` | Soportar repositorios Java multi-módulo | Fase 2 | P1 | TASK-006, TASK-007, TASK-009 | FUN-001, FUN-003, FUN-009, TEC-007 | **Derivada.** No ejecutada. |
| `TASK-036` | Asegurar accesibilidad y legibilidad de las salidas | Fase 3 | P2 | TASK-015, TASK-016, TASK-018 | UX-002, UX-003, UX-005 | **Derivada y condicional** a `OPEN-02`. |
| `TASK-037` | Declarar licencia, SBOM y cadena de suministro | Fase 5 | P1 | TASK-021, TASK-024 | TEC-002, OPS-002, NF-008 | **Derivada.** No ejecutada; `Q-09` abierta. |
| `TASK-038` | Implementar caché incremental con invalidación verificable | Fase 4 | P2 | TASK-011, TASK-013, TASK-014 | TEC-014, NF-003, NF-006 | **Derivada.** Opcional en V1; no ejecutada. |
| `TASK-039` | Ejecutar un piloto real con repositorio y usuario | Fase 5 | P1 | TASK-020, TASK-021, TASK-023, TASK-024 | CAL-001, CAL-005, ROAD-006, UX-005 | **Derivada.** No ejecutada. |
| `TASK-040` | Implementar `apkg doctor` y autodiagnóstico de entorno | Fase 5 | P1 | TASK-021, TASK-023 | NF-008, OPS-005, UX-004, CAL-006 | **Derivada.** No ejecutada. |

---

## 19. Grafo de dependencias

### 19.1 Grafo principal

```mermaid
flowchart TD
    T001[TASK-001<br/>Alcance y ADR]
    T002[TASK-002<br/>Patrones y estados]
    T003[TASK-003<br/>Repos de referencia]
    T004[TASK-004<br/>JSON Schema KM]
    T005[TASK-005<br/>Migraciones]
    T006[TASK-006<br/>Scanner]
    T007[TASK-007<br/>Detección]
    T008[TASK-008<br/>Parser tree-sitter]
    T009[TASK-009<br/>Analizadores Spring]
    T010[TASK-010<br/>Confidence y procedencia]
    T011[TASK-011<br/>Canonical y fingerprints]
    T012[TASK-012<br/>Grafo]
    T013[TASK-013<br/>Orquestador sync]
    T014[TASK-014<br/>Errores e informe]
    T015[TASK-015<br/>Markdown]
    T016[TASK-016<br/>Mermaid]
    T017[TASK-017<br/>JSON y CLI]
    T018[TASK-018<br/>API y dashboard]
    T019[TASK-019<br/>Benchmarks]
    T020[TASK-020<br/>Golden tests]
    T021[TASK-021<br/>Packaging]
    T022[TASK-022<br/>Observabilidad]
    T023[TASK-023<br/>Seguridad]
    T024[TASK-024<br/>Release V1]
    T025[TASK-025<br/>PDF condicional]
    T026[TASK-026<br/>V2]
    T027[TASK-027<br/>V3 LLM]
    T028[TASK-028<br/>V3 multi-repo]
    T029[TASK-029<br/>V4 tests]
    T030[TASK-030<br/>V4 governance]
    T031[TASK-031<br/>Herramienta privada]
    T032[TASK-032<br/>Hardening repo]
    T033[TASK-033<br/>KPIs carrera]
    T034[TASK-034<br/>Política de datos]
    T035[TASK-035<br/>Multi-módulo]
    T036[TASK-036<br/>Accesibilidad]
    T037[TASK-037<br/>Licencia y SBOM]
    T038[TASK-038<br/>Caché]
    T039[TASK-039<br/>Piloto real]
    T040[TASK-040<br/>Doctor]

    T001 --> T002
    T001 --> T003
    T001 --> T033
    T002 --> T003
    T002 --> T004
    T003 --> T004
    T004 --> T005
    T004 --> T010
    T004 --> T011
    T004 --> T012
    T003 --> T006
    T006 --> T007
    T006 --> T008
    T007 --> T008
    T008 --> T009
    T009 --> T010
    T009 --> T012
    T005 --> T011
    T010 --> T011
    T010 --> T015
    T011 --> T017
    T012 --> T013
    T009 --> T013
    T013 --> T014
    T014 --> T017
    T014 --> T019
    T012 --> T016
    T015 --> T016
    T015 --> T017
    T016 --> T018
    T017 --> T018
    T017 --> T021
    T013 --> T019
    T017 --> T019
    T013 --> T022
    T014 --> T022
    T006 --> T023
    T014 --> T023
    T017 --> T023
    T018 --> T024
    T019 --> T024
    T020 --> T021
    T021 --> T024
    T022 --> T024
    T023 --> T024
    T024 --> T025
    T024 --> T026
    T024 --> T027
    T024 --> T032
    T027 --> T028
    T024 --> T029
    T028 --> T030
    T031 -.-> T028
    T033 -.-> T024
    T004 --> T015
    T009 --> T015
    T012 --> T015
    T004 --> T017
    T010 --> T017
    T012 --> T017
    T003 --> T020
    T015 --> T020
    T016 --> T020
    T017 --> T020
    T015 --> T025
    T016 --> T025
    T018 --> T025
    T017 --> T034
    T023 --> T034
    T006 --> T035
    T007 --> T035
    T009 --> T035
    T015 --> T036
    T016 --> T036
    T018 --> T036
    T021 --> T037
    T024 --> T037
    T011 --> T038
    T013 --> T038
    T014 --> T038
    T020 --> T039
    T021 --> T039
    T023 --> T039
    T024 --> T039
    T021 --> T040
    T023 --> T040
    T035 --> T039
    T034 --> T039
```

### 19.2 Lectura del grafo

- **Camino de contrato:** TASK-001 → 002 → 004 → 005 → 011 → 017 → 020 → 021 → 024.
- **Camino de parsing:** TASK-003 → 006 → 007 → 008 → 009 → 010 → 015/017.
- **Convergencia de release:** TASK-010 + 011 + 014 → 017 → 020 → 021 → 024.
- **No se puede saltar el schema:** implementar exporters antes del knowledge model produce contratos inestables.
- **No se puede saltar el parser:** la UI y los diagramas sin parsing son maquetas.
- **La seguridad no es una fase final:** `TASK-023` depende de scanner y errores, y condiciona la release.
- **La validación visual no sustituye la validación de datos:** `TASK-018` es P2.
- **Las tareas V2–V4 no deben iniciarse hasta el gate de V1**, salvo investigación aislada como `TASK-031`.
- **TASK-032 y TASK-033 pueden ejecutarse en paralelo**, pero no deben redefinir el alcance de V1.
- **Carril derivado:** `TASK-034`–`TASK-040` no son peticiones literales del chat. Se añaden porque cubren riesgos reales de V1 y deben ejecutarse dentro de los gates, no como una fase infinita al final.
- **`TASK-035` (multi-módulo) condiciona la calidad del grafo:** un repo Java real suele tener varios módulos; sin IDs de módulo, el grafo mezcla artefactos homónimos.
- **`TASK-039` (piloto) no sustituye a los golden tests:** el piloto valida utilidad y fricción; los goldens validan corrección reproducible.
- **`TASK-036` (accesibilidad) es condicional:** la parte documental puede ejecutarse siempre; la parte de dashboard depende de `OPEN-02`.

### 19.3 Dependencias prohibidas

No se permite:

- Empezar por la UI.
- Empezar por el LLM.
- Empezar por los diagramas.
- Empezar por el generador de tests.
- Empezar por la integración multi-repo.
- Declarar V1 terminado sin benchmarks, migraciones y golden tests.

---

## 20. Tarjetas de tareas

> **Uso:** cada tarjeta es ejecutable por otra IA. Los 16 apartados son obligatorios. Si falta información para uno de ellos, el ejecutor debe marcarlo como `PENDIENTE DE VERIFICAR` y detenerse, no inventar el contrato.

### TASK-001 — Congelar alcance, ADR y non-goals

1. **Objetivo:** convertir las decisiones del chat en una fuente de verdad normativa y bloqueante para V1.
2. **Problema actual:** el chat mezcla propuestas tempranas con decisiones posteriores; sin un registro, el ejecutor puede reintroducir JavaParser, async, LLM o multi-language.
3. **Contexto técnico:** MSG 80 contiene la congelación; MSG 223 añade ADR, non-goals, presupuestos y patrones. El repositorio actual puede estar por delante o por detrás de ese alcance.
4. **Requisitos:** `REQ-ROAD-001`, `REQ-ROAD-005`, `REQ-NF-001`, `REQ-TEC-010`, `REQ-TEC-011`.
5. **Análisis de solución:** crear ADRs pequeños, con fecha, estado, decisión, alternativas, consecuencias y enlaces a la evidencia; crear un `SCOPE_V1.md` con “incluye / no incluye / pendiente”; crear una tabla de precedencia.
6. **Plan paso a paso:** (1) leer MSG 80 y MSG 223; (2) listar decisiones; (3) escribir ADR-001 a ADR-006; (4) escribir non-goals; (5) asignar estado a cada decisión; (6) revisar que ninguna dependencia prohibida esté en V1; (7) publicar el índice.
7. **Contratos:** `docs/adr/ADR-001-scope-v1.md`, `ADR-002-tree-sitter-only.md`, `ADR-003-sync-pipeline.md`, `ADR-004-no-llm-v1.md`, `ADR-005-ui-scope.md`, `ADR-006-pdf-scope.md`; `docs/SCOPE_V1.md`; `docs/DECISIONS.md`.
8. **Casos límite:** decisión ambigua sobre PDF/UI; usuario que pide una excepción; repo actual con features fuera de V1; dos fuentes contradictorias; requisito sin evidencia.
9. **Tests:** verificación documental de que cada decisión tiene estado y fuente; enlace a MSG; comprobación de que las dependencias del `pyproject.toml` no incluyen LLM/Neo4j/JavaParser.
10. **Criterios de aceptación:** no hay decisión sin propietario; los non-goals son explícitos; la precedencia está escrita; el ejecutor puede saber qué NO hacer sin preguntar.
11. **Dependencias:** ninguna.
12. **Riesgos:** convertir una propuesta en decisión; congelar una ambigüedad; dejar el documento obsoleto; usar el repo actual para reescribir la historia.
13. **Estado real:** no ejecutada en el chat; el prompt la exige. En el repo actual hay que comprobar si existe un ADR equivalente. `PENDIENTE DE VERIFICAR`.
14. **Resultado esperado:** una carpeta `docs/adr/` y un `SCOPE_V1.md` que cualquier IA pueda leer antes de tocar código.
15. **Instrucciones al ejecutor:** empieza por aquí. No escribas código hasta que existan ADR-001 a ADR-006. Si el usuario no responde sobre PDF/UI, mantén `PENDIENTE` y no implementes.
16. **Checklist:** `- [ ]` ADR de alcance; `- [ ]` ADR de parser; `- [ ]` ADR de sync; `- [ ]` ADR de no-LLM; `- [ ]` ADR de UI; `- [ ]` ADR de PDF; `- [ ]` non-goals; `- [ ]` tabla de precedencia; `- [ ]` revisión final.

### TASK-002 — Definir patrones soportados, trust levels y parse states

1. **Objetivo:** fijar qué patrones Spring se soportan, qué confianza merece cada uno y cómo se representa un archivo no parseable.
2. **Problema actual:** “detectar Spring” es demasiado vago; sin patrones y estados, el parser produce resultados incomparables.
3. **Contexto técnico:** MSG 223 propone soportados/no soportados, trust levels y estados; MSG 80 exige errores explícitos y confidence determinista.
4. **Requisitos:** `REQ-KM-009`, `REQ-KM-010`, `REQ-TEC-015`, `REQ-NF-001`.
5. **Análisis de solución:** una tabla de patrones con evidencia, un enum de confianza y un enum de parsing; los patrones no soportados se registran como `UNSUPPORTED`, no como fallo genérico.
6. **Plan paso a paso:** (1) listar anotaciones y convenciones; (2) separar V1 de V2; (3) definir trust levels; (4) definir parse states; (5) definir códigos de error; (6) crear fixtures de ejemplo; (7) revisar con el parser.
7. **Contratos:** `docs/SUPPORTED_PATTERNS.md`, `docs/TRUST_LEVELS.md`, `docs/PARSE_STATES.md`, `docs/ERROR_CODES.md`; enums `TrustLevel` y `ParseState`.
8. **Casos límite:** Lombok, reflexión, proxies, anotaciones custom, controllers heredados, interfaces, Kotlin, Groovy, microservicios multi-módulo, código generado.
9. **Tests:** fixtures que produzcan `VERIFIED`, `STRONG_INFERENCE`, `WEAK_INFERENCE`, `UNKNOWN`; fixtures `UNPARSEABLE`, `IGNORED`, `UNSUPPORTED`.
10. **Criterios de aceptación:** cada patrón tiene nivel, regla y ejemplo; cada estado tiene definición y transición; no hay dos estados para el mismo caso.
11. **Dependencias:** `TASK-001`.
12. **Riesgos:** prometer más de lo que tree-sitter puede hacer; marcar como verificado algo inferido; confundir “no detectado” con “no existe”.
13. **Estado real:** parcialmente descrito en el chat; no formalizado. `PENDIENTE DE VERIFICAR`.
14. **Resultado esperado:** un contrato de soporte que permita al usuario entender los límites antes de analizar.
15. **Instrucciones al ejecutor:** no agregues patrones “por si acaso”; cada patrón debe tener test y evidencia. Si no encaja en V1, márcalo para V2.
16. **Checklist:** `- [ ]` patrón listado; `- [ ]` trust level; `- [ ]` parse state; `- [ ]` error code; `- [ ]` fixture; `- [ ]` prueba; `- [ ]` documentación de límites.

### TASK-003 — Crear repositorios de referencia y salidas ideales

1. **Objetivo:** disponer de entradas controladas y salidas esperadas para probar el pipeline sin depender de proyectos privados.
2. **Problema actual:** el chat habla de golden tests y repos de referencia, pero no hay evidencia de que existan.
3. **Contexto técnico:** MSG 223 propone `spring-small`, `spring-medium`, `spring-kafka` y `broken-project`; MSG 80 exige ejemplos y golden tests.
4. **Requisitos:** `REQ-CAL-001`, `REQ-CAL-002`.
5. **Análisis de solución:** repos sintéticos mínimos, con anotaciones reales, rutas, dependencias, un caso Kafka y un caso roto; salidas ideales escritas a mano antes de programar.
6. **Plan paso a paso:** (1) crear los cuatro proyectos; (2) documentar qué debe detectar cada uno; (3) escribir `model.json` ideal; (4) escribir `architecture.md` y `diagram.mmd` ideales; (5) crear tests de comparación; (6) congelar como golden.
7. **Contratos:** `examples/spring-small/`, `examples/spring-medium/`, `examples/spring-kafka/`, `examples/broken-project/`; `tests/golden/<caso>/expected/`.
8. **Casos límite:** proyecto vacío; archivo corrupto; encoding no UTF-8; dependencia externa sin código; clase sin anotaciones; múltiples módulos Maven; symlinks.
9. **Tests:** cada ejemplo se analiza y se compara con el golden; el proyecto roto debe producir errores explícitos, no crash.
10. **Criterios de aceptación:** los cuatro casos existen; las salidas ideales están versionadas; el pipeline puede ejecutarlos en CI; el caso roto demuestra degradación elegante.
11. **Dependencias:** `TASK-001`, `TASK-002`.
12. **Riesgos:** usar ejemplos demasiado triviales; golden escrito después del código y contaminado; ejemplos con secretos; dependencia de una versión local.
13. **Estado real:** propuesto, no verificado. `PENDIENTE DE VERIFICAR`.
14. **Resultado esperado:** una base de pruebas reproducible y una definición tangible de “buena salida”.
15. **Instrucciones al ejecutor:** escribe primero los outputs ideales, a mano. No generes el golden con el propio parser antes de validarlo.
16. **Checklist:** `- [ ]` spring-small; `- [ ]` spring-medium; `- [ ]` spring-kafka; `- [ ]` broken-project; `- [ ]` model ideal; `- [ ]` markdown ideal; `- [ ]` mermaid ideal; `- [ ]` test de comparación.

### TASK-004 — Especificar el JSON Schema del knowledge model v1.0

1. **Objetivo:** definir el contrato de datos que todos los módulos comparten y que se exporta como producto.
2. **Problema actual:** el chat describe entidades en prosa, pero no muestra un schema completo y validable.
3. **Contexto técnico:** MSG 80 exige JSON Schema, definiciones de Controller, Service, Repository, DTO, Endpoint, fingerprints, confidence, errores y migraciones.
4. **Requisitos:** `REQ-KM-001`, `REQ-KM-002`, `REQ-KM-003`.
5. **Análisis de solución:** schema con `$id`, `$schema`, `schema_version`, `project`, `entities`, `relationships`, `diagnostics`, `fingerprints`; usar `$defs`; prohibir campos IA; hacer obligatorios los campos de procedencia.
6. **Plan paso a paso:** (1) enumerar entidades y campos; (2) definir tipos y enums; (3) escribir el schema; (4) crear ejemplos válidos e inválidos; (5) validar con `jsonschema`; (6) congelar v1.0; (7) documentar cambios.
7. **Contratos:** `schema/knowledge_model.v1.schema.json`; `schema/examples/valid-minimal.json`; `schema/examples/invalid-*.json`; `docs/KNOWLEDGE_MODEL.md`.
8. **Casos límite:** campos opcionales; valores desconocidos; entidades sin líneas; múltiples fuentes; relaciones huérfanas; floats; fechas; unicode.
9. **Tests:** validación positiva; validación negativa por campo; schema contra ejemplos; compatibilidad con `schema_version`.
10. **Criterios de aceptación:** el schema valida el modelo ideal; rechaza un endpoint sin fuente; documenta todos los campos; no contiene datos de IA.
11. **Dependencias:** `TASK-001`, `TASK-002`, `TASK-003`.
12. **Riesgos:** schema demasiado grande; campos ambiguos; mezclar presentación con datos; olvidar migraciones; definir `confidence` como número mágico.
13. **Estado real:** conceptual en MSG 67/80; no hay schema completo visible. `PENDIENTE DE VERIFICAR`.
14. **Resultado esperado:** un contrato estable que permita generar exporters y tests sin adivinar.
15. **Instrucciones al ejecutor:** diseña el schema antes del parser. Si un campo no tiene fuente, no lo incluyas o márcalo como `unknown`.
16. **Checklist:** `- [ ]` `$id`; `- [ ]` `schema_version`; `- [ ]` entidades; `- [ ]` relaciones; `- [ ]` procedencia; `- [ ]` confidence; `- [ ]` errores; `- [ ]` fingerprints; `- [ ]` ejemplos válidos/inválidos; `- [ ]` documentación.

### TASK-005 — Implementar validación, migraciones y política de estabilidad

1. **Objetivo:** garantizar que un modelo antiguo se pueda cargar sin romper y que los cambios de schema sean controlados.
2. **Problema actual:** el chat identifica “versionado sin migraciones” como peligro crítico, pero no hay implementación.
3. **Contexto técnico:** MSG 80 exige `schema_version`, `load_model()` auto-migratorio, migradores por versión y tests de compatibilidad.
4. **Requisitos:** `REQ-KM-003`, `REQ-KM-004`, `REQ-KM-011`, `REQ-KM-012`, `REQ-OPS-004`.
5. **Análisis de solución:** registro de migradores `from_version -> to_version`; carga, detección de versión, migración secuencial, validación final; rechazo claro de versión futura desconocida.
6. **Plan paso a paso:** (1) definir versiones; (2) implementar `load_model`; (3) crear registro; (4) escribir migrador v1.0→v1.1; (5) probar idempotencia; (6) probar modelo corrupto; (7) documentar política.
7. **Contratos:** `apkg/model/loader.py`, `apkg/model/migrations/`, `docs/MODEL_STABILITY.md`; formato de versión `MAJOR.MINOR.PATCH`.
8. **Casos límite:** versión futura; versión sin migrador; archivo truncado; schema inválido; migrador que falla a mitad; migración repetida.
9. **Tests:** v1.0→actual; v1.1→actual; desconocida; corrupta; idempotencia; compatibilidad de campos.
10. **Criterios de aceptación:** nunca crash por versión antigua; error claro si no se puede migrar; el resultado se valida; la política PATCH/MINOR/MAJOR está escrita.
11. **Dependencias:** `TASK-004`.
12. **Riesgos:** migraciones no deterministas; pérdida de datos; migrador silencioso; tests que solo cubren el camino feliz.
13. **Estado real:** no verificable en el chat. `PENDIENTE DE VERIFICAR`.
14. **Resultado esperado:** carga robusta y evolución controlada del modelo.
15. **Instrucciones al ejecutor:** no escribas migradores “ad hoc” en el exporter; deben vivir en el módulo de modelo y tener tests propios.
16. **Checklist:** `- [ ]` loader; `- [ ]` registro; `- [ ]` migrador; `- [ ]` validación; `- [ ]` versión futura; `- [ ]` corrupción; `- [ ]` idempotencia; `- [ ]` documentación.

### TASK-006 — Implementar scanner, `.apkgignore` y límites

1. **Objetivo:** recorrer el repositorio de forma determinista, excluir ruido y detenerse antes de superar los límites.
2. **Problema actual:** sin scanner controlado, el parser se expone a `node_modules`, binarios, generated y repos gigantes.
3. **Contexto técnico:** MSG 16/80 piden detectar estructura y excluir basura; el límite es 5.000 archivos.
4. **Requisitos:** `REQ-FUN-001`, `REQ-FUN-002`, `REQ-NF-002`.
5. **Análisis de solución:** recorrido con `os.scandir`, orden lexicográfico, patrones `.apkgignore` al estilo gitignore, límite configurable, lista de ignorados y motivo.
6. **Plan paso a paso:** (1) definir contrato de archivo; (2) implementar walk; (3) cargar ignore; (4) aplicar límites; (5) registrar decisiones; (6) probar symlinks y permisos; (7) medir 5.000 archivos.
7. **Contratos:** `apkg/scanner/`, `ScanResult`, `ScannedFile`, `.apkgignore`; variables `APKG_MAX_FILES`, `APKG_MAX_FILE_BYTES`.
8. **Casos límite:** symlink loop; archivo sin permisos; binario; extensión mayúscula; ruta larga en Windows; archivo vacío; `.git`; `target`.
9. **Tests:** fixture de árbol; ignore; límite exacto; límite superado; symlink; permisos; orden determinista.
10. **Criterios de aceptación:** mismo árbol produce mismo orden; no se cuelga en symlinks; al superar 5.000 falla con código claro; cada exclusión tiene motivo.
11. **Dependencias:** `TASK-001`, `TASK-003`.
12. **Riesgos:** seguir symlinks; ignorar código real; recorrer binarios; medir mal el límite; rutas Windows.
13. **Estado real:** no verificable en el chat. `PENDIENTE DE VERIFICAR`.
14. **Resultado esperado:** entrada limpia y acotada para el parser.
15. **Instrucciones al ejecutor:** no uses `Path.rglob("*")` sin control; implementa un walk con poda y presupuesto.
16. **Checklist:** `- [ ]` walk; `- [ ]` ignore; `- [ ]` defaults; `- [ ]` límite; `- [ ]` motivos; `- [ ]` orden; `- [ ]` tests; `- [ ]` benchmark.

### TASK-007 — Implementar detección de lenguaje, build, framework e infraestructura

1. **Objetivo:** saber qué se está analizando y qué artefactos de construcción/despliegue existen antes de parsear.
2. **Problema actual:** el chat afirma que detectar “cómo se crea la aplicación” es crítico, pero no hay detectores concretos.
3. **Contexto técnico:** MSG 16/19 piden Maven/Gradle, Node, Python, .NET, Docker, Helm, Kubernetes, CI; V1 solo Java.
4. **Requisitos:** `REQ-FUN-003`, `REQ-FUN-017`, `REQ-NF-001`.
5. **Análisis de solución:** detectores por archivo marcador (`pom.xml`, `build.gradle`, `Dockerfile`, `Chart.yaml`, workflows); cada detección con evidencia y confianza; no ejecutar build.
6. **Plan paso a paso:** (1) listar marcadores; (2) implementar detector Java; (3) implementar build; (4) implementar infraestructura; (5) definir resultado; (6) probar multi-módulo; (7) documentar no soportados.
7. **Contratos:** `apkg/detectors/`, `DetectionResult`, `BuildInfo`, `InfraInfo`; `docs/DETECTORS.md`.
8. **Casos límite:** `pom.xml` padre; wrapper de Maven; Gradle Kotlin DSL; múltiples `Dockerfile`; Helm chart; workflows reutilizables; falsos positivos.
9. **Tests:** fixtures por marcador; multi-módulo; ausencia; conflicto; evidencia correcta.
10. **Criterios de aceptación:** V1 identifica Java/Spring/Maven/Gradle; cada detección tiene archivo; no se ejecuta nada; los no soportados se marcan.
11. **Dependencias:** `TASK-006`.
12. **Riesgos:** confundir dependencia declarada con uso real; detectar Node en `node_modules`; sobredetectar infraestructura.
13. **Estado real:** no verificable. `PENDIENTE`.
14. **Resultado esperado:** contexto de proyecto fiable y acotado.
15. **Instrucciones al ejecutor:** detection no es parsing; no infieras frameworks por una palabra en un README.
16. **Checklist:** `- [ ]` Java; `- [ ]` Maven; `- [ ]` Gradle; `- [ ]` Spring; `- [ ]` Docker; `- [ ]` Helm; `- [ ]` CI; `- [ ]` evidencia; `- [ ]` tests.

### TASK-008 — Implementar parser tree-sitter Java y extracción de clases

1. **Objetivo:** obtener una representación fiable de paquetes, imports, clases, anotaciones, métodos, campos y errores sintácticos.
2. **Problema actual:** el chat elige tree-sitter, pero no define consultas, límites ni tratamiento de código incompleto.
3. **Contexto técnico:** MSG 80 decide tree-sitter únicamente; MSG 223 recuerda que tree-sitter solo no da semántica completa.
4. **Requisitos:** `REQ-FUN-004`, `REQ-TEC-001`, `REQ-TEC-002`.
5. **Análisis de solución:** parser incremental opcional; queries para clase, método, anotación, campo; modelo intermedio; detectar `ERROR` nodes; no intentar resolver tipos.
6. **Plan paso a paso:** (1) integrar wheel; (2) cargar grammar; (3) escribir queries; (4) mapear a estructuras; (5) detectar errores; (6) probar syntax rara; (7) medir.
7. **Contratos:** `apkg/parser/java.py`, `JavaClass`, `JavaMethod`, `JavaAnnotation`, `ParseDiagnostic`; `tree-sitter-java` como dependencia.
8. **Casos límite:** archivo incompleto; records; sealed; genéricos; annotations complejas; comentarios; texto no UTF-8; clase sin package; múltiples clases por archivo.
9. **Tests:** fixtures de sintaxis; error node; clase vacía; anotaciones; métodos sobrecargados; golden de modelo.
10. **Criterios de aceptación:** no se cae con código incompleto; cada clase tiene archivo/línea; los `ERROR` nodes producen estado parcial; no se inventan tipos.
11. **Dependencias:** `TASK-006`, `TASK-007`.
12. **Riesgos:** confundir AST con semántica; queries frágiles; coste en archivos grandes; encoding; versiones de grammar.
13. **Estado real:** no verificable. `PENDIENTE`.
14. **Resultado esperado:** base estructural para todos los analyzers.
15. **Instrucciones al ejecutor:** fija la versión de `tree-sitter` y `tree-sitter-java`; no actualices sin golden test.
16. **Checklist:** `- [ ]` wheel; `- [ ]` grammar; `- [ ]` queries; `- [ ]` clases; `- [ ]` métodos; `- [ ]` anotaciones; `- [ ]` errores; `- [ ]` tests; `- [ ]` benchmark.

### TASK-009 — Implementar analizadores de endpoints, rutas, DTOs y dependencias

1. **Objetivo:** convertir el AST en un modelo semántico útil para documentación y diagramas.
2. **Problema actual:** el chat enumera endpoints y dependencias, pero no fija reglas de composición ni de evidencia.
3. **Contexto técnico:** MSG 80 incluye `RestController`, `RequestMapping`, `GetMapping`, `FeignClient`, `KafkaListener`, DTOs y JPA; V1 debe limitarse a lo soportado.
4. **Requisitos:** `REQ-FUN-005`, `REQ-FUN-006`, `REQ-FUN-007`, `REQ-FUN-018`.
5. **Análisis de solución:** reglas por anotación + convención; composición de prefijos; resolución de nombres simple; marcar `UNKNOWN` cuando falte tipo; no inferir seguridad.
6. **Plan paso a paso:** (1) definir reglas; (2) extraer mappings; (3) componer rutas; (4) extraer DTOs; (5) detectar dependencias; (6) detectar seguridad; (7) emitir evidencia.
7. **Contratos:** `Endpoint`, `RouteMapping`, `Dependency`, `DtoRef`, `SecurityHint`; `docs/ANALYZERS.md`.
8. **Casos límite:** `@RequestMapping` sin método; múltiples paths; path variables; controllers heredados; interfaces; `@FeignClient`; `@KafkaListener`; `@PreAuthorize`.
9. **Tests:** tabla de rutas; DTO anidado; dependencia duplicada; seguridad ausente; anotación no soportada.
10. **Criterios de aceptación:** rutas correctas en los fixtures; cada endpoint con evidencia; dependencia sin fuente no se emite; seguridad desconocida se marca, no se inventa.
11. **Dependencias:** `TASK-008`.
12. **Riesgos:** falsos positivos; confundir nombre de clase con tipo real; no soportar herencia; romper con anotaciones custom.
13. **Estado real:** no verificable. `PENDIENTE`.
14. **Resultado esperado:** modelo semántico suficiente para documentación y grafo.
15. **Instrucciones al ejecutor:** implementa una regla por vez con fixture; no metas heurísticas sin `confidence` y test.
16. **Checklist:** `- [ ]` mappings; `- [ ]` composición; `- [ ]` DTOs; `- [ ]` dependencias; `- [ ]` seguridad; `- [ ]` evidencia; `- [ ]` tests; `- [ ]` documentación.

### TASK-010 — Implementar confidence y procedencia

1. **Objetivo:** que cada dato diga de dónde sale y cuánto se puede confiar en él.
2. **Problema actual:** el chat exige confidence determinista y trazabilidad, pero no hay algoritmo implementado.
3. **Contexto técnico:** MSG 80 fija reglas (`annotation_detected=0.95`, `naming_convention=0.70`, `heuristic_strong=0.80`), MIN y breakdown.
4. **Requisitos:** `REQ-FUN-014`, `REQ-FUN-015`, `REQ-KM-007`, `REQ-KM-008`, `REQ-KM-009`.
5. **Análisis de solución:** cada detector devuelve `ConfidenceEvidence`; el agregador aplica MIN; el trust level se deriva de umbrales; se guarda el breakdown y la regla.
6. **Plan paso a paso:** (1) definir evidencias; (2) implementar agregador; (3) mapear trust level; (4) añadir procedencia; (5) escribir tests de reproducibilidad; (6) revisar scores con fixtures.
7. **Contratos:** `Confidence`, `ConfidenceEvidence`, `SourceRef`; JSON con `value`, `strategy`, `components`, `trust_level`, `source`.
8. **Casos límite:** dos reglas contradictorias; evidencia ausente; score 0.0; múltiples fuentes; heurística débil; redondeo.
9. **Tests:** mismo input/mismo score; MIN; breakdown; trust; endpoint inferido; entidad sin fuente.
10. **Criterios de aceptación:** no hay score aleatorio; el breakdown explica el valor; un artefacto sin fuente no es `VERIFIED`; los tests cubren todas las reglas.
11. **Dependencias:** `TASK-004`, `TASK-009`.
12. **Riesgos:** falsa precisión; scores inventados; agregación incorrecta; deriva por floats.
13. **Estado real:** reglas descritas; implementación no visible. `PENDIENTE`.
14. **Resultado esperado:** confianza explicable y auditable.
15. **Instrucciones al ejecutor:** no uses `random`, no uses medias ponderadas no documentadas; si falta evidencia, baja la confianza.
16. **Checklist:** `- [ ]` evidencias; `- [ ]` MIN; `- [ ]` trust; `- [ ]` breakdown; `- [ ]` procedencia; `- [ ]` tests; `- [ ]` documentación.

### TASK-011 — Implementar JSON canónico y fingerprints jerárquicos

1. **Objetivo:** obtener una identidad estable del análisis y permitir comparaciones futuras.
2. **Problema actual:** el chat exige fingerprints, pero no define canonicalización ni qué campos excluir.
3. **Contexto técnico:** MSG 80 exige SHA-256 sobre JSON canonicalizado, fingerprints de repo/entidades/endpoints/relaciones/eventos y tests de estabilidad.
4. **Requisitos:** `REQ-NF-006`, `REQ-KM-005`, `REQ-KM-006`.
5. **Análisis de solución:** ordenar claves; separadores fijos; UTF-8; floats normalizados; excluir timestamps, rutas absolutas y IDs aleatorios; hash por submodelo y hash raíz.
6. **Plan paso a paso:** (1) definir canonicalización; (2) implementar función; (3) definir hashes; (4) serializar; (5) comparar ejecuciones; (6) documentar exclusiones.
7. **Contratos:** `apkg/fingerprints/canonical.py`, `FingerprintSet`; `repo_hash`, `entities_hash`, `endpoints_hash`, `relations_hash`, `events_hash`.
8. **Casos límite:** unicode; floats `-0.0`/`0.0`; NaN; orden de listas; claves opcionales; rutas distintas con mismo contenido; timestamps.
9. **Tests:** vectores conocidos; dos ejecuciones; cambio de un campo; cambio de orden; exclusión de timestamp.
10. **Criterios de aceptación:** mismo contenido → mismo hash; cambio real → hash distinto; no depende de ruta absoluta ni hora; el hash es reproducible en Python 3.10–3.12.
11. **Dependencias:** `TASK-004`, `TASK-005`, `TASK-010`.
12. **Riesgos:** hash de `repr`; incluir timestamps; orden no determinista; floats; cambios de schema.
13. **Estado real:** no verificable. `PENDIENTE`.
14. **Resultado esperado:** fingerprints auditables y cacheables.
15. **Instrucciones al ejecutor:** escribe tests de hash antes de usar la caché; no uses `json.dumps` por defecto sin controlar `sort_keys`, `ensure_ascii` y floats.
16. **Checklist:** `- [ ]` canonical; `- [ ]` SHA-256; `- [ ]` jerarquía; `- [ ]` exclusiones; `- [ ]` vectores; `- [ ]` estabilidad; `- [ ]` documentación.

### TASK-012 — Implementar grafo de conocimiento y relaciones

1. **Objetivo:** representar componentes y relaciones como grafo consultable, serializable y determinista.
2. **Problema actual:** el chat habla de knowledge graph y relaciones, pero no fija tipos, IDs ni ciclos.
3. **Contexto técnico:** MSG 70 propone grafo en memoria + JSON; MSG 80 incluye relaciones y eventos.
4. **Requisitos:** `REQ-FUN-009`, `REQ-TEC-009`.
5. **Análisis de solución:** nodos tipados con ID estable; aristas con tipo, evidencia y confianza; deduplicación; serialización ordenada; detección de ciclos sin fallar.
6. **Plan paso a paso:** (1) definir tipos; (2) definir IDs; (3) construir desde modelo; (4) deduplicar; (5) serializar; (6) consultar; (7) probar ciclos.
7. **Contratos:** `apkg/graph/model.py`, `KnowledgeGraph`, `Node`, `Edge`; `graph.json`; tipos `CALLS`, `EXPOSES`, `DEPENDS_ON`, `PUBLISHES`, `CONSUMES`.
8. **Casos límite:** self-loop; nodo huérfano; relación duplicada; target no resuelto; ciclo; módulo sin clases; nombre repetido.
9. **Tests:** construcción; deduplicación; serialización; ciclo; consulta; golden.
10. **Criterios de aceptación:** IDs estables; relaciones con evidencia; ciclos no bloquean; JSON ordenado; no hay Neo4j.
11. **Dependencias:** `TASK-004`, `TASK-009`.
12. **Riesgos:** IDs basados en orden; relaciones inventadas; grafo gigante; duplicados.
13. **Estado real:** propuesto; no verificado. `PENDIENTE`.
14. **Resultado esperado:** grafo que alimenta documentación y diagramas sin acoplar al parser.
15. **Instrucciones al ejecutor:** construye el grafo desde el modelo, no desde el AST; cada arista debe tener fuente o confianza.
16. **Checklist:** `- [ ]` nodos; `- [ ]` aristas; `- [ ]` IDs; `- [ ]` deduplicación; `- [ ]` ciclos; `- [ ]` serialización; `- [ ]` tests.

### TASK-013 — Implementar orquestador síncrono, presupuesto y timeouts

1. **Objetivo:** ejecutar el pipeline completo de forma secuencial, controlada y con presupuesto de tiempo.
2. **Problema actual:** el chat decide sync, pero no define etapas, cancelación ni comportamiento al superar 2 minutos.
3. **Contexto técnico:** MSG 80 fija 5.000 archivos/2 minutos; MSG 21/70 dejan hooks para V2.
4. **Requisitos:** `REQ-NF-003`, `REQ-NF-005`, `REQ-TEC-007`, `REQ-TEC-008`, `REQ-TEC-014`.
5. **Análisis de solución:** contexto de ejecución con deadline; etapas scan/detect/parse/analyze/export; recolectar diagnósticos; abortar limpiamente; no dejar archivos parciales.
6. **Plan paso a paso:** (1) definir `PipelineContext`; (2) implementar etapas; (3) añadir deadline; (4) añadir cancelación; (5) agregar resultados; (6) probar timeout; (7) documentar.
7. **Contratos:** `apkg/pipeline/orchestrator.py`, `PipelineResult`, `StageResult`; comando `apkg analyze <path> --out <dir>`.
8. **Casos límite:** timeout en parse; archivo gigante; fallo de etapa; cancelación de usuario; caché inválida; 5.000 exactos.
9. **Tests:** pipeline feliz; timeout; fallo de parser; salida parcial; determinismo; no red.
10. **Criterios de aceptación:** una ejecución produce resultado o error claro; nunca supera el presupuesto sin diagnóstico; no hay async/colas.
11. **Dependencias:** `TASK-006`–`TASK-009`, `TASK-012`.
12. **Riesgos:** deadline mal medido; estados parciales; archivos huérfanos; acoplar etapas.
13. **Estado real:** no verificable. `PENDIENTE`.
14. **Resultado esperado:** pipeline simple y observable.
15. **Instrucciones al ejecutor:** no uses `asyncio` para “modernizar”; un `ThreadPool` simple es suficiente si se necesita, pero V1 puede ser secuencial.
16. **Checklist:** `- [ ]` contexto; `- [ ]` etapas; `- [ ]` deadline; `- [ ]` cancelación; `- [ ]` resultado; `- [ ]` timeout; `- [ ]` tests.

### TASK-014 — Implementar errores, parse states e informe de análisis

1. **Objetivo:** hacer visible qué se analizó, qué falló y qué se puede hacer.
2. **Problema actual:** el chat identifica el “silent data loss” como peligro crítico, pero no hay modelo de error.
3. **Contexto técnico:** MSG 80 exige `unparseable`, `confidence 0.0`, códigos `PARSE_00x` y un informe antes de la documentación.
4. **Requisitos:** `REQ-FUN-013`, `REQ-NF-007`, `REQ-KM-010`, `REQ-UX-004`.
5. **Análisis de solución:** `Diagnostic` con código, severidad, archivo, línea, mensaje y sugerencia; estados de archivo; agregado por etapa; exit code distinto para fallo total vs parcial.
6. **Plan paso a paso:** (1) definir códigos; (2) definir estados; (3) implementar recolector; (4) generar `analysis_report.json`; (5) integrar en CLI; (6) probar casos rotos; (7) documentar.
7. **Contratos:** `apkg/diagnostics/`, `analysis_report.json`; `PARSE_001` archivo ilegible, `PARSE_002` sintaxis, `PARSE_003` encoding, `PARSE_004` timeout, `PARSE_005` no soportado.
8. **Casos límite:** archivo corrupto; encoding; error de permisos; timeout; lenguaje no soportado; múltiples errores por archivo; error en exporter.
9. **Tests:** cada código; informe; exit code; archivo parcial; no silencio.
10. **Criterios de aceptación:** ningún archivo desaparece sin diagnóstico; el informe se genera antes de docs; el usuario ve sugerencia; el pipeline no miente con “success”.
11. **Dependencias:** `TASK-008`, `TASK-009`, `TASK-013`.
12. **Riesgos:** códigos inconsistentes; logs que ocultan errores; informe demasiado técnico; marcar todo como error.
13. **Estado real:** recomendado; no verificado. `PENDIENTE`.
14. **Resultado esperado:** confianza operativa y depuración rápida.
15. **Instrucciones al ejecutor:** los errores son parte del producto; no los escondas en un `print`.
16. **Checklist:** `- [ ]` códigos; `- [ ]` estados; `- [ ]` recolector; `- [ ]` informe; `- [ ]` CLI; `- [ ]` tests; `- [ ]` docs.

### TASK-015 — Implementar exporter Markdown y onboarding

1. **Objetivo:** generar documentación legible, determinista y útil para una persona nueva.
2. **Problema actual:** el chat pide documentación de onboarding, pero no fija estructura ni criterios de calidad.
3. **Contexto técnico:** MSG 8/16 definen el objetivo; MSG 67 incluye README técnico; MSG 223 recomienda no empezar por el README antes del modelo.
4. **Requisitos:** `REQ-FUN-010`, `REQ-FUN-012`, `REQ-UX-005`.
5. **Análisis de solución:** plantillas con secciones fijas: qué es, cómo se construye, estructura, arquitectura, endpoints, dependencias, riesgos, onboarding, limitaciones; insertar tablas desde el modelo.
6. **Plan paso a paso:** (1) definir plantilla; (2) mapear campos; (3) implementar render; (4) ordenar; (5) redactar limitaciones; (6) probar con fixtures; (7) comparar golden.
7. **Contratos:** `apkg/exporters/markdown.py`; `README.generated.md`, `architecture.md`, `onboarding.md`; plantillas en `apkg/templates/`.
8. **Casos límite:** proyecto vacío; modelo parcial; nombres con markdown; tablas grandes; caracteres unicode; secretos.
9. **Tests:** golden; determinismo; secciones obligatorias; enlaces internos; redacción de secretos.
10. **Criterios de aceptación:** la documentación se genera sin intervención manual; incluye limitaciones; no inventa; es estable.
11. **Dependencias:** `TASK-004`, `TASK-009`, `TASK-010`, `TASK-012`.
12. **Riesgos:** documentación bonita pero falsa; tablas gigantes; duplicación; secretos.
13. **Estado real:** no verificable. `PENDIENTE`.
14. **Resultado esperado:** onboarding útil desde el primer análisis.
15. **Instrucciones al ejecutor:** primero modelo, después plantilla; no uses LLM para redactar en V1.
16. **Checklist:** `- [ ]` plantilla; `- [ ]` secciones; `- [ ]` tablas; `- [ ]` limitaciones; `- [ ]` golden; `- [ ]` determinismo; `- [ ]` secretos.

### TASK-016 — Implementar diagramas Mermaid por capas con límites

1. **Objetivo:** producir diagramas legibles y estables, sin explotar con repos grandes.
2. **Problema actual:** el chat pide Mermaid, pero no define límites, clustering ni escape.
3. **Contexto técnico:** MSG 70/223 proponen diagramas por nivel y límites `max_nodes`/`max_edges`; MSG 80 exige Mermaid.
4. **Requisitos:** `REQ-FUN-011`, `REQ-TEC-013`.
5. **Análisis de solución:** construir desde el grafo; cuatro niveles (landscape, módulos, servicios, endpoints); agrupar; IDs seguros; truncar con aviso; no generar un único diagrama monstruo.
6. **Plan paso a paso:** (1) definir niveles; (2) implementar builder; (3) aplicar límites; (4) clustering; (5) escape; (6) validar sintaxis; (7) golden.
7. **Contratos:** `apkg/diagrams/mermaid.py`; `diagrams/landscape.mmd`, `modules.mmd`, `services.mmd`, `endpoints.mmd`; configuración `max_nodes`, `max_edges`.
8. **Casos límite:** más de 40 nodos; etiquetas con `[]`; ciclos; nombres duplicados; relaciones huérfanas; grafo vacío.
9. **Tests:** sintaxis; límites; estabilidad; escape; golden; aviso de truncado.
10. **Criterios de aceptación:** Mermaid renderiza; no supera límites; el truncado se informa; el diagrama se deriva del modelo.
11. **Dependencias:** `TASK-012`, `TASK-015`.
12. **Riesgos:** diagramas ilegibles; sintaxis inválida; nodos duplicados; truncado silencioso.
13. **Estado real:** no verificable. `PENDIENTE`.
14. **Resultado esperado:** diagramas útiles para demo y onboarding.
15. **Instrucciones al ejecutor:** no generes un diagrama único; empieza por módulos y añade niveles solo si son legibles.
16. **Checklist:** `- [ ]` builder; `- [ ]` niveles; `- [ ]` límites; `- [ ]` clustering; `- [ ]` escape; `- [ ]` golden; `- [ ]` aviso.

---

### TASK-017 — Implementar exporter JSON y CLI

1. **Objetivo:** ofrecer una salida canónica consumible por otras herramientas y un comando único para ejecutar APKG.
2. **Problema actual:** el chat pide JSON y CLI, pero no define contrato de consola ni códigos de salida.
3. **Contexto técnico:** MSG 80 exige JSON, Markdown y Mermaid; MSG 42/70 recomiendan CLI+FastAPI antes que React.
4. **Requisitos:** `REQ-FUN-012`, `REQ-TEC-005`, `REQ-UX-001`.
5. **Análisis de solución:** el JSON es el modelo serializado, no un volcado del AST; la CLI imprime resumen, escribe archivos y devuelve códigos distintos para éxito, parcial y error.
6. **Plan paso a paso:** (1) definir flags; (2) implementar comando; (3) serializar JSON; (4) imprimir resumen; (5) definir exit codes; (6) probar; (7) documentar.
7. **Contratos:** `apkg analyze <ruta> --out <dir> [--json] [--quiet] [--max-files]`; `model.json`; códigos `0` éxito, `2` parcial, `3` error de entrada, `4` presupuesto excedido.
8. **Casos límite:** ruta inexistente; salida existente; sin permisos; proyecto vacío; error parcial; stdout redirigido; Windows.
9. **Tests:** CLI help; análisis feliz; error; parcial; JSON válido; exit codes; idempotencia.
10. **Criterios de aceptación:** un comando produce salidas; el JSON valida contra schema; los errores son accionables; no se requiere UI.
11. **Dependencias:** `TASK-004`, `TASK-010`, `TASK-011`, `TASK-012`, `TASK-014`.
12. **Riesgos:** CLI demasiado compleja; JSON no canónico; logs en stdout; exit codes inconsistentes.
13. **Estado real:** no verificable. `PENDIENTE`.
14. **Resultado esperado:** APKG usable desde terminal y automatizable.
15. **Instrucciones al ejecutor:** usa `click` o `argparse`, pero no mezcles lógica en el comando; el comando solo orquesta.
16. **Checklist:** `- [ ]` comando; `- [ ]` flags; `- [ ]` JSON; `- [ ]` resumen; `- [ ]` exit codes; `- [ ]` tests; `- [ ]` docs.

### TASK-018 — Implementar API local y dashboard mínimo

1. **Objetivo:** visualizar los resultados sin convertir la UI en el centro del producto.
2. **Problema actual:** el chat duda entre CLI y web; no hay decisión cerrada sobre la UI.
3. **Contexto técnico:** MSG 19/67 proponen FastAPI + React mínimo; MSG 42/70 recomiendan CLI primero; MSG 223 excluye UI avanzada.
4. **Requisitos:** `REQ-TEC-004`, `REQ-TEC-006`, `REQ-UX-002`, `REQ-UX-003`.
5. **Análisis de solución:** API de solo lectura sobre resultados ya generados; dashboard que carga `model.json` y documentos; sin edición, sin autenticación compleja, sin base de datos.
6. **Plan paso a paso:** (1) definir endpoints; (2) servir resultados; (3) crear vista de resumen; (4) endpoints; (5) dependencias; (6) diagramas; (7) probar local.
7. **Contratos:** `GET /api/health`, `GET /api/model`, `GET /api/documents`, `GET /api/diagrams`; UI en `dashboard-ui/`; escucha `127.0.0.1`.
8. **Casos límite:** sin resultados; modelo inválido; ruta no permitida; CORS; puerto ocupado; XSS en nombres de clase.
9. **Tests:** health; carga; 404; XSS; responsive; build; sin red externa.
10. **Criterios de aceptación:** la UI no bloquea la CLI; no ejecuta código; no envía datos fuera; muestra limitaciones; el dashboard es opcional.
11. **Dependencias:** `TASK-015`, `TASK-016`, `TASK-017`.
12. **Riesgos:** scope creep de UI; autenticación prematura; CORS abierto; XSS; dependencia npm rota.
13. **Estado real:** el repo actual tiene dashboard validado; el chat no cerró su obligatoriedad. `VERIFICADO E2E` en repo, `PENDIENTE` como requisito de V1.
14. **Resultado esperado:** demo visual sin comprometer el núcleo.
15. **Instrucciones al ejecutor:** si el tiempo aprieta, entrega CLI y deja la UI como extra; documenta claramente qué se ha entregado.
16. **Checklist:** `- [ ]` API; `- [ ]` health; `- [ ]` modelo; `- [ ]` docs; `- [ ]` diagramas; `- [ ]` XSS; `- [ ]` build; `- [ ]` decisión de alcance.

### TASK-019 — Crear benchmarks de rendimiento y memoria

1. **Objetivo:** demostrar que el pipeline cumple 5.000 archivos/2 minutos y detectar regresiones.
2. **Problema actual:** el chat fija presupuestos, pero no aporta una medición propia del producto.
3. **Contexto técnico:** MSG 80 fija límites; MSG 223 propone startup, scan, parse, export, memoria y CPU.
4. **Requisitos:** `REQ-NF-003`, `REQ-NF-009`, `REQ-NF-010`, `REQ-CAL-005`.
5. **Análisis de solución:** benchmark reproducible con dataset sintético de 5.000 archivos; medir fases; repetir; guardar percentiles; fallar si se excede el presupuesto.
6. **Plan paso a paso:** (1) generar dataset; (2) medir baseline; (3) instrumentar fases; (4) medir memoria/CPU; (5) definir umbrales; (6) integrar CI; (7) documentar.
7. **Contratos:** `benchmarks/generate_dataset.py`, `benchmarks/run.py`, `benchmarks/results/*.json`; salida con `p50`, `p95`, `max`.
8. **Casos límite:** 5.000 exactos; 5.001; archivos grandes; muchos imports; poca memoria; Windows/Linux; CPU limitada.
9. **Tests:** benchmark estable; comparación con baseline; fallo por presupuesto; perfil de memoria.
10. **Criterios de aceptación:** existe una medición reproducible; el pipeline no supera 120 s en el caso acordado; la memoria se reporta; las regresiones se detectan.
11. **Dependencias:** `TASK-013`, `TASK-014`, `TASK-017`.
12. **Riesgos:** dataset irreal; medir en máquina distinta; optimizar antes de medir; confundir tiempo de tests con tiempo de análisis.
13. **Estado real:** no verificable en el chat. `PENDIENTE`.
14. **Resultado esperado:** evidencia numérica, no promesas.
15. **Instrucciones al ejecutor:** mide antes de optimizar; documenta hardware, versión de Python y dataset.
16. **Checklist:** `- [ ]` dataset; `- [ ]` fases; `- [ ]` p50/p95; `- [ ]` memoria; `- [ ]` CPU; `- [ ]` CI; `- [ ]` informe.

### TASK-020 — Crear golden tests, determinismo y pruebas de error

1. **Objetivo:** proteger el núcleo contra regresiones y cambios de salida no intencionados.
2. **Problema actual:** el chat elogia los golden tests, pero no hay suite visible.
3. **Contexto técnico:** MSG 19/42/80 los consideran clave; MSG 80 exige tests de reproducibilidad.
4. **Requisitos:** `REQ-CAL-001`–`REQ-CAL-004`, `REQ-CAL-006`, `REQ-CAL-007`, `REQ-NF-006`, `REQ-NF-007`.
5. **Análisis de solución:** comparar modelo canónico, Markdown y Mermaid contra golden; no comparar bytes de logs; cubrir errores y determinismo; actualizar goldens solo con revisión explícita.
6. **Plan paso a paso:** (1) definir casos; (2) generar goldens validados; (3) implementar comparador; (4) añadir errores; (5) añadir doble ejecución; (6) CI; (7) política de actualización.
7. **Contratos:** `tests/golden/`, `tests/test_determinism.py`, `tests/test_errors.py`, `tests/test_golden.py`; comando `pytest -q`.
8. **Casos límite:** diferencias de newline; floats; orden; timestamps; rutas absolutas; versión de Python; locale.
9. **Tests:** golden; doble ejecución; error; actualización controlada; CI 3.10–3.12.
10. **Criterios de aceptación:** cualquier cambio de salida falla; los errores no rompen la suite; los goldens son revisables; la cobertura crítica está definida.
11. **Dependencias:** `TASK-003`, `TASK-015`, `TASK-016`, `TASK-017`.
12. **Riesgos:** goldens contaminados; tests frágiles; cobertura aparente; actualizar sin revisar.
13. **Estado real:** no verificable. `PENDIENTE`.
14. **Resultado esperado:** confianza para cambiar el parser sin romper el producto.
15. **Instrucciones al ejecutor:** no generes el golden con el código que estás probando; valida el output a mano o con una fuente independiente.
16. **Checklist:** `- [ ]` goldens; `- [ ]` comparador; `- [ ]` determinismo; `- [ ]` errores; `- [ ]` CI; `- [ ]` política; `- [ ]` cobertura.

### TASK-021 — Empaquetar wheel, Docker e instalación limpia

1. **Objetivo:** que otra persona pueda instalar y ejecutar APKG sin compilar dependencias.
2. **Problema actual:** el chat identifica la instalación compleja como peligro y decide wheels/Docker, pero no hay prueba de instalación.
3. **Contexto técnico:** MSG 80 exige Python 3.10+, wheel precompilado, Docker, <2 minutos y >95% de éxito.
4. **Requisitos:** `REQ-NF-008`, `REQ-TEC-002`, `REQ-TEC-003`, `REQ-OPS-002`, `REQ-OPS-003`.
5. **Análisis de solución:** `pyproject.toml` con dependencias fijadas; wheel; Docker multi-stage; smoke test en limpio; documentar plataformas soportadas.
6. **Plan paso a paso:** (1) fijar versiones; (2) construir wheel; (3) instalar en venv limpio; (4) ejecutar análisis; (5) construir Docker; (6) medir tiempo; (7) documentar.
7. **Contratos:** `dist/apkg-*.whl`, `Dockerfile`, `.dockerignore`, `docs/INSTALL.md`; comando `pip install apkg`.
8. **Casos límite:** Windows sin compilador; Linux sin glibc compatible; Python 3.13; wheel ausente; proxy; Docker sin red.
9. **Tests:** instalación limpia; smoke; Docker; tiempo; dependencias; import.
10. **Criterios de aceptación:** instalación <2 min en entorno de referencia; no compila tree-sitter; Docker funciona; el comando ayuda.
11. **Dependencias:** `TASK-017`, `TASK-020`.
12. **Riesgos:** wheel específico de plataforma; dependencia no declarada; Docker enorme; versión de Python.
13. **Estado real:** no verificable. `PENDIENTE`.
14. **Resultado esperado:** onboarding de instalación sin fricción.
15. **Instrucciones al ejecutor:** prueba en una máquina/venv vacío, no en el entorno de desarrollo.
16. **Checklist:** `- [ ]` pyproject; `- [ ]` wheel; `- [ ]` venv limpio; `- [ ]` smoke; `- [ ]` Docker; `- [ ]` tiempo; `- [ ]` docs.

### TASK-022 — Implementar observabilidad

1. **Objetivo:** saber cuánto tarda cada fase, qué falló y qué versión produjo el resultado.
2. **Problema actual:** el chat pide logs y métricas, pero no define formato ni correlación.
3. **Contexto técnico:** MSG 80/223 incluyen observabilidad y timings; MSG 21 ya la consideraba necesaria.
4. **Requisitos:** `REQ-OPS-001`.
5. **Análisis de solución:** logs estructurados, `trace_id`, duración por etapa, contadores de archivos, warnings y errores; sin secretos.
6. **Plan paso a paso:** (1) definir eventos; (2) implementar logger; (3) instrumentar etapas; (4) añadir resumen; (5) probar; (6) documentar.
7. **Contratos:** `apkg/observability/`, `logs/analysis.log`, `analysis_report.json`; formato JSON lines.
8. **Casos límite:** stdout cerrado; log gigante; error antes de logger; concurrencia futura; datos sensibles.
9. **Tests:** eventos; duración; trace; redacción; rotación.
10. **Criterios de aceptación:** se puede reconstruir una ejecución; no hay secretos; los tiempos son útiles; no se rompe la CLI.
11. **Dependencias:** `TASK-013`, `TASK-014`.
12. **Riesgos:** logs ruidosos; coste; datos personales; falsa sensación de monitorización.
13. **Estado real:** no verificable. `PENDIENTE`.
14. **Resultado esperado:** diagnóstico rápido sin depurador.
15. **Instrucciones al ejecutor:** no metas APM externo en V1; logging estructurado y métricas locales son suficientes.
16. **Checklist:** `- [ ]` eventos; `- [ ]` trace; `- [ ]` duración; `- [ ]` resumen; `- [ ]` redacción; `- [ ]` tests.

### TASK-023 — Implementar seguridad, privacidad y redacción

1. **Objetivo:** garantizar que APKG no ejecuta código, no filtra secretos y no transmite repos.
2. **Problema actual:** el chat exige privacidad, pero no define controles concretos.
3. **Contexto técnico:** MSG 16/21/80; V1 sin LLM; no ejecutar builds; no enviar datos.
4. **Requisitos:** `REQ-SEC-001`, `REQ-SEC-002`, `REQ-SEC-003`, `REQ-SEC-008`, `REQ-NF-011`, `REQ-TEC-012`.
5. **Análisis de solución:** solo lectura; lista de comandos prohibidos; detector de secretos; redacción; configuración de red deshabilitada; tests de fuga.
6. **Plan paso a paso:** (1) definir amenazas; (2) implementar lectura segura; (3) detectar secretos; (4) redactar; (5) bloquear red; (6) probar; (7) documentar.
7. **Contratos:** `apkg/security/redaction.py`, `docs/SECURITY.md`; reglas para `password`, `token`, `secret`, `api_key`, `-----BEGIN`.
8. **Casos límite:** secreto en comentario; clave en YAML; token en nombre de variable; binario; logs; documentación generada.
9. **Tests:** no ejecutar; no red; secreto redactado; falso positivo; error seguro.
10. **Criterios de aceptación:** ningún secreto completo en outputs; no hay subprocess sobre el repo; no hay red; el usuario entiende los límites.
11. **Dependencias:** `TASK-006`, `TASK-014`, `TASK-017`.
12. **Riesgos:** redacción incompleta; falso positivo que oculta código; sentirse seguro sin serlo; logs.
13. **Estado real:** reglas claras; no verificable. `PENDIENTE`.
14. **Resultado esperado:** uso corporativo defendible.
15. **Instrucciones al ejecutor:** trata el repo como no confiable; no “pruebes” ejecutando `mvn`.
16. **Checklist:** `- [ ]` amenazas; `- [ ]` solo lectura; `- [ ]` secretos; `- [ ]` redacción; `- [ ]` red; `- [ ]` tests; `- [ ]` docs.

### TASK-024 — Preparar release V1, documentación, DoD y demo

1. **Objetivo:** cerrar V1 con evidencia, no con una afirmación.
2. **Problema actual:** el chat acumula documentos y promesas, pero no tiene un release verificable.
3. **Contexto técnico:** MSG 80 exige 12 semanas, checklist, FAQ, KPIs; MSG 75/232 declaran documentos sin adjunto.
4. **Requisitos:** `REQ-NF-012`, `REQ-CAL-008`, `REQ-OPS-005`, `REQ-ROAD-001`, `REQ-ROAD-006`.
5. **Análisis de solución:** release candidate con versión, changelog, artefactos, resultados de tests, benchmarks, limitaciones y demo reproducible.
6. **Plan paso a paso:** (1) congelar versión; (2) ejecutar gates; (3) recopilar evidencia; (4) escribir release notes; (5) grabar demo; (6) revisar checklist; (7) declarar o rechazar.
7. **Contratos:** `CHANGELOG.md`, `docs/RELEASE_V1.md`, `docs/DEMO.md`, `evidence/`; versión semántica.
8. **Casos límite:** gate fallido; benchmark inestable; instalación rota; documentación incompleta; demo sin datos.
9. **Tests:** suite completa; benchmark; instalación; smoke; revisión de docs.
10. **Criterios de aceptación:** todos los gates pasan; las limitaciones se declaran; no se dice “producción” sin TLS/auth/proxy; el release es reproducible.
11. **Dependencias:** `TASK-018`–`TASK-023`.
12. **Riesgos:** declarar éxito con tests parciales; demo maquillada; documentación desactualizada; release sin artefacto.
13. **Estado real:** no verificable en el chat. `PENDIENTE`.
14. **Resultado esperado:** V1 demostrable y auditable.
15. **Instrucciones al ejecutor:** no publiques ni despliegues; genera evidencia y deja el release en estado “candidate”.
16. **Checklist:** `- [ ]` versión; `- [ ]` tests; `- [ ]` benchmark; `- [ ]` instalación; `- [ ]` docs; `- [ ]` demo; `- [ ]` limitaciones; `- [ ]` release notes.

### TASK-025 — Implementar export PDF si se confirma

1. **Objetivo:** añadir PDF solo si el usuario confirma que es un requisito de APKG V1, no solo del documento de guía.
2. **Problema actual:** el usuario llama a APKG “generador de documentación de pdf”, pero el prompt V1 solo exige MD/Mermaid/JSON.
3. **Contexto técnico:** MSG 22/26/43/75/232 son documentos de guía; MSG 80 no incluye PDF en exporters; MSG 233 menciona PDF.
4. **Requisitos:** `REQ-FUN-016`, `REQ-UX-006`.
5. **Análisis de solución:** si se aprueba, renderizar desde Markdown/HTML con una herramienta reproducible; incluir diagramas; no duplicar la lógica de contenido.
6. **Plan paso a paso:** (1) obtener decisión; (2) elegir motor; (3) renderizar; (4) incluir Mermaid; (5) probar; (6) documentar; (7) si no se aprueba, cerrar como non-goal.
7. **Contratos:** `apkg/exporters/pdf.py`, `docs/PDF_EXPORT.md`; comando `apkg export pdf`.
8. **Casos límite:** diagramas no renderizados; fuentes; saltos de página; enlaces; imágenes; caracteres unicode; PDF gigante.
9. **Tests:** PDF generado; texto extraíble; diagramas; enlaces; determinismo razonable; sin secretos.
10. **Criterios de aceptación:** el PDF contiene las mismas secciones que Markdown; los diagramas se ven; no requiere red; la decisión está documentada.
11. **Dependencias:** `TASK-015`, `TASK-016`, `TASK-018`.
12. **Riesgos:** dependencia pesada; PDF bonito pero no trazable; promesa no aprobada; diferencias con Markdown.
13. **Estado real:** `PENDIENTE DE VERIFICAR`; no implementar por defecto.
14. **Resultado esperado:** decisión explícita y, si aplica, PDF reproducible.
15. **Instrucciones al ejecutor:** pregunta antes; no interpretes “PDF” del chat como requisito de producto.
16. **Checklist:** `- [ ]` decisión; `- [ ]` motor; `- [ ]` render; `- [ ]` diagramas; `- [ ]` tests; `- [ ]` docs; `- [ ]` non-goal si se rechaza.

### TASK-026 — V2: multilingüismo, eventos y async

1. **Objetivo:** ampliar APKG a otros lenguajes, topología de eventos y procesamiento asíncrono, sin romper V1.
2. **Problema actual:** el chat lo menciona como futuro, pero no hay especificación ni necesidad validada.
3. **Contexto técnico:** MSG 80 sitúa V2 a +12 semanas; MSG 19/67 mencionan multi-language y eventos.
4. **Requisitos:** `REQ-FUN-008`, `REQ-ROAD-002`.
5. **Análisis de solución:** plugins de parser/analyzer; contratos comunes; cola/job opcional; detector de eventos; no reescribir el core.
6. **Plan paso a paso:** (1) revisar V1; (2) definir plugin API; (3) añadir un lenguaje; (4) detectar eventos; (5) diseñar jobs; (6) benchmarks; (7) release V2.
7. **Contratos:** `apkg/plugins/`, `apkg/analyzers/events/`, `apkg/jobs/`; manifiesto de plugin.
8. **Casos límite:** lenguaje sin parser maduro; eventos sin consumidor; workers caídos; orden de mensajes; compatibilidad de schema.
9. **Tests:** plugin; evento; job; migración; benchmark; regresión V1.
10. **Criterios de aceptación:** V1 sigue pasando; el nuevo lenguaje tiene cobertura; los eventos tienen confianza; async no rompe determinismo.
11. **Dependencias:** `TASK-024`.
12. **Riesgos:** scope creep; plugins incompatibles; async prematuro; doble mantenimiento.
13. **Estado real:** no iniciado; fuera de V1. `PENDIENTE`.
14. **Resultado esperado:** expansión controlada.
15. **Instrucciones al ejecutor:** no empieces V2 hasta que V1 esté cerrado; un lenguaje a la vez.
16. **Checklist:** `- [ ]` V1 estable; `- [ ]` plugin API; `- [ ]` lenguaje; `- [ ]` eventos; `- [ ]` async; `- [ ]` benchmarks; `- [ ]` release.

### TASK-027 — V3: LLM, provider abstraction y defensa de prompt injection

1. **Objetivo:** añadir enriquecimiento por lenguaje natural sin comprometer el núcleo determinista.
2. **Problema actual:** el chat mezcla IA temprana con “no LLM en V1”; no hay diseño de seguridad para V3.
3. **Contexto técnico:** MSG 10/19/67 proponen providers; MSG 80 exige validación, sandbox y auditoría en V3.
4. **Requisitos:** `REQ-SEC-004`–`REQ-SEC-007`, `REQ-ROAD-003`.
5. **Análisis de solución:** provider interface; prompts versionados; contexto estructurado; validación de entrada/salida; auditoría; nunca enviar el repo completo.
6. **Plan paso a paso:** (1) definir casos de uso; (2) provider; (3) prompt versionado; (4) sanitización; (5) validación de salida; (6) auditoría; (7) evaluación.
7. **Contratos:** `apkg/llm/provider.py`, `prompts/v1/`, `audit/llm.jsonl`; configuración por entorno.
8. **Casos límite:** prompt injection en nombre de clase; secreto en contexto; salida con instrucciones; timeout; modelo local; coste.
9. **Tests:** provider fake; inyección; secreto; salida inválida; timeout; reproducibilidad del contexto.
10. **Criterios de aceptación:** el modelo no decide estructura; no se filtran secretos; hay auditoría; el sistema sigue funcionando sin LLM.
11. **Dependencias:** `TASK-024`.
12. **Riesgos:** coste; dependencia; alucinación; fuga; cambios de modelo.
13. **Estado real:** no iniciado; fuera de V1. `PENDIENTE`.
14. **Resultado esperado:** enriquecimiento opcional y seguro.
15. **Instrucciones al ejecutor:** la IA es una capa; si falla, el producto debe seguir generando documentación determinista.
16. **Checklist:** `- [ ]` casos; `- [ ]` provider; `- [ ]` prompts; `- [ ]` sanitización; `- [ ]` validación; `- [ ]` auditoría; `- [ ]` tests.

### TASK-028 — V3: multi-repo por manifest y domain intelligence

1. **Objetivo:** representar paisajes de varios repos y conocimiento de dominio sin inferencias especulativas.
2. **Problema actual:** el chat advierte que inferir relaciones multi-repo es peligroso; no hay manifest implementado.
3. **Contexto técnico:** MSG 80 exige `.apkg/landscape.yaml` y prohíbe inferir si no existe; MSG 70 propone domain layer.
4. **Requisitos:** `REQ-ROAD-003`, `DEC-15`.
5. **Análisis de solución:** manifest explícito con repos, servicios, dependencias y owners; validación; relaciones solo desde manifest o evidencia; domain intelligence separada del core.
6. **Plan paso a paso:** (1) definir manifest; (2) validador; (3) CLI generate-manifest; (4) cargar multi-repo; (5) relaciones; (6) domain layer; (7) probar.
7. **Contratos:** `.apkg/landscape.yaml`, `apkg/landscape/`, `docs/LANDSCAPE.md`.
8. **Casos límite:** manifest ausente; repo desconocido; relación contradictoria; ciclo; owner vacío; versión.
9. **Tests:** manifest válido; ausente; inválido; relación; ciclo; warning.
10. **Criterios de aceptación:** sin manifest no se inventan relaciones; el warning es visible; el paisaje es reproducible.
11. **Dependencias:** `TASK-024`, `TASK-027`.
12. **Riesgos:** manifest desactualizado; complejidad; relaciones políticas; fuga de ownership.
13. **Estado real:** no iniciado; fuera de V1. `PENDIENTE`.
14. **Resultado esperado:** paisaje multi-repo explícito y auditable.
15. **Instrucciones al ejecutor:** no infieras; si falta manifest, produce un análisis de un solo repo.
16. **Checklist:** `- [ ]` manifest; `- [ ]` validación; `- [ ]` CLI; `- [ ]` multi-repo; `- [ ]` domain; `- [ ]` tests.

### TASK-029 — V4: generador de tests separado

1. **Objetivo:** construir la segunda herramienta de tests unitarios, integración, Karate y regresión.
2. **Problema actual:** el chat la describe, pero no la especifica ni la separa de APKG.
3. **Contexto técnico:** MSG 11–13; MSG 80 la sitúa en V4; requiere `Generate → Validate → Fix`.
4. **Requisitos:** `REQ-ROAD-004`.
5. **Análisis de solución:** producto/módulo separado que consume el knowledge graph; detecta framework; genera tests; compila/ejecuta en sandbox; informa de fallos.
6. **Plan paso a paso:** (1) definir alcance; (2) reutilizar modelo; (3) detectar framework; (4) generar unitarios; (5) integración; (6) Karate; (7) validar; (8) informe.
7. **Contratos:** repositorio/módulo `apkg-testgen`; `tests/generated/`, `testgen_report.json`; comandos `generate`, `validate`.
8. **Casos límite:** test no compila; mock incorrecto; dependencia no disponible; secreto; test flaky; código legacy.
9. **Tests:** compilación; ejecución; cobertura; regresión; aislamiento; seguridad.
10. **Criterios de aceptación:** los tests generados compilan o fallan con diagnóstico; el usuario revisa; no se ejecuta código no confiable sin sandbox.
11. **Dependencias:** `TASK-024`.
12. **Riesgos:** tests falsos; cobertura engañosa; ejecución insegura; acoplamiento a APKG.
13. **Estado real:** no iniciado; fuera de V1. `PENDIENTE`.
14. **Resultado esperado:** acelerador de testing separado y medible.
15. **Instrucciones al ejecutor:** no lo metas en APKG V1; empieza con unitarios y validación, no con Karate.
16. **Checklist:** `- [ ]` alcance; `- [ ]` modelo; `- [ ]` framework; `- [ ]` unitarios; `- [ ]` integración; `- [ ]` Karate; `- [ ]` validación; `- [ ]` informe.

### TASK-030 — V4: rules engine y governance arquitectónica

1. **Objetivo:** detectar violaciones arquitectónicas y convertirlas en governance accionable.
2. **Problema actual:** el chat lo considera diferencial, pero no hay reglas ni motor.
3. **Contexto técnico:** MSG 42/70 proponen reglas como `controllers_should_not_access_repositories`; MSG 80 lo sitúa en V4.
4. **Requisitos:** `REQ-ROAD-004`.
5. **Análisis de solución:** reglas declarativas YAML; evaluación sobre el grafo; severidad; evidencia; no ejecutar código.
6. **Plan paso a paso:** (1) definir DSL; (2) evaluar; (3) reglas base; (4) evidencias; (5) informe; (6) tests; (7) documentación.
7. **Contratos:** `rules/*.yaml`, `apkg/rules/engine.py`, `governance_report.json`.
8. **Casos límite:** regla mal formada; grafo incompleto; falso positivo; ciclo; módulo sin owner.
9. **Tests:** regla; violación; cumplimiento; evidencia; error.
10. **Criterios de aceptación:** una regla produce un hallazgo reproducible; el usuario puede explicarlo; no bloquea el análisis básico.
11. **Dependencias:** `TASK-024`, `TASK-028`.
12. **Riesgos:** reglas arbitrarias; falsos positivos; complejidad; governance política.
13. **Estado real:** no iniciado; fuera de V1. `PENDIENTE`.
14. **Resultado esperado:** capa de governance opcional.
15. **Instrucciones al ejecutor:** no conviertas reglas en doctrina; hazlas configurables y evidenciables.
16. **Checklist:** `- [ ]` DSL; `- [ ]` motor; `- [ ]` reglas; `- [ ]` evidencia; `- [ ]` informe; `- [ ]` tests.

### TASK-031 — Analizar la herramienta privada sin copiar código

1. **Objetivo:** extraer ideas arquitectónicas de la herramienta privada y priorizarlas para APKG.
2. **Problema actual:** el adjunto no es accesible y el asistente pidió de nuevo la documentación; no se puede afirmar qué contiene.
3. **Contexto técnico:** MSG 233/245; el enfoque correcto es comparar categorías, no copiar código propietario.
4. **Requisitos:** `REQ-TOOL-001`–`REQ-TOOL-004`.
5. **Análisis de solución:** matriz de comparación con categorías: arquitectura, flujo, modelo, UX, diagramas, IA, parsers, exportación; decisión adoptar/mejorar/descartar; encaje V1–V4.
6. **Plan paso a paso:** (1) obtener nombre y documentación; (2) verificar licencia; (3) analizar; (4) comparar; (5) puntuar; (6) priorizar; (7) registrar.
7. **Contratos:** `docs/competitive/PRIVATE_TOOL_ANALYSIS.md`, `docs/competitive/MATRIX.md`; sin código copiado.
8. **Casos límite:** herramienta sin documentación; demo de marketing; licencia restrictiva; funciones no verificables; sesgo.
9. **Tests:** revisión de fuentes; matriz completa; decisión justificada; ninguna afirmación sin evidencia.
10. **Criterios de aceptación:** se cita la fuente; se distingue observado de inferido; no se copia código; las propuestas van a V1/V2/V3/V4.
11. **Dependencias:** acceso a `REQ-TOOL-002`.
12. **Riesgos:** violar propiedad intelectual; sobrevalorar una demo; introducir scope creep; conclusiones sin datos.
13. **Estado real:** `BLOQUEADA`; falta contenido útil. No se ha analizado el TXT.
14. **Resultado esperado:** informe comparativo, no una copia.
15. **Instrucciones al ejecutor:** no inventes la herramienta; si no hay fuente, entrega un checklist de preguntas y detente.
16. **Checklist:** `- [ ]` nombre; `- [ ]` documentación; `- [ ]` licencia; `- [ ]` matriz; `- [ ]` priorización; `- [ ]` decisión; `- [ ]` registro.

### TASK-032 — Cerrar gaps del repositorio actual antes de producción

1. **Objetivo:** eliminar las condiciones que impiden declarar el repo actual listo para producción.
2. **Problema actual:** la validación del 2026-10-21 es PASS CON CONDICIONES; hay deuda de reproducibilidad y cobertura funcional.
3. **Contexto técnico:** `docs/recovery/VISUAL_04_FINAL_VALIDATION.md`, sección 5.
4. **Requisitos:** `REQ-OPS-005`, `REQ-ROAD-006`.
5. **Análisis de solución:** verificar el lockfile (la inspección actual muestra `registry.npmjs.org`, pero falta un `npm ci` limpio registrado), confirmar el alcance de Plotly, exponer Doctor V2/C4/integraciones o documentar que son API, implementar Settings, resolver Grade, actualizar README y validar despliegue.
6. **Plan paso a paso:** (1) reproducir `npm ci`; (2) corregir el lockfile solo si falla; (3) confirmar Plotly; (4) revisar UI/API; (5) Settings; (6) Grade; (7) README; (8) despliegue.
7. **Contratos:** `dashboard-ui/package-lock.json`, `pyproject.toml`/extra Plotly, `README.md`, `docs/recovery/VISUAL_05_*.md`.
8. **Casos límite:** registry corporativo; sin red; C4 solo API; Settings sin backend; Grade sin fuente; Streamlit histórico.
9. **Tests:** `npm ci` limpio; pytest; build; auditoría visual; health; documentación.
10. **Criterios de aceptación:** `npm ci` funciona con registry público; no hay dependencia no declarada; las vistas o su ausencia están documentadas; el grade tiene fuente o se elimina.
11. **Dependencias:** `TASK-024`.
12. **Riesgos:** romper el dashboard; cambiar lockfile sin probar; prometer producción sin TLS/auth; deuda oculta.
13. **Estado real:** `VERIFICADO` el diagnóstico; `PENDIENTE` la corrección. Evidencia: `VISUAL_04_FINAL_VALIDATION.md`.
14. **Resultado esperado:** repo reproducible y sin condiciones ambiguas.
15. **Instrucciones al ejecutor:** no borres funcionalidad para “limpiar”; primero documenta y prueba. No publiques.
16. **Checklist:** `- [ ]` lockfile; `- [ ]` Plotly; `- [ ]` Doctor/C4/Integrations; `- [ ]` Settings; `- [ ]` Grade; `- [ ]` README; `- [ ]` despliegue; `- [ ]` evidencia.

### TASK-033 — Convertir objetivos de carrera en métricas y evidencia

1. **Objetivo:** demostrar el impacto profesional de APKG sin confundir intención con resultado.
2. **Problema actual:** el chat afirma que APKG encaja con los cuatro objetivos, pero no define métricas ni evidencia.
3. **Contexto técnico:** MSG 4–7 definen el variable y los objetivos; MSG 10/13/19 proponen encaje.
4. **Requisitos:** `REQ-CAR-001`–`REQ-CAR-006`, `REQ-ROAD-006`.
5. **Análisis de solución:** tabla objetivo → hipótesis → métrica → evidencia → estado; separar producto, adopción, ahorro y negocio.
6. **Plan paso a paso:** (1) transcribir objetivos; (2) definir hipótesis; (3) elegir métricas; (4) identificar fuentes; (5) recoger baseline; (6) medir; (7) revisar con el responsable.
7. **Contratos:** `docs/career/GOALS_2026.md`, `docs/career/EVIDENCE.md`; métricas sin cifras inventadas.
8. **Casos límite:** objetivo cualitativo; sin baseline; datos confidenciales; adopción no medible; atribución compartida.
9. **Tests:** revisión de evidencia; consistencia; ausencia de claims; enlaces a datos.
10. **Criterios de aceptación:** cada objetivo tiene al menos una evidencia o un `PENDIENTE`; no se afirma impacto sin fuente; el usuario puede defenderno.
11. **Dependencias:** ninguna; se alimenta de `TASK-024`.
12. **Riesgos:** sobreprometer; métricas vanidosas; atribución incorrecta; datos sensibles.
13. **Estado real:** no ejecutada. `PENDIENTE`.
14. **Resultado esperado:** narrativa profesional basada en evidencia.
15. **Instrucciones al ejecutor:** no inventes porcentajes de ahorro; pide datos o marca el hueco.
16. **Checklist:** `- [ ]` objetivos; `- [ ]` hipótesis; `- [ ]` métricas; `- [ ]` fuentes; `- [ ]` baseline; `- [ ]` evidencia; `- [ ]` revisión.

### TASK-034 — Definir política de datos, retención y telemetría

1. **Objetivo:** declarar qué datos lee, deriva, escribe, conserva y elimina APKG, con valores por defecto compatibles con `local-first`.
2. **Problema actual:** el chat exige privacidad y no enviar código a la red, pero no define retención, caché, logs ni telemetría. El repo usa `APKG_HOME`, workspace, caché y snapshots sin una política única visible.
3. **Contexto técnico:** `REQ-NF-011` (local-first/stateless), `REQ-SEC-001`, `REQ-SEC-003`; el repo contiene `apkg/cache/`, `apkg/workspace/` y artefactos de análisis.
4. **Requisitos:** `REQ-NF-011`, `REQ-SEC-001`, `REQ-SEC-003`, `REQ-KM-012`.
5. **Análisis de solución:** clasificar datos en (a) código fuente leído, (b) modelo derivado, (c) logs, (d) caché, (e) credenciales, (f) telemetría. Para cada clase: finalidad, ubicación, cifrado, retención, borrado y responsable. Telemetría desactivada por defecto y, si existe, opt-in explícito.
6. **Plan paso a paso:** (1) inventariar escrituras reales; (2) clasificar datos; (3) fijar retención por clase; (4) definir `apkg purge`/`--no-cache`; (5) documentar; (6) añadir tests de no-persistencia de secretos; (7) revisar con seguridad.
7. **Contratos:** `docs/security/DATA_POLICY.md`, `docs/security/RETENTION.md`, configuración de `APKG_HOME`, códigos de error de borrado.
8. **Casos límite:** equipo compartido; CI efímera; crash dump; logs con rutas de usuario; caché con fragmentos de código; migración de workspace antiguo; borrado en Windows con archivos bloqueados.
9. **Tests:** análisis sin red; no persistencia de tokens; `purge` deja el workspace limpio; logs redactados; caché eliminable sin romper el modelo.
10. **Criterios de aceptación:** cada clase de dato tiene retención y borrado; no hay telemetría silenciosa; los secretos no se escriben; la política se puede auditar sin leer código.
11. **Dependencias:** `TASK-017`, `TASK-023`; condiciona `TASK-038` y `TASK-039`.
12. **Riesgos:** retención excesiva; fuga por logs; borrado incompleto; política teórica que no coincide con el código.
13. **Estado real:** **derivada**, no ejecutada. No hay decisión del usuario sobre retención ni telemetría.
14. **Resultado esperado:** política aplicable y verificable, no una declaración de intenciones.
15. **Instrucciones al ejecutor:** no inventes una retención “razonable”; propón valores y marca los que requieran aprobación. No añadas telemetría.
16. **Checklist:** `- [ ]` inventario; `- [ ]` clasificación; `- [ ]` retención; `- [ ]` borrado; `- [ ]` telemetría opt-in; `- [ ]` tests; `- [ ]` revisión.

### TASK-035 — Soportar repositorios Java multi-módulo

1. **Objetivo:** analizar un repo Maven/Gradle con varios módulos sin mezclar artefactos homónimos y sin inferir relaciones entre repositorios.
2. **Problema actual:** el V1 del chat habla de “un proyecto” y fija 5.000 archivos, pero no define módulos. Un repo Spring real suele tener `parent`, `api`, `service`, `persistence` y `commons`; sin IDs de módulo, el grafo y los endpoints se contaminan.
3. **Contexto técnico:** `REQ-FUN-001`, `REQ-FUN-003`, `REQ-FUN-009`, `REQ-TEC-007`; detectores Maven/Gradle y modelo de relaciones.
4. **Requisitos:** `REQ-FUN-001`, `REQ-FUN-003`, `REQ-FUN-009`, `REQ-TEC-007`.
5. **Análisis de solución:** descubrir módulos desde `<modules>` de `pom.xml` y `include` de `settings.gradle`; asignar `module_id` estable; registrar dependencias de build como aristas tipadas; agregar un módulo raíz; ordenar de forma determinista; no inferir módulos por carpetas.
6. **Plan paso a paso:** (1) definir estructura de módulo; (2) implementar descubrimiento Maven; (3) implementar Gradle; (4) asignar cada archivo a un módulo; (5) construir aristas desde build files; (6) agregar fixtures multi-módulo; (7) actualizar schema y exporters.
7. **Contratos:** `modules[]` en el knowledge model, `module_id` en entidades/endpoints, fixtures `examples/multi-module-*`, reglas de resolución.
8. **Casos límite:** parent POM fuera de la raíz; perfiles y propiedades; `artifactId` duplicados; módulos generados; composite builds; módulo sin código; symlinks; raíz con varios builds.
9. **Tests:** dos módulos con la misma clase no colisionan; arista de dependencia solo si está declarada; orden estable; módulo no detectado se marca `UNKNOWN`, no se inventa.
10. **Criterios de aceptación:** cada archivo pertenece a exactamente un módulo o a `__root__`; las aristas de módulo tienen evidencia de build; el grafo sigue siendo determinista.
11. **Dependencias:** `TASK-006`, `TASK-007`, `TASK-009`; mejora `TASK-012`, `TASK-015` y `TASK-039`.
12. **Riesgos:** complejidad Maven/Gradle; falsos módulos; ruptura del schema; tiempo de análisis.
13. **Estado real:** **derivada**, no ejecutada. No hay evidencia de que el repo actual analice multi-módulo correctamente.
14. **Resultado esperado:** modelo con módulos explícitos y trazables.
15. **Instrucciones al ejecutor:** no infieras módulos por nombres de carpeta; si el build no se puede interpretar, registra `PARTIAL` y explica por qué.
16. **Checklist:** `- [ ]` Maven; `- [ ]` Gradle; `- [ ]` `module_id`; `- [ ]` aristas; `- [ ]` fixtures; `- [ ]` schema; `- [ ]` exporters; `- [ ]` determinismo.

### TASK-036 — Asegurar accesibilidad y legibilidad de las salidas

1. **Objetivo:** que la documentación generada y, si existe, el dashboard sean legibles por personas con distintas capacidades y por herramientas de asistencia.
2. **Problema actual:** el chat pide onboarding y dashboard mínimo, pero no menciona accesibilidad. El repo tiene dashboard React con tema oscuro, modales y diagramas; no hay evidencia de auditoría WCAG.
3. **Contexto técnico:** `REQ-UX-002`, `REQ-UX-003`, `REQ-UX-005`; dashboard condicionado por `OPEN-02`.
4. **Requisitos:** `REQ-UX-002`, `REQ-UX-003`, `REQ-UX-005`.
5. **Análisis de solución:** aplicar WCAG 2.2 AA al dashboard (semántica, foco, teclado, contraste, zoom, movimiento reducido); en documentación, jerarquía de encabezados, texto alternativo para diagramas, tablas con encabezados y ausencia de información solo por color.
6. **Plan paso a paso:** (1) auditar salidas actuales; (2) definir checklist; (3) corregir semántica y foco; (4) añadir fallback textual a Mermaid; (5) probar contraste y zoom; (6) automatizar auditoría; (7) documentar límites.
7. **Contratos:** `docs/ux/ACCESSIBILITY.md`, checklist de revisión, `audit` de accesibilidad, plantilla Markdown accesible.
8. **Casos límite:** tema claro/oscuro; 200 % de zoom; lector de pantalla; `prefers-reduced-motion`; diagramas grandes; tablas anchas; PDF si se confirma.
9. **Tests:** 0 violaciones críticas en `axe` si hay UI; navegación completa por teclado; contraste mínimo; encabezados sin saltos; diagrama con descripción textual.
10. **Criterios de aceptación:** toda salida cumple el checklist; la información crítica no depende del color; el dashboard es operable sin ratón; se documenta lo no cubierto.
11. **Dependencias:** `TASK-015`, `TASK-016`, `TASK-018`.
12. **Riesgos:** scope creep visual; rehacer el dashboard; falsa sensación de cumplimiento por una sola herramienta.
13. **Estado real:** **derivada**. La parte documental es ejecutable ya; la parte de UI queda bloqueada por `OPEN-02`.
14. **Resultado esperado:** salidas utilizables y auditables, no solo “bonitas”.
15. **Instrucciones al ejecutor:** no declares WCAG AA por usar una herramienta; documenta método, alcance y excepciones.
16. **Checklist:** `- [ ]` auditoría; `- [ ]` semántica; `- [ ]` teclado; `- [ ]` contraste; `- [ ]` zoom; `- [ ]` diagramas; `- [ ]` checklist; `- [ ]` límites.

### TASK-037 — Declarar licencia, SBOM y cadena de suministro

1. **Objetivo:** que APKG se pueda distribuir con licencia clara, dependencias inventariadas y sin componentes incompatibles.
2. **Problema actual:** `pyproject.toml` declara MIT, pero no hay evidencia de revisión de licencias transitivas, avisos de terceros ni SBOM. El repo incluye extras de PDF con dependencias pesadas.
3. **Contexto técnico:** `REQ-TEC-002`, `REQ-OPS-002`, `REQ-NF-008`; wheel, Docker y publicación.
4. **Requisitos:** `REQ-TEC-002`, `REQ-OPS-002`, `REQ-NF-008`.
5. **Análisis de solución:** fijar SPDX de APKG; generar `THIRD_PARTY_NOTICES.md`; producir SBOM CycloneDX por release; comprobar licencias en CI; separar dependencias runtime, dev y extras; revisar base image y gramáticas tree-sitter.
6. **Plan paso a paso:** (1) inventariar dependencias; (2) clasificar licencias; (3) detectar incompatibilidades; (4) generar avisos; (5) generar SBOM; (6) automatizar en release; (7) archivar evidencia.
7. **Contratos:** `LICENSE`, `THIRD_PARTY_NOTICES.md`, `sbom/apkg-<version>.cdx.json`, job de CI, política de licencias.
8. **Casos límite:** licencias transitivas; dual licensing; fuentes empaquetadas en PDF; base image Docker; dependencias solo dev; componentes sin licencia declarada; uso comercial.
9. **Tests:** SBOM válido; toda dependencia runtime tiene licencia; el build falla ante denylist; los avisos coinciden con el lockfile.
10. **Criterios de aceptación:** licencia única y explícita; SBOM reproducible; avisos completos; ninguna dependencia incomparable con distribución prevista.
11. **Dependencias:** `TASK-021`, `TASK-024`; relacionada con `Q-09`.
12. **Riesgos:** incumplimiento legal; SBOM desactualizado; falso positivo que bloquee el release.
13. **Estado real:** **derivada**, no ejecutada. `Q-09` sigue abierta.
14. **Resultado esperado:** release distribuible con cadena de suministro demostrable.
15. **Instrucciones al ejecutor:** no cambies la licencia sin decisión del propietario; no inventes compatibilidades; marca `PENDIENTE` lo que requiera legal.
16. **Checklist:** `- [ ]` inventario; `- [ ]` SPDX; `- [ ]` avisos; `- [ ]` SBOM; `- [ ]` CI; `- [ ]` Docker; `- [ ]` evidencia; `- [ ]` revisión legal.

### TASK-038 — Implementar caché incremental con invalidación verificable

1. **Objetivo:** acelerar análisis repetidos sin producir nunca resultados obsoletos ni romper el determinismo.
2. **Problema actual:** el prompt permite caché solo con invalidación explícita; el repo tiene `apkg/cache/`, pero no hay evidencia de una matriz de invalidación probada.
3. **Contexto técnico:** `REQ-TEC-014`, `REQ-NF-003`, `REQ-NF-006`; fingerprints y pipeline.
4. **Requisitos:** `REQ-TEC-014`, `REQ-NF-003`, `REQ-NF-006`.
5. **Análisis de solución:** clave de caché content-addressed con versión de herramienta, schema, parser, configuración, contenido del archivo y cierre de dependencias; caché por archivo y por fase; `--no-cache`; validación de integridad; purga; salida idéntica con y sin caché.
6. **Plan paso a paso:** (1) definir clave; (2) definir layout; (3) implementar hit/miss; (4) invalidar por versión y configuración; (5) detectar corrupción; (6) probar matriz; (7) medir mejora.
7. **Contratos:** `cache/manifest.json`, `apkg cache info`, `apkg cache purge`, códigos de error, documentación de invalidación.
8. **Casos límite:** cambio solo de mtime; reloj; symlinks; escritura parcial; ejecución concurrente; caché corrupta; upgrade de parser; mismo contenido en rutas distintas.
9. **Tests:** hit/miss correctos; invalidación por cada dimensión; caché corrupta se ignora y se reconstruye; JSON byte a byte idéntico con y sin caché; no se cachean secretos.
10. **Criterios de aceptación:** nunca se sirve un resultado obsoleto; el ahorro se mide; la caché se puede desactivar y borrar; el determinismo se mantiene.
11. **Dependencias:** `TASK-011`, `TASK-013`, `TASK-014`; alimenta `TASK-019`.
12. **Riesgos:** resultados obsoletos silenciosos; corrupción; complejidad prematura; falsa mejora de rendimiento.
13. **Estado real:** **derivada**, opcional en V1. No ejecutada.
14. **Resultado esperado:** caché conservadora, medible y reversible.
15. **Instrucciones al ejecutor:** si dudas, desactiva la caché. Es preferible un análisis lento y correcto a uno rápido y obsoleto.
16. **Checklist:** `- [ ]` clave; `- [ ]` layout; `- [ ]` hit/miss; `- [ ]` invalidación; `- [ ]` corrupción; `- [ ]` purga; `- [ ]` determinismo; `- [ ]` benchmark.

### TASK-039 — Ejecutar un piloto real con repositorio y usuario

1. **Objetivo:** comprobar que APKG V1 es útil y comprensible en un repositorio real que no fue creado para la demo.
2. **Problema actual:** la validación del repo actual es E2E de la aplicación, no un piloto del producto APKG V1. El chat no contiene ningún piloto con usuario real.
3. **Contexto técnico:** `REQ-CAL-001`, `REQ-CAL-005`, `REQ-ROAD-006`, `REQ-UX-005`; gates de release.
4. **Requisitos:** `REQ-CAL-001`, `REQ-CAL-005`, `REQ-ROAD-006`, `REQ-UX-005`.
5. **Análisis de solución:** protocolo con consentimiento, anonimización, cuestionario previo, ejecución observada, medición de tiempo y errores, triaje de defectos y decisión go/no-go. Un solo repo y un solo usuario son suficientes para empezar, pero deben declararse.
6. **Plan paso a paso:** (1) elegir repo y usuario; (2) obtener consentimiento; (3) definir métricas; (4) ejecutar; (5) observar fricción; (6) clasificar defectos; (7) escribir informe; (8) decidir.
7. **Contratos:** `docs/pilot/PROTOCOL.md`, `docs/pilot/REPORT.md`, consentimiento, plantilla de incidencias, anexo de evidencias.
8. **Casos límite:** código confidencial; sin red; usuario no disponible; repo >5.000 archivos; patrones no soportados; expectativas irreales; sesgo del autor.
9. **Tests:** checklist de piloto; métricas registradas; ningún dato personal en el informe; cada defecto con severidad y tarea.
10. **Criterios de aceptación:** al menos un repo real y un usuario; informe con evidencia; defectos priorizados; decisión go/no-go explícita.
11. **Dependencias:** `TASK-020`, `TASK-021`, `TASK-023`, `TASK-024`, `TASK-035`.
12. **Riesgos:** fuga de datos; conclusiones no generalizables; retraso del release; piloto de complacencia.
13. **Estado real:** **derivada**, no ejecutada.
14. **Resultado esperado:** evidencia de utilidad real, no una demo interna.
15. **Instrucciones al ejecutor:** no conviertas el piloto en una demo guiada; observa, no ayudes, y registra los fallos.
16. **Checklist:** `- [ ]` repo; `- [ ]` usuario; `- [ ]` consentimiento; `- [ ]` métricas; `- [ ]` ejecución; `- [ ]` defectos; `- [ ]` informe; `- [ ]` decisión.

### TASK-040 — Implementar `apkg doctor` y autodiagnóstico de entorno

1. **Objetivo:** diagnosticar por qué una instalación o un análisis falla, con códigos accionables y sin depender de soporte manual.
2. **Problema actual:** el objetivo es >95 % de instalación correcta en menos de 2 minutos, pero no hay herramienta de diagnóstico. El repo tiene “Doctor V2” como función de producto, que no es lo mismo que un doctor de entorno.
3. **Contexto técnico:** `REQ-NF-008`, `REQ-OPS-005`, `REQ-UX-004`, `REQ-CAL-006`; Windows y Linux.
4. **Requisitos:** `REQ-NF-008`, `REQ-OPS-005`, `REQ-UX-004`, `REQ-CAL-006`.
5. **Análisis de solución:** comprobar versión de Python, wheel, carga de tree-sitter, permisos, longitud de ruta, encoding, espacio en disco, extras opcionales, Docker y proxy. Salida humana y `--json`; exit codes; `--fix` solo para acciones seguras.
6. **Plan paso a paso:** (1) enumerar fallos conocidos; (2) definir códigos; (3) implementar checks; (4) añadir `--json`; (5) documentar; (6) probar en entornos limpios; (7) enlazar desde errores.
7. **Contratos:** `apkg doctor`, `apkg doctor --json`, `docs/TROUBLESHOOTING.md`, catálogo de códigos.
8. **Casos límite:** proxy corporativo; antivirus; rutas largas Windows; falta de runtime C; ARM; home de solo lectura; Docker sin permisos; Python 3.9.
9. **Tests:** simulación de cada fallo; exit code correcto; JSON estable; ningún falso `OK`; funciona sin red.
10. **Criterios de aceptación:** cada fallo conocido tiene check y remedio; el doctor no modifica nada sin `--fix`; el informe es comprensible.
11. **Dependencias:** `TASK-021`, `TASK-023`; apoya `TASK-039`.
12. **Riesgos:** falsa confianza; checks que pasan en la máquina del autor; `--fix` destructivo.
13. **Estado real:** **derivada**, no ejecutada.
14. **Resultado esperado:** instalación diagnosticable y soporte reproducible.
15. **Instrucciones al ejecutor:** no ocultes fallos para que el doctor “pase”; un doctor que siempre dice OK es peor que no tenerlo.
16. **Checklist:** `- [ ]` checks; `- [ ]` códigos; `- [ ]` `--json`; `- [ ]` `--fix` seguro; `- [ ]` docs; `- [ ]` Windows; `- [ ]` Linux; `- [ ]` tests.

---

## 21. Matriz de trazabilidad requisito → tarea → verificación

### 21.1 Cómo se ha construido

- Cada requisito tiene un identificador estable.
- Cada tarea declara los requisitos que satisface.
- Cada verificación tiene un método y una evidencia esperada.
- Las tareas futuras se marcan como V2/V3/V4 y no cuentan como V1.
- Las tareas bloqueadas no se consideran cubiertas.

### 21.2 Matriz principal

| Requisitos | Tarea(s) principal(es) | Verificación | Cobertura |
|---|---|---|---|
| `REQ-CAR-001`–`REQ-CAR-006` | `TASK-033` | `V-33` | Planificada. |
| `REQ-FUN-001`–`REQ-FUN-002` | `TASK-006` | `V-06` | Planificada. |
| `REQ-FUN-003`, `REQ-FUN-017` | `TASK-007` | `V-07` | Planificada. |
| `REQ-FUN-004` | `TASK-008` | `V-08` | Planificada. |
| `REQ-FUN-005`–`REQ-FUN-007`, `REQ-FUN-018` | `TASK-009` | `V-09` | Planificada. |
| `REQ-FUN-008` | `TASK-026` | `V-26` | Futuro V2. |
| `REQ-FUN-009` | `TASK-012` | `V-12` | Planificada. |
| `REQ-FUN-010` | `TASK-015` | `V-15` | Planificada. |
| `REQ-FUN-011` | `TASK-016` | `V-16` | Planificada. |
| `REQ-FUN-012` | `TASK-015`, `TASK-016`, `TASK-017` | `V-15`, `V-16`, `V-17` | Planificada. |
| `REQ-FUN-013` | `TASK-014` | `V-14` | Planificada. |
| `REQ-FUN-014`–`REQ-FUN-015` | `TASK-010` | `V-10` | Planificada. |
| `REQ-FUN-016` | `TASK-025` | `V-25` | Condicional. |
| `REQ-NF-001` | `TASK-001`, `TASK-002` | `V-01`, `V-02` | Planificada. |
| `REQ-NF-002` | `TASK-006` | `V-06` | Planificada. |
| `REQ-NF-003` | `TASK-013`, `TASK-019` | `V-13`, `V-19` | Planificada. |
| `REQ-NF-004` | `TASK-021` | `V-21` | Planificada. |
| `REQ-NF-005` | `TASK-013` | `V-13` | Planificada. |
| `REQ-NF-006` | `TASK-011`, `TASK-020` | `V-11`, `V-20` | Planificada. |
| `REQ-NF-007` | `TASK-014` | `V-14` | Planificada. |
| `REQ-NF-008` | `TASK-021` | `V-21` | Planificada. |
| `REQ-NF-009`–`REQ-NF-010` | `TASK-019` | `V-19` | Planificada. |
| `REQ-NF-011` | `TASK-023` | `V-23` | Planificada. |
| `REQ-NF-012` | `TASK-024` | `V-24` | Planificada. |
| `REQ-TEC-001`–`REQ-TEC-002` | `TASK-008`, `TASK-021` | `V-08`, `V-21` | Planificada. |
| `REQ-TEC-003` | `TASK-021` | `V-21` | Planificada. |
| `REQ-TEC-004`, `REQ-TEC-006` | `TASK-018` | `V-18` | Condicional. |
| `REQ-TEC-005` | `TASK-017` | `V-17` | Planificada. |
| `REQ-TEC-007`–`REQ-TEC-008` | `TASK-013` | `V-13` | Planificada. |
| `REQ-TEC-009` | `TASK-012` | `V-12` | Planificada. |
| `REQ-TEC-010`–`REQ-TEC-011` | `TASK-001` | `V-01` | Planificada. |
| `REQ-TEC-012` | `TASK-023` | `V-23` | Planificada. |
| `REQ-TEC-013` | `TASK-016` | `V-16` | Planificada. |
| `REQ-TEC-014` | `TASK-013` | `V-13` | Planificada. |
| `REQ-TEC-015` | `TASK-002` | `V-02` | Planificada. |
| `REQ-KM-001`–`REQ-KM-003` | `TASK-004` | `V-04` | Planificada. |
| `REQ-KM-004` | `TASK-005` | `V-05` | Planificada. |
| `REQ-KM-005`–`REQ-KM-006` | `TASK-011` | `V-11` | Planificada. |
| `REQ-KM-007`–`REQ-KM-009` | `TASK-010` | `V-10` | Planificada. |
| `REQ-KM-010` | `TASK-014` | `V-14` | Planificada. |
| `REQ-KM-011`–`REQ-KM-012` | `TASK-005` | `V-05` | Planificada. |
| `REQ-SEC-001`–`REQ-SEC-003` | `TASK-023` | `V-23` | Planificada. |
| `REQ-SEC-004`–`REQ-SEC-007` | `TASK-027` | `V-27` | Futuro V3. |
| `REQ-SEC-008` | `TASK-023` | `V-23` | Planificada. |
| `REQ-UX-001` | `TASK-017` | `V-17` | Planificada. |
| `REQ-UX-002`–`REQ-UX-003` | `TASK-018` | `V-18` | Condicional. |
| `REQ-UX-004` | `TASK-014` | `V-14` | Planificada. |
| `REQ-UX-005` | `TASK-015` | `V-15` | Planificada. |
| `REQ-UX-006` | `TASK-025` | `V-25` | Condicional. |
| `REQ-OPS-001` | `TASK-022` | `V-22` | Planificada. |
| `REQ-OPS-002`–`REQ-OPS-003` | `TASK-021` | `V-21` | Planificada. |
| `REQ-OPS-004` | `TASK-005` | `V-05` | Planificada. |
| `REQ-OPS-005` | `TASK-024`, `TASK-032` | `V-24`, `V-32` | Parcial. |
| `REQ-CAL-001`–`REQ-CAL-004` | `TASK-020` | `V-20` | Planificada. |
| `REQ-CAL-005` | `TASK-019` | `V-19` | Planificada. |
| `REQ-CAL-006`–`REQ-CAL-007` | `TASK-020` | `V-20` | Planificada. |
| `REQ-CAL-008` | `TASK-024` | `V-24` | Planificada. |
| `REQ-ROAD-001` | `TASK-024` | `V-24` | Planificada. |
| `REQ-ROAD-002` | `TASK-026` | `V-26` | Futuro V2. |
| `REQ-ROAD-003` | `TASK-027`, `TASK-028` | `V-27`, `V-28` | Futuro V3. |
| `REQ-ROAD-004` | `TASK-029`, `TASK-030` | `V-29`, `V-30` | Futuro V4. |
| `REQ-ROAD-005` | `TASK-001` | `V-01` | Planificada. |
| `REQ-ROAD-006` | `TASK-032`, `TASK-033` | `V-32`, `V-33` | Parcial. |
| `REQ-TOOL-001`–`REQ-TOOL-004` | `TASK-031` | `V-31` | Bloqueada. |

### 21.3 Requisitos con cobertura condicional o bloqueada

| Requisito | Motivo | Qué falta | Decisión permitida |
|---|---|---|---|
| `REQ-FUN-016` | PDF no está claro en V1. | Confirmación del usuario. | Implementar o declarar non-goal. |
| `REQ-UX-006` | Depende de PDF. | Igual que anterior. | Igual que anterior. |
| `REQ-TEC-004`, `REQ-TEC-006`, `REQ-UX-002`, `REQ-UX-003` | UI no cerrada. | Confirmación de si el dashboard es V1. | CLI primero; UI opcional. |
| `REQ-SEC-004`–`REQ-SEC-007` | Son V3. | Diseño de IA. | No implementar en V1. |
| `REQ-FUN-008` | Es V2. | Plugins/eventos. | No implementar en V1. |
| `REQ-TOOL-001`–`REQ-TOOL-004` | Falta contenido de la herramienta. | Nombre/documentación legible. | No concluir; pedir fuente. |

### 21.4 Comprobación de huérfanos

- Las 40 tareas tienen al menos un requisito asociado.
- Los 100 requisitos tienen al menos una tarea o una decisión de no implementación.
- Las tareas V2–V4 no se computan como cobertura de V1.
- `TASK-031` no cubre nada hasta que se desbloquee.
- Las 7 tareas derivadas se trazan en [§21.5](#215-trazabilidad-de-las-tareas-derivadas); no aumentan el número de requisitos.

### 21.5 Trazabilidad de las tareas derivadas

| Tarea derivada | Requisitos existentes que refuerza | Verificación | Por qué no crea requisito nuevo |
|---|---|---|---|
| `TASK-034` | `REQ-NF-011`, `REQ-SEC-001`, `REQ-SEC-003`, `REQ-KM-012` | `V-34` | La privacidad ya está exigida; falta hacerla operativa. |
| `TASK-035` | `REQ-FUN-001`, `REQ-FUN-003`, `REQ-FUN-009`, `REQ-TEC-007` | `V-35` | “Proyecto” ya incluye repos multi-módulo; se explicita el contrato. |
| `TASK-036` | `REQ-UX-002`, `REQ-UX-003`, `REQ-UX-005` | `V-36` | La legibilidad ya es objetivo de onboarding. |
| `TASK-037` | `REQ-TEC-002`, `REQ-OPS-002`, `REQ-NF-008` | `V-37` | La distribución ya está en V1; falta su cadena de suministro. |
| `TASK-038` | `REQ-TEC-014`, `REQ-NF-003`, `REQ-NF-006` | `V-38` | La caché ya era condicional con invalidación explícita. |
| `TASK-039` | `REQ-CAL-001`, `REQ-CAL-005`, `REQ-ROAD-006`, `REQ-UX-005` | `V-39` | Los gates ya exigían evidencia; falta validación externa. |
| `TASK-040` | `REQ-NF-008`, `REQ-OPS-005`, `REQ-UX-004`, `REQ-CAL-006` | `V-40` | La instalación y el troubleshooting ya son requisitos. |

> **Regla:** una tarea derivada no puede introducir alcance funcional nuevo por la puerta de atrás. Si al ejecutarla aparece una capacidad que el chat no pidió, se registra como propuesta y se somete a `OPEN-08`/`OPEN-09` o a una nueva decisión.

---

## 22. Matriz de verificación

### 22.1 Verificaciones planificadas

| ID | Qué se verifica | Método | Evidencia esperada | Criterio de pase | Estado |
|---|---|---|---|---|---|
| `V-01` | Alcance y ADR | Revisión documental | `docs/adr/`, `SCOPE_V1.md` | Toda decisión con estado y fuente. | No ejecutado. |
| `V-02` | Patrones, trust y estados | Matriz de fixtures | `docs/SUPPORTED_PATTERNS.md` | Cada patrón y estado probado. | No ejecutado. |
| `V-03` | Repos de referencia | Ejecución | `examples/`, `tests/golden/` | Cuatro casos presentes. | No ejecutado. |
| `V-04` | JSON Schema | Validación | `jsonschema` + ejemplos | Válidos pasan; inválidos fallan. | No ejecutado. |
| `V-05` | Migraciones | Tests | `tests/test_migrations.py` | v1.0→actual sin crash. | No ejecutado. |
| `V-06` | Scanner | Tests | `tests/test_scanner.py` | Orden, ignore y límites correctos. | No ejecutado. |
| `V-07` | Detectores | Tests | `tests/test_detectors.py` | Java/Spring/Maven/Gradle detectados con evidencia. | No ejecutado. |
| `V-08` | Parser | Fixtures | `tests/test_parser_java.py` | Clases, métodos y errores correctos. | No ejecutado. |
| `V-09` | Endpoints y dependencias | Tabla de verdad | `tests/test_endpoints.py` | Rutas y fuentes correctas. | No ejecutado. |
| `V-10` | Confidence y procedencia | Reproducibilidad | `tests/test_confidence.py` | Mismo input, mismo score y breakdown. | No ejecutado. |
| `V-11` | Canonical y fingerprints | Vectores | `tests/test_fingerprints.py` | Hashes estables. | No ejecutado. |
| `V-12` | Grafo | Serialización | `tests/test_graph.py` | Nodos/aristas deterministas. | No ejecutado. |
| `V-13` | Pipeline y timeout | Integración | `tests/test_pipeline.py` | Resultado o error claro. | No ejecutado. |
| `V-14` | Errores e informe | Inyección de fallos | `tests/test_errors.py` | Ningún archivo perdido en silencio. | No ejecutado. |
| `V-15` | Markdown | Golden | `tests/test_markdown.py` | Secciones y estabilidad. | No ejecutado. |
| `V-16` | Mermaid | Render + golden | `tests/test_mermaid.py` | Sintaxis válida y límites. | No ejecutado. |
| `V-17` | JSON y CLI | E2E | `tests/test_cli.py` | Salidas y exit codes. | No ejecutado. |
| `V-18` | API y UI | Auditoría | `evidence/visual/audit.json` | 0 errores, rutas y responsive. | Parcial: repo actual 29/29. |
| `V-19` | Rendimiento | Benchmark | `benchmarks/results/*.json` | <120 s y memoria declarada. | No ejecutado. |
| `V-20` | Golden/determinismo | Suite | `pytest` | Suite verde y doble ejecución idéntica. | No ejecutado. |
| `V-21` | Instalación | Limpio + Docker | log de instalación | <2 min y smoke test. | No ejecutado. |
| `V-22` | Observabilidad | Inspección | `analysis_report.json` | Fases y trazas completas. | No ejecutado. |
| `V-23` | Seguridad | Tests | `tests/test_security.py` | Sin ejecución, red ni secretos. | No ejecutado. |
| `V-24` | Release | Checklist | `docs/RELEASE_V1.md` | Gates completos. | No ejecutado. |
| `V-25` | PDF | Decisión + render | `docs/PDF_EXPORT.md` | Requisito aprobado o non-goal. | Pendiente. |
| `V-26` | V2 | Suite V2 | `tests/v2/` | V1 sigue verde. | Futuro. |
| `V-27` | LLM | Red team | `tests/v3/` | Sin fuga y salida validada. | Futuro. |
| `V-28` | Multi-repo | Manifest | `tests/v3/landscape/` | Sin manifest no hay inferencia. | Futuro. |
| `V-29` | Testgen | Compilación | `tests/v4/testgen/` | Tests compilan o fallan con diagnóstico. | Futuro. |
| `V-30` | Rules | Reglas | `tests/v4/rules/` | Hallazgos reproducibles. | Futuro. |
| `V-31` | Herramienta privada | Revisión de fuentes | `docs/competitive/` | Fuente citada y sin código copiado. | Bloqueado. |
| `V-32` | Repo hardening | Auditoría | `VISUAL_05_*.md` | Condiciones cerradas. | Parcial. |
| `V-33` | KPIs carrera | Revisión | `docs/career/EVIDENCE.md` | Cada objetivo con evidencia o pendiente. | No ejecutado. |
| `V-34` | Política de datos | Auditoría + tests | `DATA_POLICY.md`, `tests/test_privacy.py` | Sin red, sin telemetría y purga verificada. | No ejecutado. |
| `V-35` | Multi-módulo | Fixtures | `examples/multi-module-*`, `tests/test_modules.py` | Cada archivo en un módulo y aristas con evidencia. | No ejecutado. |
| `V-36` | Accesibilidad | Auditoría | `ACCESSIBILITY.md`, `axe`/checklist | 0 críticas y navegación por teclado. | No ejecutado; UI condicional. |
| `V-37` | Licencia y SBOM | Validación | `sbom/*.cdx.json`, `THIRD_PARTY_NOTICES.md` | SBOM válido y licencias declaradas. | No ejecutado. |
| `V-38` | Caché | Matriz | `tests/test_cache.py` | Sin obsoletos; salida idéntica con/sin caché. | No ejecutado. |
| `V-39` | Piloto | Estudio | `docs/pilot/REPORT.md` | Repo y usuario reales; go/no-go. | No ejecutado. |
| `V-40` | Doctor | Simulación | `tests/test_doctor.py` | Cada fallo con código y remedio. | No ejecutado. |

### 22.2 Evidencia del repositorio actual, separada del plan

La validación del 2026-10-21 sobre `C:\dev\apkg` aporta:

| Comprobación | Resultado | Evidencia |
|---|---|---|
| API E2E | **36/36 PASS** | `docs/recovery/evidence/logs/api-e2e-postfix.log` |
| Auditoría visual | **29/29 PASS** | `docs/recovery/evidence/visual/audit.json` |
| Pytest | **991 passed, 4 skipped** | `docs/recovery/evidence/logs/pytest-final.log` |
| Build Vite | **exit 0**, 3.438 módulos | `VISUAL_04_FINAL_VALIDATION.md` |
| Pipeline real | 37 clases, 27 endpoints, 0,82 s | `VISUAL_04_FINAL_VALIDATION.md` |
| Veredicto | **PASS CON CONDICIONES** | `VISUAL_04_FINAL_VALIDATION.md` |

**Interpretación correcta:**

- Esto demuestra que el repositorio actual funciona de extremo a extremo en el escenario validado.
- No demuestra que cada uno de los 100 requisitos del chat esté implementado.
- No demuestra que el V1 congelado del chat sea la arquitectura exacta del repo.
- No demuestra que el PDF, el canvas o los adjuntos existan o sean correctos.

### 22.3 Condiciones abiertas del repo actual

1. `dashboard-ui/package-lock.json`: la validación previa reportó URLs de `inditex.jfrog.io`; la inspección del 2026-10-22 encuentra 157 entradas `resolved` apuntando a `registry.npmjs.org`. La condición parece resuelta, pero no hay un log de `npm ci` limpio posterior: `PENDIENTE DE VERIFICAR`.
2. `plotly` figura en el extra `dev`; si algún test o ruta runtime lo requiere fuera de `dev`, falta declararlo: `PENDIENTE DE VERIFICAR`.
3. Doctor V2, C4 e integraciones no están expuestos en la UI o no están documentados como solo API.
4. Settings no implementa el flujo esperado.
5. El “grade” de arquitectura no tiene fuente definida.
6. El README debe distinguir el dashboard React/Vite validado del Streamlit histórico.
7. El despliegue real no está validado con TLS, proxy, autenticación, CORS, límites y observabilidad.

Estas condiciones se gestionan en `TASK-032`; no se resuelven declarándolas “fuera de alcance”.

---

## 23. Plan de ejecución por fases

### 23.1 Los seis sprints de V1

| Sprint | Semanas | Objetivo | Tareas | Gate de salida |
|---|---|---|---|---|
| S1 | 1–2 | Congelar alcance y contratos. | `TASK-001`, `TASK-002`, `TASK-003` | ADR, patrones, estados y repos de referencia aprobados. |
| S2 | 3–4 | Schema, scanner y detección. | `TASK-004`, `TASK-005`, `TASK-006`, `TASK-007` | Schema valida; scanner respeta límites; detectores funcionan. |
| S3 | 5–6 | Parser y analizadores. | `TASK-008`, `TASK-009` | Fixtures de Spring pasan; errores explícitos. |
| S4 | 7–8 | Confianza, fingerprints, grafo y orquestación. | `TASK-010`, `TASK-011`, `TASK-012`, `TASK-013`, `TASK-014` | Pipeline determinista y informe de análisis. |
| S5 | 9–10 | Exporters y visualización mínima. | `TASK-015`, `TASK-016`, `TASK-017`, `TASK-018` | Markdown, Mermaid y JSON válidos; CLI estable. |
| S6 | 11–12 | Calidad, rendimiento, packaging y release. | `TASK-019`, `TASK-020`, `TASK-021`, `TASK-022`, `TASK-023`, `TASK-024` | Suite verde, benchmark, instalación y release candidate. |

### 23.2 Trabajo paralelo permitido

- `TASK-022` (observabilidad) puede empezar cuando `TASK-013` tenga etapas.
- `TASK-023` (seguridad) debe empezar antes del release, no al final.
- `TASK-032` (hardening del repo) puede ejecutarse en paralelo si no cambia el contrato de V1.
- `TASK-033` (KPIs) puede ejecutarse desde el inicio, pero no debe inventar métricas.
- `TASK-034` (política de datos) debe empezar con `TASK-023`; no se puede publicar sin ella.
- `TASK-035` (multi-módulo) debe empezar en S3, antes de estabilizar el grafo y los exporters.
- `TASK-036` (accesibilidad) se limita a documentación hasta que `OPEN-02` decida la UI.
- `TASK-037` (licencia/SBOM) se ejecuta antes de `TASK-024`; es un gate de release, no un anexo.
- `TASK-038` (caché) es P2 y se activa solo si `TASK-019` demuestra que hace falta.
- `TASK-039` (piloto) y `TASK-040` (doctor) se preparan antes de `TASK-024` y se ejecutan en el release candidate.
- `TASK-031` (herramienta privada) queda bloqueada hasta tener fuente.

### 23.3 Ruta mínima si el tiempo aprieta

Orden de recorte permitido:

1. `TASK-018` (dashboard) → opcional.
2. `TASK-025` (PDF) → opcional/no-goal.
3. `TASK-016` (diagramas avanzados) → versión básica.
4. `TASK-022` (observabilidad) → logs mínimos, no métricas.
5. `TASK-036` (accesibilidad de UI) → solo checklist documental.
6. `TASK-038` (caché) → desactivada por defecto.
7. `TASK-028`–`TASK-030` → ya están fuera de V1.

**No se puede recortar:**

- schema;
- parser;
- errores;
- determinismo;
- golden tests;
- seguridad;
- benchmark;
- instalación;
- `TASK-034` (política de datos);
- `TASK-037` (licencia/SBOM);
- `TASK-039` (piloto mínimo);
- `TASK-040` (doctor).

### 23.4 Definition of Done de V1

Una tarea no está “done” hasta que:

- [ ] El contrato está implementado.
- [ ] Tiene tests automáticos.
- [ ] Pasa en Python 3.10–3.12.
- [ ] No introduce una dependencia prohibida.
- [ ] Actualiza la documentación.
- [ ] No rompe el determinismo.
- [ ] No filtra secretos.
- [ ] Tiene evidencia ejecutada.
- [ ] Está trazada a un requisito.
- [ ] Está revisada por otra persona o por una comprobación independiente.
- [ ] Está incluida en la política de datos y no persiste secretos.
- [ ] Está inventoryada en el SBOM si añade dependencias.
- [ ] Su salida es legible y, si tiene UI, pasa el checklist de accesibilidad.
- [ ] Tiene evidencia de piloto o de benchmark cuando afecta a la experiencia.

### 23.5 Condiciones de parada

El ejecutor debe detenerse y preguntar si:

- el repo actual contradice el alcance de V1;
- un fixture no se puede validar;
- el PDF/UI sigue sin decisión y bloquea la release;
- un requisito exige LLM o multi-language;
- una dependencia no tiene wheel;
- el benchmark supera el presupuesto de forma estructural;
- se pretende declarar producción sin TLS, autenticación y proxy.

---

## 24. Riesgos, vacíos y preguntas abiertas

### 24.1 Registro de riesgos

| ID | Riesgo | Probabilidad | Impacto | Mitigación | Responsable |
|---|---|---|---|---|---|
| `R-01` | Scope creep por propuestas tempranas. | Alta | Alto | ADR y non-goals bloqueantes. | Arquitecto. |
| `R-02` | tree-sitter no captura semántica Spring compleja. | Alta | Alto | Patrones soportados, confianza baja y límites explícitos. | Parser lead. |
| `R-03` | Confidence falso o inventado. | Media | Alto | Reglas, breakdown, MIN y tests. | Datos/QA. |
| `R-04` | 2 minutos no se cumplen en 5.000 archivos. | Media | Alto | Benchmark temprano y límites. | Performance. |
| `R-05` | Instalación rota por wheel o plataforma. | Media | Alto | Prueba limpia Windows/Linux + Docker. | Release. |
| `R-06` | Adjuntos inaccesibles. | Confirmada | Medio | Marcar `PENDIENTE`, no inventar. | Analista. |
| `R-07` | Repo actual divergente del V1 del chat. | Alta | Alto | Auditoría por requisito y decisión del propietario. | Tech lead. |
| `R-08` | Herramienta privada con licencia restrictiva. | Media | Alto | Revisión legal; no copiar código. | Usuario/legal. |
| `R-09` | LLM futuro introduce fuga o alucinación. | Media | Alto | V3 con sandbox, validación y auditoría. | Seguridad. |
| `R-10` | PDF/UI se prometen sin decisión. | Alta | Medio | `OPEN-01`, `OPEN-02`; no implementar por defecto. | Product owner. |
| `R-11` | Goldens contaminados por el propio parser. | Media | Alto | Escribir salidas ideales a mano. | QA. |
| `R-12` | Documentación generada con secretos. | Media | Alto | Redacción y tests de fuga. | Seguridad. |
| `R-13` | Gobierno del modelo se relaja. | Media | Alto | RFC, migraciones y revisión. | Arquitecto. |
| `R-14` | Declarar producción con condiciones abiertas. | Media | Alto | `VISUAL_04` y `TASK-032`. | Release. |
| `R-15` | Retención o caché que conserva código o secretos más de lo debido. | Media | Alto | `TASK-034`, `TASK-038`, purga y tests. | Seguridad. |
| `R-16` | Repo multi-módulo mal modelado que mezcla artefactos homónimos. | Alta | Alto | `TASK-035`, `module_id` y fixtures. | Arquitectura. |
| `R-17` | Dependencia con licencia incompatible o SBOM incompleto. | Media | Alto | `TASK-037`, revisión legal y CI. | Release/legal. |
| `R-18` | Piloto que mide una demo guiada y no el producto real. | Media | Medio | `TASK-039`, protocolo observacional. | Producto. |

### 24.2 Vacíos de información

| Vacío | Consecuencia | Estado |
|---|---|---|
| Contenido de `Perfecto.odt` | No se sabe si el plan ampliado añadía requisitos no presentes en el chat. | `PENDIENTE DE VERIFICAR`. |
| Contenido del PDF del 13 de mayo | No se sabe si resume o amplía el prompt. | `PENDIENTE DE VERIFICAR`. |
| Contenido de `Pegado text(23).txt` | No se puede analizar la herramienta privada. | `PENDIENTE DE VERIFICAR`. |
| Canvas `Documento creado` | No se puede verificar el entregable final. | `NO DETERMINABLE`. |
| Archivos `sandbox:` | No se puede auditar el PDF/TXT generados. | `NO DETERMINABLE`. |
| Nombre de la herramienta privada | No hay comparación posible. | `NO DETERMINABLE`. |
| Métricas reales de negocio | No se puede afirmar impacto profesional. | `PENDIENTE DE VERIFICAR`. |
| Decisión PDF/UI | No se puede cerrar el alcance de V1. | `PENDIENTE DE VERIFICAR`. |
| Política de retención y telemetría | No se sabe qué datos persisten ni por cuánto tiempo. | `PENDIENTE DE VERIFICAR`; `TASK-034`. |
| Semántica multi-módulo | No se sabe si “proyecto” incluye varios módulos o solo un build. | `PENDIENTE DE VERIFICAR`; `TASK-035`. |
| Licencia y SBOM | No hay inventario legal ni decisión de distribución. | `PENDIENTE DE VERIFICAR`; `TASK-037`, `Q-09`. |

### 24.3 Preguntas que debe responder el propietario

| ID | Pregunta | Necesaria para | Estado |
|---|---|---|---|
| `Q-01` | ¿APKG V1 debe exportar PDF? | `TASK-025`, `REQ-FUN-016`. | Abierta. |
| `Q-02` | ¿El dashboard es obligatorio en V1? | `TASK-018`, `REQ-TEC-004/006`. | Abierta. |
| `Q-03` | ¿La entrada ZIP/Git es V1 o V2? | `REQ-FUN-001`. | Abierta; se asume carpeta local. |
| `Q-04` | ¿Qué herramienta privada es y dónde está su documentación? | `TASK-031`. | Bloqueada. |
| `Q-05` | ¿El repo actual es la base o se reimplementa el V1? | `TASK-032`, arquitectura. | Abierta. |
| `Q-06` | ¿Qué métricas concretas demostrarán el impacto profesional? | `TASK-033`. | Abierta. |
| `Q-07` | ¿Se permite un LLM local opcional en V1? | Alcance. | Cerrada: no. |
| `Q-08` | ¿Qué sistema operativo es el objetivo primario? | `TASK-021`. | Abierta. |
| `Q-09` | ¿Qué licencia y propietario tendrá APKG? | Distribución. | Abierta. |
| `Q-10` | ¿Se acepta que V1 no detecte reflexión/proxies/Lombok avanzado? | Expectativas. | Abierta. |
| `Q-11` | ¿Qué datos puede conservar APKG y durante cuánto tiempo? | `TASK-034`. | Abierta. |
| `Q-12` | ¿“Proyecto” incluye repos multi-módulo desde V1? | `TASK-035`. | Abierta; se recomienda que sí. |
| `Q-13` | ¿Qué licencia y obligaciones de atribución tendrá la distribución? | `TASK-037`. | Abierta. |
| `Q-14` | ¿Se acepta un piloto con un repo real, aunque sea confidencial? | `TASK-039`. | Abierta. |

### 24.4 Issue crítico: la herramienta privada

El último mensaje del usuario adjunta un TXT y pregunta qué puede adoptar. El asistente responde con un marco genérico y vuelve a pedir nombre, PDF, capturas o documentación. Por tanto:

- no se ha analizado la herramienta;
- no se sabe si el TXT contiene la documentación;
- no se puede afirmar que APKG deba incorporar nada de ella;
- la tarea queda **BLOQUEADA**, no “pendiente de redacción”.

---

## 25. Anexos, evidencia y cierre

### 25.1 Anexo A: registro de mensajes clave

| MSG | Fecha UTC | Rol | ID | Contenido clave |
|---:|---|---|---|---|
| 4 | 2026-05-12 11:56 | user | `9ccafe16-0573-4cab-b632-869baf322ed8` | Objetivos de carrera. |
| 8 | 2026-05-12 12:41 | user | `66001f6b-4bc4-413a-82f8-1300711d0350` | Idea de APKG. |
| 11 | 2026-05-12 13:27 | user | `521a7faf-3034-47b2-a6f3-5fb51c6c4811` | Segunda herramienta de tests. |
| 16 | 2026-05-12 14:02 | user | `d13d91da-9f0a-4932-88df-d2592d2978d7` | Privacidad, UI, detección, MVP. |
| 22 | 2026-05-12 14:11 | user | `352663bf-691b-42ab-952e-d0ccea2dab37` | Petición de PDF. |
| 34 | 2026-05-12 15:48 | user | `25142fa3-c75a-4d53-b52f-b9dbddf6610c` | Adjunto `Perfecto.odt`. |
| 42 | 2026-05-12 15:48 | assistant | `698072a6-64ea-4b3e-ba5d-e01065ebbe6d` | Revisión del ODT. |
| 67 | 2026-05-12 19:55 | assistant | `8712399d-a438-4685-a6a4-54305672b15f` | Documento maestro en texto. |
| 70 | 2026-05-12 19:58 | assistant | `e898f121-7d43-4d7e-85da-01070db1f86c` | Mejoras y grafo. |
| 75 | 2026-05-12 20:00 | assistant | `a6915d28-9cba-4c27-8572-c399070a5d91` | Afirmación de documento maestro. |
| 80 | 2026-05-13 05:14 | user | `4bfbc64b-7ec9-4596-b689-0ed7e73214aa` | Prompt definitivo V1. |
| 223 | 2026-05-13 05:14 | assistant | `51163005-0eb5-4fb0-8d51-6d97bd9a877a` | Crítica y recomendaciones. |
| 226 | 2026-05-13 05:15 | assistant | `1d9c9f4e-2592-4c53-b430-51349a7b8017` | `create_textdoc` redactado. |
| 228 | 2026-05-13 05:16 | assistant | `482f1e4b-3365-4d8b-aa1e-c1ef5633842a` | `update_textdoc` redactado. |
| 230 | 2026-05-13 05:16 | assistant | `47bd2324-6544-4f9f-ab2e-22461b454991` | `update_textdoc` redactado. |
| 232 | 2026-05-13 05:16 | assistant | `4ffe4f39-5273-4ce1-9ce2-454cba03837f` | Afirma fichero completo. |
| 233 | 2026-07-28 06:17 | user | `8b2b6807-e3a9-43d0-9ced-4bb25bdb0ba9` | Adjunto `Pegado text(23).txt`. |
| 245 | 2026-07-28 06:17 | assistant | `6150c2d7-96ae-4980-b16b-ef04a09d888e` | Marco de análisis de la herramienta privada. |

> Todos los IDs de esta tabla son los identificadores completos del payload decodificado. No se han reconstruido ni abreviado identificadores.

### 25.2 Anexo B: inventario de artefactos

| Artefacto | Tipo | Estado | Evidencia |
|---|---|---|---|
| PDF de guía | Documento | `DECLARADO` | Salida de herramienta MSG 25. |
| TXT de conversación | Documento | `DECLARADO` | Salida de herramienta MSG 32. |
| Documento maestro | Texto | `DECLARADO` | MSG 67. |
| Canvas | Documento | `NO DETERMINABLE` | MSG 73/226/228/230 redactados. |
| `Perfecto.odt` | Adjunto | `PENDIENTE` | MSG 34. |
| PDF del 13 de mayo | Adjunto | `PENDIENTE` | MSG 80. |
| `Pegado text(23).txt` | Adjunto | `PENDIENTE` | MSG 233. |
| Dashboard actual | Código | `VERIFICADO E2E` | `VISUAL_04`. |
| Suite actual | Tests | `VERIFICADO` | `pytest-final.log`. |

### 25.3 Anexo C: recuento del entregable

| Elemento | Cantidad |
|---|---:|
| Requisitos estables | **100** |
| Tareas | **40** (33 originales + 7 derivadas) |
| Tareas derivadas | **7** (`TASK-034`–`TASK-040`) |
| Sprints V1 | **6** |
| Matrices principales | **5** (decisiones, contradicciones, trazabilidad, verificación, riesgos) |
| Mensajes de usuario analizados | **22** |
| Respuestas visibles de asistente | **24** |
| Mensajes de código | **8** |
| Mensajes de herramienta | **155** |
| Nodos lineales | **246** |

### 25.4 Anexo D: evidencia del repositorio actual

La validación del 2026-10-21 en `C:\dev\apkg` (rama `master`, HEAD `c48549e`) concluyó:

- **API E2E:** 36/36 PASS.
- **Auditoría visual:** 29/29 PASS.
- **Pytest:** 991 passed, 4 skipped.
- **Build Vite:** exit 0, 3.438 módulos.
- **Pipeline real:** 37 clases, 27 endpoints, 0,82 s.
- **Veredicto:** PASS CON CONDICIONES.
- **No se creó commit, push ni publicación.**

Condiciones pendientes: verificar con log un `npm ci` limpio (el lockfile actual ya apunta a `registry.npmjs.org`), aclarar el alcance de `plotly` (`dev` frente a runtime), exposición de Doctor V2/C4/integraciones en UI, Settings, Grade, README y despliegue real.

### 25.5 Anexo E: qué puede hacer otra IA sin preguntar

Puede:

- leer este documento y ejecutar `TASK-001`–`TASK-024`;
- ejecutar `TASK-032`, `TASK-034`–`TASK-040` dentro de los gates descritos;
- crear ADR, schema, scanner, parser, analyzers, exporters y tests;
- medir y documentar;
- detenerse en los gates.

No puede:

- inventar el contenido de los adjuntos;
- declarar que el PDF/canvas existe;
- copiar código de la herramienta privada;
- añadir LLM, RAG, async, multi-language o test generation a V1;
- declarar producción sin cerrar `TASK-032`;
- publicar, hacer commit o push sin autorización.

### 25.6 Anexo F: checklist de cierre de este análisis

- [x] Se identificaron las 22 intervenciones del usuario.
- [x] Se identificaron las 24 respuestas visibles del asistente.
- [x] Se revisaron los 8 mensajes de código y los 155 de herramienta.
- [x] Se documentaron los adjuntos inaccesibles.
- [x] Se documentó el canvas redactado.
- [x] Se documentaron los `sandbox:` no descargables.
- [x] Se separó la validación del repo de la evidencia del chat.
- [x] Se asignaron 100 requisitos estables.
- [x] Se asignaron 40 tareas con 16 apartados (33 originales + 7 derivadas).
- [x] Se añadieron las 7 tareas derivadas con requisitos, dependencias y verificación.
- [x] Se documentó el estado real del repositorio y sus divergencias con el V1 del chat.
- [x] Se consolidaron restricciones, errores, huecos y criterios globales de aceptación.
- [x] Se construyeron las matrices de decisiones, contradicciones, trazabilidad, verificación y riesgos.
- [x] Se identificaron las decisiones obsoletas.
- [x] Se identificaron las preguntas abiertas.
- [x] No se inventó contenido de archivos inaccesibles.
- [x] No se modificó código, no se hizo commit, push ni publicación.

### 25.7 Cierre

El chat describe una idea valiosa, pero también muestra el patrón clásico de un proyecto que se expande más rápido que su evidencia: muchas decisiones correctas, varios artefactos prometidos y pocos verificables. La conclusión operativa no es “APKG está hecho”, sino:

> **APKG V1 debe construirse desde un núcleo determinista, pequeño y verificable; la IA, la UI, el PDF, el multi-repo y la generación de tests son capas posteriores.**

La prioridad absoluta es:

1. congelar el alcance;
2. definir el knowledge model;
3. implementar scanner, parser y analyzers con evidencia;
4. demostrar determinismo y errores explícitos;
5. generar documentación y diagramas;
6. medir, empaquetar y verificar.

Todo lo demás puede esperar. Lo que no puede esperar es la honestidad sobre lo que no se ha verificado.

---

## 26. Estado actual del proyecto y del repositorio

> **Separación de planos:** esta sección describe el repositorio `C:\dev\apkg` tal como existe el 2026-10-22. No describe el V1 congelado del chat. Confundir ambos planos es el error más caro que puede cometer el siguiente ejecutor.

### 26.1 Ficha verificada del repositorio

| Campo | Valor | Evidencia |
|---|---|---|
| Ruta | `C:\dev\apkg` | Inspección directa. |
| Rama y HEAD de referencia | `master`, `6b7a41d` | `docs/recovery/VISUAL_04_FINAL_VALIDATION.md`. |
| Versión declarada | `2.6.0` | `pyproject.toml`, campo `version`. |
| Descripción declarada | `APKG - AI Project Knowledge Generator - Persistent Workspace Platform` | `pyproject.toml`. |
| Python mínimo | `>=3.10` | `pyproject.toml`. |
| Licencia declarada | MIT | `pyproject.toml` y `LICENSE`. |
| Dependencias runtime | `click`, `pydantic`, `attrs`, `rich`, `reportlab`, `tree-sitter`, `tree-sitter-java`, `jsonschema`, `Pygments`, `fastapi`, `uvicorn`, `websockets`, `GitPython`, `networkx` | `pyproject.toml`. |
| Extras | `dev` (incluye `plotly`), `pdf` (`weasyprint`, `Pillow`), `pdf-modern` (`playwright`) | `pyproject.toml`. |
| CLI | Presente en `apkg/cli/` | Inspección del árbol. |
| API local | FastAPI en `apkg/server/` | Inspección del árbol y validación E2E. |
| Dashboard | React 18 + Vite 5 en `dashboard-ui/` | `dashboard-ui/package.json`. |
| Tests | 48 archivos `test_*.py` en la raíz de `tests/` | Inspección del árbol. |
| Validación E2E | PASS CON CONDICIONES | `VISUAL_04_FINAL_VALIDATION.md`, 2026-10-21. |
| Estado de publicación | Sin commit, push ni despliegue en este trabajo | Restricción del encargo. |

### 26.2 Qué está verificado y qué no

| Afirmación | Estado | Base |
|---|---|---|
| El backend arranca y responde `health` | `VERIFICADO` | Validación 2026-10-21. |
| La API E2E pasa 36/36 | `VERIFICADO` | `api-e2e-postfix.log`. |
| La auditoría visual pasa 29/29 | `VERIFICADO` | `audit.json`. |
| Pytest pasa 991 y omite 4 | `VERIFICADO` | `pytest-final.log`. |
| Pytest de cierre v2.6 pasa 1015 y omite 4 | `VERIFICADO` | Ejecuci?n local del 2026-10-22. |
| Vitest de timeline/UI pasa 9/9 | `VERIFICADO` | `dashboard-ui` (2026-10-22). |
| Lighthouse accessibility alcanza 1.0 en las rutas verificadas | `VERIFICADO` | Auditor?a local del 2026-10-22. |
| El build Vite termina con exit 0 | `VERIFICADO` | `VISUAL_04`. |
| El pipeline real analiza 37 clases y 27 endpoints en 0,82 s | `VERIFICADO` en ese escenario | `VISUAL_04`. |
| El repo cumple los 100 requisitos del chat | `NO VERIFICADO` | No existe matriz requisito→test. |
| El repo es el V1 congelado del chat | `REFUTADO` | LLM, multi-language, worker, PDF y dashboard presentes. |
| El repo tiene un JSON Schema formal versionado | `REFUTADO` | No existe `schema/`; hay esquema embebido. |
| El repo no usa LLM | `REFUTADO` | `apkg/workspace/ai.py`, `apkg/server/routes/ai.py`. |
| El repo es Java only | `REFUTADO` | `LanguageRegistry` registra Python. |
| El repo es síncrono | `REFUTADO` | `apkg/worker/job_queue.py`, `worker_manager.py`. |
| El repo no exporta PDF | `REFUTADO` | Múltiples `pdf_*_exporter.py`. |
| El repo no tiene UI | `REFUTADO` | `dashboard-ui/`. |
| El repo analiza 5.000 archivos en menos de 2 minutos | `NO VERIFICADO` | No hay benchmark de ese límite en la evidencia. |
| El repo produce JSON byte a byte determinista | `NO VERIFICADO` | No se ejecutó doble análisis comparado en esta auditoría. |
| El repo está listo para producción | `NO` | Veredicto PASS CON CONDICIONES. |

### 26.3 Divergencias entre el V1 del chat y el repositorio

| ID | Dimensión | V1 congelado (chat) | Repo actual | Evidencia | Estado |
|---|---|---|---|---|---|
| `D-01` | IA | Ningún LLM, embeddings ni RAG. | Llamada real a OpenAI con `gpt-4o-mini` y fallback determinista. | `apkg/workspace/ai.py`, `apkg/server/routes/ai.py`. | `CONTRADICTORIO` (`C-16`, `OPEN-09`). |
| `D-02` | Lenguajes | Java/Spring only. | `LanguageRegistry` con Java y Python. | `apkg/parsers/__init__.py`. | `CONTRADICTORIO` (`C-17`). |
| `D-03` | Ejecución | Pipeline síncrono. | Cola de jobs, worker manager y watcher. | `apkg/worker/`. | `CONTRADICTORIO` (`C-17`). |
| `D-04` | Salidas | Markdown, Mermaid y JSON. | Además HTML, Confluence, OpenAPI y una familia de exporters PDF. | `apkg/exporters/`. | `EXCEDE EL ALCANCE`. |
| `D-05` | Interfaz | CLI primero; dashboard opcional. | Dashboard React/Vite con once secciones y auditoría visual. | `dashboard-ui/`, `VISUAL_04`. | `EXCEDE EL ALCANCE` (`OPEN-02`). |
| `D-06` | Contrato de datos | JSON Schema formal en `schema/`. | Esquema mínimo embebido `MODEL_SCHEMA_V1` con `schema_version` 1.0. | `apkg/model/model_builder.py`. | `PARCIAL` (`C-18`). |
| `D-07` | Posicionamiento | “Generador de conocimiento y documentación”. | “Persistent Workspace Platform”. | `pyproject.toml`. | `DIVERGENTE`. |
| `D-08` | Persistencia | Local-first y stateless por defecto. | Workspace, `APKG_HOME`, caché, snapshots e integración Git. | `apkg/workspace/`, `apkg/cache/`, `apkg/git_integration/`. | `TENSIÓN` (`REQ-NF-011`). |
| `D-09` | Límites | 5.000 archivos y 2 minutos. | No hay evidencia de que esos límites estén aplicados y medidos. | Ausencia de benchmark del límite. | `PENDIENTE DE VERIFICAR`. |
| `D-10` | Versión | V1 en 12 semanas. | `2.6.0`, sin ADR que declare qué es V1. | `pyproject.toml`, ausencia de `docs/adr/`. | `PENDIENTE DE VERIFICAR`. |

### 26.4 Activos reutilizables del repositorio

| Activo | Qué aporta | Reutilización en V1 | Riesgo |
|---|---|---|---|
| `apkg/scanner/` | Recorrido y exclusiones. | Alta, tras verificar `.apkgignore` y límites. | Puede no respetar el contrato exacto. |
| `apkg/parsers/java_parser.py` | Parsing Java con tree-sitter. | Alta. | Cobertura Spring no verificada. |
| `apkg/model/model_builder.py` | Construcción del modelo y validación embebida. | Media; sustituir por schema formal. | Esquema incompleto. |
| `apkg/confidence/` | Scores y breakdown. | Alta, si las reglas son deterministas. | Reglas no auditadas contra el prompt. |
| `apkg/fingerprint/` | Hashes. | Alta, si el JSON es canónico. | Canonicalización no verificada. |
| `apkg/graph/` | Grafo y serialización. | Alta. | Relaciones multi-módulo pueden colisionar. |
| `apkg/exporters/` | Markdown, Mermaid, JSON y más. | Media; recortar a V1. | Superficie excesiva y mantenimiento. |
| `apkg/cli/` | Punto de entrada. | Alta. | Contratos y exit codes por verificar. |
| `tests/` | 991 tests ejecutados. | Alta como base, no como prueba de V1. | Prueban el repo actual, no el contrato del chat. |
| `apkg/worker/` | Async y jobs. | **No** para V1. | Contradice `DEC-03`. |
| `apkg/workspace/ai.py` | LLM. | **No** para V1. | Contradice `DEC-08`. |

> **Regla de reutilización:** un activo es reutilizable si cumple el contrato del V1, no porque ya exista. La existencia de código no es evidencia de conformidad.

### 26.5 Hipótesis de línea base

| Hipótesis | Definición | Qué implicaría | Coste | Riesgo | Valoración |
|---|---|---|---|---|---|
| `H1` | El repo actual **es** el V1 y el chat quedó obsoleto. | Reescribir requisitos, aceptar LLM/multi-language/worker/PDF/UI como V1 y renunciar a la congelación. | Bajo en código, alto en coherencia. | Pérdida de foco y de la promesa determinista. | `DESCARTABLE` salvo decisión explícita. |
| `H2` | El repo es un laboratorio **V2+**; V1 es un **perfil** estricto del repo. | Congelar un perfil V1, aislar LLM/worker/multi-language/PDF/UI tras flags, validar el contrato y publicar el perfil. | Medio. | Complejidad de flags y deuda de dos productos. | **Recomendada como propuesta**, no decidida. |
| `H3` | Se **re-scopea** V1 a la realidad del repo. | Aceptar el producto ampliado, re-baselinar requisitos, tests y calendario. | Alto. | Se pierde la ventaja de un núcleo pequeño y verificable. | `POSPUESTA` hasta que el propietario decida. |

**Recomendación razonada (no decisión):** `H2`. Permite conservar el valor ya construido sin mentir sobre el alcance: el repo sigue siendo el laboratorio, y V1 se define como un perfil verificable con LLM, worker, multi-language, PDF y dashboard apagados o fuera del gate. La decisión corresponde al propietario (`OPEN-08`, `Q-05`).

### 26.6 Lo que no se puede concluir

- No se puede concluir que APKG V1 esté implementado.
- No se puede concluir que el repo actual sea el producto del chat.
- No se puede concluir que los 991 tests cubran los 100 requisitos.
- No se puede concluir que el análisis sea determinista sin una prueba de doble ejecución.
- No se puede concluir que los límites de 5.000 archivos y 2 minutos se cumplan.
- No se puede concluir que el PDF, el canvas o los adjuntos del chat existan.
- No se puede concluir nada sobre la herramienta privada.

---

## 27. Restricciones y condiciones obligatorias consolidadas

> Esta sección no añade requisitos: consolida los que ya están en las secciones 8–15 y en el prompt de V1. Sirve como lista de control para que ninguna restricción se pierda entre tablas.

### 27.1 Restricciones de alcance

| ID | Restricción | Fuente | Cumplimiento | Consecuencia si se viola |
|---|---|---|---|---|
| `RES-01` | V1 solo Java/Spring Boot. | `DEC-04`, `REQ-NF-001` | El pipeline marca otros lenguajes como `UNSUPPORTED`. | Se rompe el foco y el presupuesto. |
| `RES-02` | Entrada: carpeta local. ZIP/Git fuera de V1. | `REQ-FUN-001`, `OPEN-03` | El comando acepta una ruta de directorio. | Se añade superficie de red y seguridad. |
| `RES-03` | Sin LLM, embeddings ni RAG en V1. | `DEC-08`, `REQ-TEC-011` | Sin claves ni llamadas a modelos. | Se pierde determinismo y privacidad. |
| `RES-04` | Sin workers, colas ni async en V1. | `DEC-03`, `REQ-NF-005` | Un comando secuencial. | Se multiplican estados y fallos. |
| `RES-05` | Sin multi-repo ni inferencia entre repos. | `DEC-15`, `ROAD-003` | Un repo por ejecución. | Relaciones especulativas. |
| `RES-06` | Generación de tests fuera de V1. | `DEC-16`, `ROAD-004` | Producto separado, V4. | Contamina el núcleo. |
| `RES-07` | PDF y dashboard son condicionales. | `DEC-09`, `DEC-17`, `OPEN-01`, `OPEN-02` | No bloquean la release. | Se promete lo no decidido. |
| `RES-08` | No ejecutar código del repo analizado. | `REQ-TEC-012`, `REQ-SEC-002` | Solo lectura de archivos. | Riesgo de seguridad y reproducibilidad. |

### 27.2 Restricciones técnicas

| ID | Restricción | Fuente | Cumplimiento |
|---|---|---|---|
| `RES-09` | Parser único: `tree-sitter-java`. | `DEC-02`, `REQ-TEC-001` | Sin JavaParser, Spoon ni compilador Java. |
| `RES-10` | Python 3.10+. | `REQ-NF-004` | CI en 3.10, 3.11 y 3.12. |
| `RES-11` | Wheel precompilado de tree-sitter. | `REQ-TEC-002` | Sin toolchain C/C++ en instalación. |
| `RES-12` | Máximo 5.000 archivos y 2 minutos. | `REQ-NF-002`, `REQ-NF-003` | Error claro al superar el límite. |
| `RES-13` | Salida determinista. | `REQ-NF-006` | JSON canónico y fingerprints estables. |
| `RES-14` | `schema_version` y migraciones. | `REQ-KM-003`, `REQ-KM-004` | Ningún modelo sin versión. |
| `RES-15` | Procedencia y confidence por artefacto. | `REQ-FUN-014`, `REQ-FUN-015` | Sin archivo/línea no está completo. |
| `RES-16` | Grafo en memoria, sin Neo4j. | `DEC-07`, `REQ-TEC-009` | JSON serializable. |

### 27.3 Restricciones de seguridad y privacidad

| ID | Restricción | Fuente | Cumplimiento |
|---|---|---|---|
| `RES-17` | Análisis local-first y sin red por defecto. | `REQ-NF-011`, `REQ-SEC-001` | Sin telemetría ni subida de código. |
| `RES-18` | Sin secretos en logs, JSON ni documentación. | `REQ-SEC-003` | Redacción y tests de fuga. |
| `RES-19` | Sin publicación, commit, push ni despliegue sin autorización. | `REQ-SEC-008` | Acción explícita del usuario. |
| `RES-20` | No inventar contenido de adjuntos inaccesibles. | Encargo | Etiquetas `PENDIENTE`/`NO DETERMINABLE`. |
| `RES-21` | No copiar código propietario de la herramienta privada. | `REQ-TOOL-001` | Solo ideas y comparación. |

### 27.4 Restricciones de calidad y entrega

| ID | Restricción | Fuente | Cumplimiento |
|---|---|---|---|
| `RES-22` | Golden tests escritos a mano, no generados por el propio parser. | `REQ-CAL-001`, `R-11` | Salidas ideales versionadas. |
| `RES-23` | No perder archivos en silencio. | `REQ-NF-007` | Estado y código por archivo. |
| `RES-24` | No declarar “done” sin evidencia ejecutada. | `REQ-CAL-008`, `§23.4` | Log, fecha y commit. |
| `RES-25` | No usar el porcentaje de cobertura como sustituto de calidad. | `REQ-CAL-007` | Pruebas de comportamiento. |
| `RES-26` | No declarar producción con condiciones abiertas. | `R-14`, `TASK-032` | Cierre documentado. |
| `RES-27` | No introducir una dependencia sin inventariarla. | `TASK-037` | SBOM y avisos. |

### 27.5 Restricciones del encargo actual

| ID | Restricción | Cumplimiento |
|---|---|---|
| `RES-28` | El entregable es un Markdown UTF-8 con enlaces internos, IDs estables, tablas y bloques de código. | Este documento. |
| `RES-29` | No se debe modificar el repositorio para “demostrar” el análisis. | Sin cambios de código en este trabajo. |
| `RES-30` | Se debe distinguir `CONFIRMADO`, `DECLARADO`, `PROPUESTO`, `VERIFICADO`, `DESCARTADO`, `PENDIENTE DE VERIFICAR` y `NO DETERMINABLE`. | Etiquetas usadas en todo el documento. |
| `RES-31` | Se debe poder ejecutar el plan sin haber leído el chat. | Tareas, contratos y criterios de aceptación explícitos. |

### 27.6 Precedencia normativa

Cuando dos fuentes choquen, se aplica este orden:

1. **Declaración explícita y posterior del usuario** en la conversación.
2. **Prompt de V1 del 13 de mayo de 2026** (MSG 80), por ser la congelación más específica.
3. **Propuestas del asistente aceptadas o no rebatidas**, solo si no contradicen 1 o 2.
4. **Comportamiento observado del repositorio**, que **nunca** prevalece sobre 1 o 2; solo informa del estado real.
5. **Inferencias de este documento**, marcadas como `PROPUESTO` o `PENDIENTE`.

> Si el repositorio hace algo distinto de lo que el usuario congeló, el repositorio es evidencia de deuda, no una enmienda silenciosa al alcance.

### 27.7 Restricciones negociables y no negociables

| No negociables en V1 | Negociables o condicionales |
|---|---|
| Java/Spring only | Dashboard mínimo |
| tree-sitter only | PDF |
| Sync | Diagramas avanzados |
| Sin LLM | Observabilidad detallada |
| 5.000 archivos / 2 minutos | Caché |
| Determinismo | Accesibilidad de UI (la documental no es negociable) |
| Schema versionado y migraciones | Piloto ampliado a más de un repo |
| Errores explícitos | Formato exacto de los informes |
| Local-first | Docker como único método de distribución |

---

## 28. Errores conocidos y problemas pendientes

> **Definición:** un “error” aquí es una divergencia verificable entre lo que el proyecto declara y lo que el repositorio o la evidencia muestran. No es una lista de culpas; es una lista de trabajo.

### 28.1 Registro de errores y deuda

| ID | Error o deuda | Evidencia | Severidad | Estado | Tarea |
|---|---|---|---|---|---|
| `E-01` | Identidad del producto divergente: “Persistent Workspace Platform” frente a “generador de conocimiento”. | `pyproject.toml`. | Media | `CONFIRMADO` | `TASK-001` |
| `E-02` | El repo incluye capacidades que el V1 congelado prohíbe. | `D-01`–`D-05`. | Alta | `CONFIRMADO` | `TASK-001`, `OPEN-08` |
| `E-03` | No existe `schema/` ni JSON Schema formal versionado. | `Test-Path schema` = falso; esquema embebido. | Alta | `CONFIRMADO` | `TASK-004` |
| `E-04` | Lógica de IA duplicada en `workspace/ai.py` y `server/routes/ai.py`. | Dos archivos con el mismo bloque OpenAI. | Media | `CONFIRMADO` | `TASK-027`, `OPEN-09` |
| `E-05` | `LanguageRegistry` registra Python y contradice Java only. | `apkg/parsers/__init__.py`. | Alta | `CONFIRMADO` | `TASK-002`, `TASK-026` |
| `E-06` | Worker y cola de jobs contradicen el pipeline síncrono. | `apkg/worker/`. | Alta | `CONFIRMADO` | `TASK-013`, `TASK-026` |
| `E-07` | Superficie de exporters PDF/HTML/Confluence/OpenAPI muy superior a V1. | `apkg/exporters/`. | Media | `CONFIRMADO` | `TASK-001`, `TASK-025` |
| `E-08` | Dashboard complejo y validado antes de estabilizar el contrato V1. | `dashboard-ui/`, `VISUAL_04`. | Media | `CONFIRMADO` | `TASK-018`, `OPEN-02` |
| `E-09` | Condición de lockfile con registry privado. | `VISUAL_04` la declara; el lockfile actual muestra 157 URLs de `registry.npmjs.org`. | Media | `PENDIENTE DE VERIFICAR`: parece resuelta, falta un `npm ci` limpio registrado. | `TASK-032` |
| `E-10` | `plotly` solo figura en el extra `dev`. | `pyproject.toml`. | Baja | `PENDIENTE DE VERIFICAR`: si es dependencia runtime, falta declararla. | `TASK-032` |
| `E-11` | Doctor V2, C4 e integraciones no están expuestos en la UI o no se documentan como API. | `VISUAL_04`, sección 5. | Media | `PENDIENTE DE VERIFICAR` | `TASK-032` |
| `E-12` | El flujo de Settings no implementa lo esperado. | `VISUAL_04`, sección 5. | Media | `PENDIENTE DE VERIFICAR` | `TASK-032` |
| `E-13` | El “grade” de arquitectura (70) no tiene fuente definida. | `VISUAL_04`. | Media | `PENDIENTE DE VERIFICAR` | `TASK-032` |
| `E-14` | README no distingue con claridad el dashboard React del Streamlit histórico. | `VISUAL_04`. | Baja | `PENDIENTE DE VERIFICAR` | `TASK-032` |
| `E-15` | Despliegue real sin TLS, proxy, autenticación, CORS, límites ni observabilidad validados. | `VISUAL_04`. | Alta | `PENDIENTE DE VERIFICAR` | `TASK-032` |
| `E-16` | Adjuntos del chat inaccesibles. | `Perfecto.odt`, PDF, TXT. | Media | `PENDIENTE DE VERIFICAR` | `TASK-031` |
| `E-17` | La vista pública solo renderiza 6 mensajes. | DOM vs payload de 246 nodos. | Baja | `CONFIRMADO`; riesgo de análisis incompleto si no se decodifica. | Este documento |
| `E-18` | Herramienta privada sin fuente útil. | MSG 233/245. | Media | `BLOQUEADA` | `TASK-031` |
| `E-19` | La afirmación de “documento maestro completo” no es verificable. | MSG 75/232 frente a canvas redactado. | Media | `NO DETERMINABLE` | `TASK-001` |
| `E-20` | No hay trazabilidad requisito→test en el repo. | Ausencia de matriz. | Alta | `CONFIRMADO` | `TASK-020`, `TASK-024` |

### 28.2 Prioridad de corrección

1. **Antes de escribir código:** `E-02`, `E-03`, `E-20` y la decisión `OPEN-08`/`OPEN-09`.
2. **Antes de la release:** cerrar o documentar `E-01`, `E-09`–`E-15`; dejar `E-16` y `E-18` explícitamente bloqueadas.
3. **Después de la release:** `E-04`–`E-08`, que son deuda de arquitectura del laboratorio, no del perfil V1.

### 28.3 Lo que no es un error

- Que el repo tenga más funciones que el V1: es deuda de alcance, no un bug.
- Que el dashboard exista: es una decisión abierta, no una violación automática.
- Que el esquema esté embebido: es un contrato parcial, no una ausencia total.
- Que haya tests: es un activo, aunque no pruebe el contrato correcto.

---

## 29. Funcionalidades y requisitos potencialmente olvidados

> **Criterio:** un hueco entra aquí si el chat lo exige de forma implícita, si un repo Java real lo necesita para no producir resultados engañosos, o si su ausencia invalida un gate. No entra si es una idea nueva sin anclaje en requisitos.

### 29.1 Huecos cubiertos por tareas derivadas

| ID | Hueco | Por qué se olvidó | Riesgo si no se cubre | Tarea |
|---|---|---|---|---|
| `H-01` | Política de datos, retención y telemetría. | El chat habla de privacidad, no de ciclo de vida del dato. | Persistencia indefinida de código o secretos. | `TASK-034` |
| `H-02` | Repositorios Java multi-módulo. | “Proyecto” se asumió como un único build. | Artefactos homónimos mezclados y grafo incorrecto. | `TASK-035` |
| `H-03` | Accesibilidad y legibilidad de salidas. | Se priorizó el contenido sobre la forma. | Documentación y UI inutilizables para parte del equipo. | `TASK-036` |
| `H-04` | Licencia, avisos y SBOM. | Se asumió que `license = "MIT"` bastaba. | Release legalmente insegura. | `TASK-037` |
| `H-05` | Caché con invalidación verificable. | Se mencionó como opción, sin contrato. | Resultados obsoletos silenciosos. | `TASK-038` |
| `H-06` | Piloto con repo y usuario reales. | Se confundió validación E2E con validación de producto. | Se declara utilidad sin evidencia externa. | `TASK-039` |
| `H-07` | Doctor de entorno y troubleshooting. | Se confió en que la instalación “funcionaría”. | Soporte manual y tasa de éxito desconocida. | `TASK-040` |

### 29.2 Huecos menores absorbidos por tareas existentes

| Hueco | Dónde se cubre | Nota |
|---|---|---|
| Symlinks, junctions y bucles de directorios. | `TASK-006` | Deben tener política explícita y no colgar el scanner. |
| Encoding, BOM, CRLF y archivos binarios. | `TASK-006`, `TASK-014` | Un archivo no legible debe quedar `UNPARSEABLE`, no desaparecer. |
| Exit codes y modo CI. | `TASK-017` | La CLI debe ser automatizable. |
| Idioma de la documentación generada. | `TASK-015` | V1 puede ser español/inglés; no se decide aquí. |
| Precedencia de configuración (CLI, env, archivo). | `TASK-017` | Sin precedencia clara, el resultado no es reproducible. |
| Raíz de monorepo y módulo por defecto. | `TASK-035` | `__root__` explícito. |
| Archivos gigantes y límites por archivo. | `TASK-006` | Presupuesto antes de parsear. |
| Rutas largas en Windows. | `TASK-040` | Check y remedio. |

### 29.3 Huecos que siguen abiertos

| ID | Hueco | Estado | Qué falta |
|---|---|---|---|
| `H-08` | Migración de los modelos del repo `2.6.0` al schema V1. | `PENDIENTE DE VERIFICAR` | Inventario de campos y migrador. |
| `H-09` | Línea base de hardware para el benchmark. | `PENDIENTE DE VERIFICAR` | CPU, RAM, disco y sistema operativo de referencia. |
| `H-10` | Modelo de negocio, precio y soporte. | `NO DETERMINABLE` | Decisión del propietario. |
| `H-11` | Residencia de datos y cumplimiento legal. | `PENDIENTE DE VERIFICAR` | Jurisdicción y datos reales. |
| `H-12` | Licencia de la herramienta privada y de sus ideas. | `NO DETERMINABLE` | Fuente y revisión legal. |
| `H-13` | Nombre comercial y marca. | `PENDIENTE DE VERIFICAR` | Decisión del propietario. |
| `H-14` | Consentimiento y contenido de telemetría. | `PENDIENTE DE VERIFICAR` | `TASK-034`. |
| `H-15` | SLA, soporte y política de deprecación. | `PENDIENTE DE VERIFICAR` | Fuera de V1 técnico, dentro de producto. |
| `H-16` | Versionado de la documentación generada. | `PENDIENTE DE VERIFICAR` | ¿Se versiona con el repo o se regenera? |

### 29.4 Regla de gestión de huecos

Un hueco nuevo no se convierte en requisito por conveniencia. Se registra con:

1. evidencia de que existe;
2. requisito existente al que afecta;
3. riesgo de no cubrirlo;
4. tarea propuesta;
5. decisión de incluirlo en V1, posponerlo o descartarlo.

Si no hay evidencia, se marca `PENDIENTE DE VERIFICAR` y no se implementa.

---

## 30. Criterios globales de aceptación de V1

> **Principio:** V1 no se acepta por “funcionar en la demo”. Se acepta cuando cada gate tiene evidencia ejecutada, reproducible y trazable a un requisito.

### 30.1 Gates de aceptación

| Gate | Criterio | Evidencia mínima | Bloquea |
|---|---|---|---|
| `G0` | Línea base decidida: `OPEN-08` y `OPEN-09` cerradas; alcance V1 firmado. | ADR con decisión, fecha y consecuencias. | Todo el proyecto. |
| `G1` | Contrato de datos: schema formal, validación, versión y migración. | `schema/` + tests + modelo válido e inválido. | Parser y exporters. |
| `G2` | Análisis: scanner, detectores, parser y analyzers con procedencia. | Fixtures Java/Spring y errores explícitos. | Grafo y documentación. |
| `G3` | Determinismo y errores: doble ejecución idéntica; ningún archivo perdido. | JSON byte a byte + informe de estados. | Release. |
| `G4` | Salidas: Markdown, Mermaid y JSON consistentes; CLI estable. | Golden tests y render de Mermaid. | Release. |
| `G5` | Rendimiento e instalación: 5.000 archivos < 120 s; wheel limpio < 2 min; > 95 % de éxito. | Benchmark + instalación limpia Windows/Linux. | Release. |
| `G6` | Calidad y entrega: goldens, CI 3.10–3.12, seguridad, política de datos, SBOM, accesibilidad documental, piloto y doctor. | Suite, logs, SBOM, informe de piloto y checklist de accesibilidad. | Release. |

### 30.2 Criterios funcionales

- [ ] Un comando analiza una carpeta local y produce `model.json`, Markdown y Mermaid.
- [ ] El modelo incluye controllers, services, repositories, entities, DTOs y endpoints cuando existen.
- [ ] Cada endpoint tiene método, ruta, controller, archivo y línea; lo desconocido se marca, no se inventa.
- [ ] Cada dependencia y relación tiene evidencia y confianza.
- [ ] El informe muestra escaneados, parseados, parciales, fallidos, ignorados y no soportados.
- [ ] Los archivos de otros lenguajes se marcan `UNSUPPORTED` sin intentar parsearlos.
- [ ] Un repo multi-módulo asigna cada archivo a un módulo y no mezcla homónimos.
- [ ] La documentación generada permite onboarding sin leer todo el código.
- [ ] Los diagramas respetan límites y se pueden renderizar.
- [ ] El JSON es válido contra el schema y se puede volver a cargar.
- [ ] La misma entrada y versión producen la misma salida.
- [ ] Un fallo de parseo no elimina el archivo del informe.

### 30.3 Criterios no funcionales

- [ ] 5.000 archivos en menos de 120 s en el hardware de referencia.
- [ ] Memoria pico y CPU dentro del presupuesto declarado.
- [ ] Instalación limpia en Windows y Linux en menos de 2 minutos.
- [ ] Sin red, sin ejecución de código del repo y sin secretos en salidas.
- [ ] Python 3.10, 3.11 y 3.12 en CI.
- [ ] `apkg doctor` diagnostica los fallos conocidos.
- [ ] SBOM y avisos de terceros presentes en el artefacto.
- [ ] Accesibilidad documental verificada; UI verificada si existe.

### 30.4 V1 no se acepta si…

- el alcance sigue abierto o el repo no tiene un perfil V1 declarado;
- el schema no es formal o no hay migraciones;
- se pierde un archivo sin estado ni motivo;
- la doble ejecución produce JSON distinto;
- el benchmark no se ha ejecutado en el límite;
- la instalación depende de un registry privado o de compilar tree-sitter;
- hay LLM, worker, multi-language o PDF dentro del gate V1 sin decisión;
- el piloto no existe o se disfraza de demo;
- no hay SBOM ni política de datos;
- se declara producción con TLS, autenticación o proxy sin validar.

### 30.5 Registro de aceptación

```text
ACEPTACIÓN V1 — REGISTRO
Fecha:
Commit:
Perfil V1:
Hipótesis de línea base (H1/H2/H3):
OPEN-08: [cerrada / abierta]  OPEN-09: [cerrada / abierta]
G0: [ ]  G1: [ ]  G2: [ ]  G3: [ ]  G4: [ ]  G5: [ ]  G6: [ ]
Benchmark: ____ s / ____ MB / ____ CPU
Instalación: ____ s / ____ % éxito
Piloto: repo ____ / usuario ____ / veredicto ____
Excepciones aceptadas:
Riesgos residuales:
Firmado por:
```

---

## 31. Instrucciones maestras para la IA que continuará el proyecto

> Este apartado está escrito para ser copiado tal cual en el contexto de otra IA. No requiere el chat original; requiere obedecer la evidencia.

### 31.1 Orden de lectura obligatorio

1. [§26](#26-estado-actual-del-proyecto-y-del-repositorio): qué existe realmente.
2. [§27](#27-restricciones-y-condiciones-obligatorias-consolidadas): qué no se puede hacer.
3. [§16](#16-matriz-de-decisiones) y [§17](#17-contradicciones-cambios-y-decisiones-obsoletas): qué se decidió y qué quedó obsoleto.
4. [§18](#18-inventario-de-tareas)–[§22](#22-matriz-de-verificación): qué ejecutar y cómo verificarlo.
5. [§30](#30-criterios-globales-de-aceptación-de-v1): cuándo se puede declarar terminado.

### 31.2 Reglas epistémicas

- No afirmes que algo está implementado sin evidencia ejecutada.
- No inventes el contenido de adjuntos, canvas o archivos `sandbox:`.
- Distingue siempre: `CONFIRMADO`, `DECLARADO`, `PROPUESTO`, `VERIFICADO`, `DESCARTADO`, `REFUTADO`, `PENDIENTE DE VERIFICAR`, `NO DETERMINABLE`.
- Una propuesta del asistente no es una decisión del usuario.
- Un test que pasa no demuestra un requisito si el test no prueba ese requisito.
- Un documento que dice “completo” no es evidencia de que lo esté.

### 31.3 Antes de escribir código

1. Resolver `OPEN-08` (línea base) y `OPEN-09` (LLM). Sin esto, detenerse.
2. Escribir un ADR con la hipótesis elegida y sus consecuencias.
3. Crear el perfil V1: qué módulos, flags y dependencias entran y cuáles quedan fuera.
4. Verificar que el perfil no importa LLM, worker, multi-language, PDF ni UI en el camino crítico.
5. Definir el schema antes de tocar exporters.
6. Escribir los golden tests ideales a mano antes de generar salidas.

### 31.4 Prohibiciones absolutas

- No añadir LLM, RAG, embeddings o claves a V1.
- No añadir workers, colas o async a V1.
- No añadir lenguajes distintos de Java/Spring a V1.
- No inferir relaciones multi-repo.
- No generar tests dentro de APKG V1.
- No ejecutar `mvn`, `gradle`, `npm`, jars, scripts ni contenedores del repo analizado.
- No enviar código a la red.
- No copiar código de la herramienta privada.
- No hacer commit, push, publicación o despliegue sin autorización.
- No borrar funcionalidad del repo para “limpiar” sin ADR y tests.

### 31.5 Flujo de trabajo por tarea

1. Leer la ficha de 16 apartados de la tarea.
2. Verificar dependencias y que el gate anterior esté cerrado.
3. Escribir el contrato o actualizarlo.
4. Escribir primero los tests que fallan.
5. Implementar lo mínimo.
6. Ejecutar tests, determinismo y análisis de regresión.
7. Registrar evidencia: comando, salida, fecha, commit.
8. Actualizar la matriz de trazabilidad y el estado real.
9. Marcarla como hecha solo si cumple `§23.4`.

### 31.6 Evidencia aceptable

| Tipo | Aceptable | No aceptable |
|---|---|---|
| Test | Log con comando, fecha y resultado. | “Los tests pasan”. |
| Benchmark | JSON con hardware, versión y percentiles. | Una cifra sin contexto. |
| Instalación | Log limpio en máquina/entorno declarado. | “Funciona en mi máquina”. |
| Schema | Validación de un válido y un inválido. | Captura de pantalla. |
| Seguridad | Test de no-red, no-ejecución y redacción. | Declaración de intenciones. |
| Piloto | Informe con repo, usuario, métricas y defectos. | Demo guiada. |

### 31.7 Protocolo de parada

Detente y pregunta si:

- `OPEN-08` u `OPEN-09` siguen abiertas;
- el repo contradice el perfil V1 que se intenta construir;
- un fixture no se puede validar;
- el PDF/UI bloquea la release sin decisión;
- un requisito exige una capacidad prohibida;
- una dependencia no tiene wheel o licencia clara;
- el benchmark supera el presupuesto de forma estructural;
- el piloto revela un fallo de seguridad o de privacidad;
- se pretende declarar producción sin TLS, autenticación y proxy.

### 31.8 Prompt de arranque

```text
Vas a continuar APKG V1. Antes de escribir código:
1. Lee ANALISIS_EXHAUSTIVO_CHAT_Y_PLAN_DE_IMPLEMENTACION.md, secciones 26, 27, 16, 17, 18 y 30.
2. Comprueba si OPEN-08 (línea base) y OPEN-09 (LLM) están cerradas. Si no lo están, detente y pide decisión.
3. No asumas que el repositorio actual es el V1 del chat: inspecciona versión, dependencias y módulos.
4. Trabaja solo con Java/Spring, tree-sitter, pipeline síncrono, sin LLM, sin PDF/UI en el camino crítico.
5. Para cada tarea: lee su ficha, escribe tests, implementa, mide y adjunta evidencia.
6. No inventes contenido de adjuntos ni declares terminado nada sin log reproducible.
7. No hagas commit, push ni despliegue sin autorización.
8. Si el repositorio contradice el alcance, registra la contradicción y para.
```

### 31.9 Criterio de terminación

La IA puede declarar “V1 terminado” solo si:

- `G0`–`G6` están cerrados con evidencia;
- el registro de aceptación de `§30.5` está completo;
- no hay contradicciones abiertas que afecten al alcance;
- las tareas derivadas obligatorias (`TASK-034`, `TASK-035`, `TASK-037`, `TASK-039`, `TASK-040`) están cerradas;
- el repositorio tiene un perfil V1 reproducible y separado del laboratorio.

---

## 32. Checklist global de finalización

### 32.1 Cierre de este análisis

- [x] Conversación identificada y titulada.
- [x] 246 nodos del payload contabilizados.
- [x] 22 mensajes de usuario, 42 de asistente, 155 de herramienta y 26 de sistema revisados.
- [x] Adjuntos inaccesibles documentados sin inventar contenido.
- [x] Canvas y `sandbox:` marcados como no determinables.
- [x] 100 requisitos estables asignados.
- [x] 40 tareas con ficha de 16 apartados.
- [x] Matrices de decisiones, contradicciones, trazabilidad, verificación y riesgos.
- [x] Estado real del repositorio separado del plan.
- [x] Sin cambios de código, commit, push ni publicación.

### 32.2 Decisiones del propietario

- [ ] `OPEN-01` PDF cerrado.
- [ ] `OPEN-02` dashboard cerrado.
- [ ] `OPEN-03` entrada ZIP/Git cerrada.
- [ ] `OPEN-04` herramienta privada identificada.
- [ ] `OPEN-06` métricas de carrera definidas.
- [ ] `OPEN-08` hipótesis de línea base elegida.
- [ ] `OPEN-09` política de LLM del repo decidida.
- [ ] `Q-09`/`Q-13` licencia y distribución decididas.
- [ ] `Q-11` retención de datos aprobada.
- [ ] `Q-14` piloto autorizado.

### 32.3 Construcción de V1

- [ ] `TASK-001` alcance y ADR.
- [ ] `TASK-002` patrones y estados.
- [ ] `TASK-003` repos de referencia.
- [ ] `TASK-004` schema formal.
- [ ] `TASK-005` validación y migraciones.
- [ ] `TASK-006` scanner y límites.
- [ ] `TASK-007` detectores.
- [ ] `TASK-008` parser Java.
- [ ] `TASK-009` endpoints y dependencias.
- [ ] `TASK-010` confidence y procedencia.
- [ ] `TASK-011` canonical y fingerprints.
- [ ] `TASK-012` grafo.
- [ ] `TASK-013` orquestador síncrono.
- [ ] `TASK-014` errores e informe.
- [ ] `TASK-015` Markdown.
- [ ] `TASK-016` Mermaid.
- [ ] `TASK-017` JSON y CLI.
- [ ] `TASK-018` API/dashboard solo si `OPEN-02` lo aprueba.
- [ ] `TASK-019` benchmarks.
- [ ] `TASK-020` goldens y determinismo.
- [ ] `TASK-021` packaging.
- [ ] `TASK-022` observabilidad.
- [ ] `TASK-023` seguridad.
- [ ] `TASK-024` release candidate.
- [ ] `TASK-025` PDF solo si `OPEN-01` lo aprueba.
- [ ] `TASK-032` hardening del repo.
- [ ] `TASK-033` métricas de carrera.

### 32.4 Tareas derivadas

- [ ] `TASK-034` política de datos.
- [ ] `TASK-035` multi-módulo.
- [ ] `TASK-036` accesibilidad documental; UI si aplica.
- [ ] `TASK-037` licencia y SBOM.
- [ ] `TASK-038` caché, si se activa.
- [ ] `TASK-039` piloto real.
- [ ] `TASK-040` doctor.

### 32.5 Gates de release

- [ ] `G0` línea base decidida.
- [ ] `G1` schema y migraciones.
- [ ] `G2` análisis con procedencia.
- [ ] `G3` determinismo y errores.
- [ ] `G4` salidas consistentes.
- [ ] `G5` rendimiento e instalación.
- [ ] `G6` calidad, SBOM, piloto y doctor.
- [ ] Registro de aceptación firmado.

### 32.6 Temas bloqueados o fuera de alcance

- [ ] `TASK-026` V2 no iniciada.
- [ ] `TASK-027`–`TASK-028` V3 no iniciadas.
- [ ] `TASK-029`–`TASK-030` V4 no iniciadas.
- [ ] `TASK-031` bloqueada hasta tener fuente.
- [ ] PDF/UI no prometidos sin decisión.

### 32.7 Calidad del entregable

- [x] Enlaces internos revisados.
- [x] IDs estables y sin duplicados.
- [x] Recuentos coherentes (100 requisitos, 40 tareas).
- [x] UTF-8 y Markdown válido.
- [x] Sin afirmaciones inventadas sobre artefactos inaccesibles.
- [x] Limitaciones declaradas.

---

## 33. Glosario y referencias

### 33.1 Glosario

| Término | Definición operativa en este documento |
|---|---|
| **APKG** | Herramienta que analiza un repositorio y genera un knowledge model, documentación y diagramas. |
| **Knowledge model** | Representación estructurada y versionada del sistema analizado; es el producto central, no un subproducto. |
| **Artefacto** | Entidad del modelo: clase, endpoint, dependencia, relación, evento, etc. |
| **Entidad** | Nodo del modelo con tipo, nombre, archivo, línea y procedencia. |
| **Relación** | Arista tipada entre entidades, con evidencia y confianza. |
| **Endpoint** | Ruta HTTP detectada, con método, controller, request/response y estado de detección. |
| **Confidence** | Score determinista que expresa la fiabilidad de un artefacto; se agrega con MIN. |
| **Trust level** | Categoría cualitativa: verificado, inferencia fuerte, inferencia débil, desconocido. |
| **Procedencia** | Archivo, línea y regla que justifican un artefacto. |
| **Fingerprint** | Hash SHA-256 sobre JSON canónico, jerárquico y estable. |
| **JSON canónico** | Serialización determinista: orden de claves, floats y encoding definidos. |
| **`schema_version`** | Versión del contrato del knowledge model; obligatoria para migrar. |
| **Migración** | Transformación automática de un modelo antiguo al schema actual. |
| **Parse state** | Estado de un archivo: `DISCOVERED`, `PARSED`, `PARTIAL`, `UNPARSEABLE`, `IGNORED`, `UNSUPPORTED`. |
| **Golden test** | Salida ideal escrita a mano y versionada para comparar el resultado del análisis. |
| **Fixture** | Repositorio o archivo de prueba con resultado esperado. |
| **Benchmark** | Medición reproducible de tiempo, memoria y CPU en un caso definido. |
| **Gate** | Condición verificable que bloquea el avance a la siguiente fase. |
| **DoD** | Definition of Done: criterios que una tarea debe cumplir para considerarse terminada. |
| **Non-goal** | Capacidad explícitamente excluida del alcance. |
| **ADR** | Architecture Decision Record: decisión, contexto, alternativas y consecuencias. |
| **RFC** | Propuesta formal de cambio del modelo o del contrato. |
| **Scope creep** | Expansión no controlada del alcance. |
| **Línea base** | Conjunto de código y decisiones sobre el que se construye V1. |
| **V1/V2/V3/V4** | Fases de producto: núcleo determinista, multi-language/async, IA/multi-repo, testgen/governance. |
| **LLM** | Modelo de lenguaje; prohibido en V1. |
| **RAG** | Retrieval-Augmented Generation; prohibido en V1. |
| **tree-sitter** | Parser incremental; en V1 solo `tree-sitter-java`. |
| **Módulo Maven/Gradle** | Unidad de build con su propio `pom.xml` o `build.gradle`; se identifica con `module_id`. |
| **SBOM** | Software Bill of Materials; inventario de componentes y licencias. |
| **SPDX** | Estándar de identificación de licencias. |
| **CycloneDX** | Formato de SBOM usado como contrato de salida. |
| **WCAG 2.2 AA** | Nivel de accesibilidad de referencia para la UI y la documentación. |
| **Determinismo** | Misma entrada y versión producen exactamente la misma salida. |
| **Local-first** | El análisis ocurre en la máquina del usuario; sin red por defecto. |
| **Stateless** | El análisis no requiere estado persistente para producir salidas. |
| **Redacción** | Ocultación de secretos y datos sensibles en logs y documentos. |
| **Piloto** | Validación con un repo y un usuario reales, fuera del entorno del autor. |
| **Doctor** | Comando de autodiagnóstico del entorno de instalación y ejecución. |
| **Cache key** | Clave content-addressed que determina si una entrada de caché es válida. |
| **Stale** | Resultado obsoleto que no corresponde a la entrada actual. |
| **Manifest multi-repo** | Declaración explícita de repositorios y relaciones; nunca inferida. |
| **Test generation** | Generación automática de tests; producto separado, V4. |

### 33.2 Referencias internas del repositorio

| Ruta | Uso |
|---|---|
| `pyproject.toml` | Versión, dependencias, extras y licencia. |
| `apkg/workspace/ai.py` | LLM que contradice V1. |
| `apkg/server/routes/ai.py` | Duplicado del LLM. |
| `apkg/parsers/__init__.py` | `LanguageRegistry` con Java y Python. |
| `apkg/worker/job_queue.py` | Async/worker que contradice V1. |
| `apkg/model/model_builder.py` | Esquema embebido `MODEL_SCHEMA_V1`. |
| `apkg/exporters/` | Exporters Markdown, Mermaid, JSON, PDF y otros. |
| `dashboard-ui/` | Dashboard React/Vite. |
| `tests/` | Suite de 48 archivos `test_*.py` en la raíz. |
| `docs/recovery/VISUAL_04_FINAL_VALIDATION.md` | Validación E2E del 2026-10-21. |
| `docs/recovery/evidence/logs/api-e2e-postfix.log` | Evidencia API. |
| `docs/recovery/evidence/logs/pytest-final.log` | Evidencia pytest. |
| `docs/recovery/evidence/visual/audit.json` | Evidencia visual. |
| `recovered/ChatGPT-Explicación objetivos carrera-20261021-1726.md` | Export legible de la conversación. |
| `chatgpt-decoded.json` | Payload completo de 246 nodos. |

### 33.3 Referencias externas

| Referencia | Uso |
|---|---|
| `https://chatgpt.com/share/6ad8c9ab-5e3c-83ed-8f97-55514d194754` | Conversación analizada. |
| JSON Schema | Contrato del knowledge model. |
| tree-sitter y `tree-sitter-java` | Parser de V1. |
| Mermaid | Diagramas. |
| WCAG 2.2 | Accesibilidad. |
| SPDX y CycloneDX | Licencias y SBOM. |
| Maven y Gradle | Build y módulos. |
| Spring Boot | Framework objetivo de V1. |

### 33.4 Etiquetas de estado

| Etiqueta | Significado |
|---|---|
| `CONFIRMADO` | Decisión explícita o requisito aceptado. |
| `DECLARADO` | El chat o un documento lo afirma, sin verificación independiente. |
| `PROPUESTO` | Recomendación del asistente o de este documento, no decidida por el usuario. |
| `VERIFICADO` | Comprobado con evidencia ejecutada o inspección directa. |
| `DESCARTADO` | Evaluado y excluido. |
| `PENDIENTE DE VERIFICAR` | Hay indicios, pero falta evidencia. |
| `NO DETERMINABLE` | No se puede establecer con la información disponible. |
| `BLOQUEADA` | Requiere una fuente o decisión inexistente. |
| `CONTRADICTORIO` | Dos fuentes verificables no coinciden. |
| `REFUTADO` | La evidencia demuestra lo contrario de lo que se afirma. |
| `PARCIAL` | El contrato existe solo en parte. |
| `TENSIÓN` | Dos principios compatibles en teoría chocan en la implementación actual. |
| `DIVERGENTE` | Dos descripciones del mismo producto no coinciden. |
| `EXCEDE EL ALCANCE` | La implementación va más allá de lo congelado, sin decisión que lo autorice. |

### 33.5 Control del documento

| Campo | Valor |
|---|---|
| Versión | 2.1 |
| Fecha | 2026-10-22 |
| Cambios principales | 7 tareas derivadas; secciones 26–33; estado del repositorio; criterios globales; glosario. |
| Requisitos | 100 estables, sin cambios. |
| Tareas | 40 (33 originales + 7 derivadas). |
| Evidencia nueva | Inspección de `pyproject.toml`, `ai.py`, `parsers`, `worker`, `exporters`, `dashboard-ui` y `model_builder.py`. |
| Evidencia no disponible | Adjuntos, canvas y `sandbox:` del chat. |
| Próxima revisión | Cuando se cierren `OPEN-08` y `OPEN-09`. |

---

**Fin del documento.**

