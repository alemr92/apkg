# 16 — Análisis UI/UX y decisiones sobre repositorios de referencia

**Fecha:** 25 de noviembre de 2026
**Alcance:** diagnóstico de la interfaz actual de APKG y evaluación de once repositorios de referencia para decidir qué adoptar, adaptar o rechazar.
**Política:** sin copiar código ni identidad visual de las referencias; solo patrones, primitivas y criterios adaptados al sistema real de APKG.
**Estado:** análisis cerrado y primera iteración implementada (command palette, toasts, accesibilidad del drawer y capa de accesibilidad de gráficos).

---

## 1. Resumen ejecutivo

APKG ya tiene una identidad propia (shell de workspace, tarjetas premium, tokens OKLCH, i18n es/en y estados vacíos honestos). El diagnóstico no pide un rediseño: pide **cerrar brechas de interacción y accesibilidad** que hoy obligan al usuario a trabajar de más.

Los cuatro huecos con mayor impacto eran:

1. La búsqueda global era un modal artesanal sin semántica de combobox ni navegación de teclado real.
2. Las acciones de informes solo comunicaban éxito con texto incrustado en la página, sin feedback transitorio ni región viva global.
3. El panel lateral (`Drawer2026`) no atrapaba el foco, no cerraba con Escape de forma consistente y no restauraba el foco al cerrar.
4. Los gráficos de Recharts no exponían navegación por teclado ni descripción accesible.

La primera iteración resuelve esos cuatro puntos con primitivas ya presentes en el proyecto (`cmdk`, Radix Dialog, Recharts 2.13) y sin añadir dependencias nuevas. El bundle sigue dentro de presupuesto: **1.371,0 KB gzip / 1.450 KB** y **156,6 KB máximo por chunk / 200 KB**.

---

## 2. Metodología

- Revisión de rutas y vistas reales: `/`, `/projects`, `/portfolio`, `/reports`, `/integrations`, `/settings`, proyecto, snapshot, servicio y comparación.
- Revisión de componentes compartidos: `WorkspaceLayout`, `PremiumCard`, `Drawer2026`, `GlobalSearchDialog`, tablas, paginación, gráficos y estados vacíos.
- Revisión de tokens y CSS (`styles.css`, `tailwind.config.js`), foco visible y `prefers-reduced-motion`.
- Lectura de los README de los once repositorios y contraste con las dependencias realmente instaladas.
- Validación con Vitest, `vite build`, `check-bundle` y la API local en `http://127.0.0.1:4200`.

Escala de madurez usada en las tablas: **1 = ausente**, **3 = funcional con deuda**, **5 = sólido y accesible**.

---

## 3. Diagnóstico UI/UX de APKG

| Área | Madurez | Hallazgo | Acción |
| --- | --- | --- | --- |
| Shell y navegación | 4 | Tabs claras, estado activo y tema; el shell global es coherente | Mantener |
| Jerarquía visual | 4 | Tokens OKLCH, tarjetas y tipografía consistentes | Mantener |
| Búsqueda global | 2 → 4 | Modal propio sin combobox, sin trampa de foco ni navegación por teclado | Reemplazado por `cmdk` |
| Feedback transitorio | 2 → 4 | Solo mensajes incrustados; sin toasts ni región viva global | Store + `Toaster` |
| Panel de detalle | 2 → 4 | Sin `role="dialog"`, sin Escape fiable ni restauración de foco | `Drawer2026` endurecido |
| Gráficos | 3 → 4 | Sin navegación por teclado ni resumen accesible | `accessibilityLayer` |
| Tablas y listas | 4 | Paginación y virtualización reales; encabezados y recuentos correctos | Mantener |
| Estados vacíos | 5 | Honestos, localizados y sin datos inventados | Mantener |
| i18n | 4 | Diccionario central con paridad es/en probada | Ampliar por vista |
| Movimiento | 3 → 4 | `MotionConfig` y reset CSS global respetan `prefers-reduced-motion`; sin animaciones infinitas decorativas | ✅ F1-11 aplicado |
| Densidad móvil | 3 → 4 | Shell responsive; la cartera usa tarjetas y las tablas priorizan columnas en pantallas estrechas | ✅ F3-9 aplicado |
| Accesibilidad de formularios | 3 | Etiquetas presentes; faltan descripciones de ayuda en campos complejos | Mejorar en F1-7b |

### 3.1 Hallazgos priorizados

**P0 — bloqueaban tareas reales**

- La búsqueda global no se podía recorrer con flechas ni confirmar con Enter de forma semántica.
- El drawer dejaba el foco detrás del overlay y no lo devolvía al elemento de origen.
- Las acciones de informes no tenían un canal de feedback consistente fuera de la sección.

**P1 — fricción y accesibilidad**

- Los gráficos dependían solo del ratón.
- El cierre de la búsqueda con Escape se gestionaba dos veces (Radix y un listener global).
- El botón de cierre del drawer no tenía nombre accesible.

**P2 — evolución**

- Falta una galería visual determinista para regresión de píxeles.
- Faltan descripciones contextuales en formularios densos (retención, programación, umbrales).
- ~~La densidad móvil de tablas y acciones puede mejorar sin cambiar el modelo de datos.~~ Resuelto en F3-9 sin tocar el modelo de datos.

---

## 4. Análisis de los once repositorios

| Repositorio | Qué aporta | Decisión | Motivo |
| --- | --- | --- | --- |
| `recharts/recharts` | Gráficos declarativos React/D3 | **Adoptar** | Ya es el motor de gráficos; se activa `accessibilityLayer` |
| `tremorlabs/tremor` | Componentes de dashboard copy-paste | **Adaptar** | Patrones de KPI, sparkline y densidad; no se instala para no duplicar Tailwind/tokens |
| `tabler/tabler-icons` | 6.563 iconos MIT 24×24 | **Rechazar** | `lucide-react` ya cubre la iconografía; un segundo set rompe consistencia y peso |
| `emilkowalski/vaul` | Drawer basado en Radix | **Rechazar** | Repo declarado sin mantenimiento; se endurece el drawer propio |
| `storybookjs/storybook` | Taller y documentación de componentes | **Diferir** | `npm` no está disponible en este entorno; se usa Vitest y se planifica un harness visual |
| `emilkowalski/sonner` | Toasts accesibles | **Adaptar** | Se replica la ergonomía (`toast.success`, región viva, auto-cierre) sin añadir dependencia |
| `pbakaus/impeccable` | Vocabulario de diseño para agentes | **Adoptar como proceso** | Se usa como checklist de crítica/auditoría, no como runtime |
| `dip/cmdk` | Command menu y combobox accesible | **Adoptar** | Resuelve búsqueda global, selección y teclado con una primitiva probada |
| `radix-ui/primitives` | Primitivas accesibles sin estilos | **Adoptar incrementalmente** | Ya están `react-dialog` y `react-tabs`; se usan donde aportan semántica |
| `shadcn-ui/ui` | Patrones copy-paste sobre Radix | **Adaptar** | Se reutilizan estructuras de `command`, `dialog` y `sheet`, con los tokens de APKG |
| `anthropics/skills` | Formato de skills para agentes | **Adoptar como documentación** | Inspira el formato de instrucciones y checklists; no cambia el runtime del producto |

### 4.1 Recharts

- **Adoptado:** `accessibilityLayer` en `LineChart`, `BarChart` y `PieChart` de evolución, cumplimiento, tendencias, comparación, riesgos y línea de tiempo.
- **Por qué:** la capa añade navegación por teclado y anuncios de los puntos de datos sin reescribir cada gráfico.
- **Límite:** `Treemap` no es un gráfico categórico y no admite la misma capa; conserva su descripción textual y su celda con etiqueta.

### 4.2 Tremor

- **Adaptado:** jerarquía de KPI, tarjetas compactas, uso de color por tono y densidad de dashboard.
- **No instalado:** Tremor asume su propia capa Tailwind y utilidades; introducirlo duplicaría estilos y aumentaría el bundle.
- **Resultado:** `PremiumCard`, `KpiCard2026` y las tarjetas de cartera ya siguen ese patrón sin dependencia.

### 4.3 Tabler Icons

- **Rechazado:** APKG unificó la iconografía en `lucide-react` (mejora 12). Añadir Tabler obligaría a mantener dos sets, dos escalas de trazo y dos criterios de tamaño.
- **Excepción:** si en el futuro se necesita un icono ausente, se dibuja un SVG local de 24×24 con el mismo trazo.

### 4.4 Vaul

- **Rechazado:** el propio repositorio declara que no está mantenido. Sustituir `Drawer2026` por Vaul habría añadido riesgo sin resolver nada que no se pudiera arreglar localmente.
- **Alternativa aplicada:** foco inicial en el panel, trampa de Tab, Escape, `role="dialog"`, `aria-modal`, `aria-label` y restauración del foco.

### 4.5 Storybook

- **Diferido:** `npm` no está disponible y no se pueden instalar paquetes nuevos. Montar Storybook a mano sin su CLI no es verificable.
- **Sustituto actual:** pruebas de componente con Testing Library, estados vacíos cubiertos y una galería determinista planificada para F1-10.

### 4.6 Sonner

- **Adaptado:** store mínimo (`push`, `dismiss`, `clear`), helpers `toast.success/error/info`, viewport fijo, región viva, botón de cierre con nombre accesible, auto-cierre y límite de cuatro toasts.
- **No instalado:** evita una dependencia extra y permite que los textos pasen por el diccionario central i18n.
- **Integración:** `ReportsPage` usa toasts para descarga, borrado, creación, pausa, ejecución y borrado de programaciones; los errores persistentes siguen inline.

### 4.7 Impeccable

- **Adoptado como proceso:** preguntas de crítica (jerarquía, contraste, densidad, movimiento, honestidad del estado) y auditoría de "AI slop".
- **No es runtime:** no se añade código ni dependencia; su valor es el checklist de revisión.

### 4.8 cmdk

- **Adoptado:** `Command.Dialog` con `shouldFilter={false}` para conservar el filtrado real por nombre y paquete, grupos localizados, `aria-selected`, navegación con flechas, Enter y cierre con Escape gestionado por Radix.
- **Resultado:** `GlobalSearchDialog` pasa de un modal con botones a un combobox accesible sin perder las acciones del store (`setActiveSection`, `setSelectedComponent`, `closeSearch`).

### 4.9 Radix Primitives

- **Adoptado:** `@radix-ui/react-dialog` para el command palette y `@radix-ui/react-tabs` donde ya se usaba.
- **Criterio:** usar primitivas Radix solo cuando aportan semántica o foco; no envolver todos los controles.

### 4.10 shadcn/ui

- **Adaptado:** la estructura de `CommandDialog` y los selectores `[cmdk-*]` se reescribieron con tokens de APKG (`var(--surface)`, `var(--border)`, `var(--foreground)`).
- **No se usa el CLI:** no hay `npm`, y copiar el tema por defecto habría roto la identidad visual.

### 4.11 Anthropic Skills

- **Adoptado como formato:** instrucciones cortas, checklists verificables y evidencia por cambio.
- **No cambia el producto:** APKG no carga skills en runtime; la influencia es documental y de proceso.

---

## 5. Implementación aplicada

### 5.1 Command palette con cmdk

- `GlobalSearchDialog` ahora usa `Command.Dialog`, `Command.Input`, `Command.List`, `Command.Group` y `Command.Item`.
- Filtrado propio por nombre y paquete; sin doble filtrado (`shouldFilter={false}`).
- El diálogo se monta una sola vez en `WorkspaceApp`, por lo que `Ctrl/Cmd+K` funciona en todas las rutas del workspace.
- `ProjectDashboard` registra el modelo abierto en `searchStore`; así la búsqueda global incluye entidades reales sin duplicar instancias del diálogo.
- Textos nuevos en `globalSearch.*` (es/en): título, placeholder, navegación, entidades, vacío, resultados, cierre y pista de teclado.
- Se eliminó el listener manual de Escape: Radix lo gestiona y llama a `onOpenChange`.
- Pruebas: 7 casos (render accesible, filtrado, navegación, selección de entidad, vacío, locale inglés y modelo registrado en el store).

### 5.2 Toasts ligeros inspirados en Sonner

- `src/state/toastStore.ts`: store Zustand con `push`, `dismiss`, `clear` y helpers imperativos.
- `src/components/ui/Toaster.tsx`: viewport `aria-label`, `role="status"`/`role="alert"`, icono por tono, cierre accesible y auto-cierre.
- Montado una vez en `App.jsx`; `ReportsPage` lo usa para acciones de historial y programaciones.
- Pruebas: 4 casos (vacío, éxito/error, cierre, locale inglés).

### 5.3 Drawer accesible

- `role="dialog"`, `aria-modal="true"`, `aria-label` con el título.
- Foco inicial en el panel, trampa de Tab en los extremos, Escape y restauración del foco previo.
- Botón de cierre con `aria-label` localizado desde `MainLayout`.
- Pruebas: 5 casos (semántica, Escape, botón, trampa de foco y restauración).

### 5.4 Accesibilidad de gráficos

- `accessibilityLayer` activado en 9 gráficos categóricos de 8 archivos.
- Sin cambios de datos, escalas ni colores; solo mejora de interacción y anuncio.
- Pruebas existentes de gráficos siguen pasando con el stub global de `ResizeObserver`.

### 5.5 Infraestructura de pruebas

- `src/test/setup.ts` añade stubs no-op de `ResizeObserver` y `scrollIntoView`, necesarios para Radix Dialog, cmdk y Recharts en jsdom.
- Esto elimina duplicación de stubs por archivo y mantiene los tests deterministas.

### 5.6 Galería visual determinista

- `dashboard-ui/visual-gallery.html` es una entrada solo de desarrollo: Vite la sirve en `/visual-gallery.html` y no forma parte del input de producción.
- `src/dev/VisualGallery.tsx` renderiza primitivas reales (acciones, KPI, severidades, tabla, paginación, formulario, notificaciones y metadatos) con datos estáticos, tema oscuro fijo y locale `es`.
- `tests/e2e/test_visual_regression.py` captura cada sección y la compara con baselines por plataforma en `tests/e2e/visual_baseline/{windows,macos,linux}/`.
- La tolerancia es configurable (`APKG_VISUAL_THRESHOLD`, 1,2 % por defecto) y `APKG_VISUAL_UPDATE=1` regenera las capturas. Si falta el baseline de una plataforma, la prueba se omite con la orden exacta para generarlo.
- `ToastCard` se exporta para poder capturar las notificaciones como contenido estático, sin el viewport fijo que se solaparía con otras secciones.
- Pruebas: 8 capturas (`buttons`, `kpis`, `badges`, `table`, `pagination`, `form`, `context`, `toasts`).

---

## 6. Decisiones y límites

| Tema | Decisión | Límite explícito |
| --- | --- | --- |
| Dependencias nuevas | No se añaden | `npm` no está disponible; todo se resuelve con lo instalado |
| Iconografía | Solo `lucide-react` | No se incorpora Tabler |
| Drawer | Componente propio endurecido | No se adopta Vaul (sin mantenimiento) |
| Toasts | Store propio | No se instala Sonner |
| Storybook | Diferido | Sin CLI verificable; se usa galería determinista + Playwright |
| Tremor/shadcn | Patrones adaptados | Sin instalación ni tema ajeno |
| Skills | Documentación y checklist | Sin runtime de skills |

---

## 7. Roadmap priorizado

| ID | Mejora | Prioridad | Estado |
| --- | --- | --- | --- |
| F1-10 | Galería visual determinista + baseline de capturas Playwright | Alta | ✅ Galería dev y 8 baselines por plataforma |
| F3-9 | Densidad móvil de tablas, acciones y formularios | Alta | ✅ Cartera con tarjetas, columnas priorizadas y formularios apilados |
| F1-7b | Descripciones de ayuda y errores por campo en formularios densos | Media | Pendiente |
| F3-8 | Evaluación de analizadores adicionales | Media | ✅ TypeScript/JavaScript registrados y declarados |
| M-07 | Migración incremental a TypeScript estricto | Media | Bloqueada por ausencia de `tsc` |
| M-14b | Entrega externa de informes programados | Baja | Requiere SMTP/webhooks, fuera del alcance local-first |
| F1-11 | Auditoría de movimiento y `prefers-reduced-motion` por vista | Baja | ✅ `MotionConfig` y reset CSS globales |

---

## 8. Validación

| Comprobación | Resultado |
| --- | --- |
| `vitest run` | 44 archivos / 187 pruebas correctas |
| Pruebas nuevas | 16 frontend (7 command palette, 4 toasts, 5 drawer) + 8 capturas visuales |
| `APKG_VISUAL_URL=http://127.0.0.1:5174 pytest tests/e2e/test_visual_regression.py -q` | 8 capturas correctas |
| `APKG_E2E_URL=http://127.0.0.1:5174 pytest tests/e2e/test_mobile_density.py -q` | 3 pruebas móviles correctas (320 px) |
| `vite build` | Correcto; `visual-gallery.html` no entra en `dist` |
| `check-bundle` | 1.371,4 KB / 1.450 KB; máximo 156,6 KB / 200 KB |
| `pytest -q` | 1.145 correctas, 21 omitidas (incluye 8 visuales omitidas sin URL) |
| API local | `GET /api/report-schedules` responde lista vacía válida |
| Navegador | Shell, búsqueda y toasts verificados en `http://127.0.0.1:5174` |

---

## 9. Relación con otros documentos

- `00_FRONTEND_AUDIT.md` y `11_FULL_APP_ANALYSIS.md`: diagnóstico base.
- `02_DESIGN_SYSTEM.md`: tokens y componentes.
- `03_LAYOUT_AND_NAVIGATION.md`: shell y navegación.
- `12_EVOLUTION_ROADMAP.md`: estado de F1/F3.
- `13_APPLIED_IMPROVEMENTS.md`: registro de mejoras y commits.
