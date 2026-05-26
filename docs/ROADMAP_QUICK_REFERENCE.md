# 🗺️ ROADMAP Quick Reference
**De Parser a Plataforma de Inteligencia Arquitectónica**

---

## 📊 Vista General

```
┌─────────────────────────────────────────────────────────────────┐
│                    ESTADO ACTUAL (26 may 2026)                  │
│                                                                 │
│  ✅ Parser Java + Detector de entidades                         │
│  ✅ Dashboard React con visualizaciones                         │
│  ✅ PDFs separados (AUDIT + TECHNICAL)                          │
│  ✅ Baseline comparison                                         │
│  ✅ Exportadores adicionales (Confluence, OpenAPI, Mermaid)     │
│                                                                 │
│  ⬜ Modelo semántico rico (Prioridad 1)                         │
│  ⬜ Insights automáticos (Prioridad 2)                          │
│  ⬜ PDFs con narrativa (Prioridad 3)                            │
│  ⬜ Dashboard avanzado (Prioridad 4)                            │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🎯 4 Prioridades | 6-8 Semanas | 155-200 Horas

### 🔵 PRIORIDAD 1 — SEMANTIC EXPANSION
**Semanas 1-3** | 60-80h | ⚪ Pendiente

```
┌─ Objetivo ─────────────────────────────────────────────────┐
│ Enriquecer modelo con métricas profundas, call graph y    │
│ análisis de dependencias reales                            │
└────────────────────────────────────────────────────────────┘

📦 Entregables:
  ├─ ComplexityAnalyzer (complejidad ciclomática)
  ├─ CallGraphExtractor + CallGraphBuilder (NetworkX)
  ├─ GraphAnalyzer (ciclos, hotspots, centralidad)
  ├─ ArchitectureValidator (violaciones de capas)
  ├─ CouplingAnalyzer (afferent/efferent)
  └─ CohesionAnalyzer (LCOM4)

🔧 Archivos nuevos:
  ├─ apkg/complexity/method_complexity_analyzer.py
  ├─ apkg/analyzer/call_graph_extractor.py
  ├─ apkg/analyzer/call_graph_builder.py
  ├─ apkg/analyzer/graph_analyzer.py
  ├─ apkg/analyzer/architecture_validator.py
  ├─ apkg/analyzer/coupling_analyzer.py
  └─ apkg/analyzer/cohesion_analyzer.py

📊 Modelo actualizado:
  {
    "methods": [{
      "complexity": 7,
      "cognitive_complexity": 5,
      "calls": [...],
      "risk_level": "high"
    }],
    "call_graph": {...},
    "graph_analysis": {
      "cycles": [...],
      "hotspots": [...],
      "violations": [...]
    },
    "coupling": {...},
    "cohesion": {...}
  }
```

---

### 🟢 PRIORIDAD 2 — INSIGHT ENGINE
**Semanas 4-5** | 40-50h | ⚪ Pendiente | 🔗 Requiere P1

```
┌─ Objetivo ─────────────────────────────────────────────────┐
│ Generar insights automáticos, detectar smells, crear       │
│ scoring arquitectónico y proveer recomendaciones           │
└────────────────────────────────────────────────────────────┘

📦 Entregables:
  ├─ SmellDetector (9 detectores)
  │  ├─ GodClassDetector
  │  ├─ FatControllerDetector
  │  ├─ CyclicDependencyDetector
  │  ├─ FeatureEnvyDetector
  │  ├─ LowCohesionDetector
  │  ├─ HighCouplingDetector
  │  ├─ LayerViolationDetector
  │  ├─ LongMethodDetector
  │  └─ DeadCodeDetector
  ├─ ArchitectureScorer (score 0-100 + subscores)
  ├─ InsightGenerator (heurísticas)
  └─ RecommendationEngine

🔧 Archivos nuevos:
  ├─ apkg/smells/smell_detector.py
  ├─ apkg/smells/detectors/*.py (9 detectores)
  ├─ apkg/smells/smell_engine.py
  ├─ apkg/scoring/architecture_scorer.py
  ├─ apkg/insights/insight_generator.py
  └─ apkg/recommendations/recommendation_engine.py

📊 Modelo actualizado:
  {
    "architecture_score": {
      "total": 78,
      "grade": "B",
      "subscores": {
        "maintainability": 82,
        "coupling": 75,
        "modularity": 80,
        "complexity": 73,
        "layering": 85
      }
    },
    "smells": [...],
    "insights": [...],
    "recommendations": [...]
  }

🎨 Dashboard:
  └─ ArchitectureScoreCard.jsx (score visual prominente)
```

---

### 🟡 PRIORIDAD 3 — PDF ENHANCEMENT
**Semanas 6-7** | 30-40h | ⚪ Pendiente | 🔗 Requiere P2

```
┌─ Objetivo ─────────────────────────────────────────────────┐
│ Transformar PDFs de "exports técnicos" a "auditorías       │
│ arquitectónicas profesionales" con narrativa e insights    │
└────────────────────────────────────────────────────────────┘

📦 Entregables:
  ├─ DescriptionGenerator (narrativa automática)
  ├─ Executive Summary enriquecido
  ├─ Secciones detalladas por clase
  └─ FlowAnalyzer (flows entre capas)

🔧 Archivos nuevos:
  ├─ apkg/documentation/description_generator.py
  └─ apkg/analyzer/flow_analyzer.py

📄 PDFs mejorados:
  AUDIT_REPORT.pdf:
    ├─ Portada profesional
    ├─ Executive Summary (2 páginas)
    │  ├─ Health Snapshot
    │  ├─ Riesgos críticos (top 5)
    │  ├─ Insights prioritarios (top 5)
    │  └─ Recomendaciones principales (top 3)
    └─ Contenido...
  
  TECHNICAL_REPORT.pdf:
    ├─ Executive Summary técnico
    ├─ Secciones por clase importante
    │  ├─ Descripción automática
    │  ├─ Responsabilidades
    │  ├─ Dependencias
    │  ├─ Métodos principales (con análisis)
    │  ├─ Métricas de calidad
    │  ├─ Smells detectados
    │  └─ Recomendaciones
    ├─ Flows principales
    │  └─ Diagramas de secuencia (Mermaid)
    └─ Análisis de arquitectura
```

---

### 🟣 PRIORIDAD 4 — DASHBOARD ENHANCEMENT
**Semana 8** | 25-30h | ⚪ Pendiente | 🔗 Requiere P2

```
┌─ Objetivo ─────────────────────────────────────────────────┐
│ Dashboard avanzado con panel de risks, score visual,       │
│ focus mode y drill-down interactivo                        │
└────────────────────────────────────────────────────────────┘

📦 Entregables:
  ├─ Panel de Risks & Smells
  ├─ Architecture Health Score visual
  ├─ Focus mode (filtrar por módulo)
  └─ Drill-down en dependency graph

🎨 Componentes React nuevos:
  ├─ RisksSection.jsx
  │  ├─ Summary cards (Critical/High/Medium/Low)
  │  ├─ Tabla de smells
  │  ├─ Filtros por severidad/tipo
  │  └─ Gráfico de distribución
  ├─ ArchitectureHealthChart.jsx (RadarChart 5 dimensiones)
  ├─ Filters.jsx (focus mode por módulo)
  └─ EntityDetailPanel.jsx (drill-down lateral)

🔧 Mejoras:
  ├─ HeroSection.jsx (score + grade badge)
  ├─ DependencyGraph.jsx (interacciones + highlight)
  └─ prepare-model.mjs (cargar smells/insights)
```

---

## 📅 Cronograma Visual

```
Semana    │ Prioridad              │ Tareas
──────────┼────────────────────────┼─────────────────────────────────
S1        │ 🔵 P1 - Semantic       │ ▰▰▰ Complexity + Call Graph
S2        │ 🔵 P1 - Semantic       │ ▰▰▰ NetworkX + Graph Analysis
S3        │ 🔵 P1 - Semantic       │ ▰▰▰ Coupling + Cohesion
──────────┼────────────────────────┼─────────────────────────────────
S4        │ 🟢 P2 - Insight        │ ▰▰▰ Smell Detectors + Scoring
S5        │ 🟢 P2 - Insight        │ ▰▰▰ Insights + Recommendations
──────────┼────────────────────────┼─────────────────────────────────
S6        │ 🟡 P3 - PDF            │ ▰▰▰ Descriptions + Executive
S7        │ 🟡 P3 - PDF            │ ▰▰▰ Class Sections + Flows
──────────┼────────────────────────┼─────────────────────────────────
S8        │ 🟣 P4 - Dashboard      │ ▰▰▰ Risks + Score + Focus
```

---

## ✅ Criterios de Éxito

### Al completar el roadmap, APKG debe tener:

```
┌─ MODELO ───────────────────────────────────────────────────┐
│ ✓ Complejidad ciclomática por método                      │
│ ✓ Call graph completo (NetworkX)                          │
│ ✓ Métricas de acoplamiento y cohesión                     │
│ ✓ Detección de ciclos y violaciones                       │
└────────────────────────────────────────────────────────────┘

┌─ INTELIGENCIA ─────────────────────────────────────────────┐
│ ✓ 9+ detectores de smells                                 │
│ ✓ Architecture score 0-100 con subscores                  │
│ ✓ Insights automáticos priorizados                        │
│ ✓ Recomendaciones accionables                             │
└────────────────────────────────────────────────────────────┘

┌─ DOCUMENTACIÓN ────────────────────────────────────────────┐
│ ✓ PDFs con narrativa profesional                          │
│ ✓ Executive summary accionable                            │
│ ✓ Descripciones automáticas de clases/métodos             │
│ ✓ Análisis de flows con diagramas                         │
└────────────────────────────────────────────────────────────┘

┌─ EXPERIENCIA VISUAL ───────────────────────────────────────┐
│ ✓ Dashboard con panel de risks                            │
│ ✓ Score arquitectónico prominente                         │
│ ✓ Focus mode por módulo                                   │
│ ✓ Grafo interactivo con drill-down                        │
└────────────────────────────────────────────────────────────┘
```

---

## 🚀 Primeros Pasos

### Ahora mismo (Prioridad 1.1):

```bash
# 1. Crear ComplexityAnalyzer
touch apkg/complexity/method_complexity_analyzer.py

# 2. Implementar análisis de complejidad ciclomática
# - Usar tree-sitter para analizar AST
# - Detectar nodos de decisión (if/for/while/case/&&/||)
# - Calcular McCabe complexity

# 3. Integrar en JavaParser
# - Llamar a ComplexityAnalyzer durante parsing
# - Añadir campos complexity a métodos

# 4. Actualizar modelo
# - Extender model_builder.py con métricas

# 5. Tests
# - Crear tests/unit/test_complexity_analyzer.py
# - 15+ tests con casos reales
```

---

## 📊 Progreso Tracker

```
┌────────────────────────────────────────────────────────────┐
│                      PROGRESO GLOBAL                       │
├────────────────────────────────────────────────────────────┤
│ Prioridad 1: ⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜  0/4 subtareas          │
│ Prioridad 2: ⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜  0/4 subtareas          │
│ Prioridad 3: ⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜  0/4 subtareas          │
│ Prioridad 4: ⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜  0/4 subtareas          │
├────────────────────────────────────────────────────────────┤
│ TOTAL:       ⬜⬜⬜⬜⬜⬜⬜⬜⬜⬜  0/4 prioridades      │
└────────────────────────────────────────────────────────────┘
```

Ver progreso detallado en: `/memories/session/roadmap_progress.md`

---

## 📚 Documentos Relacionados

- **Roadmap completo**: `docs/ROADMAP_SEMANTIC_INTELLIGENCE.md`
- **Progress tracker**: `/memories/session/roadmap_progress.md`
- **Revisión original**: Review document con análisis detallado

---

**Siguiente acción**: Implementar Prioridad 1.1 - Tarea 1.1.1 (ComplexityAnalyzer)  
**Comando para empezar**: Confirmar inicio de Prioridad 1 y comenzar implementación
