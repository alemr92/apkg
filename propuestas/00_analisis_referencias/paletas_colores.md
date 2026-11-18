# Paletas de color de las referencias

**Método:** cuantización a 12 colores (median cut) sobre una miniatura de 180 px, descartando casi-blanco y casi-negro; el acento es el color más saturado con presencia suficiente. Los HEX son aproximaciones de la paleta dominante, no los valores exactos del CSS original.

> Las paletas se han extraído para **entender relaciones**, no para copiarlas. APKG necesita una identidad propia y contraste AA.

---

## 1. Paletas extraídas por familia

### Minimalista SaaS claro
| Referencia | Fondo / superficie | Tinta | Acento | Estado |
|---|---|---|---|---|
| `HTzOov6aIAA0z9G.jpeg` | `#F5F4F0`, `#FFFFFF`, `#ECEBE7` | `#DAD7E5` | `#DAD7E5` | Neutro, muy bajo contraste |
| `HV3AGxWWkAAHcM2.jpeg` | `#FFFFFF`, `#E7EEF1` | `#BCC9DF` | `#BCC9DF` | Azul grisáceo suave |
| `HV6EWXhWgAA8_lY.jpeg` | `#E6E9E9` | `#301F1C` | `#BFA095` | Marrón cálido editorial |
| `HV_lubxW0AAXicZ.jpeg` | `#E2E4EB` | `#12375B` | `#12375B` | Azul marino institucional |

**Lectura:** el minimalismo real no es “sin color”; es **un color con mucho peso** sobre una base neutra cálida o fría. `#12375B` sobre `#E2E4EB` da un contraste excelente para texto y navegación. Los grises cálidos (`#F5F4F0`) evitan la sensación de frío clínico.

**Aplicación a APKG:** base `#F7F8F7`, tinta `#15201C`, acento `#0F766E`. Un solo acento, estados en ámbar/rojo.

---

### Dark developer / engineering
| Referencia | Fondo | Superficie | Acento | Texto |
|---|---|---|---|---|
| `HV1sqdQXMAAMmCk.jpeg` | `#121212` | `#141414` | `#24312F` | `#E6EDF3` (implícito) |
| `HVejEllbcAAcdpU.jpeg` | `#0F1725` | `#151517` | `#2B3D58` | `#DCE7F5` |
| `HVejEo5akAAsgl6.jpeg` | `#101012` | `#1B181B` | `#2A292E` | `#E5E9F0` |

**Lectura:** los mejores dark no usan negro puro ni neón en toda la pantalla. Usan **tres niveles de superficie** (fondo, panel, panel elevado) y reservan el acento para interacción y datos vivos. El cian `#22D3EE` y el violeta `#A78BFA` funcionan bien como acentos, pero el texto debe quedar en `#E6EDF3` para no vibrar.

**Aplicación a APKG:** fondo `#080B10`, superficie `#0E141C`, superficie 2 `#121A24`, borde `#1E2A38`, texto `#E6EDF3`, cian `#22D3EE`, violeta `#A78BFA`, verde `#34D399`, ámbar `#FBBF24`, rojo `#F87171`.

---

### Enterprise / corporativo claro
| Referencia | Fondo | Tinta | Acento | Éxito / alerta |
|---|---|---|---|---|
| `HVcvL9dbMAAU3Do.jpeg` | `#F2F2F2`, `#D9DBDD` | `#1B2A3A` | `#7084D2` | `#E8F3ED` |
| `HVtWzo6a8AAvsmH.jpeg` | `#EFEFEF` | `#222222` | `#5F1BA8` | — |

**Lectura:** el azul corporativo funciona cuando hay **jerarquía** (cabecera oscura, fondo claro, tablas blancas). El error es usar el azul en todo. El violeta de `HVtWzo6a8AAvsmH.jpeg` demuestra que una marca corporativa no tiene que ser azul.

**Aplicación a APKG:** azul marino `#0B2A4A` para la barra de módulos, azul `#1F6FB2` para acciones, fondo `#F2F5F8`, superficies blancas, ratings `A #0A8F4C`, `B #8BBF1F`, `C #D9A400`, `D #D97706`, `E #C9372C`.

---

### Data-heavy / analítico
| Referencia | Fondo | Superficies | Acento | Notas |
|---|---|---|---|---|
| `HWLwezvXkAAKdpC.jpeg` | `#302925` | `#4D3B33`, `#56514B` | `#885D3B` | Paleta terrosa, poca saturación |
| `HWGSRCCXUAAnP1d.jpeg` | `#1C1618` | `#786E64` | `#673F2A` | Contraste bajo, aspecto editorial |
| `HVpYNRZXwAEULDW.jpeg` | `#E3E3E3` | `#D0CBBE` | `#9788A4` | Neutros cálidos con acento lavanda |

**Lectura:** las referencias data-heavy usan **paletas categóricas cortas** y dejan que la posición y la forma hagan el trabajo. Los colores terrosos dan un aire analítico/editorial, pero para APKG conviene una paleta más funcional (salud, riesgo, módulo).

**Aplicación a APKG:** una paleta categórica de 7 para módulos, pero **no** en el dashboard principal: allí solo salud/riesgo/neutros. El color categórico se reserva para Arquitectura y Topología.

---

### Editorial / móvil / social
| Referencia | Fondo | Tinta | Acento | Notas |
|---|---|---|---|---|
| `HVX1zu3acAAKhGE.jpeg` | `#F2F2F2` | `#C7C7C7` | `#AEDBC8` | Verde menta muy suave |
| `HVhwOM2bMAAUCaz.jpeg` | `#E5E6E7` | `#5A5A5A` | `#A5B1CE` | Azul lavanda |
| `HVeOGs7WIAEhp0t.jpeg` | `#EBECF0` | `#473028` | `#7F5844` | Marrón/crema editorial |

**Lectura:** el recurso editorial es **contraste tipográfico + paleta reducida**, no muchos colores. Los acentos pastel funcionan porque el titular y el número tienen peso.

**Aplicación a APKG:** propuesta premium con serif para el titular, base verde-azul profunda y acentos `#E9C46A` (oro) y `#5EEAD4` (teal).

---

### Creative / gradient y glassmorphism
| Referencia | Fondo | Acento 1 | Acento 2 | Notas |
|---|---|---|---|---|
| `HVx1PlXWkAA-xw0.jpeg` | `#E7EBF5` | `#6134F4` | `#8169F7` | Gradiente violeta/azul |
| `HWGLJcuXQAAWcmp.jpeg` | `#1F1D2B` | `#64B4B5` | `#3F3E50` | Cristal sobre fondo oscuro |

**Lectura:** el gradiente funciona cuando ocupa **una zona grande** (hero/fondo) y el resto es neutro. El cristal funciona cuando hay profundidad real detrás y el texto sigue teniendo contraste.

**Aplicación a APKG:** creativo con fondo `#0B0817` y acentos `#8B5CF6`, `#22D3EE`, `#FB7185`, `#FBBF24`; premium con base `#07110F` y acentos `#E9C46A`, `#5EEAD4`, `#F9A8D4`.

---

## 2. Combinaciones que funcionan y por qué

| Combinación | Contraste | Sensación | Uso recomendado |
|---|---|---|---|
| `#12375B` sobre `#E2E4EB` | Alto (~10:1) | Institucional, sereno | Sidebar/headers enterprise |
| `#0F766E` sobre `#F7F8F7` | Alto (~5.6:1) | Profesional, sanitario | Acento minimalista |
| `#22D3EE` sobre `#080B10` | Muy alto (~12:1) | Técnico, vivo | Datos y enlaces en dark |
| `#E9C46A` sobre `#07110F` | Alto (~11:1) | Premium, cálido | Score y acción primaria |
| `#8B5CF6` sobre `#0B0817` | Alto (~6:1) | Creativo, moderno | Hero y series |
| `#B42318` sobre `#FDF3E4` | Alto (~6:1) | Alerta | Severidad crítica |
| `#FBBF24` sobre `#0E141C` | Alto (~9:1) | Advertencia | Severidad media |

**Regla transversal:** el texto pequeño nunca debe bajar de 4.5:1; los bordes decorativos pueden ser tenues, pero los controles interactivos necesitan 3:1.

---

## 3. Colores que conviene evitar en APKG

- **Azul genérico de dashboard** (`#3B82F6`) sin una razón de marca: acerca APKG a cualquier SaaS y no aporta identidad.
- **Rojo saturado como decoración**: en una herramienta de riesgo, el rojo debe significar riesgo.
- **Gradientes en cada tarjeta**: destruyen la jerarquía y hacen ilegibles las tablas.
- **Glassmorphism en tablas**: el `backdrop-filter` y el bajo contraste degradan la lectura de 10 filas.
- **Paletas de 10+ colores categóricos**: APKG tiene 7 módulos; una paleta de 7 es suficiente.

---

## 4. Paletas finales de las cinco propuestas

| Propuesta | Base | Superficie | Tinta | Acento | Estado |
|---|---|---|---|---|---|
| 02 Minimalista | `#F7F8F7` | `#FFFFFF` | `#15201C` | `#0F766E` | `#B45309` / `#B42318` |
| 03 Dark developer | `#080B10` | `#0E141C` | `#E6EDF3` | `#22D3EE` / `#A78BFA` | `#FBBF24` / `#34D399` |
| 04 Enterprise | `#F2F5F8` | `#FFFFFF` | `#17232E` | `#1F6FB2` / `#0B2A4A` | `A–E` semáforo |
| 05 Creative tech | `#0B0817` | `#171130` | `#F3F0FF` | `#8B5CF6` / `#22D3EE` | `#FB7185` / `#FBBF24` |
| 06 Premium | `#07110F` | `rgba(255,255,255,.075)` | `#F7F4EE` | `#E9C46A` / `#5EEAD4` | `#F9A8D4` / `#5EEAD4` |

El detalle de cada paleta, con tokens y usos, está en `02_propuesta_minimalista/paleta_colores.md` … `06_propuesta_premium/paleta_colores.md`.
