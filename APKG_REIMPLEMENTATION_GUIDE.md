# APKG --- Especificación de cambios y guía de reimplementación

**Periodo de referencia:** 19 de mayo -- 21 de octubre de 2026\
**Repositorio conocido:** `C:\dev\apkg`\
**Objetivo del documento:** servir como guía técnica punto por punto
para reconstruir, comprobar o reimplementar las capacidades de APKG sin
perder la arquitectura ni las decisiones de producto recuperadas.

> **Importante sobre la evidencia:** este documento se ha elaborado a
> partir de informes y fragmentos históricos recuperados de
> conversaciones y de la auditoría de octubre. No equivale a una
> inspección directa del repositorio actual. Los nombres de módulos,
> resultados de pruebas y funcionalidades se consideran «documentados
> por el informe» cuando no se han vuelto a ejecutar. Antes de
> reimplementar algo, hay que contrastarlo con
> `docs/recovery/FEATURE_MATRIX.md`, `docs/recovery/HISTORICAL_SPEC.md`,
> `docs/recovery/SOURCE_EVIDENCE_MATRIX.md` y el código existente. La
> regla general es **reutilizar y completar antes de reescribir**.

------------------------------------------------------------------------

## 1. Resumen ejecutivo

APKG es una herramienta local de análisis de arquitectura y calidad de
software. La evolución descrita en las fuentes parte de un pipeline
clásico de análisis estático y añade capacidades de visualización,
persistencia de análisis, caché incremental, análisis de Git, ejecución
asíncrona, API local y un frontend interactivo.

El estado recuperado documenta estos bloques:

1.  Pipeline de escaneo y análisis estático.
2.  Modelo unificado de entidades y relaciones.
3.  Análisis de arquitectura, capas, dependencias y code smells.
4.  Architecture Doctor V2.
5.  Generación de vistas y diagramas C4.
6.  Workspace SQLite v2 y snapshots históricos.
7.  Caché multinivel e invalidación por dependencias.
8.  Análisis Git Hotspots y tendencias de autoría.
9.  API REST local con FastAPI.
10. Cola de trabajos y monitor de ficheros.
11. Integración opcional con Semgrep y puentes a herramientas de
    análisis.
12. Dashboard React/TypeScript con grafos Cytoscape.js.
13. Exportación a Markdown, Mermaid, PlantUML, JSON Schema y PDF, según
    las capacidades disponibles.
14. Automatización, pruebas y documentación de recuperación.

La auditoría final de octubre comunicó: compilación de producción del
frontend correcta, 991 pruebas aprobadas y 4 omitidas de 995
descubiertas, 18/18 escenarios E2E, 5/5 pruebas de integración y 10/10
Golden Tests. Estas cifras son resultados comunicados por el agente y
deben volver a ejecutarse después de cualquier reimplementación.

------------------------------------------------------------------------

## 2. Cómo utilizar esta guía

Para cada bloque se detallan:

-   **Finalidad:** qué problema resuelve.
-   **Comportamiento esperado:** qué debe hacer el producto.
-   **Implementación propuesta:** piezas y responsabilidades.
-   **Criterios de aceptación:** cómo demostrar que funciona.
-   **Riesgos y decisiones:** qué no se debe asumir ni romper.

Estados sugeridos para la matriz de trabajo:

-   `EXISTE Y VERIFICADO`: implementación y prueba reproducible.
-   `EXISTE, PENDIENTE DE VALIDAR`: hay código, falta probarlo.
-   `PARCIAL`: hay una parte, faltan requisitos.
-   `A REIMPLEMENTAR`: no existe o no satisface la especificación.
-   `BLOQUEADO`: depende de configuración, credenciales o herramientas
    externas.
-   `NO APLICA`: se ha decidido explícitamente que queda fuera de
    alcance.

No marcar una función como terminada porque exista un archivo, un
endpoint o un botón. Hay que probar el flujo completo desde la entrada
hasta el resultado.

------------------------------------------------------------------------

# PARTE I --- Evolución histórica y reconciliación

## 3. Etapas conocidas

### 3.1. Desde el 19 de mayo de 2026: base del producto

El contexto disponible indica que APKG ya tenía una base de análisis
estático. El detalle exacto de todos los commits de mayo no está
presente en el material recuperado, por lo que no se deben atribuir
funcionalidades concretas a una fecha sin consultar Git.

La base descrita incluye:

-   Scanner: descubre los archivos que forman parte del proyecto.
-   Detector: identifica lenguaje y tipo de fichero.
-   JavaParser y PythonParser: extraen estructura sintáctica.
-   Analyzer: calcula información analítica a partir de los elementos
    parseados.
-   ModelBuilder: construye el modelo común del proyecto.
-   Exportadores iniciales a Markdown, Mermaid y JSON Schema v1.0.

**Objetivo de reimplementación:** mantener un pipeline reproducible y
desacoplado del frontend. El análisis debe poder ejecutarse desde CLI o
desde API y devolver un modelo estructurado independiente de cómo se
visualice.

### 3.2. Evolución descrita entre mayo y junio

El historial recuperado del chat de Claude y la documentación histórica
se utilizaron para reconstruir criterios de aceptación y decisiones del
producto. El informe de recuperación menciona como decisiones
relevantes:

-   No utilizar Streamlit como interfaz final.
-   Dar prioridad a los módulos del Insight Engine identificados como
    Priority 2.
-   Mantener el análisis y la generación determinista; no depender de la
    IA para obtener el resultado estructural básico.
-   Incorporar vistas C4, persistencia de snapshots, caché, Git
    Hotspots, API REST y visualizaciones interactivas.

La atribución temporal exacta de cada funcionalidad debe confirmarse con
`git log` y los documentos históricos. Esta sección describe la
evolución funcional, no una cronología de commits verificada día a día.

### 3.3. Recuperación del 19--21 de octubre

Se recuperó el proyecto a partir del repositorio existente, un ZIP
histórico, documentos Word/PDF y contexto de conversaciones. Según el
informe:

-   El ZIP contenía una estructura aplanada; se reconstruyeron destinos
    mediante imports y dependencias.
-   Se inventariaron 671 archivos del ZIP en una de las fuentes del
    informe.
-   Se aislaron e inventariaron 70 archivos `.descarga` corruptos o
    incompletos.
-   Se generaron inventarios, mapas de reconstrucción, matrices de
    evidencia y planes de integración.
-   Se integraron módulos Python, interfaz web, pruebas y scripts.
-   Se preservó el estado antes de realizar cambios y se organizaron
    commits de recuperación.

No asumir que los archivos `.descarga` son fuentes válidas. Deben seguir
aislados salvo que exista evidencia de que pueden recuperarse sin
corrupción.

### 3.4. Commits de recuperación identificados

  -----------------------------------------------------------------------------------------------------------------------------------
  Commit                              Intención
  ----------------------------------- -----------------------------------------------------------------------------------------------
  `374061e`                           `chore(recovery): preserve recovered APKG working state` --- punto de recuperación inicial.

  `95aff03`                           `docs(recovery): record Phase 1 preservation commit details` --- evidencia de preservación.

  `45f8488`                           `docs(recovery): record historical specs, evidence matrices, and recovery plans` ---
                                      documentación histórica.

  `165895b`                           `feat(core): integrate architecture views, workspace db, cache, worker, and server routes` ---
                                      integración del backend y rutas.

  `9bf1ba9`                           `fix(engine): resolve model enrichment, flow layers, validator precedence, and cache options`
                                      --- correcciones del motor.

  `1f703bf`                           `feat(ui): integrate Cytoscape graph views and dashboard UI components` --- integración de
                                      frontend y grafos.

  `09a6f7e`                           `test(recovery): add regression coverage and reconcile test assertions across suites` ---
                                      pruebas y regresiones.

  `af95a41`                           `chore(devops): integrate automation scripts and release governance tools` --- automatización y
                                      herramientas de release.
  -----------------------------------------------------------------------------------------------------------------------------------

Estos hashes son los que aparecen en el informe recuperado. Antes de
utilizarlos como historial definitivo, confirmar con
`git log --all --decorate --oneline`.

------------------------------------------------------------------------

# PARTE II --- Especificación funcional punto por punto

## 4. Pipeline de análisis estático

### 4.1. Finalidad

Convertir un repositorio fuente en un modelo estructurado que represente
archivos, módulos, clases, funciones, métodos, dependencias y relaciones
relevantes para evaluar la arquitectura.

### 4.2. Flujo lógico

1.  Recibir una ruta de repositorio.
2.  Validar que existe y que el usuario tiene permisos.
3.  Aplicar exclusiones configurables (`.git`, entornos virtuales,
    `node_modules`, `dist`, cachés, artefactos y archivos binarios).
4.  Enumerar ficheros de forma determinista.
5.  Detectar lenguaje y tipo de fichero.
6.  Invocar el parser adecuado.
7.  Normalizar los resultados a un modelo común.
8.  Extraer relaciones y dependencias.
9.  Ejecutar validaciones y métricas.
10. Persistir el resultado si se solicita.
11. Devolver un resultado con resumen, hallazgos, métricas y errores
    recuperables.

### 4.3. Responsabilidades de módulos

Los nombres que constan en la fuente histórica incluyen `Scanner`,
`Detector`, `JavaParser`, `PythonParser`, `Analyzer` y `ModelBuilder`.
Deben mantenerse como responsabilidades separadas, aunque la
implementación actual use otros nombres.

-   **Scanner:** enumeración, exclusiones, límites y seguimiento de
    errores por archivo.
-   **Detector:** detección de lenguaje con reglas reproducibles.
-   **Parsers:** extracción de entidades, firmas, imports, herencia,
    llamadas y posiciones de origen cuando estén disponibles.
-   **Analyzer:** cálculo de relaciones, métricas y reglas.
-   **ModelBuilder:** unión de resultados de múltiples parsers en un
    modelo consistente.
-   **Exportadores:** serialización del modelo a formatos de salida sin
    acoplarlo a la UI.

### 4.4. Reglas de calidad

-   Un archivo que no pueda parsearse no debe abortar todo el análisis;
    registrar el error y continuar cuando sea seguro.
-   Los resultados deben ser deterministas para la misma revisión y
    configuración.
-   La identidad de entidades debe ser estable entre ejecuciones cuando
    no haya cambios.
-   No descartar silenciosamente entidades si dos parsers devuelven
    datos parciales.
-   La fusión de entidades debe ser no destructiva: conservar roles,
    métodos y anotaciones existentes cuando el nuevo resultado no aporte
    una versión mejor.
-   Cada hallazgo debe apuntar al archivo y, si es posible, a
    línea/columna.
-   Diferenciar errores del analizador de problemas del código
    analizado.

### 4.5. Cambios de motor documentados

El informe de integración menciona estas correcciones:

-   `apkg/model/model_builder.py`: fusión profunda no destructiva de
    entidades, preservando roles y métodos anotados.
-   `apkg/pipeline/pipeline.py`: soporte para `enable_cache` e
    `incremental`.
-   `apkg/analyzer/flow_analyzer.py`: corrección de la normalización de
    capas causada por `rstrip("s")`, que podía producir `repositorie` en
    vez de `repository`.
-   `apkg/analyzer/architecture_validator.py`: precedencia de reglas por
    longitud y asignación de severidad correcta para God Classes.
-   `apkg/analyzer/call_graph_extractor.py`: reconocimiento de inyección
    de dependencias por constructor y de campos privados no anotados.
-   `apkg/scoring/architecture_scorer.py`: fallback por entidad cuando
    no hay un call graph completo.
-   `apkg/complexity/method_complexity_analyzer.py`: calibración de
    umbrales estándar de riesgo.
-   `apkg/enrichment/enricher.py`: mapeo de hallazgos de Semgrep a code
    smells consolidados.

### 4.6. Criterios de aceptación

-   Un repositorio con varios lenguajes produce un modelo único.
-   Un archivo malformado no detiene el resto del análisis.
-   Repetir el análisis sin cambios devuelve resultados equivalentes.
-   Se preservan entidades y metadatos al fusionar resultados.
-   Los casos de Spring y los Golden Tests cubren escenarios reales del
    parser.
-   La salida se puede exportar sin depender del frontend.

------------------------------------------------------------------------

## 5. Modelo de arquitectura y relaciones

### 5.1. Finalidad

Disponer de un grafo del sistema para responder preguntas como:

-   ¿Qué módulos existen?
-   ¿Qué clases o servicios dependen de otros?
-   ¿Qué capas arquitectónicas están presentes?
-   ¿Hay dependencias entre capas que deberían estar prohibidas?
-   ¿Qué elementos concentran complejidad o acoplamiento?
-   ¿Qué ha cambiado entre dos análisis?

### 5.2. Modelo conceptual mínimo

El modelo debería representar, según lo que pueda extraer cada lenguaje:

-   Proyecto y revisión analizada.
-   Archivo y módulo.
-   Paquete o namespace.
-   Clase, interfaz, función y método.
-   Import, llamada, herencia, implementación e inyección de
    dependencia.
-   Capa o rol arquitectónico.
-   Métricas calculadas.
-   Hallazgos o smells asociados.
-   Ubicación de origen y confianza de la inferencia.

Cada relación debe tener tipo, origen y destino. Las relaciones
inferidas deben distinguirse de las extraídas directamente del código.

### 5.3. Reglas

1.  Definir identificadores estables.
2.  Evitar duplicados al combinar parsers.
3.  Conservar la procedencia de cada relación.
4.  Permitir que algunas relaciones sean desconocidas, en vez de
    inventarlas.
5.  Mantener separadas las métricas originales y las normalizadas.
6.  Hacer que las vistas C4 y los análisis Git consuman el mismo modelo
    cuando sea posible.

### 5.4. Criterios de aceptación

-   El grafo se puede serializar y volver a cargar.
-   Los enlaces a archivos y entidades funcionan.
-   La ausencia de call graph no impide calcular métricas por entidad.
-   Las vistas visuales representan relaciones existentes y no fabrican
    nodos.

------------------------------------------------------------------------

## 6. Architecture Doctor V2 y detección de code smells

### 6.1. Finalidad

Convertir las métricas y relaciones del análisis en diagnósticos de
arquitectura priorizados, explicables y accionables.

### 6.2. Comportamiento esperado

Cada regla debería definir:

-   Identificador estable.
-   Nombre legible.
-   Descripción del problema.
-   Condición de detección.
-   Severidad.
-   Evidencia: entidad, fichero y localización.
-   Explicación del impacto.
-   Recomendación de corrección.
-   Métricas utilizadas.
-   Versión de la regla.

Ejemplos de áreas de análisis presentes en el contexto: capas
arquitectónicas, God Classes, complejidad, acoplamiento y code smells.

### 6.3. Normalización de métricas

La auditoría de octubre encontró un error en
`apkg/rules/architecture_doctor_v2.py`: una comparación numérica recibía
un diccionario estructurado y provocaba
`TypeError: '>=' not supported between instances of 'dict' and 'int'`.

La corrección descrita añadió funciones de normalización numérica. Al
reimplementar:

1.  Aceptar las formas de métrica documentadas por el modelo.
2.  Extraer explícitamente el valor numérico.
3.  Validar `None`, cadenas, diccionarios incompletos y valores no
    finitos.
4.  No convertir silenciosamente un dato inválido en una puntuación
    engañosa.
5.  Definir fallback y advertencia cuando no exista una métrica
    utilizable.
6.  Cubrir el comportamiento con pruebas unitarias.

### 6.4. Severidad y precedencia

El informe de integración menciona dos aspectos a preservar:

-   Las reglas deben resolverse mediante una precedencia clara; se
    corrigió el orden por longitud para evitar coincidencias genéricas
    antes que específicas.
-   Los God Classes deben recibir la severidad adecuada según los
    umbrales definidos.

No inventar umbrales nuevos. Recuperarlos de las reglas históricas y
documentarlos en una configuración o catálogo versionado.

### 6.5. Salida esperada

El usuario debería poder ver:

-   Resumen global.
-   Hallazgos agrupados por severidad.
-   Hallazgos por módulo/archivo.
-   Métricas que justifican el diagnóstico.
-   Explicación y sugerencia de mejora.
-   Enlaces a la entidad de origen.
-   Diferencias respecto al snapshot anterior, si hay historial.

### 6.6. Criterios de aceptación

-   Datos incompletos no provocan errores de tipo.
-   La severidad es estable y reproducible.
-   Cada diagnóstico tiene evidencia y recomendación.
-   Los tests cubren valores numéricos y métricas estructuradas.
-   La UI puede mostrar los resultados sin volver a calcular las reglas.

------------------------------------------------------------------------

## 7. Vistas C4 y generador de diagramas

### 7.1. Finalidad

Visualizar la arquitectura en distintos niveles de abstracción y
exportarla a formatos de texto portables.

### 7.2. Vistas documentadas

El informe menciona siete generadores en `apkg/architecture_views/` y
vistas de Context, Container, Component, Dependency y Flow. Como el
número de generadores es siete, el inventario real debe consultarse en
el repositorio para identificar las dos vistas adicionales y no inventar
sus nombres.

### 7.3. Responsabilidades

-   Recibir el modelo normalizado.
-   Filtrar entidades y relaciones relevantes para una vista.
-   Crear una representación de nodos y enlaces.
-   Aplicar reglas de agrupación y nivel de detalle.
-   Exportar a Mermaid y PlantUML cuando el formato lo soporte.
-   Devolver metadatos sobre el tipo de vista y sus limitaciones.
-   Mantener separada la generación del diagrama de su renderizado
    visual.

### 7.4. Defectos de compatibilidad detectados

En `apkg/architecture_views/base.py` faltaba la propiedad `.view_type`
requerida por invocadores externos. El informe indica que se añadió un
alias `@property def view_type`.

Al reimplementar, conviene definir un contrato común para todas las
vistas: identificador, tipo, título, nodos, relaciones, formato de
exportación y errores. Si existe un atributo antiguo, mantener
compatibilidad mediante alias en vez de romper invocadores.

### 7.5. Exportación

-   **Mermaid:** adecuado para diagramas versionables en Markdown.
-   **PlantUML:** alternativa de exportación textual.
-   **JSON:** útil para transportar el grafo a la UI.
-   **PDF:** posible mediante un pipeline de renderizado; debe probarse
    por separado y no confundirse con la generación del diagrama.

### 7.6. Criterios de aceptación

-   Cada vista devuelve una estructura válida incluso con un proyecto
    pequeño.
-   Los proyectos vacíos producen un mensaje comprensible.
-   Las relaciones se corresponden con el modelo.
-   Los exportadores no mezclan lógica de negocio y HTML/React.
-   Se verifica que el atributo de tipo esperado está disponible para
    invocadores existentes.

------------------------------------------------------------------------

## 8. Workspace SQLite v2 y snapshots históricos

### 8.1. Finalidad

Permitir guardar proyectos, ejecuciones de análisis y snapshots para que
APKG pueda comparar la arquitectura a lo largo del tiempo sin tener que
recalcularlo todo ni depender de la memoria del proceso.

### 8.2. Módulo documentado

`apkg/workspace/`, con base de datos SQLite v2 y administrador de
proyectos (`WorkspaceManager`).

### 8.3. Entidades conceptuales recomendadas

Antes de crear tablas, revisar el esquema real existente. Como mínimo,
el diseño debe cubrir conceptos equivalentes a:

-   Workspace o proyecto.
-   Ruta o identificador del repositorio.
-   Ejecución de análisis.
-   Snapshot del modelo.
-   Métricas agregadas.
-   Hallazgos asociados a una ejecución.
-   Metadatos de versión del esquema.
-   Fecha de creación y estado de la ejecución.

### 8.4. Comportamiento esperado

1.  Crear o abrir un workspace.
2.  Registrar el proyecto sin duplicarlo.
3.  Guardar un snapshot tras un análisis exitoso.
4.  Mantener la relación entre snapshot y revisión analizada.
5.  Consultar snapshots anteriores.
6.  Comparar métricas y hallazgos entre dos ejecuciones.
7.  Gestionar errores de persistencia sin corromper snapshots previos.
8.  Migrar el esquema de forma versionada.

### 8.5. Criterios de aceptación

-   El workspace sobrevive al reinicio de la aplicación.
-   Un análisis fallido no deja un snapshot marcado como exitoso.
-   Los snapshots antiguos siguen siendo legibles después de
    migraciones.
-   Las operaciones de escritura usan transacciones.
-   Los tests utilizan bases de datos temporales y no tocan datos
    personales del usuario.

------------------------------------------------------------------------

## 9. Caché multinivel e incremental

### 9.1. Finalidad

Evitar repetir trabajo cuando el código no ha cambiado y acelerar
análisis grandes mediante reutilización de resultados válidos.

### 9.2. Componentes documentados

`apkg/cache/`, con `CacheManager`, `GraphCache` y `FileHasher`. El
pipeline incorpora parámetros `enable_cache` e `incremental`.

### 9.3. Flujo esperado

1.  Calcular una huella del archivo con algoritmo estable.
2.  Construir una clave que incluya las opciones relevantes del
    parser/análisis.
3.  Consultar la caché.
4.  Reutilizar el resultado solo si la clave y la versión del analizador
    son compatibles.
5.  Reanalizar archivos modificados.
6.  Invalidar resultados dependientes cuando cambian imports o
    relaciones.
7.  Actualizar el grafo derivado.
8.  Registrar métricas de aciertos, fallos e invalidaciones.

### 9.4. Invariantes

-   No reutilizar resultados si cambia el contenido o la configuración
    relevante.
-   No invalidar todo el proyecto por defecto si se puede identificar el
    alcance afectado.
-   Evitar que una caché obsoleta cambie el resultado semántico del
    análisis.
-   Poder desactivar la caché para diagnóstico.
-   El modo incremental debe producir un resultado equivalente al
    análisis completo de referencia.

### 9.5. Defecto documentado

La auditoría indica que `apkg/cache/file_hasher.py` no exponía el método
`.hash_file` requerido por algunos invocadores. Se añadió un alias. Si
se reconstruye la interfaz pública, mantener compatibilidad o migrar
todos los invocadores con una prueba de contrato.

### 9.6. Criterios de aceptación

-   Segunda ejecución sin cambios: reutiliza resultados.
-   Cambio de un archivo: recalcula ese archivo y sus dependencias
    afectadas.
-   Cambio de configuración: invalida las entradas incompatibles.
-   Análisis incremental y completo: producen resultados equivalentes.
-   Los fallos de caché no impiden completar el análisis.

------------------------------------------------------------------------

## 10. Git Hotspots, autoría y comparación entre revisiones

### 10.1. Finalidad

Relacionar la arquitectura con la evolución real del repositorio para
detectar módulos que concentran cambios, churn o riesgo de
mantenimiento.

### 10.2. Módulos documentados

`apkg/git/` y `apkg/git_integration/`, con analizadores de hotspots y
comparadores Git.

### 10.3. Comportamiento esperado

-   Detectar si la ruta corresponde a un repositorio Git.
-   Consultar commits y cambios de archivos.
-   Calcular frecuencia de cambios por fichero o módulo.
-   Analizar tendencias temporales y autoría cuando existan datos.
-   Comparar dos revisiones.
-   Relacionar los hotspots con métricas de complejidad, acoplamiento y
    hallazgos.
-   Mostrar el intervalo temporal usado y las limitaciones del análisis.

### 10.4. Precauciones

-   No atribuir automáticamente un cambio a un autor humano si el
    historial usa bots o identidades compartidas.
-   No inferir calidad individual a partir del número de commits.
-   Respetar repositorios superficiales, commits sin autoría y archivos
    renombrados.
-   No ejecutar operaciones que modifiquen el repositorio.
-   Usar comandos de lectura; nunca hacer reset, clean, checkout
    destructivo ni reescritura de historial.

### 10.5. Criterios de aceptación

-   Un repositorio sin commits devuelve un estado informativo.
-   Los ficheros renombrados no inflan artificialmente los resultados si
    Git permite detectarlos.
-   El análisis es reproducible para el mismo rango de fechas.
-   La UI explica qué significan las métricas y no presenta correlación
    como causalidad.

------------------------------------------------------------------------

## 11. API REST local con FastAPI

### 11.1. Finalidad

Separar el motor de análisis del frontend y ofrecer operaciones
consumibles por la UI, automatizaciones y pruebas.

### 11.2. Módulo documentado

`apkg/server/`, con FastAPI y ocho routers REST según el informe de
recuperación. Se comunicó que la auditoría registró y verificó 47
endpoints con `TestClient`; hay que contrastar el inventario real antes
de fijar el número como contrato.

### 11.3. Responsabilidades

-   Exponer operaciones de análisis, consultas, visualizaciones,
    workspace, Git y trabajos según los routers existentes.
-   Validar entradas con esquemas.
-   Devolver errores estructurados.
-   Gestionar tareas largas sin bloquear el event loop.
-   Proporcionar estado de salud.
-   Documentar la API.
-   Evitar rutas duplicadas o contratos inconsistentes.

### 11.4. Reglas de diseño

-   No aceptar rutas arbitrarias sin validación: reducir riesgo de
    acceso a archivos fuera del workspace permitido.
-   Establecer límites de tamaño y tiempo razonables.
-   Separar errores de validación, conflictos, dependencias no
    disponibles y errores internos.
-   No filtrar trazas, secretos ni rutas sensibles al cliente.
-   Si el servicio es local, limitar el bind a loopback por defecto
    salvo configuración explícita.
-   Evitar CORS abierto si no es necesario.
-   Mantener los contratos de respuesta estables y versionar cambios
    incompatibles.

### 11.5. Arranque

La auditoría anterior advirtió que no debe asumirse que
`python -m apkg.server.app` inicia Uvicorn. Debe comprobarse el
entrypoint real y documentarse un único procedimiento reproducible para
arrancar backend y frontend.

### 11.6. Criterios de aceptación

-   Las rutas críticas tienen pruebas de contrato.
-   Los errores se serializan de forma coherente.
-   La API puede probarse sin levantar navegador.
-   El proceso arranca con un comando documentado.
-   Las rutas de salud distinguen «proceso vivo» de «dependencias
    listas» si aplica.

------------------------------------------------------------------------

## 12. Workers, cola de trabajos y monitor de archivos

### 12.1. Finalidad

Ejecutar análisis costosos de forma asíncrona y responder rápidamente al
frontend, mostrando estado y progreso.

### 12.2. Módulo documentado

`apkg/worker/`, descrito como cola de trabajos con prioridades y monitor
de ficheros.

### 12.3. Ciclo de vida de un trabajo

1.  El cliente solicita una operación larga.
2.  La API valida la solicitud.
3.  Se crea un identificador de trabajo.
4.  El trabajo se encola con prioridad.
5.  Un worker lo toma y actualiza el estado.
6.  Se publica progreso o información consultable.
7.  Al terminar, se almacena el resultado o el error.
8.  La UI recibe el estado final y permite consultar el resultado.

Estados sugeridos: `QUEUED`, `RUNNING`, `SUCCEEDED`, `FAILED`,
`CANCELLED`. Confirmar los estados reales antes de adoptarlos.

### 12.4. Monitor de ficheros

-   Observar únicamente directorios configurados.
-   Ignorar carpetas excluidas y eventos generados por la propia
    herramienta.
-   Agrupar eventos consecutivos para evitar análisis duplicados.
-   Cancelar o invalidar análisis que ya no correspondan a la versión
    actual.
-   Permitir apagar el monitor y usar análisis manual.

### 12.5. Criterios de aceptación

-   Los trabajos largos no bloquean las peticiones de salud.
-   Los errores de un trabajo no matan al worker.
-   Las prioridades se respetan según la política definida.
-   El monitor no provoca bucles de reanálisis.
-   Los estados finales son persistentes o consultables mientras dure el
    proceso.

------------------------------------------------------------------------

## 13. Semgrep y herramientas de análisis externas

### 13.1. Finalidad

Complementar el análisis propio con hallazgos de seguridad estática y
métricas producidas por herramientas externas.

### 13.2. Componentes documentados

-   `apkg/semgrep/`: integración de análisis SAST.
-   `apkg/analysis/lizard_runner.py`: puente a Lizard.
-   `apkg/analysis/sonar.py`: puente a Sonar u operaciones asociadas.

### 13.3. Comportamiento esperado

-   Detectar si la herramienta está instalada y disponible.
-   Validar configuración y versión.
-   Ejecutar el proceso con límites de tiempo.
-   Capturar salida estructurada y errores.
-   Normalizar hallazgos al modelo común.
-   Relacionar hallazgos con archivos y ubicaciones.
-   Consolidar duplicados y mapear resultados a smells cuando exista una
    regla fiable.
-   Degradarse de forma controlada si la integración es opcional y no
    está configurada.

### 13.4. Reglas de seguridad

-   No descargar ni ejecutar herramientas automáticamente sin
    consentimiento.
-   No enviar código a servicios remotos sin autorización explícita.
-   No imprimir tokens ni secretos en logs.
-   Tratar la salida de herramientas externas como datos no confiables.
-   Separar «herramienta no instalada» de «análisis completado sin
    hallazgos».

### 13.5. Criterios de aceptación

-   El sistema funciona aunque Semgrep o Sonar no estén configurados.
-   El usuario ve claramente si una integración se omitió.
-   Los resultados se normalizan sin perder severidad ni ubicación.
-   Se prueban tanto el camino exitoso como el error de herramienta
    ausente.

------------------------------------------------------------------------

## 14. Frontend React/TypeScript y visualizaciones

### 14.1. Base documentada

-   `dashboard-ui/src/`
-   React 18 y TypeScript según el inventario histórico.
-   Componentes y vistas de dashboard.
-   Grafos interactivos con Cytoscape.js.
-   Mermaid y Recharts incluidos en el bundle de producción comunicado
    por la auditoría.

El informe menciona 22 componentes/vistas web. El inventario exacto debe
salir del árbol real del proyecto.

### 14.2. Principios de UI

-   La UI presenta datos calculados por el backend; no debe duplicar
    reglas arquitectónicas.
-   Todas las vistas deben tener estados de carga, vacío, error y éxito.
-   Los diagramas deben permitir entender nodos, relaciones y
    agrupaciones.
-   Los hallazgos deben poder rastrearse a archivo, entidad o métrica.
-   Las tablas y gráficos deben manejar proyectos grandes sin bloquear
    toda la interfaz.
-   Los controles deben indicar cuándo una operación está ejecutándose.
-   Debe ser posible recuperar el estado tras recargar cuando el diseño
    lo requiera.

### 14.3. Componentes de grafo

-   Recibir nodos y aristas con identificadores estables.
-   Evitar volver a construir el grafo completo ante cada cambio
    pequeño.
-   Mostrar detalles al seleccionar un nodo.
-   Ofrecer zoom, desplazamiento y ajuste a contenido.
-   Manejar grafos vacíos o muy grandes.
-   Proporcionar una alternativa textual o tabular cuando el gráfico no
    sea accesible.
-   No representar relaciones inexistentes.

### 14.4. Problema de tamaño del bundle

La auditoría señaló que el bundle de Vite era de aproximadamente 4,5 MB
y contenía Cytoscape, Mermaid y Recharts. Se sugirió evaluar
`rollupOptions.output.manualChunks` para separar dependencias pesadas.

Esto es una optimización futura, no una condición para declarar la
compilación correcta. Antes de cambiar el empaquetado, medir carga
inicial y verificar que los chunks y las rutas funcionen.

### 14.5. Criterios de aceptación

-   `npm run build` termina correctamente.
-   Todas las rutas principales cargan.
-   No hay errores de consola que bloqueen funcionalidades.
-   Los gráficos funcionan con datos reales y con datos vacíos.
-   No hay botones decorativos sin acción.
-   La UI identifica errores de API de forma comprensible.

------------------------------------------------------------------------

## 15. Exportación a Markdown, Mermaid, PlantUML, JSON Schema y PDF

### 15.1. Finalidad

Permitir compartir resultados, integrarlos en documentación y conservar
evidencias de análisis.

### 15.2. Formatos documentados

-   Markdown y Mermaid: exportadores base históricos.
-   JSON Schema v1.0: exportación del modelo.
-   PlantUML: formato de exportación mencionado para vistas C4.
-   PDF: generación de informes, con renderizado de diagramas
    dependiente del entorno.

### 15.3. Requisitos

-   El contenido exportado debe proceder del mismo resultado de análisis
    que ve la UI.
-   Los nombres y referencias deben ser deterministas.
-   Los datos sensibles y rutas privadas deben tratarse conscientemente.
-   Si un diagrama no se puede renderizar, el informe debe mostrar una
    alternativa o indicar el problema.
-   La generación PDF con navegador headless puede requerir
    Chromium/Playwright; la dependencia debe detectarse y documentarse,
    no asumirse.

### 15.4. Criterios de aceptación

-   Los ficheros exportados son válidos y se pueden abrir.
-   El exportador maneja resultados vacíos.
-   Los errores de renderizado se comunican.
-   Se verifica la presencia de diagramas cuando se hayan solicitado, no
    solo que se haya creado un PDF.

------------------------------------------------------------------------

## 16. CLI y apertura de la aplicación

La fuente de recuperación menciona la incorporación del comando `open`
en `apkg/cli/__init__.py`.

Antes de reimplementar:

1.  Inspeccionar el CLI real y los comandos existentes.
2.  Mantener compatibilidad con comandos anteriores.
3.  Definir qué significa `open`: abrir dashboard, workspace o informe,
    según la especificación histórica.
4.  Detectar si el servidor ya está activo antes de iniciar otro.
5.  Mostrar URL y errores de arranque.
6.  No abrir automáticamente una URL no verificada.
7.  Permitir una ejecución no interactiva para automatización.

**Criterio de aceptación:** el comando documentado inicia o abre la
aplicación correcta y termina con un mensaje claro si falla.

------------------------------------------------------------------------

# PARTE III --- Auditoría de octubre: correcciones que deben conservarse

## 17. Correcciones P1/P2/P3 comunicadas

### 17.1. Architecture Doctor V2 --- P1

**Archivo:** `apkg/rules/architecture_doctor_v2.py`

**Problema:** una comparación `>=` recibía un diccionario en vez de un
número y producía `TypeError`.

**Corrección descrita:** normalización numérica de las métricas antes de
comparar.

**Reimplementación segura:** - Identificar todas las formas reales de
las métricas. - Definir un adaptador de entrada único. - Validar los
valores. - Añadir pruebas para número, diccionario válido, diccionario
incompleto, `None` y tipo inesperado. - Confirmar que la severidad final
sigue la regla documentada.

### 17.2. Base de vistas de arquitectura --- P2

**Archivo:** `apkg/architecture_views/base.py`

**Problema:** faltaba `.view_type`, utilizado por invocadores externos.

**Corrección descrita:** propiedad alias `@property def view_type`.

**Reimplementación segura:** - Revisar el atributo canónico existente. -
Mantener alias de compatibilidad si el nombre antiguo sigue en uso. -
Añadir prueba de contrato para todos los generadores de vistas.

### 17.3. Hash de archivos --- P2

**Archivo:** `apkg/cache/file_hasher.py`

**Problema:** faltaba el método `.hash_file`.

**Corrección descrita:** alias para compatibilidad.

**Reimplementación segura:** - Confirmar el método canónico. - Asegurar
que el alias devuelve el mismo formato y algoritmo. - Probar archivo
normal, archivo vacío, fichero inexistente y error de permisos.

### 17.4. Rutas de Golden Tests --- P2

**Archivo:** `tests/test_spring_basic.py`

**Problema:** `Path.parents[2]` apuntaba fuera del repositorio
(`C:\dev`) y provocaba que cinco pruebas se omitieran.

**Corrección descrita:** cambiar a `parents[1]`, de modo que la raíz
calculada corresponda al repositorio.

**Reimplementación segura:** - No cambiar una prueba para que pase
artificialmente. - Calcular la raíz de forma robusta. - Comprobar que
los fixtures existen. - Fallar con mensaje claro si faltan los datos
necesarios. - Verificar que los cinco casos realmente se ejecutan, no
que se convierten en skips.

### 17.5. Codificación de consola Windows --- P3

**Archivo:** `test_integration.py`

**Problema:** `UnicodeEncodeError` en terminales con CP1252.

**Corrección descrita:** reconfigurar la salida a UTF-8.

**Reimplementación segura:** - Evitar que el diagnóstico de una prueba
dependa de la página de códigos de consola. - Mantener el comportamiento
en sistemas donde `reconfigure` no esté disponible. - No ocultar errores
de test como si fueran problemas de impresión.

### 17.6. Pruebas de regresión

**Archivo:** `tests/unit/test_regression_audit.py`

Se comunicó la creación de tres pruebas para evitar que vuelvan los
defectos anteriores. Al reimplementar, revisar su contenido y añadir
pruebas complementarias si no cubren todos los casos límite.

------------------------------------------------------------------------

# PARTE IV --- Arquitectura y dependencias

## 18. Dependencias del proyecto

La fuente de integración menciona que `pyproject.toml` se actualizó a
`2.1.0.dev` y se incorporaron dependencias como:

-   FastAPI y Uvicorn.
-   NetworkX.
-   GitPython.
-   Tree-sitter.
-   Plotly.

No añadirlas a ciegas: revisar la versión actual, grupos de
dependencias, extras y lockfiles. Mantener las dependencias opcionales
cuando una funcionalidad no sea imprescindible para el núcleo.

También se menciona `apkg/__init__.py` con `__version__ = "2.1.0.dev"`.
La versión debe ser coherente con metadatos del paquete y proceso de
release.

## 19. Gitignore y artefactos

El informe indica ajustes en `.gitignore` para excluir `.vite/`,
`*.descarga`, artefactos `AD*` y cachés locales.

Al reimplementar:

-   Mantener fuera del control de versiones las cachés, builds, datos
    temporales y secretos.
-   No ignorar indiscriminadamente informes o fixtures que deban
    versionarse.
-   Revisar archivos ya rastreados: añadir una regla a `.gitignore` no
    elimina del índice archivos previamente comprometidos.
-   Mantener los artefactos de recuperación que aporten trazabilidad.
-   No borrar los `.descarga` aislados durante una limpieza.

## 20. DevOps y automatización

El informe menciona ocho herramientas/scripts de automatización y
herramientas de gobernanza de releases. El inventario real debe
verificarse antes de recrearlas.

Requisitos recomendados:

-   Scripts reproducibles y documentados.
-   Comprobación previa de herramientas necesarias.
-   Códigos de salida fiables.
-   Modo de solo verificación cuando sea posible.
-   No realizar push, borrar ramas o reescribir historial sin
    autorización.
-   Generar informes de validación sin incluir secretos.
-   Ejecutar pruebas y build antes de considerar válido un release.

------------------------------------------------------------------------

# PARTE V --- Plan ordenado de reimplementación

## 21. Fase 0: preservar y descubrir

-   [ ] Guardar el estado actual de Git y los cambios locales.
-   [ ] Crear/verificar un bundle de respaldo si es necesario.
-   [ ] Leer `HISTORICAL_SPEC.md`.
-   [ ] Leer `FEATURE_MATRIX.md`.
-   [ ] Leer `SOURCE_EVIDENCE_MATRIX.md`.
-   [ ] Leer `INTEGRATION_PLAN.md`.
-   [ ] Leer `KNOWN_GAPS.md`.
-   [ ] Leer `TEST_REPORT.md`.
-   [ ] Confirmar el árbol real de módulos y entrypoints.
-   [ ] Identificar funcionalidades existentes antes de escribir código.

**Salida:** inventario fiable de qué existe, qué funciona y qué falta.

## 22. Fase 1: motor y modelo

-   [ ] Verificar Scanner/Detector/parsers.
-   [ ] Verificar la fusión de entidades en ModelBuilder.
-   [ ] Verificar relaciones y call graph.
-   [ ] Verificar clasificación de capas.
-   [ ] Verificar métricas y umbrales.
-   [ ] Ejecutar Golden Tests.
-   [ ] Confirmar que la salida es determinista.

**Salida:** análisis base reproducible y un modelo común fiable.

## 23. Fase 2: reglas de arquitectura

-   [ ] Revisar catálogo de Architecture Doctor V2.
-   [ ] Normalizar entradas de métricas.
-   [ ] Verificar severidad y precedencia.
-   [ ] Revisar hallazgos de God Classes y otros smells.
-   [ ] Verificar evidencia, ubicación y recomendaciones.
-   [ ] Añadir regresiones para cada defecto conocido.

**Salida:** diagnósticos explicables, estables y probados.

## 24. Fase 3: diagramas

-   [ ] Inventariar los siete generadores reales.
-   [ ] Verificar Context, Container, Component, Dependency y Flow.
-   [ ] Confirmar las vistas restantes en el código/histórico.
-   [ ] Mantener contrato de `view_type`.
-   [ ] Verificar Mermaid y PlantUML.
-   [ ] Probar proyectos vacíos y grandes.

**Salida:** diagramas válidos que representan el modelo sin duplicar
lógica.

## 25. Fase 4: Workspace y caché

-   [ ] Verificar esquema SQLite v2 y migraciones.
-   [ ] Probar creación y reapertura de workspace.
-   [ ] Guardar y consultar snapshots.
-   [ ] Probar comparación histórica.
-   [ ] Verificar `hash_file` y compatibilidad.
-   [ ] Probar invalidación e incremental.
-   [ ] Comparar resultado incremental con análisis completo.

**Salida:** persistencia fiable y aceleración sin alterar resultados.

## 26. Fase 5: Git y análisis externos

-   [ ] Verificar Git Hotspots y tendencias.
-   [ ] Probar repositorio sin historial y repositorio con renombrados.
-   [ ] Verificar comparación de revisiones.
-   [ ] Probar Semgrep ausente, configurado y con errores.
-   [ ] Probar Lizard/Sonar como integraciones opcionales.
-   [ ] Comprobar normalización y deduplicación de hallazgos.

**Salida:** análisis enriquecido, con límites y disponibilidad
explícitos.

## 27. Fase 6: API y workers

-   [ ] Inventariar routers y endpoints reales.
-   [ ] Revisar esquemas y códigos de error.
-   [ ] Validar rutas y permisos de filesystem.
-   [ ] Verificar arranque y health checks.
-   [ ] Probar cola, prioridades y estados de trabajos.
-   [ ] Probar monitor de ficheros sin bucles.
-   [ ] Verificar cancelación y errores de trabajos.

**Salida:** backend local estable, testeable y no bloqueante.

## 28. Fase 7: interfaz

-   [ ] Inventariar páginas y componentes existentes.
-   [ ] Conectar cada pantalla con endpoints reales.
-   [ ] Añadir estados de carga, vacío, error y éxito.
-   [ ] Probar los grafos Cytoscape.
-   [ ] Probar diagramas Mermaid y gráficos.
-   [ ] Corregir enlaces y botones sin acción.
-   [ ] Validar escritorio y tamaños de pantalla menores.
-   [ ] Medir bundle y decidir si conviene dividir chunks.

**Salida:** dashboard navegable, comprensible y funcional.

## 29. Fase 8: exportación y CLI

-   [ ] Probar exportación Markdown/Mermaid.
-   [ ] Validar JSON Schema.
-   [ ] Probar PlantUML.
-   [ ] Probar PDF con y sin Chromium/Playwright.
-   [ ] Verificar comando `open`.
-   [ ] Documentar un comando reproducible de arranque.

**Salida:** generación de artefactos consistente y operación sencilla.

## 30. Fase 9: regresión, seguridad y entrega

-   [ ] Ejecutar todas las pruebas.
-   [ ] Ejecutar build de frontend.
-   [ ] Ejecutar E2E con la aplicación real.
-   [ ] Inspeccionar la UI en navegador.
-   [ ] Escanear secretos.
-   [ ] Revisar dependencias y configuración.
-   [ ] Ejecutar `git diff --check`.
-   [ ] Revisar todos los cambios del diff.
-   [ ] Documentar los bloqueos externos.
-   [ ] No publicar a remoto sin aprobación.

**Salida:** informe verificable, estado Git conocido y pasos de
ejecución claros.

------------------------------------------------------------------------

# PARTE VI --- Validación y definición de terminado

## 31. Pruebas que deben existir

### Unitarias

-   Parser y detección de lenguaje.
-   Fusión del modelo.
-   Normalización de métricas.
-   Reglas de arquitectura.
-   Hash de archivos.
-   Generación de vistas.
-   Serialización y exportadores.

### Integración

-   Pipeline completo sobre repositorio fixture.
-   Persistencia de snapshots en SQLite temporal.
-   Caché con cambios y sin cambios.
-   Acceso a Git.
-   Routers FastAPI con `TestClient`.
-   Integraciones opcionales ausentes.

### End-to-end

-   Arranque real del backend y frontend.
-   Abrir la página inicial.
-   Ejecutar un análisis.
-   Consultar resultados.
-   Abrir una vista C4.
-   Navegar por un hallazgo hasta el archivo correspondiente.
-   Guardar y recuperar un snapshot.
-   Comparar revisiones cuando la función exista.
-   Exportar un informe.
-   Comprobar errores y estados vacíos.

## 32. Criterios de salida

No declarar una funcionalidad terminada hasta que:

1.  Cumpla el comportamiento especificado.
2.  Tenga prueba reproducible.
3.  No rompa contratos existentes.
4.  Maneje errores de forma comprensible.
5.  Esté documentada.
6.  Se haya probado desde la UI si tiene interfaz.
7.  Los cambios estén revisados en Git.

El proyecto completo solo puede declararse «validado localmente» cuando
arranca desde un procedimiento limpio, las rutas principales funcionan
en navegador, los tests posteriores a los cambios pasan y no quedan
defectos críticos abiertos. Esto no implica automáticamente que esté
listo para producción.

------------------------------------------------------------------------

# PARTE VII --- Evidencias e informes a consultar

## 33. Documentos históricos mencionados

Revisar estos documentos si existen en el repositorio:

-   `docs/recovery/00_ESTADO_INICIAL.md` --- diagnóstico previo.
-   `docs/recovery/01_COMMIT_PRESERVACION.md` --- preservación del
    estado.
-   `docs/recovery/HISTORICAL_SPEC.md` --- especificación histórica
    consolidada.
-   `docs/recovery/SOURCE_EVIDENCE_MATRIX.md` --- trazabilidad entre
    requisitos y fuentes.
-   `docs/recovery/ZIP_INVENTORY.csv` --- inventario del ZIP.
-   `docs/recovery/ZIP_DUPLICATES.md` --- duplicados y ficheros
    `.descarga`.
-   `docs/recovery/RECONSTRUCTION_MAP.csv` --- correspondencia entre
    origen y destino.
-   `docs/recovery/FEATURE_MATRIX.md` --- funcionalidad y estado real.
-   `docs/recovery/INTEGRATION_PLAN.md` --- plan de integración por
    prioridad.
-   `docs/recovery/TEST_REPORT.md` --- pruebas comunicadas.
-   `docs/recovery/GIT_RECOVERY.md` --- protocolo de recuperación Git.
-   `docs/recovery/KNOWN_GAPS.md` --- brechas y contradicciones.
-   `docs/recovery/RESTORATION_REPORT.md` --- resumen de recuperación.
-   `docs/recovery/FINAL_00_REPOSITORY_AUDIT.md` a
    `FINAL_06_REMAINING_GAPS.md`.
-   `docs/recovery/FINAL_RECOMMENDATION.md`.

Si el documento no existe o está incompleto, anotarlo como evidencia
ausente. No generar una versión inventada que parezca histórica.

------------------------------------------------------------------------

## 34. Matriz de trabajo recomendada

Usar una tabla de seguimiento como esta y actualizarla con evidencias
reales:

  ---------------------------------------------------------------------------------------------
  ID             Bloque                 Estado actual           Prueba necesaria Prioridad
  -------------- ---------------------- ----------------------- ---------------- --------------
  APKG-01        Pipeline de análisis   Por verificar           Fixture          P0
                                                                multi-lenguaje y 
                                                                salida           
                                                                determinista     

  APKG-02        Modelo y relaciones    Por verificar           Fusión no        P0
                                                                destructiva y    
                                                                call graph       
                                                                parcial          

  APKG-03        Architecture Doctor V2 Corrección comunicada;  Métricas         P1
                                        revalidar               numéricas y      
                                                                estructuradas    

  APKG-04        Vistas C4              Integración comunicada; Todas las vistas P1
                                        revalidar               y exportadores   

  APKG-05        Workspace SQLite       Integración comunicada; Persistencia,    P1
                                        revalidar               snapshots y      
                                                                migraciones      

  APKG-06        Caché incremental      Integración comunicada; Equivalencia con P1
                                        revalidar               análisis         
                                                                completo         

  APKG-07        Git Hotspots           Integración comunicada; Repositorio con  P2
                                        revalidar               historial y      
                                                                renombrados      

  APKG-08        API FastAPI            47 endpoints            Contratos,       P0
                                        comunicados; revalidar  errores y        
                                                                arranque         

  APKG-09        Workers/monitor        Integración comunicada; Estados,         P1
                                        revalidar               prioridad y      
                                                                errores          

  APKG-10        Semgrep/Sonar/Lizard   Opcional/configurable   Herramientas     P2
                                                                ausentes y       
                                                                presentes        

  APKG-11        Dashboard React        Build comunicado como   Navegación y E2E P0
                                        correcto                visual           

  APKG-12        Exportación            Parcial según entorno   Markdown,        P2
                                                                diagramas y PDF  

  APKG-13        CLI `open`             Cambio comunicado       Arranque y       P2
                                                                apertura real    

  APKG-14        DevOps/release         Scripts integrados;     Ejecución segura P2
                                        inventariar             y reproducible   

  APKG-15        Seguridad              Escaneo anterior sin    Repetir escaneo  P0
                                        hallazgos               tras cambios     
  ---------------------------------------------------------------------------------------------

«Por verificar» significa que el documento no da por supuesto que el
estado actual se mantiene. Actualizarlo únicamente con evidencia
reproducible.

------------------------------------------------------------------------

## 35. Prompt para un agente de código

El siguiente prompt permite utilizar este documento para auditar y
reimplementar de forma controlada:

> Lee `APKG_REIMPLEMENTATION_GUIDE.md` y los documentos históricos
> referenciados en `docs/recovery/`. Trabaja sobre el repositorio
> existente sin reemplazar módulos funcionales por implementaciones
> nuevas por comodidad.
>
> Primero compara cada requisito de esta guía con el código, las pruebas
> y los contratos existentes. Crea una matriz requisito → archivo/módulo
> → prueba → estado → brecha. No empieces a programar hasta identificar
> duplicados, incompatibilidades y funcionalidad ya presente.
>
> Implementa las brechas por fases y prioridad, preservando APIs
> públicas y compatibilidad. No inventes requisitos ausentes ni cambies
> umbrales sin evidencia histórica. Añade pruebas unitarias, de
> integración y E2E para cada cambio. Ejecuta la regresión después de
> cada fase.
>
> Protege los cambios locales, no ejecutes comandos Git destructivos, no
> borres los archivos `.descarga` aislados y no hagas push ni alteres
> remotos. No declares una prueba aprobada sin ejecutarla. Al terminar,
> entrega un informe con requisitos cumplidos, pendientes, evidencias,
> archivos modificados y estado de Git.
>
> Empieza por el inventario y la matriz de brechas; no reescribas todo
> el proyecto de una vez.

------------------------------------------------------------------------

## 36. Conclusión

La forma más segura de reimplementar APKG es avanzar por capas:
**pipeline y modelo → reglas de arquitectura → diagramas → persistencia
y caché → Git e integraciones → API y workers → interfaz → exportación →
regresión y entrega**.

La recuperación de octubre aporta un punto de partida y correcciones
concretas, pero la especificación final debe surgir de la combinación de
este documento, las fuentes históricas y el código existente. Cuando
haya contradicciones, documentarlas y resolverlas mediante evidencia, no
mediante suposiciones.
