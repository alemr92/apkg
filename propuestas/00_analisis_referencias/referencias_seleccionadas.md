# Referencias seleccionadas

**Carpeta de origen:** `C:\dev\apkg\dashboards_examples` (80 imágenes, sin modificar)
**Criterio:** se han elegido referencias que aportan **decisiones de diseño reutilizables** para APKG —jerarquía, densidad, color, tipografía o un componente concreto—, no las que simplemente "se ven bonitas". Cada elección se justifica y se conecta con la propuesta donde se aplica.

> **Aviso:** las imágenes de referencia son material ajeno de inspiración. No se ha copiado ningún layout, marca ni texto. Las propuestas son prototipos propios construidos con datos reales de APKG.

---

## 1. Referencias que informan la estructura

| # | Archivo original | Familia | Qué aporta | Se aplica en |
|---:|---|---|---|---|
| 1 | `HTzOov6aIAA0z9G.jpeg` | Minimalista SaaS claro | Composición amplia, base neutra cálida y una sola tinta de acento. Enseña cuánto aire necesita un dashboard para no parecer una tabla de cálculo. | 02 Minimalista |
| 2 | `HV3AGxWWkAAHcM2.jpeg` | Minimalista SaaS claro | Contraste azul grisáceo muy suave; el acento se reserva para navegación y datos vivos. | 02 Minimalista, 04 Enterprise |
| 3 | `HV4CyIIagAAX0st.jpeg` | Minimalista SaaS claro | Tarjetas blancas sobre fondo claro con borde fino y sin sombra dura. | 02 Minimalista |
| 4 | `HV_lubxW0AAXicZ.jpeg` | Minimalista SaaS claro | Azul marino como tinta principal; demuestra que un acento oscuro puede sustituir al azul genérico de dashboard. | 02 Minimalista, 04 Enterprise |
| 5 | `HV6EWXhWgAA8_lY.jpeg` | Minimalista SaaS claro | Tratamiento editorial de bloques y tipografía; inspira la mezcla serif/sans de la propuesta premium. | 06 Premium |
| 6 | `HV1sqdQXMAAMmCk.jpeg` | Dark developer / engineering | Fondo casi negro, superficies elevadas y densidad alta sin ruido. Referencia principal del modo oscuro. | 03 Dark developer |
| 7 | `HVejEllbcAAcdpU.jpeg` | Dark developer / engineering | Tres niveles de superficie y acentos fríos; el borde sustituye a la sombra. | 03 Dark developer |
| 8 | `HVejEo5akAAsgl6.jpeg` | Dark developer / engineering | Paleta de datos sobre fondo oscuro con contraste suficiente para leer tablas. | 03 Dark developer |
| 9 | `HVdROzhb0AAlyC2.jpeg` | Dark developer / engineering | Composición técnica con jerarquía de panel; inspira la consola de análisis y el grafo. | 03 Dark developer |
| 10 | `HVcvL9dbMAAU3Do.jpeg` | Enterprise / corporativo claro | Azul institucional, doble navegación y jerarquía de cabecera. Inspira el quality gate y la barra de módulos. | 04 Enterprise |
| 11 | `HVtWzo6a8AAvsmH.jpeg` | Enterprise / corporativo claro | Demuestra que una marca corporativa no tiene que ser azul; refuerza la idea de identidad propia. | 04 Enterprise |
| 12 | `HWLwezvXkAAKdpC.jpeg` | Data-heavy / analítico | Retícula fuerte, números alineados a la derecha y colores funcionales. Inspira la tabla de entidades y los ratings. | 04 Enterprise, 02 Minimalista |
| 13 | `HWGSRCCXUAAnP1d.jpeg` | Data-heavy / analítico | Panel de evidencia junto al gráfico; el dato no vive solo en la visualización. | 04 Enterprise |
| 14 | `HVpYNRZXwAEULDW.jpeg` | Data-heavy / analítico | Paleta categórica corta y neutros cálidos; útil para módulos y capas. | 05 Creative, 06 Premium |
| 15 | `HVX1zrSa8AA7X8Y.jpeg` | Editorial / móvil / social | Titular grande + dato principal + etiqueta pequeña. Inspira el score como titular. | 06 Premium |
| 16 | `HVX1zu3acAAKhGE.jpeg` | Editorial / móvil / social | Una idea por bloque, mucho aire y contraste tipográfico. | 06 Premium |
| 17 | `HVYGIokbUAAYn3P.jpeg` | Editorial / móvil / social | Composición asimétrica con tarjeta protagonista. | 05 Creative, 06 Premium |
| 18 | `HVhwOM2bMAAUCaz.jpeg` | Editorial / móvil / social | Paleta pastel reducida que funciona porque el titular tiene peso. | 06 Premium |
| 19 | `HVx1PlXWkAA-xw0.jpeg` | Creative / gradient | Gradiente violeta/azul en una sola zona grande; el resto se mantiene neutro. | 05 Creative |
| 20 | `HWGLJcuXQAAWcmp.jpeg` | Glassmorphism / premium | Cristal sobre fondo oscuro con profundidad real; se usa solo en contenedores grandes. | 06 Premium |

---

## 2. Referencias deliberadamente descartadas

| Grupo | Motivo |
|---|---|
| Landing pages y portafolios creativos | Hero gigante y poco dato; no responden a "¿cómo está mi arquitectura?". |
| Dashboards de marketing/ventas | Métricas y metáforas de otro dominio; introducirían ruido conceptual. |
| Tablas de CRM con avatares y pipeline | El dominio es arquitectura de software, no gestión comercial. |
| LMS/consumer con gamificación | Rompe la credibilidad técnica de APKG. |
| Capturas verticales 2160×2700 / 3200×4000 | Sirven para tipografía editorial, pero no para el layout de escritorio 1920×1080. Se usan solo como referencia de jerarquía. |
| Imágenes de menos de 800 px de ancho | Suficientes para composición y color, insuficientes para copiar componentes finos. No se usan para detalle. |
| Glassmorphism integral y dark neón saturado | Bajan el contraste y cansan en sesiones largas; se usan como acento, nunca como base de legibilidad. |

---

## 3. Cómo se traduce cada referencia en una decisión

### 02 · Minimalista profesional
- **Base:** `HTzOov6aIAA0z9G.jpeg` + `HV4CyIIagAAX0st.jpeg` → fondo `#F7F8F7`, tarjetas blancas, borde de 1 px, sin sombras.
- **Acento:** `HV3AGxWWkAAHcM2.jpeg` + `HV_lubxW0AAXicZ.jpeg` → un solo verde-teal `#0F766E`, estados en ámbar.
- **Densidad:** media. 4 KPI, una fila de análisis, una tabla y dos paneles laterales; el aire se concentra en la cabecera.
- **Lo que NO se copia:** la paleta lavanda y los degradados suaves de las referencias; APKG necesita más contraste para datos técnicos.

### 03 · Dark developer
- **Base:** `HV1sqdQXMAAMmCk.jpeg` → `#080B10` de fondo y `#0E141C` de superficie.
- **Superficies:** `HVejEllbcAAcdpU.jpeg` → `#121A24` para paneles elevados y `#1E2A38` para bordes.
- **Acentos:** cian `#22D3EE` (interacción/datos) y violeta `#A78BFA` (controladores); verde/ámbar/rojo solo para estado.
- **Tipografía:** monoespaciada en clases, endpoints, métricas y consola.
- **Lo que NO se copia:** el neón en toda la pantalla y las sombras de color; aquí el borde hace el trabajo.

### 04 · Enterprise
- **Base:** `HVcvL9dbMAAU3Do.jpeg` → azul marino `#0B2A4A` para la barra de módulos, azul `#1F6FB2` para acciones.
- **Estructura:** doble navegación (módulos arriba, contexto a la izquierda), banner de veredicto y ratings A–E.
- **Datos:** `HWLwezvXkAAKdpC.jpeg` + `HWGSRCCXUAAnP1d.jpeg` → tabla densa, números a la derecha, panel de condiciones.
- **Lo que NO se copia:** el azul plano en todos los controles y la duplicación de navegación sin necesidad; APKG conserva su acento y su sidebar real.

### 05 · Creative tech
- **Base:** `HVx1PlXWkAA-xw0.jpeg` → gradiente violeta en el hero y fondo oscuro con aurora.
- **Acentos:** violeta `#8B5CF6`, cian `#22D3EE`, coral `#FB7185`, ámbar `#FBBF24`.
- **Composición:** `HVYGIokbUAAYn3P.jpeg` → bento asimétrico con una tarjeta protagonista (score) y secundarias.
- **Lo que NO se copia:** el gradiente en cada tarjeta; aquí solo vive en el hero y en detalles de acción.

### 06 · Premium
- **Base:** `HV6EWXhWgAA8_lY.jpeg` + `HVX1zrSa8AA7X8Y.jpeg` → titular serif, número enorme, etiqueta pequeña en mayúsculas.
- **Profundidad:** `HWGLJcuXQAAWcmp.jpeg` → cristal sobre fondo oscuro con aurora, solo en contenedores grandes.
- **Paleta:** `HVhwOM2bMAAUCaz.jpeg` + `HVpYNRZXwAEULDW.jpeg` → base verde-azul profunda, oro `#E9C46A` y teal `#5EEAD4`.
- **Lo que NO se copia:** el cristal en tablas y el texto de bajo contraste; la tabla se apoya en una superficie casi opaca.

---

## 4. Qué se aprendió de las 80 referencias (síntesis)

1. **El patrón dominante es sidebar + header + KPIs + panel + tabla.** APKG ya lo tiene; el trabajo es jerarquizarlo, no inventarlo.
2. **La monoespaciada es el detalle que más "vende" una herramienta de ingeniería.** Se incorpora en 03 y como detalle en 02/04.
3. **El color debe tener un trabajo:** acento = interacción; verde/ámbar/rojo = estado; el resto, neutro.
4. **El veredicto va antes que el dato.** Score + severidad + una frase de lectura.
5. **La tabla gana al gráfico para 10 entidades; el grafo gana para 37 nodos; las barras ganan para 5 dimensiones.**
6. **La documentación es una funcionalidad.** Los tres PDF y las exportaciones deben estar visibles, no escondidos en un menú.
7. **La honestidad se diseña.** `0 ciclos`, `Semgrep no disponible`, `confianza 94%` y "datos de demostración" cuando corresponda.

---

## 5. Limitaciones de este análisis

- La familia asignada a cada imagen es **orientativa** (heurística de brillo, saturación, proporción de píxeles claros/oscuros y paleta dominante + revisión en hojas de contacto). Varias referencias mezclan familias.
- Los HEX de `paletas_colores.md` son **aproximaciones** obtenidas por cuantización, no los valores exactos del CSS original.
- No se dispone del código fuente de las referencias; se analiza el resultado visual, no su implementación.
- Las referencias pequeñas (< 800 px) no permiten evaluar detalles finos de componentes.
- El inventario completo, con metadatos y duplicados, está en `inventario_imagenes.md`.
