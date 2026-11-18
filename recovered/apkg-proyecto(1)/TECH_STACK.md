# 🛠️ APKG - Stack Tecnológico

**Fecha:** 29 de Mayo de 2026  
**Versión:** v2.3.0-dev  
**Basado en:** Revisión arquitectónica (Mayo 2026)

---

## 📋 Resumen Ejecutivo

Este documento mapea el **stack actual** vs **stack recomendado** según la revisión arquitectónica, y define el plan de migración para Fase 2G.

**Filosofía:** Migración incremental sin rewrites completos. Priorizar valor/esfuerzo.

---

## 🖥️ FRONTEND (Electron Desktop App)

### ✅ Stack Actual (v2.3)

| Tecnología | Versión | Uso | Estado |
|------------|---------|-----|--------|
| **Electron** | 27.3 | Desktop wrapper | ✅ Correcto |
| **React** | 18.3 | UI framework | ✅ Correcto |
| **JavaScript** | ES2022 | Lenguaje principal | 🟡 Migrar TS |
| **Tailwind CSS** | 3.4 | Styling | ✅ Correcto |
| **Zustand** | 4.5 | State management | ✅ Correcto |
| **TanStack Query** | 5.59 | Server state sync | ✅ Correcto |
| **React Router** | 7.15 | Routing | ✅ Correcto |
| **Heroicons** | 2.2 | Iconografía | ✅ Correcto |
| **ReactFlow** | 11.11 | Flow diagrams | ✅ Correcto |
| **Recharts** | 2.13 | Charts/metrics | ✅ Correcto |
| **vis-network** | 10.1 | Dependency graphs | 🔴 Reemplazar |
| **Mermaid** | 11.4 | Static diagrams | ✅ Correcto |
| **Fuse.js** | 7.3 | Search | ✅ Correcto |
| **html-to-image** | 1.11 | Export PNG/SVG | ✅ Correcto |
| **dagre** | 0.8 | Graph layout | ✅ Correcto |

### 🎯 Stack Objetivo (Post-2G)

| Tecnología | Versión | Migración | Prioridad | Justificación |
|------------|---------|-----------|-----------|---------------|
| **TypeScript** | 5.x | 2G.1 | 🔴 ALTA | Type safety en codebase creciente |
| **shadcn/ui** | Latest | 2G.2 | 🟡 MEDIA | Componentes enterprise premium |
| **Cytoscape.js** | 3.x | 2G.3 | 🔴 ALTA | Grafos potentes (centralidad, clustering) |
| **Framer Motion** | 11.x | 2G.5 | 🟢 BAJA | Microinteracciones polish |
| **Radix UI** | via shadcn | 2G.2 | 🟡 MEDIA | Primitives accesibles |

**Decisiones:**
- ✅ **Mantener:** React, Zustand, TanStack Query, Tailwind (bien elegidos)
- 🔄 **Migrar:** JavaScript → TypeScript (obligatorio)
- 🔄 **Reemplazar:** vis-network → Cytoscape.js (más potente)
- ➕ **Añadir:** shadcn/ui, Framer Motion (UX premium)

---

## ⚙️ BACKEND (FastAPI + Python)

### ✅ Stack Actual (v2.3)

| Tecnología | Versión | Uso | Estado |
|------------|---------|-----|--------|
| **Python** | 3.12 | Lenguaje core | ✅ Correcto |
| **FastAPI** | (vía server) | REST API | ✅ Correcto |
| **NetworkX** | 3.6.1 | Graph engine | ✅ Correcto |
| **Tree-sitter** | Latest | Multi-lang parsing | ✅ Correcto |
| **GitPython** | 3.1.50 | Git integration | ✅ Correcto |
| **Radon** | Latest | Complexity metrics | ✅ Correcto |
| **ReportLab** | Latest | PDF generation | 🟡 Complementar |
| **SQLite** | (built-in) | Workspaces DB | ✅ Correcto |
| **Pydantic** | (vía FastAPI) | Data validation | ✅ Correcto |

### 🎯 Stack Objetivo (Post-2G)

| Tecnología | Versión | Migración | Prioridad | Justificación |
|------------|---------|-----------|-----------|---------------|
| **Playwright** | 1.x Python | 2G.6 | 🟡 MEDIA | PDFs modernos (mejor que ReportLab) |
| **SQLModel** | 0.0.x | Post-2G | 🟢 BAJA | ORM tipado (nice-to-have) |
| **Loguru** | Latest | Post-2G | 🟢 BAJA | Logs más limpios |
| **Uvicorn** | Latest | Servidor | ✅ Ya existe |

**Decisiones:**
- ✅ **Mantener:** FastAPI, NetworkX, Tree-sitter, SQLite (excelentes elecciones)
- ➕ **Añadir:** Playwright (PDFs modernos, complementa ReportLab)
- 🔮 **Futuro:** SQLModel (ORM tipado), Semgrep (rules engine v3.0)

---

## 🕸️ GRAPH ENGINE (Core Arquitectónico)

### ✅ Implementación Actual

**Backend:**
- NetworkX 3.6.1 ✅ (ciclos, centralidad, hotspots)
- Integrado en `apkg/graph/graph_engine.py`

**Frontend:**
- vis-network 10.1 (visualización básica)
- EnhancedDependencyGraph con cycles, violations

### 🎯 Objetivo Post-2G

**Backend:** (mantener)
- NetworkX ✅ (perfecto para análisis)

**Frontend:** (migrar)
- Cytoscape.js 3.x (visualización avanzada)
- Layouts: cose, dagre, concentric
- Interacciones: focus, subgraph, tracing
- Export: PNG/SVG high-quality

**Justificación (revisión):**
> "Cytoscape.js MI RECOMENDACIÓN REAL... encaja PERFECTO con arquitectura, dependencias, flows, clusters"

---

## 📄 PDF GENERATION

### ✅ Stack Actual

- **ReportLab** (Python) - PDFs programáticos
- 3 tipos: Onboarding (30p), Audit (8p), Technical (completo)
- Narrativa mejorada en Fase 2D

### 🎯 Stack Objetivo (2G.6)

- **Playwright** (headless browser) - PDFs desde HTML/CSS moderno
- Mantener ReportLab como fallback legacy
- Templates con Jinja2 + Tailwind CDN
- High-DPI export (2x scale)

**Ventajas Playwright:**
- CSS Grid/Flexbox moderno
- Tailwind directo (sin transpilación)
- Mejor control de page breaks
- Fonts web reales
- Calidad visual superior

---

## 🔍 SEARCH & INDEXING

### ✅ Stack Actual

- **Fuse.js** 7.3 (fuzzy search client-side)
- Search global (Ctrl+K) implementado

### 🎯 Stack Objetivo (2G.7 - Opcional)

- **Meilisearch** (servidor opcional)
- Fallback a Fuse.js si no disponible
- Typo-tolerance, faceted search
- Instant search (< 50ms)

**Decisión:** Nice-to-have, Fuse.js suficiente por ahora.

---

## 🗄️ STORAGE & PERSISTENCE

### ✅ Stack Actual

- **SQLite** (workspaces, timeline, cache)
- Schema bien diseñado
- Migrations manuales

### 🎯 Stack Objetivo (Post-2G)

- Mantener SQLite ✅
- Opcional: **Alembic** (migrations formales)
- Opcional: **SQLModel** (ORM tipado)

**Decisión:** SQLite perfecto para desktop app, no cambiar.

---

## 🧪 TESTING

### ✅ Stack Actual

- **Pytest** (backend) - 99.8% passing (414/415)
- Coverage > 90% en core modules

### 🎯 Stack Objetivo

Backend:
- Pytest ✅ (mantener)
- pytest-cov (coverage reports)

Frontend (pendiente):
- **Vitest** (unit tests React)
- **Playwright** (E2E tests)

**Prioridad:** Post-2G (2H semestre 2026)

---

## 🎨 DESIGN SYSTEM

### ✅ Stack Actual

- Tailwind CSS 3.4
- Custom theme en `dashboard-ui/src/styles/`
- Heroicons
- Componentes ad-hoc

### 🎯 Stack Objetivo (2G.4)

- **Design System documentado** en `docs/DESIGN_SYSTEM.md`
- Paleta de colores formal
- Tipografía scale
- Spacing system (4px base)
- Componentes catalogados
- Dark mode consistente

---

## 📊 COMPARATIVA: Actual vs Revisión

| Aspecto | Actual | Recomendado | Gap | Plan |
|---------|--------|-------------|-----|------|
| **Frontend Lang** | JavaScript | TypeScript | 🔴 | 2G.1 |
| **UI Library** | Tailwind + custom | shadcn/ui | 🟡 | 2G.2 |
| **Graph Viz** | vis-network | Cytoscape.js | 🔴 | 2G.3 |
| **State** | Zustand | Zustand | ✅ | - |
| **Server State** | TanStack Query | TanStack Query | ✅ | - |
| **Backend** | FastAPI | FastAPI | ✅ | - |
| **Graph Engine** | NetworkX | NetworkX | ✅ | - |
| **PDF Gen** | ReportLab | Playwright | 🟡 | 2G.6 |
| **Search** | Fuse.js | Meilisearch | 🟢 | 2G.7 (opcional) |
| **Animations** | CSS | Framer Motion | 🟢 | 2G.5 |
| **Design System** | Informal | Documentado | 🟡 | 2G.4 |

**Leyenda:**
- ✅ Correcto, mantener
- 🟡 Gap medio, mejorar
- 🔴 Gap alto, migrar
- 🟢 Nice-to-have

---

## 🚀 ROADMAP DE MIGRACIÓN

### Sprint 1 (Semana 1-2) - Fundamentos
- ✅ 2G.9: Backlog cleanup
- 🔴 2G.1: TypeScript migration
- 🟡 2G.4: Design System documentation

### Sprint 2 (Semana 2-3) - Core UX
- 🔴 2G.3: Cytoscape.js integration
- 🔴 2G.8: Drill-down navigation

### Sprint 3 (Semana 4-5) - Polish
- 🟡 2G.2: shadcn/ui components
- 🟡 2G.6: Playwright PDFs
- 🟢 2G.5: Framer Motion

### Sprint 4 (Opcional) - Nice-to-have
- 🟢 2G.7: Meilisearch (si hay tiempo)

---

## 💡 DECISIONES ARQUITECTÓNICAS

### ¿Por qué TypeScript? (2G.1)
- Codebase creció de 50 → 150+ componentes React
- State complejo (Zustand stores, model normalization)
- Type safety previene bugs en producción
- Mejor DX (autocomplete, refactoring)

### ¿Por qué Cytoscape.js? (2G.3)
- vis-network limitado para grafos > 100 nodos
- Cytoscape permite centralidad, clustering, layouts avanzados
- Mejor para exploración arquitectónica
- Integración con NetworkX backend

### ¿Por qué shadcn/ui? (2G.2)
- Look & feel moderno tipo SaaS (Linear, Vercel)
- Radix UI primitives (accesibilidad)
- Customizable con Tailwind
- Menor bundle que Material-UI

### ¿Por qué NO React Query v5 replacement?
- TanStack Query v5 es perfecto, mantener ✅

### ¿Por qué NO Semgrep aún?
- Rules engine para insights en v3.0 IA
- Por ahora heurísticas Python suficientes

---

## 📚 Referencias

- **Revisión arquitectónica:** `docs/planning/revision_arquitectonica.md`
- **Roadmap:** `ROADMAP.md`
- **Estado consolidado:** `docs/planning/ESTADO_CONSOLIDADO.md`

---

**Última actualización:** 29 Mayo 2026  
**Próxima revisión:** Post-2G (Junio 2026)
