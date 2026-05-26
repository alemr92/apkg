# Hoja de Ruta de Implementación de APKG

Este documento traduce las recomendaciones recibidas en una hoja de trabajo incremental. La intención es avanzar por fases, sin saltarse dependencias, hasta que APKG se comporte como una plataforma seria de análisis arquitectónico.

## Fase 1. Base visual y experiencia de producto

Objetivo: definir una identidad visual sólida y coherente para dashboard, HTML y PDF.

1. Definir una paleta estable por capa del sistema.
2. Definir tipografía y jerarquía visual para dashboard, HTML y PDF.
3. Unificar márgenes, espaciados y densidad de información.
4. Diseñar una cabecera tipo producto para el dashboard.
5. Diseñar una portada ejecutiva para el PDF.
6. Diseñar un sistema de tarjetas KPI reutilizable.
7. Diseñar un sistema de chips o etiquetas para conceptos clave.
8. Diseñar estados vacíos y de carga visualmente coherentes.
9. Diseñar plantillas visuales para tablas grandes.
10. Diseñar una leyenda visual única para colores y símbolos.

Definición de terminado: todas las salidas visuales comparten una gramática visual común y se reconocen como parte del mismo producto.

## Fase 2. Modelo semántico rico de clases

Objetivo: que el modelo no solo enumere clases, sino que explique qué papel juegan.

11. Clasificar mejor cada clase por tipo funcional real.
12. Añadir rol funcional humano a cada clase.
13. Añadir una frase de resumen por clase.
14. Añadir responsabilidad principal de cada clase.
15. Añadir señales de confianza por clase.
16. Añadir origen de la inferencia por clase.
17. Añadir ranking de clases más importantes.
18. Añadir agrupación por paquete o módulo.
19. Añadir agrupación por capa arquitectónica.
20. Añadir agrupación por dominio funcional cuando haya señal suficiente.

Definición de terminado: cada clase importante puede leerse con contexto funcional, rol y nivel de confianza.

## Fase 3. Modelo semántico rico de métodos

Objetivo: que los métodos se entiendan por intención, no solo por nombre.

21. Clasificar métodos por intención probable.
22. Detectar métodos de lectura, escritura, validación y orquestación.
23. Detectar métodos públicos frente a auxiliares.
24. Detectar métodos que representan casos de uso.
25. Detectar métodos de acceso a datos.
26. Detectar métodos de transformación de datos.
27. Detectar métodos de integración externa.
28. Detectar métodos repetitivos o delegados.
29. Añadir explicación natural por método importante.
30. Añadir ranking de métodos críticos por centralidad o complejidad.

Definición de terminado: el modelo puede explicar por qué un método existe y qué hace dentro del sistema.

## Fase 4. Explicación arquitectónica real

Objetivo: que APKG no solo dibuje arquitectura, sino que la narre.

31. Añadir narración ejecutiva del flujo general del sistema.
32. Añadir explicación de capas con responsabilidades claras.
33. Añadir explicación del recorrido de una petición extremo a extremo.
34. Añadir explicación del flujo de datos entre capas.
35. Añadir explicación de las relaciones clave entre clases.
36. Añadir explicación de riesgos y límites del análisis estático.
37. Añadir explicación de confianza y trazabilidad.
38. Añadir explicación de por qué ciertas clases son relevantes.
39. Añadir conclusiones ejecutivas para onboarding.
40. Añadir próximos pasos recomendados según el análisis.

Definición de terminado: el PDF y el HTML pueden leerse como documentación guiada, no como exportaciones planas.

## Fase 5. Dashboard como producto

Objetivo: convertir la salida en una interfaz tipo app.

41. Diseñar navegación lateral estable.
42. Añadir filtros por tipo de entidad.
43. Añadir búsqueda textual por entidad o método.
44. Añadir filtro por número mínimo de métodos.
45. Añadir mapa de dependencias interactivo.
46. Agrupar visualmente nodos por capa.
47. Colorear llamadas y dependencias de forma diferenciada.
48. Añadir tablas filtradas que sigan el mismo contexto visual.
49. Añadir descargas directas de HTML, PDF y JSON.
50. Añadir modo de análisis sobre salida ya generada y sobre proyecto nuevo.

Definición de terminado: el dashboard se comporta como una herramienta de exploración, no como una demo.

## Fase 6. PDF profesional final

Objetivo: que el PDF explique el sistema con densidad real y estructura de consulta.

51. Mantener un índice real y útil.
52. Añadir secciones de clase y método con detalle.
53. Añadir tablas de inventario bien formateadas.
54. Añadir gráficos y leyendas si aportan lectura.
55. Añadir glosario y trazabilidad visibles.
56. Añadir apartado de riesgos y límites.
57. Añadir apartado de próximos pasos.
58. Añadir llamada visual a la acción para onboarding.
59. Mantener el PDF en castellano de principio a fin.
60. Mantener consistencia con el dashboard y el HTML.

Definición de terminado: el PDF puede entregarse a una persona nueva y servirle como guía del sistema sin leer el código primero.

## Fase 7. Plataforma seria de análisis arquitectónico

Objetivo: evolucionar APKG hacia una herramienta de análisis recurrente.

Estado: completada.

61. Añadir métricas arquitectónicas comparables entre ejecuciones.
62. Añadir detección de acoplamiento y centralidad.
63. Añadir detección de clases demasiado pesadas.
64. Añadir detección de capas mal definidas.
65. Añadir detección de dependencias circulares.
66. Añadir vista por dominios o bounded contexts cuando sea posible.
67. Añadir comparación entre ejecuciones o versiones.
68. Añadir exportación preparada para auditoría y seguimiento.
69. Añadir documentación de decisiones de inferencia.
70. Añadir empaquetado y UX coherente de producto.

Definición de terminado: APKG puede usarse para revisión arquitectónica recurrente y no solo para generar documentación puntual.

Cierre: las tareas 61 a 70 ya están implementadas; esta fase queda como referencia histórica y punto de partida para iteraciones futuras.

## Fase 8. Inicio de V2

Objetivo: preparar APKG para la siguiente generación del producto sin romper la base estable ya entregada.

71. Definir soporte multilenguaje por capas de detección, parsing y exportación.
72. Diseñar un pipeline asíncrono para repositorios grandes y ejecuciones largas.
73. Introducir estrategias de caché incremental para reutilizar análisis válidos.
74. Diseñar una capa de servicio o API para ejecutar análisis de forma remota.
75. Preparar el modelo para análisis multi-repositorio y consolidación de resultados.

Definición de terminado: APKG tiene una ruta clara y documentada hacia V2, con prioridades iniciales y dependencias ordenadas.

Estado: completada.

Cierre: las tareas 71 a 75 ya están implementadas; esta fase queda como referencia histórica y punto de partida para la siguiente iteración.

## Fase 9. Servicios y escalado

Objetivo: convertir la base V2 en una superficie reutilizable para ejecución remota, batch processing y consumo externo.

76. Exponer la capa de servicio como entrada estable para CLI y futuras APIs.
77. Consolidar la ejecución sobre varios repositorios con salidas separadas y trazables.
78. Definir política de invalidación y rehidratación del caché incremental.
79. Diseñar una interfaz remota o asíncrona para lanzar análisis desde otras herramientas.
80. Preparar contratos de salida pensados para integración con sistemas externos.

Definición de terminado: APKG puede ejecutarse como servicio interno o como base para una API sin rehacer su núcleo.

Estado: completada.

Cierre: las tareas 76 a 80 ya están implementadas; esta fase queda como referencia histórica y punto de partida para la siguiente iteración.

## Fase 10. Contratos y orquestación externa

Objetivo: hacer que APKG sea consumible como componente integrable, con contratos estables y piezas listas para orquestación externa.

81. Formalizar contratos serializables de request/response para análisis.
82. Añadir soporte batch con contratos multi-proyecto y trazabilidad por ejecución.
83. Definir política de invalidación y rehidratación para cachés externas o persistidas.
84. Diseñar adaptadores de orquestación remota basados en contratos estables.
85. Documentar versionado, compatibilidad y consumo externo de la API de análisis.

Definición de terminado: APKG puede integrarse en otras herramientas con contratos versionados y una orquestación clara.

Estado: completada.

Cierre: las tareas 81 a 85 ya están implementadas; esta fase queda como referencia histórica y punto de partida para la siguiente iteración.

## Fase 11. Multilenguaje base

Objetivo: extender el núcleo para detectar y procesar más de un lenguaje sin perder el comportamiento estable de Java.

86. Hacer configurable el escaneo por extensiones de archivo.
87. Detectar el lenguaje principal y los lenguajes secundarios presentes en un repositorio.
88. Enrutar el análisis solo a parsers realmente registrados.
89. Rechazar de forma explícita los lenguajes detectados sin parser disponible.
90. Añadir cobertura para un segundo lenguaje de prueba mediante parser registrado.
91. Exponer metadatos de extensiones soportadas por el registro de lenguajes.
92. Documentar el contrato de detección multilenguaje en la especificación.
93. Mantener la compatibilidad con el flujo Java actual.
94. Asegurar que la salida sigue siendo determinista con múltiples extensiones.
95. Preparar el siguiente paso hacia parsers reales para otros lenguajes.

Definición de terminado: APKG detecta idiomas más allá de Java, pero solo analiza los que tengan parser registrado y soporte explícito.

Estado: completada.

Cierre: las tareas 86 a 95 ya están implementadas; esta fase queda como referencia histórica y punto de partida para la siguiente iteración.

## Fase 12. Parser Python real

Objetivo: consolidar el soporte multilenguaje con un parser Python funcional y contratos de salida compatibles.

96. Implementar un parser Python real basado en AST.
97. Registrar Python como parser estándar junto a Java.
98. Mapear decoradores y nombres de clase Python a estereotipos del modelo.
99. Extraer métodos Python y rutas simples para endpoints heurísticos.
100. Añadir pruebas de extracción sobre clases, métodos y decoradores Python.
101. Mantener compatibilidad con el análisis Java existente.
102. Garantizar salidas deterministas para Python y Java.
103. Documentar los patrones Python soportados inicialmente.
104. Mantener el registro de extensiones soportadas sincronizado con el parser real.
105. Preparar el siguiente lenguaje real a partir de la misma abstracción.

Definición de terminado: APKG puede analizar Python con un parser real, sin perder la compatibilidad con el flujo Java.

Estado: completada.

Cierre: las tareas 96 a 105 están implementadas. Esta fase deja Python como segundo lenguaje real, con contrato estable, extensiones registradas y una base reusable para añadir nuevos parsers sin tocar el pipeline principal.

## Fase 13. Detección de eventos estáticos

Objetivo: introducir una primera capa de análisis de eventos de dominio sin mezclar la lógica con el runtime ni con listeners reales.

106. Detectar clases con sufijos de evento como `Event` o `Evt`.
107. Serializar eventos como una categoría explícita en el modelo canónico.
108. Mantener `file`, `line` y métodos asociados para los eventos.
109. Mostrar eventos en los resúmenes y reportes principales.
110. Asegurar que el esquema JSON acepta el nuevo tipo de entidad.
111. Mantener compatibilidad con los analizadores y exportadores existentes.
112. Conservar la salida determinista del modelo y de los reportes.
113. Documentar el alcance y las limitaciones del heurístico de eventos.
114. Añadir cobertura de prueba para una clase `*Event` de ejemplo.
115. Preparar el siguiente bloque de V2 a partir del mismo patrón de extensión.

Definición de terminado: APKG detecta eventos estáticos simples, los serializa en el modelo y los muestra en la salida pública sin romper el flujo Java/Python existente.

Estado: completada.

Cierre: las tareas 106 a 115 están implementadas; esta fase deja una base conservadora para ampliar análisis de eventos más adelante sin introducir heurística de runtime.

## Fase 14. Caché avanzada

Objetivo: hacer que la reutilización incremental sea robusta frente a cambios de contenido que no alteran el tamaño o la marca temporal del archivo.

116. Sustituir la invalidación por mtime y tamaño como señal principal.
117. Introducir hash de contenido en la firma de caché por archivo.
118. Mantener la identidad del parser como parte de la invalidación.
119. Conservar la compatibilidad con la caché incremental ya existente.
120. Añadir cobertura de prueba para cambios de contenido con el mismo tamaño.
121. Mantener la serialización de caché determinista y estable.
122. Documentar el alcance de la caché robusta en la especificación.
123. Evitar falsos positivos de reutilización en repositorios grandes.
124. Preparar una futura estrategia de persistencia de caché si hiciera falta.
125. Mantener el coste de comprobación razonable para el uso actual.

Definición de terminado: APKG invalida correctamente la caché cuando cambia el contenido de un archivo, incluso si tamaño y timestamp no cambian.

Estado: completada.

Cierre: las tareas 116 a 125 están implementadas; esta fase consolida la caché incremental como una optimización segura y determinista.

## Fase 15. Servicio batch asíncrono

Objetivo: exponer una entrada de servicio que permita lanzar análisis batch en paralelo sin cambiar la interfaz principal del pipeline.

126. Añadir una variante asíncrona para análisis batch en la capa de servicio.
127. Mantener el contrato serializable de request y response.
128. Preservar el orden determinista de los resultados batch.
129. Reutilizar la misma lógica de análisis por proyecto en la ruta síncrona y asíncrona.
130. Añadir cobertura de prueba para batch asíncrono.
131. Mantener la compatibilidad con la ejecución síncrona ya existente.
132. Documentar el papel de la capa de servicio como orquestador reusable.
133. Preparar la posibilidad de exponer esta capa vía API en el futuro.
134. Evitar duplicación de lógica entre rutas de ejecución.
135. Mantener los artefactos generados separados por proyecto.

Definición de terminado: APKG puede ejecutar análisis batch desde la capa de servicio de forma síncrona o asíncrona, devolviendo resultados ordenados y trazables por proyecto.

Estado: completada.

Cierre: las tareas 126 a 135 están implementadas; esta fase deja el servicio listo para una futura exposición remota sin rehacer la orquestación.

## V2. Plataforma de inteligencia arquitectónica

Las fases siguientes convierten APKG en una plataforma de inteligencia arquitectónica, no solo en un generador de documentación. El orden prioriza primero el modelo universal, después el grafo y los insights, y por último la experiencia visual, los informes y la expansión del ecosistema.

## Fase 16. Modelo semántico universal

Objetivo: separar el parsing bruto de un modelo semántico universal que sirva para Java y para los lenguajes que vengan después.

136. Definir entidades universales para clases, métodos, campos, paquetes, módulos, endpoints y dependencias.
137. Normalizar la salida de los parsers a un contrato semántico común.
138. Capturar visibilidad, herencia, interfaces, imports y rangos fuente cuando existan.
139. Mantener la clasificación Spring como capa de rol, no como núcleo del modelo.
140. Adaptar Java y Python a la nueva salida normalizada sin romper compatibilidad.
141. Añadir pruebas del contrato universal y de compatibilidad hacia atrás.
142. Documentar qué pertenece al parser y qué pertenece al modelo semántico.
143. Mantener la serialización estable y determinista.
144. Preparar el terreno para plugins de lenguaje.
145. Mantener la traza `file` y `line` en todas las entidades.

Definición de terminado: el modelo puede representar el código de forma universal sin depender de conceptos Spring en el núcleo.

Estado: completada.

Cierre: las tareas 136 a 145 ya están implementadas; esta fase deja el contrato semántico universal listo para enriquecer clases, métodos y relaciones en las fases siguientes.

## Fase 17. Contratos profundos de clase y método

Objetivo: enriquecer clases y métodos para que el producto pueda explicar intención, dependencia y complejidad real.

146. Extraer firma completa de métodos: visibilidad, parámetros y tipo de retorno.
147. Extraer campos/atributos y sus relaciones con clases y métodos.
148. Registrar spans fuente de inicio y fin para clases y métodos.
149. Capturar llamadas, accesos y dependencias directas cuando el parser lo permita.
150. Registrar herencia e implementación de interfaces.
151. Añadir descripciones automáticas basadas en nombres, anotaciones y contexto.
152. Medir complejidad por método y tamaño por clase.
153. Añadir tests de compatibilidad para Java y Python.
154. Mantener el modelo preparado para explicaciones por método.
155. Documentar las heurísticas que sí son confiables y las que no.

Definición de terminado: cada clase y método importante puede describirse con suficiente contexto para reportes y análisis avanzados.

Estado: completada.

Cierre: las tareas 146 a 155 ya están implementadas; esta fase deja los contratos profundos de clase y método listos para alimentar el grafo arquitectónico de la siguiente etapa.

## Siguiente paso. Inspiración visual y design system APKG

Objetivo: antes de seguir con la Fase 18 original, consolidar referencias visuales reales y un design system mínimo para que el dashboard y el PDF se construyan sobre patrones ya probados, no sobre una interfaz inventada desde cero.

### Fuentes de inspiración recomendadas

#### Dashboards open source

- [Streamlit Gallery](https://streamlit.io/gallery?utm_source=chatgpt.com)
- [Awesome Streamlit](https://github.com/MarcSkovMadsen/awesome-streamlit?utm_source=chatgpt.com)

Patrones a copiar:

- estructura general del dashboard,
- spacing y jerarquía visual,
- distribución de cards y KPIs,
- navegación y filtros,
- gráficas y paneles de detalle.

#### Productos reales como referencia

- SonarQube para score, deuda técnica, smells, overview e issues,
- Datadog para layout, métricas, paneles y navegación lateral,
- Grafana para densidad visual, panels y tono técnico,
- Neo4j Bloom para grafos, relaciones y exploración arquitectónica.

#### Templates UI modernos

- [AdminLTE](https://adminlte.io/themes/v3/?utm_source=chatgpt.com)
- [Tabler](https://tabler.io/?utm_source=chatgpt.com)
- [Flowbite Dashboard Templates](https://flowbite.com/templates/?utm_source=chatgpt.com)

Uso recomendado:

- AdminLTE para layout clásico de dashboard,
- Tabler para una estética minimalista, técnica y moderna,
- Flowbite para un acabado SaaS más contemporáneo.

#### Grafos y arquitectura

- [Cytoscape.js Examples](https://js.cytoscape.org/?utm_source=chatgpt.com#demos)

Útil para:

- dependency graphs,
- network layouts,
- clustering,
- highlighting,
- navegación drill-down.

#### PDF profesional

La referencia correcta no es “exportar un dashboard a PDF”, sino una salida con apariencia de auditoría técnica o consultoría enterprise.

Inspiraciones:

- SonarQube reports,
- [AWS Well-Architected Framework](https://aws.amazon.com/architecture/well-architected/?utm_source=chatgpt.com),
- informes tipo McKinsey, Deloitte o Accenture.

### Design system APKG

Definir primero un sistema visual común para no diseñar pantalla por pantalla.

#### Colores

- background,
- surface,
- primary,
- warning,
- danger,
- success.

#### Componentes reutilizables

- KPI cards,
- graph cards,
- entity detail panel,
- risk badges,
- architecture score,
- dependency tables.

#### Layout fijo

```text
Sidebar
Topbar
Main workspace
Detail panel
```

#### Superficies visuales que queremos construir

- Overview ejecutivo con la foto global, KPIs y estado del análisis.
- Inventario agrupado por controladores, servicios, repositorios, DTOs, endpoints y comunicaciones.
- Grafo exploratorio para llamadas, dependencias y navegación drill-down.
- Panel de detalle para clase, método, endpoint o riesgo seleccionado.
- Tablas densas para lectura técnica rápida y comparación con baseline.

#### Tecnología recomendada por superficie

Dashboard:

- Streamlit,
- Plotly,
- componente Streamlit personalizado si hace falta una experiencia de grafo más rica,
- Cytoscape.js como referencia para ese componente de grafo.

PDF:

- HTML template,
- Tailwind CSS,
- WeasyPrint.

#### Regla de diseño

- Tabler y Flowbite se usan como referencia visual, no como dependencia obligatoria.
- La implementación real debe copiar sus patrones de densidad, jerarquía y tarjetas, no reinventarlos.
- Si el grafo necesita más interacción, se reserva una integración dedicada con Cytoscape.js en vez de forzar Plotly.

### Recomendación operativa

Dedicar 2-3 días solo a:

- inspiración visual,
- UX,
- estructura,
- navegación,
- componentes.

Con ese bloque resuelto, retomar la Fase 18 original con una base visual mucho más sólida.

## Fase 18. Motor de grafos arquitectónicos

Objetivo: construir un grafo real de arquitectura a partir de imports, llamadas, herencia y dependencias semánticas.

156. Introducir un grafo interno como fuente de verdad para relaciones arquitectónicas.
157. Construir aristas desde imports, calls, extends, implements e inyecciones.
158. Usar NetworkX para centralidad, ciclos, componentes y rutas.
159. Generar snapshots de grafo consumibles por dashboard y reportes.
160. Identificar nodos críticos, hotspots y subgrafos densos.
161. Representar relaciones entre paquetes, módulos y capas.
162. Mantener determinismo en el orden de nodos y aristas.
163. Añadir pruebas de ciclos, centralidad y métricas básicas.
164. Exponer el grafo como estructura serializable.
165. Preparar la capa visual para navegación drill-down sobre el grafo.

Definición de terminado: APKG puede razonar sobre un grafo arquitectónico real y no solo sobre relaciones heurísticas simples.

## Fase 19. Score arquitectónico y smells

Objetivo: convertir métricas estructurales en un score legible y en smells detectables.

166. Definir un score global de salud arquitectónica.
167. Añadir subescores de coupling, modularity, complexity y layering.
168. Detectar cyclic dependencies, fat controllers, fat services y god classes.
169. Detectar baja cohesión, alta inestabilidad y acoplamiento excesivo.
170. Añadir severidad y umbrales configurables.
171. Integrar los smells en el modelo y en los reportes.
172. Mostrar el score de forma estable en dashboard y documentos.
173. Añadir tests con repositorios pequeños y repositorios con problemas conocidos.
174. Mantener la explicación de por qué un smell se activa.
175. Evitar falsos positivos obvios en el baseline.

Definición de terminado: APKG puede resumir la calidad arquitectónica con puntuaciones y alertas comprensibles.

Estado: completada.

Cierre: las tareas 166 a 175 ya están implementadas. El score arquitectónico incluye cinco subescores (coupling, modularity, complexity, layering, instability). Los smells se categorizan en fat_controller, fat_service, god_class, heavy_class e unstable_entities. La sección `architecture.smells` del SUMMARY.json lista todos los smells detectados con severidad y explicación. La función `_compute_instability` identifica entidades con alta dependencia efferent. Tests 145/145 pasando.

## Fase 20. Motor de insights

Objetivo: pasar de mostrar datos a explicar hallazgos y sugerencias accionables.

176. Generar narrativas ejecutivas automáticas por proyecto.
177. Detectar hotspots de complejidad, centralidad y dependencia.
178. Generar recomendaciones concretas por clase, módulo o capa.
179. Resumir anomalías y tendencias relevantes.
180. Mostrar explicaciones por entidad y por método.
181. Reutilizar métricas del grafo y del score para construir insights.
182. Mantener el texto determinista y derivado del modelo.
183. Añadir pruebas sobre narrativas estables.
184. Exponer insights en dashboard, README y PDF.
185. Diferenciar claramente hallazgo, riesgo y recomendación.

Definición de terminado: APKG no solo lista entidades, también explica qué significan y qué conviene cambiar.

## Fase 21. Rediseño del dashboard

Objetivo: convertir el dashboard en una interfaz de producto, con navegación clara y apariencia de plataforma.

186. Diseñar un design system visual único para dashboard, HTML y PDF.
187. Crear layout con sidebar persistente, hero y tabs principales.
188. Separar vistas de overview, arquitectura, clases, endpoints, riesgos y documentación.
189. Añadir drill-down desde clase a método y desde método a relaciones.
190. Mejorar filtros y búsqueda global.
191. Integrar el grafo con foco, resaltado y navegación contextual.
192. Mostrar score, riesgos e insights de forma destacada.
193. Hacer la experiencia responsive y más parecida a un SaaS.
194. Añadir estados vacíos, loading y selección de baseline más claros.
195. Validar el dashboard con ejemplos reales y datos de prueba.

Definición de terminado: el dashboard se percibe como una plataforma de exploración arquitectónica y no como un visor técnico.

## Fase 22. Auditoría PDF y HTML

Objetivo: convertir los reportes en una auditoría arquitectónica con narrativa, contexto y recomendaciones.

196. Reestructurar el PDF alrededor de executive summary, arquitectura, clases, métodos, riesgos y recomendaciones.
197. Incluir explicaciones por clase y por método.
198. Añadir tablas y diagramas con jerarquía visual consistente.
199. Incluir score, smells e insights en el documento.
200. Añadir metodología y límites de análisis para contexto.
201. Mejorar el HTML como informe navegable y no solo exportación.
202. Mantener coherencia textual entre dashboard, HTML y PDF.
203. Añadir glosario y llamada a la acción para onboarding.
204. Validar que el informe se lee de arriba abajo como una auditoría.
205. Añadir tests de secciones y estabilidad de salida.

Definición de terminado: los reportes parecen una auditoría arquitectónica formal y no un dump de información.

## Fase 23. Expansión multi-lenguaje

Objetivo: ampliar APKG a más lenguajes sin romper el contrato semántico universal.

206. Formalizar la abstracción BaseParser y los contratos de plugin.
207. Completar el soporte Python como baseline no-Java.
208. Añadir el siguiente lenguaje priorizado por coste/beneficio.
209. Mantener el registry y el scanner totalmente basados en extensiones y capacidades.
210. Normalizar el resultado de cada parser al modelo universal.
211. Añadir tests y golden samples por lenguaje.
212. Mantener Java como baseline estable mientras se amplía el soporte.
213. Documentar patrones soportados por lenguaje.
214. Evitar que cada nuevo parser añada lógica específica al core.
215. Preparar la superficie para plugins de comunidad.

Definición de terminado: añadir un nuevo lenguaje no requiere cambiar la orquestación central ni los reportes principales.

## Fase 24. API, automatización y orquestación

Objetivo: exponer APKG como servicio consumible por otras herramientas y pipelines.

216. Definir una API HTTP basada en los contratos existentes de request/response.
217. Añadir ejecución asíncrona con estado de trabajo y recuperación de resultados.
218. Unificar contratos CLI/API para evitar duplicación.
219. Añadir persistencia opcional de jobs y artefactos si hace falta.
220. Mantener el comportamiento batch y el orden determinista.
221. Diseñar reglas de validación y límites de uso.
222. Añadir pruebas de integración para flujos remotos.
223. Preparar hooks para CI y automatización.
224. Exponer métricas útiles para observabilidad.
225. Documentar la capa de orquestación como producto.

Definición de terminado: APKG puede ejecutarse como servicio interno o remoto sin cambiar el núcleo del análisis.

## Fase 25. Evolución histórica y gobernanza

Objetivo: comparar versiones, detectar deriva arquitectónica y establecer reglas de control.

226. Comparar ejecuciones y versiones para detectar evolución estructural.
227. Mostrar cambios de complejidad, acoplamiento y smells entre baselines.
228. Detectar tendencias de deterioro o mejora en el tiempo.
229. Añadir reglas de gobernanza y umbrales de CI.
230. Mostrar diffs de arquitectura con contexto legible.
231. Conservar trazabilidad de cambios por ejecución.
232. Añadir tests de comparación estable.
233. Preparar reportes para auditoría histórica.
234. Exponer señales de riesgo para equipos y pipelines.
235. Mantener la comparación como parte central del valor del producto.

Definición de terminado: APKG puede usarse de forma recurrente para vigilar la evolución arquitectónica y bloquear regresiones.

## Fase 26. LLM opcional y ecosistema extensible

Objetivo: añadir inteligencia opcional y sistema de extensiones sin mezclarlo con el core determinista.

236. Definir integración LLM como capa opcional y no obligatoria.
237. Separar prompts, plantillas y límites de uso del núcleo de análisis.
238. Añadir un sistema de plugins para parsers, detectores, reglas y exportadores.
239. Documentar puntos de extensión y compatibilidad.
240. Mantener el modo sin LLM como comportamiento por defecto.
241. Añadir tests de carga de plugins y fallo seguro.
242. Evitar que la IA reemplace al análisis determinista.
243. Integrar recomendaciones narrativas solo como complemento.
244. Definir gobernanza de extensiones y versionado.
245. Preparar el camino para un ecosistema de APKG más amplio.

Definición de terminado: APKG puede ampliar su inteligencia de forma opcional sin perder la determinación ni la trazabilidad del core.

## Orden recomendado de ejecución

1. Fase 1.
2. Fase 2.
3. Fase 3.
4. Fase 4.
5. Fase 5.
6. Fase 6.
7. Fase 7.
8. Fase 8.
9. Fase 9.
10. Fase 10.
11. Fase 11.
12. Fase 12.
13. Fase 13.
14. Fase 14.
15. Fase 15.
16. Fase 16.
17. Fase 17.
18. Fase 18.
19. Fase 19.
20. Fase 20.
21. Fase 21.
22. Fase 22.
23. Fase 23.
24. Fase 24.
25. Fase 25.
26. Fase 26.

## Resultado esperado

Al completar estas fases, APKG debería ofrecer:

- una salida visual sólida y consistente,
- un modelo semántico mucho más rico,
- un PDF que explique el sistema,
- un dashboard tipo app con filtros y grafo,
- y una base razonable para evolucionar hacia una plataforma seria de análisis arquitectónico.
