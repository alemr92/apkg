# 01 · Dirección visual

**Base:** `propuestas/06_propuesta_premium`
**Principio:** adaptar la dirección, no copiar la referencia. La identidad final es propia de APKG.

## 1. Idea rectora

> Un instrumento de precisión, no un panel de marketing.

La interfaz parte de un fondo **midnight teal** profundo, texto cálido y un único acento **oro**. El teal, el rosa y el azul se reservan para estados y categorías. La densidad es alta, pero la jerarquía es clara: título serif, datos en sans, bordes finos, sin halos ni degradados decorativos.

## 2. Paleta final

| Token | Valor | Uso | Contraste sobre base |
| --- | --- | --- | --- |
| `--background` | `#07110F` | Fondo principal | — |
| `--surface` | `#0C1A19` | Tarjetas y paneles | — |
| `--surface-muted` | `#102422` | Filas, chips, inputs | — |
| `--foreground` | `#F7F4EE` | Texto principal | 17,45:1 |
| `--muted-foreground` | `#B9C6C2` | Texto secundario | 10,87:1 |
| `--faint-foreground` | `#8FA19C` | Metadatos | ≥ 4,5:1 |
| `--gold` | `#E9C46A` | Acento primario, foco, CTA | 11,47:1 |
| `--teal` | `#5EEAD4` | Estado correcto / datos | 12,95:1 |
| `--rose` | `#F9A8D4` | Categorías y acentos | 10,56:1 |
| `--sky` | `#93C5FD` | Información | ≥ 7:1 |
| `--emerald` | `#6EE7B7` | Salud positiva | ≥ 8:1 |
| `--coral` | `#FCA5A5` | Riesgo y error | ≥ 7:1 |
| `--border` | `rgba(255,255,255,.14)` | Bordes | — |
| `--border-strong` | `rgba(255,255,255,.24)` | Hover / énfasis | — |

El tema claro se activa con `html.light` y mantiene los mismos nombres de token. Si no hay preferencia guardada, el tema por defecto es oscuro.

## 3. Tipografía

- **Títulos:** serif editorial, tracking ajustado, tamaños generosos.
- **Datos y UI:** sans (Inter), números tabulares.
- **Metadatos:** mono para rutas, commits, paquetes y claves.
- **Etiquetas:** sentence case. Se eliminan mayúsculas sistemáticas y abreviaturas crípticas.

## 4. Superficie y profundidad

- Tarjetas con borde de 1 px y radio consistente.
- Sombra suave solo en elementos elevados (drawer, menús, controles).
- Sin `backdrop-filter` masivo ni halos de color.
- El glassmorphism se limita a la bienvenida, donde aporta narrativa y no compite con datos.

## 5. Movimiento

- Entrada de página breve (`premium-fade-up`), sin rebotes.
- Hover de 120–160 ms.
- `prefers-reduced-motion: reduce` desactiva animaciones y shimmer.
- No se animan cifras ni gráficos de forma artificial.

## 6. Qué se descartó de la referencia

| Recurso de la referencia | Decisión |
| --- | --- |
| Fondo fotográfico de montaña | Adaptado como ilustración vectorial propia en la bienvenida |
| Cristal esmerilado dominante | Reducido a la bienvenida; el producto usa superficies sólidas |
| Degradados y brillos | Eliminados del producto |
| Tarjetas KPI con sparklines | Sustituidas por métricas con fuente y unidad |
| Estética de landing | Sustituida por densidad de herramienta profesional |

## 7. Atribución

La referencia de bienvenida se inspira en la imagen de paisaje montañoso aportada por el usuario. La propuesta `06_propuesta_premium` y sus recursos se mantienen bajo **CC BY 4.0**, con atribución a **Damir Sokolovsky (@heydamir)**. `propuestas/` no se mezcla con el frontend de producción.
