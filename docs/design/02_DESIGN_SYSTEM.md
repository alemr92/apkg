# 02 · Sistema de diseño

**Archivo central:** `dashboard-ui/src/styles.css`
**Primitivas:** `dashboard-ui/src/components/premium/index.tsx`
**Commit:** `133e8ec` — `feat(design): introduce premium design system tokens and primitives`

## 1. Estrategia

No se reescribió el stack. Se retokenizó el sistema `oklch` existente y se añadieron alias compatibles para no romper componentes históricos:

- `--violet` resuelve a oro.
- La paleta de acentos se remapea a `gold`, `teal`, `rose`, `sky`, `emerald`, `coral`.
- `styles-legacy.css` se carga antes de `styles.css` para que las clases premium ganen sobre el indigo histórico.
- Los tokens nuevos conviven con las variables antiguas durante la migración.

## 2. Tokens principales

| Grupo | Tokens |
| --- | --- |
| Superficie | `--background`, `--surface`, `--surface-muted`, `--surface-elevated` |
| Texto | `--foreground`, `--muted-foreground`, `--faint-foreground` |
| Acentos | `--gold`, `--teal`, `--rose`, `--sky`, `--emerald`, `--coral` |
| Bordes | `--border`, `--border-strong` |
| Radios | `--radius-card`, `--radius-control`, `--radius-pill` |
| Sombras | `--shadow-card`, `--shadow-popover` |
| Tipografía | `--font-serif`, `--font-sans`, `--font-mono` |

## 3. Primitivas premium

| Componente | Responsabilidad |
| --- | --- |
| `PageHeader` | Eyebrow, `h1`, descripción, metadatos y acciones |
| `SectionHeader` | Título de sección y descripción breve |
| `PremiumCard` | Superficie base con borde, radio y sombra opcional |
| `StatusPill` | Estado con tono semántico (`gold`, `teal`, `rose`, `coral`, `neutral`) |
| `Metric` | Valor, unidad, etiqueta y ayuda |
| `EmptyState` | Estado vacío con icono, título, descripción y acción |
| `ErrorState` | Error con mensaje real y reintento |

Todas las vistas de proyecto usan estas primitivas. Las páginas globales usan el mismo lenguaje a través de `WorkspaceLayout`.

## 4. Reglas de composición

1. Un solo `h1` por vista, siempre en `PageHeader`.
2. Máximo un acento dominante por bloque; los demás colores solo comunican estado.
3. Sin degradados de texto, halos, blobs ni glows.
4. Sin mini-gráficos decorativos en tarjetas KPI.
5. Los números siempre con unidad o contexto (`/100`, `LOC`, `ms`).
6. Los estados vacíos explican **qué falta** y **cómo resolverlo**.
7. Los errores muestran el mensaje del backend, no un texto genérico.
8. Los controles interactivos son `button`, `a`, `select` o `input`; nunca `div` con `onClick`.

## 5. Foco y teclado

- Anillo de foco visible con `--gold` y offset de 2 px.
- Tabs con `role="tablist"`, `aria-selected` y activación por teclado.
- Selectores con `label` asociado o `aria-label`.
- Drawers y diálogos cierran con `Escape`.
- El contenido principal tiene enlace “Saltar al contenido”.

## 6. Movimiento y reduced motion

- Duraciones: 150 ms para hover y foco, 200 ms para entrada de paneles y
  cambios de estado, 300 ms como máximo para transiciones de layout. Nada
  decorativo supera 300 ms.
- Easing: `ease-out` al entrar, `ease-in` al salir y `ease-in-out` solo en
  bucles de carga. El movimiento nunca es la única señal de un cambio.
- Framer Motion se envuelve una sola vez con `MotionConfig
  reducedMotion="user"` en `App.jsx`: con la preferencia activa se desactivan
  transformaciones y layout, y se conservan los fundidos de opacidad.
- CSS: el reset global de `styles.css` reduce animaciones y transiciones a
  0,001 ms, fuerza una sola iteración y desactiva `scroll-behavior` suave.
  `.skeleton` deja de animarse de forma explícita.

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
    scroll-behavior: auto !important;
  }
  .skeleton { animation: none; }
}
```

- No se mantienen animaciones infinitas decorativas. Los únicos bucles son
  indicadores de carga (`animate-spin`, shimmer), y el reset los detiene bajo
  la preferencia.

## 7. Compatibilidad

- Los componentes legacy siguen funcionando con alias.
- `styles.css` contiene overrides puntuales para ReactFlow, Mermaid y scrollbars.
- No se introdujeron dependencias nuevas de UI.
- El build de producción valida la sintaxis y el tree-shaking de todos los imports.

## 8. Evidencia

- Tokens y clases: `dashboard-ui/src/styles.css`.
- Primitivas: `dashboard-ui/src/components/premium/index.tsx`.
- Capturas: `docs/design/evidence/`.
