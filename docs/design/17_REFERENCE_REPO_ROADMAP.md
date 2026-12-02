# 17 · Roadmap de los repositorios de referencia

Este documento es la fuente única para decidir qué aporta cada repositorio de
referencia y qué queda por hacer. Antes de proponer una dependencia, un
componente o una animación nueva, se consulta esta tabla y la sección
[Anti-repetición](#6-anti-repetición). Aquí solo se registra la decisión, la
superficie real de APKG y su estado. La cola viva de ejecución, con criterios de
aceptación y mediciones, está en
[`21_PROJECT_WIDE_EVOLUTION_BACKLOG.md`](./21_PROJECT_WIDE_EVOLUTION_BACKLOG.md).

## 1. Regla de decisión

1. **¿Ya existe una primitiva?** `PremiumCard`, `PageHeader`, `StatusPill`,
   `Pagination`, `Drawer2026`, `Toaster`, `GlobalSearchDialog`,
   `DataTable2026`, `usePagination` y los wrappers de Recharts cubren la
   mayoría de los casos.
2. **¿Aporta comportamiento, no solo estilo?** Se adapta el comportamiento
   (foco, teclado, estados, densidad) a los tokens y componentes existentes.
3. **¿Se puede copiar sin runtime?** Los patrones copy-paste (Tremor, shadcn,
   ui-moments) se implementan a mano; no se añade una librería por una tarjeta.
4. **¿La dependencia ya está instalada y mantenida?** Solo entonces se usa
   directamente (`cmdk`, Radix Dialog, Recharts, lucide-react,
   `framer-motion`).
5. **¿Hay una alternativa local honesta?** Si no hay red o el paquete no está
   instalado, se documenta el sustituto (galería visual en vez de Storybook).

## 2. Matriz por repositorio

| Repositorio | Idea útil | Decisión | Superficie APKG | Estado |
| --- | --- | --- | --- | --- |
| `recharts/recharts` | Navegación y anuncio por teclado | Adoptar `accessibilityLayer` | 9 gráficos categóricos | ✅ |
| `recharts/recharts` | Tooltips y leyendas consistentes | Mantener wrappers propios | `src/components/charts/*` | ✅ |
| `tremorlabs/tremor` | KPI compacto, sparkline, densidad de dashboard | Adaptar sin instalar | `KpiCard2026`, `PremiumCard`, cartera | ✅ |
| `tremorlabs/tremor` | Colores por tono y umbral | Adaptar a tokens OKLCH | `StatusPill`, `scoreColor` | ✅ |
| `tabler/tabler-icons` | Iconografía consistente | Rechazar; ya hay lucide | `lucide-react` en toda la app | ✅ |
| `emilkowalski/vaul` | Drawer con gestos y snap points | Rechazar gestos; endurecer el drawer propio | `Drawer2026` con foco, Escape y `aria-modal` | ✅ |
| `storybookjs/storybook` | Taller de componentes aislado | Sustituir por galería dev determinista | `visual-gallery.html` + `VisualGallery` | ✅ |
| `emilkowalski/sonner` | Toasts apilados, promesas, rich colors | Adaptar store y viewport propios | `toastStore`, `Toaster`, `ToastCard` | ✅ |
| `emilkowalski/sonner` | `toast.promise` para operaciones lentas | Adaptar sin instalar | `toastStore`, `Toaster`, `ReportsPage` | ✅ |
| `pbakaus/impeccable` | Crítica de jerarquía, contraste y honestidad | Adoptar como proceso | Checklists de diseño y revisión | ✅ |
| `dip/cmdk` | Command palette accesible | Adoptar | `GlobalSearchDialog` | ✅ |
| `dip/cmdk` | Historial de búsquedas recientes | Adaptar con almacenamiento local y borrado explícito | `searchStore`, `GlobalSearchDialog` | ✅ |
| `radix-ui/primitives` | Dialog, focus management, tabs | Usar lo ya instalado | Dialog vía `cmdk`; drawer propio | ✅ |
| `shadcn-ui/ui` | Primitivas copy-paste y tokens semánticos | Adaptar sin CLI | `src/components/ui`, `styles.css` | ✅ |
| `shadcn-ui/ui` | Formularios con ayuda y error por campo | Adaptar | Informes, Ajustes (retención y umbrales) | ✅ |
| `guanmo-ai/ui-moments` | Micro-interacciones y easing | Adoptar principios; auditar caso a caso | `framer-motion`, `prefers-reduced-motion` | ✅ F1-11 |
| `guanmo-ai/ui-moments` | Transiciones de estado y entrada de listas | Adaptar solo donde aportan | Vistas con `motion` | ✅ F1-11 |

## 3. Cola pendiente única

| ID | Mejora | Criterio de aceptación | Prioridad |
| --- | --- | --- | --- |
| ~~F1-11~~ | ~~Auditoría de movimiento y `prefers-reduced-motion` por vista~~ | ✅ `MotionConfig`, reset CSS global y duraciones documentadas | Cerrada |
| ~~F3-8~~ | ~~Evaluación de analizadores adicionales~~ | ✅ Documento 18, TypeScript/JavaScript registrados y capacidades honestas | Cerrada |
| ~~M-07~~ | ~~Migración incremental a TypeScript estricto~~ | ✅ `tsconfig.json` (`strict: true`), `npm run typecheck` en `verify`/CI, 0 errores y `dashboardStore.ts` migrado sin `any` | Cerrada |
| M-14b | Entrega externa de informes programados | Fuera del alcance local-first: requiere SMTP/webhooks y credenciales | Baja |
| ~~UI-1~~ | ~~`toast.promise` local~~ | ✅ Helper en `toastStore`, icono `loading` accesible e integración en `ReportsPage` | Cerrada |
| ~~UI-2~~ | ~~Búsquedas recientes en la paleta~~ | ✅ `recentQueries` persistido en `localStorage` con borrado explícito en `GlobalSearchDialog` | Cerrada |

## 4. Cerrado

| ID | Mejora | Commit |
| --- | --- | --- |
| F1-10 | Galería visual determinista y baselines Playwright | `ce121b35` |
| F3-9 | Densidad móvil de tablas, acciones y formularios | `68979ea1`, `3b17b22b` |
| F1-7b | Ayuda y errores por campo en formularios densos | `8e470998` |
| F1-11 | Movimiento y `prefers-reduced-motion` | `0aba5f52` |
| F3-8 | Evaluación de analizadores y soporte TypeScript/JavaScript | `1ff5a3cb` |

## 5. Qué no se vuelve a proponer

- Añadir `@tabler/icons-react`: los iconos ya son lucide y mezclar familias
  rompe el peso visual.
- Instalar Storybook: la galería dev cubre la regresión visual sin un runtime
  de taller adicional.
- Instalar `vaul` o `sonner`: el drawer y los toasts propios ya cubren foco,
  Escape, regiones vivas y apilado; una dependencia nueva no aporta nada que
  no esté probado.
- Sustituir Recharts por otra librería de gráficos: la accesibilidad y los
  wrappers actuales ya están integrados.
- Añadir un sistema de componentes paralelo: todo pasa por `premium` y
  `src/components/ui`.

## 6. Anti-repetición

Antes de abrir una mejora de UI:

1. Buscar el patrón en `src/components/premium`, `src/components/ui` y
   `src/components/charts`.
2. Comprobar si la vista ya usa `PageHeader`, `PremiumCard`, `EmptyState`,
   `Pagination` o `StatusPill`.
3. Revisar si el texto ya existe en `src/i18n/translations.ts`; no se añaden
   cadenas duplicadas.
4. Verificar la tabla de este documento y la cola pendiente.
5. Si la idea es solo estética, aplicar los tokens existentes en lugar de
   crear una variante nueva.

## 7. Validación

| Comprobación | Resultado |
| --- | --- |
| `vitest run` | 44 archivos / 193 pruebas correctas |
| `APKG_E2E_URL=http://127.0.0.1:5174 pytest tests/e2e/test_mobile_density.py -q` | 3 pruebas móviles correctas (320 px) |
| `vite build` + `check:bundle` | Correcto; 1.373,9 KB / 1.450 KB |
| Navegador real | Cartera, servicios, informes y ajustes revisados en escritorio y 320 px |

## 8. Otros repositorios y skills evaluados (no reabrir)

| Categoría / Repositorios | Utilidad real para APKG | Decisión |
| --- | --- | --- |
| Skills anti-AI-slop y pulido UI (`ThinkUI`, `uizze.com`, `taste-skill`, `ui-ux-pro-max-skill`, `emil-design-eng`, `improve-animations`, `apple-design`, `beautiful-shadows`, `better-ui`, `frontend-design`, `design-review`, `adapt`, `vercel-labs`, `make-interfaces-feel-better`) | Criterios de jerarquía, contraste, sombras y movimiento | **Solo proceso de revisión**; los tokens OKLCH, `MotionConfig`, `Drawer2026`, `Toaster` y `GlobalSearchDialog` ya cubren la app sin añadir dependencias. |
| `anthropics/skills` (`web-artifacts-builder`) | HTML interactivo autocontenido en un archivo | **Ya cubierto** por `npm run build:static` (`scripts/build-static.mjs` + `inlineDynamicImports`). |
| `tt-a1i/archify` | Diagramas de arquitectura HTML con temas y exportación SVG/PNG/WebM | **Solo documentación/dev** (`archify` instalado como skill); la app ya exporta SVG/PNG en Mermaid y ReactFlow (`diagramExport.ts`). |
| `Graphify-Labs/graphify` | Convertir código/docs en grafo de conocimiento consultable | **Ya cubierto** por el propio motor de análisis de APKG (`apkg/graph/`, `ArchitectureExplorerView`, `GlobalSearchDialog`). |
| `google/langextract` | Extracción estructurada con trazabilidad a fuente | **Principio ya aplicado** en los analizadores y recomendaciones de APKG (todas las evidencias enlazan a ficheros reales). |
| `ChromeDevTools/chrome-devtools-mcp` | Automatización e inspección de navegador para agentes | **Ya cubierto** por Playwright E2E (`tests/e2e/`) y `webapp-testing` en desarrollo. |
| Skills de flujo de ingeniería (`ponytail`, `obra/superpowers`, `addyosmani/agent-skills`, `mattpocock/skills`, `awesome-claude-skills`, `libraries.dev`) | Reutilización, TDD, revisión y control de alcance | **Solo proceso de desarrollo**; sin impacto en el runtime de APKG. |
| Ecosistema agéntico Google (`gemini-cli`, `gemini-api-cli`, `cookbook`, `gemini-skills`, `adk-python`, `adk-recipes`, `agents-cli`, `agent-starter-pack`, `google/skills`, `stitch-skills`, `elephant-goldfish-model`, `ax`, `A2A`, `agentmesh`, `genkit`, `mcp-toolbox`, `mantis`) | Orquestación de agentes, LLMs y servidores MCP externos | **Fuera de alcance** mientras APKG siga siendo análisis estático determinista y local-first sin runtime agéntico embebido. |
