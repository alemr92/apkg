# Clasificación visual de las referencias

**Base:** 80 imágenes de `C:\dev\apkg\dashboards_examples`, revisadas en 10 hojas de contacto y clasificadas con una firma de color (brillo, saturación, proporción de píxeles claros/oscuros y paleta dominante).

> **Nota metodológica:** la familia es una etiqueta orientativa, no una verdad absoluta. Muchas capturas mezclan patrones (por ejemplo, un dashboard claro con un gráfico neón). Los recuentos sirven para detectar tendencias, no para encasillar cada archivo. El inventario individual está en `inventario_imagenes.md`.

---

## 1. Familias identificadas

| Familia | Imágenes (est.) | Rasgos dominantes | Referencias representativas |
|---|---:|---|---|
| Minimalista SaaS claro | 45 | Fondo blanco o gris muy claro, mucho aire, una sola tinta de acento, tarjetas de radio medio, tipografía sans de 12–14 px, bordes finos | `HTzOov6aIAA0z9G.jpeg`, `HV3AGxWWkAAHcM2.jpeg`, `HV4CyIIagAAX0st.jpeg`, `HV6EWXhWgAA8_lY.jpeg` |
| Editorial / móvil / social | 18 | Vertical 4:5, titulares grandes, composición de revista, bloques apilados, contraste tipográfico fuerte | `HVX1zrSa8AA7X8Y.jpeg`, `HVX1zu3acAAKhGE.jpeg`, `HVYGIokbUAAYn3P.jpeg`, `HVeOGs7WIAEhp0t.jpeg` |
| Dark developer / engineering | 8 | Fondo casi negro, superficies elevadas, acentos cian/violeta, monoespaciada para datos, alta densidad | `HV1sqdQXMAAMmCk.jpeg`, `HVejEllbcAAcdpU.jpeg`, `HVejEo5akAAsgl6.jpeg`, `HVdROzhb0AAlyC2.jpeg` |
| Data-heavy / analítico | 5 | Muchas series, tablas densas, leyendas pequeñas, colores funcionales, poca decoración | `HWLwezvXkAAKdpC.jpeg`, `HWGSRCCXUAAnP1d.jpeg`, `HVpYNRZXwAEULDW.jpeg` |
| Enterprise / corporativo claro | 2 | Azul corporativo, cabecera institucional, jerarquía de navegación, métricas y tablas | `HVcvL9dbMAAU3Do.jpeg`, `HVtWzo6a8AAvsmH.jpeg` |
| Creative / gradient | 1 | Gradiente violeta/azul, tarjetas de color, formas orgánicas, acentos vivos | `HVx1PlXWkAA-xw0.jpeg` |
| Glassmorphism / premium | 1 | Fondo oscuro con aurora, cristal translúcido, bordes luminosos, tipografía editorial | `HWGLJcuXQAAWcmp.jpeg` |

La distribución está muy sesgada hacia el SaaS claro porque la mayoría de capturas son productos reales sobre fondo blanco. Las familias minoritarias aportan los patrones más diferenciales.

---

## 2. Qué funciona en cada familia

### 2.1. Minimalista SaaS claro

**Decisiones que funcionan**
- **Una sola tinta de acento** para navegación activa, enlaces y series principales. El resto es gris. Esto reduce el ruido y hace que el dato importante destaque sin decoración.
- **Jerarquía por tamaño y peso**, no por color: título 24–28 px, KPI 30–36 px, etiqueta 11–12 px. La escala es corta y consistente.
- **Tarjetas con borde de 1 px y sin sombra** (o sombra muy difusa). El fondo blanco separa por contraste, no por elevación.
- **Espaciado generoso**: 20–28 px entre secciones, 14–18 px dentro de tarjetas. La densidad baja mejora la lectura de métricas.
- **Sidebar de 220–260 px** con grupos y un proyecto activo visible; el header queda para acciones globales.

**Qué copiar para APKG**
- La disciplina cromática y la escala tipográfica.
- El patrón “sidebar + header + 4 KPI + una fila de análisis + una tabla” es exactamente la estructura que APKG ya tiene; se puede elevar sin reescribirla.
- Los estados con `badge` pequeño y color suave (no bloques saturados).

**Riesgo**
- Con 37 clases, 10 smells y 27 endpoints, un minimalismo mal ejecutado se queda corto: mucha superficie blanca y poca señal. Hay que reservar el color para el riesgo y el score.

**Referencias:** `HTzOov6aIAA0z9G.jpeg` (composición amplia y limpia), `HV3AGxWWkAAHcM2.jpeg` (contraste azul suave), `HV6EWXhWgAA8_lY.jpeg` (tipografía y bloques editoriales), `HV_lubxW0AAXicZ.jpeg` (azul marino como tinta principal).

---

### 2.2. Dark developer / engineering

**Decisiones que funcionan**
- **Fondo casi negro + superficies elevadas** (`#0e141c`, `#121a24`). La separación se hace con bordes de bajo contraste, no con sombras.
- **Acento cian o violeta** reservado para lo interactivo y lo que cambia. El verde/ámbar/rojo se reservan para estado.
- **Monoespaciada** en nombres de clase, endpoints, rutas y valores tabulares. Refuerza la sensación de herramienta y mejora la alineación.
- **Densidad alta controlada**: filas de 26–30 px, tipografía 10–11 px, pero con mucho contraste de color entre texto y fondo.
- **Panel de consola / log** y **grafo de dependencias** como ciudadanos de primera clase. Es el lenguaje natural de una herramienta para desarrolladores.

**Qué copiar para APKG**
- El uso de monoespaciada para `OrderService`, `/api/auth/login` y métricas.
- El grafo con nodos por rol y aristas tenues, no un “spaghetti” decorativo.
- El estado del pipeline (`0 ciclos`, `209 aristas`, `0,59 s`) siempre visible.

**Riesgo**
- El dark mal calibrado cansa en sesiones largas y pierde legibilidad en pantallas malas. Hay que mantener contraste AA y no abusar del neón.
- No es la opción más vendible a un comité no técnico.

**Referencias:** `HV1sqdQXMAAMmCk.jpeg` (fondo y densidad), `HVejEllbcAAcdpU.jpeg` y `HVejEo5akAAsgl6.jpeg` (superficies y acentos fríos), `HVdROzhb0AAlyC2.jpeg` (composición técnica).

---

### 2.3. Enterprise / corporativo claro

**Decisiones que funcionan**
- **Azul institucional** como color de marca y de acción; el resto de la interfaz es neutro.
- **Doble navegación**: barra superior de módulos + sidebar contextual. Permite escalar a muchas secciones sin perder orientación.
- **Quality gate / estado global en banner**, antes de las métricas. El usuario sabe si el proyecto “pasa” antes de leer nada.
- **Ratings A–E y tablas de condiciones**: convierten una puntuación abstracta en un veredicto accionable.
- **Cabecera con contexto**: proyecto, rama, fecha, acción primaria. Muy útil en equipos.

**Qué copiar para APKG**
- El banner de veredicto y la fila de ratings por dimensión.
- La tabla de incidencias con módulo, tipo, fan-in/fan-out y severidad.
- La separación entre “condiciones del gate” y “documentación”.

**Riesgo**
- Puede sentirse pesado y anticuado si se copia el azul plano y las tablas sin jerarquía. APKG debe conservar su acento propio y evitar duplicar navegación sin necesidad.

**Referencias:** `HVcvL9dbMAAU3Do.jpeg` (azul corporativo y estructura), `HVtWzo6a8AAvsmH.jpeg` (contraste y composición).

---

### 2.4. Data-heavy / analítico

**Decisiones que funcionan**
- **Muchos datos, pero con una retícula fuerte**: todo se alinea a una cuadrícula de 12 columnas; las tarjetas no “flotan” a capricho.
- **Colores funcionales**: una serie = un color; el rojo no se usa como decoración.
- **Tablas con números alineados a la derecha** y unidades en la cabecera. Es el patrón que APKG necesita para fan-in/fan-out.
- **Leyendas pequeñas pero presentes**; el gráfico no depende del color solamente.

**Qué copiar para APKG**
- La alineación numérica y la densidad de tabla.
- El uso de una paleta categórica corta (5–7 colores) para módulos y capas.
- La idea de “panel de evidencia” junto al gráfico, no solo el gráfico.

**Riesgo**
- La sobrecarga. APKG ya tiene 14 secciones; el dashboard debe ser un resumen, no un volcado del modelo.

**Referencias:** `HWLwezvXkAAKdpC.jpeg`, `HWGSRCCXUAAnP1d.jpeg`, `HVpYNRZXwAEULDW.jpeg`.

---

### 2.5. Editorial / móvil / social

**Decisiones que funcionan**
- **Titulares grandes con serif o sans de peso alto**; el dato principal se lee como un titular.
- **Bloques apilados con mucho aire** y una idea por bloque. Útil para el “resumen ejecutivo”.
- **Contraste tipográfico**: número enorme + etiqueta pequeña en mayúsculas. Es un recurso muy eficaz para KPIs.
- **Composición asimétrica** con una tarjeta protagonista y secundarias más pequeñas.

**Qué copiar para APKG**
- El tratamiento del score como titular (número grande + severidad + una frase de lectura).
- La mezcla serif/sans de la propuesta premium.
- La idea de “una idea por tarjeta” en la zona de documentación.

**Riesgo**
- Un dashboard de trabajo no es un artículo: demasiado aire reduce la información visible. Se debe usar solo en la cabecera y en el resumen ejecutivo.

**Referencias:** `HVX1zrSa8AA7X8Y.jpeg`, `HVX1zu3acAAKhGE.jpeg`, `HVYGIokbUAAYn3P.jpeg`, `HVeOGs7WIAEhp0t.jpeg`.

---

### 2.6. Creative / gradient y glassmorphism

**Decisiones que funcionan**
- **Gradientes controlados** en una sola zona (hero o fondo), no en cada tarjeta.
- **Profundidad por capas**: fondo, superficies translúcidas, contenido. El cristal funciona cuando hay algo interesante detrás.
- **Acento cálido + frío** (ámbar/cian o violeta/coral) para separar categorías.
- **Bordes luminosos de 1 px** y sombras amplias y suaves; nada de sombras duras.

**Qué copiar para APKG**
- El hero con gradiente y el score como pieza central.
- El cristal solo en contenedores grandes; las tablas deben seguir siendo legibles sobre superficie casi opaca.
- La paleta de dos acentos para “salud” y “riesgo”.

**Riesgo**
- El glassmorphism baja el contraste y el rendimiento (`backdrop-filter`). En una herramienta que se usa a diario, debe ser una capa estética, no la base de legibilidad.

**Referencias:** `HVx1PlXWkAA-xw0.jpeg` (gradiente violeta), `HWGLJcuXQAAWcmp.jpeg` (cristal sobre fondo oscuro).

---

## 3. Patrones de layout observados

| Patrón | Frecuencia | Observación | Aplicación en APKG |
|---|---|---|---|
| Sidebar fija 220–280 px + header | Muy alta | El patrón dominante en productos SaaS | Se mantiene; es la navegación real de APKG |
| Sidebar colapsada a iconos | Media | Útil en dark/developer y en pantallas pequeñas | No en la captura 1920; sí como estado futuro |
| Header con búsqueda global + acciones | Alta | La acción primaria vive a la derecha | “Importar repositorio” a la derecha, “Comparar” secundaria |
| 4 KPI en fila | Muy alta | Funciona si los KPI son comparables | 4 KPIs: salud, clases, endpoints, smells |
| Hero + rejilla de tarjetas | Media | El hero capta la primera mirada | Score como hero en creativo/premium |
| Tabla principal + panel lateral | Alta | La tabla es el “cuerpo”; el lateral contextualiza | Entidades inestables + hotspots/documentación |
| Banner de estado superior | Media | Veredicto antes del detalle | Quality gate en enterprise |
| Barra superior de módulos + sidebar | Baja | Escala bien, pero duplica navegación | Solo en enterprise, como inspiración |

**Conclusión de layout:** APKG no necesita inventar una navegación nueva. Necesita **jerarquizar** la que ya tiene: el score y el veredicto primero, luego el riesgo, luego la evidencia (tabla, grafo, endpoints) y por último la documentación.

---

## 4. Componentes mejor resueltos en las referencias

### KPI cards
- Número grande (28–36 px), etiqueta pequeña en mayúsculas, una línea de contexto y, opcionalmente, un sparkline.
- El color no debe ser el único portador del estado: añadir texto (“moderada”, “10 medios”).
- En APKG conviene un KPI de salud con anillo o barra, no solo el número.

### Gráficos
- **Anillo/dona** para una puntuación única (83/100). Muy legible si el centro tiene el número y la severidad.
- **Barras horizontales** para comparar dimensiones (complejidad, acoplamiento, etc.). Mejor que un radar para lectura rápida.
- **Grafo de nodos** para dependencias: nodos por rol, tamaño por conexiones, aristas tenues.
- **Línea temporal** para evolución del score; no inventar historial si no existe.
- Evitar tartas de más de 5 porciones y gráficos 3D.

### Tablas
- Cabecera en mayúsculas de 8–9 px, filas de 26–32 px, números a la derecha.
- Severidad como badge, no como celda de color completo.
- Enlaces “Ver todos” en la cabecera del panel.
- Para APKG: entidad, módulo, tipo, fan-in, fan-out, inestabilidad, severidad.

### Indicadores y estados
- Punto + texto (“Análisis completado”), no solo un punto.
- Badges de severidad con fondo suave y borde del mismo tono.
- Quality gate como veredicto global, no como suma de métricas.
- En APKG: `moderada`, `0 ciclos`, `10 medios`, `Semgrep no disponible` deben ser visibles y honestos.

### Acciones
- Una acción primaria por pantalla. En APKG: “Importar repositorio” o “Generar informe” según el contexto.
- Acciones secundarias como botones ghost.
- Exportaciones agrupadas (PDF/HTML/CSV/JSON), no dispersas.

---

## 5. Tipografía observada

- **Sans geométrica/humanista** (Inter, SF, Segoe, Roboto) para interfaz; tamaños 10–14 px en cuerpo y 24–32 px en titulares.
- **Monoespaciada** (SF Mono, JetBrains Mono, Consolas) para identificadores técnicos. Es el detalle que más “vende” una herramienta de ingeniería.
- **Serif editorial** en las referencias premium/editoriales para titulares y cifras. Aporta diferenciación, pero no debe usarse en tablas.
- Jerarquías cortas: 3–4 tamaños por pantalla. La consistencia pesa más que la variedad.

**Decisión para APKG:** sans del sistema para toda la interfaz; monoespaciada para clases, endpoints y métricas; serif solo en la propuesta premium (titular y score).

---

## 6. Lecciones UX transversales

1. **El veredicto antes que el dato.** “83/100 · moderada” debe leerse antes que las cinco dimensiones.
2. **El riesgo debe tener nombre y número.** “OrderService · 12 conexiones” es accionable; “acoplamiento alto” no.
3. **Una tabla no es un gráfico.** Para 10 entidades, la tabla gana; para 5 dimensiones, las barras ganan; para 37 nodos, el grafo gana.
4. **La documentación es una funcionalidad, no un pie de página.** Los tres PDF deben estar visibles y descargables.
5. **La honestidad se diseña.** `0 ciclos`, `Semgrep no disponible`, `confianza 94%` y “datos de demostración” cuando corresponda.
6. **La densidad debe ser una decisión, no un accidente.** Dark y enterprise toleran más densidad; minimalista y premium necesitan aire.
7. **El color debe tener un trabajo.** Acento = interacción; verde/ámbar/rojo = estado; el resto, neutro.

---

## 7. Diseños que no serían adecuados para APKG

- **Landing pages y portafolios creativos** con hero gigante y poco dato: no responden a “¿cómo está mi arquitectura?”.
- **Dashboards de marketing** con gráficos decorativos y métricas inventadas: APKG debe mostrar solo lo que el análisis produce.
- **Tablas de CRM** con avatares y pipeline de ventas: el dominio es otro.
- **LMS/consumer** con tarjetas de curso y gamificación: rompe la credibilidad técnica.
- **Glassmorphism integral** con texto de bajo contraste: pierde legibilidad en tablas y en pantallas malas.
- **Dark neón saturado** en toda la superficie: cansa y dificulta la lectura de 10 filas de smells.

---

## 8. Conclusión

Las referencias no piden un rediseño radical de APKG. Piden **cuatro cosas concretas**:

1. **Un veredicto visual fuerte** (score + severidad + una frase) que hoy está repartido entre el home legacy y el workspace.
2. **Una tabla de riesgo legible** con nombre, módulo, fan-in/fan-out y severidad.
3. **Un grafo de dependencias tratado como componente principal**, no como un extra.
4. **Una zona de documentación real** con los tres PDF y las exportaciones.

Las cinco propuestas exploran distintas respuestas a esas cuatro necesidades, no cinco paletas del mismo layout.
