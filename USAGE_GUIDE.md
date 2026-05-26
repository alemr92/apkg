# 🚀 Guía Rápida: Nuevas Funcionalidades APKG

## Análisis Arquitectónico Enriquecido

### 🎯 Uso Básico

```bash
# Analizar proyecto con enrichment automático
py -m apkg analyze <project_path> --out <output_dir>

# Ejemplo
py -m apkg analyze examples/spring-basic --out output
```

El análisis ahora incluye automáticamente:
- ✅ Complejidad ciclomática
- ✅ Análisis de grafos (NetworkX)
- ✅ Detección de smells
- ✅ Scoring arquitectónico
- ✅ Insights automáticos

---

## 📊 Visualizar Resultados

### Método 1: Script de Resumen

```bash
py show_analysis.py output/analysis/model.json
```

**Muestra:**
- Score arquitectónico (0-100)
- Dimensiones (maintainability, modularity, complexity, layering, coupling)
- Análisis de grafos (nodos, ciclos, hotspots)
- Smells detectados
- Top insights
- Recomendaciones

### Método 2: Leer model.json

El archivo `output/analysis/model.json` ahora tiene una nueva sección:

```json
{
  "architecture_analysis": {
    "graph": {
      "num_nodes": 10,
      "num_edges": 15,
      "num_cycles": 2,
      "cycles": [["ClassA", "ClassB", "ClassA"]],
      "hotspots": [...],
      "clusters": [...],
      "average_degree": 3.0,
      "density": 0.15
    },
    "smells": {
      "detected": [...],
      "summary": {
        "total_smells": 5,
        "by_severity": {"critical": 1, "high": 2, "medium": 2},
        "by_type": {"god_class": 1, "fat_controller": 2, ...}
      }
    },
    "score": {
      "overall": 75.5,
      "grade": "C",
      "health_status": "Bueno",
      "dimensions": {
        "maintainability": 70.0,
        "modularity": 80.0,
        "complexity": 65.0,
        "layering": 85.0,
        "coupling": 78.0
      }
    },
    "insights": {
      "all": [...],
      "top_insights": [...],
      "summary": {
        "total_insights": 15,
        "by_type": {"risk": 5, "observation": 6, "strength": 4}
      }
    },
    "recommendations": [...]
  }
}
```

---

## 🔍 Información Detallada por Método

Cada método ahora incluye:

```json
{
  "name": "processPayment",
  "complexity": {
    "cyclomatic_complexity": 8,
    "cognitive_complexity": 12,
    "nesting_depth": 3,
    "num_branches": 5,
    "num_loops": 2,
    "complexity_level": "medium",
    "risk_score": 0.4
  },
  "method_calls": ["validatePayment", "saveTransaction", "sendNotification"],
  "num_method_calls": 3
}
```

---

## 📈 Información Agregada por Clase

```json
{
  "name": "PaymentService",
  "complexity": {
    "total_complexity": 45,
    "average_complexity": 5.6,
    "max_complexity": 12,
    "complex_methods_count": 3,
    "complexity_distribution": {
      "low": 5,
      "medium": 2,
      "high": 1,
      "very_high": 0
    }
  }
}
```

---

## 🎨 Smells Detectados

### Tipos de Smells

1. **God Class**
   - Clase con >15 métodos y complejidad >100
   - Severidad: high
   - Recomendación: Dividir en múltiples clases

2. **Fat Controller**
   - Controller con métodos complejos (CC >5)
   - Severidad: high
   - Recomendación: Mover lógica a services

3. **Fat Service**
   - Service con >12 métodos
   - Severidad: medium
   - Recomendación: Dividir en services especializados

4. **High Complexity**
   - Método con CC >20
   - Severidad: critical/high
   - Recomendación: Refactorizar

5. **Excessive Dependencies**
   - Clase con >10 dependencias
   - Severidad: medium/high
   - Recomendación: Reducir acoplamiento

6. **Layer Violation**
   - Controller → Repository (saltando Service)
   - Service → Controller (inversión)
   - Severidad: high
   - Recomendación: Respetar arquitectura en capas

### Ejemplo de Smell

```json
{
  "type": "fat_controller",
  "severity": "high",
  "entity": "UserController",
  "description": "Controller con 12 métodos, 5 de ellos complejos...",
  "recommendation": "Mover lógica de negocio a services...",
  "confidence": 0.85,
  "evidence": {
    "num_methods": 12,
    "complex_methods": 5
  }
}
```

---

## 💡 Insights Generados

### Tipos de Insights

1. **risk** ⚠️ - Riesgos arquitectónicos
2. **observation** 👁️ - Observaciones neutras
3. **recommendation** 💡 - Recomendaciones
4. **strength** ✨ - Fortalezas del sistema

### Categorías

- complexity
- coupling
- layering
- modularity
- architecture
- dependencies
- quality
- overall

### Ejemplo de Insight

```json
{
  "type": "risk",
  "category": "complexity",
  "title": "Alta concentración de complejidad",
  "description": "PaymentService concentra una complejidad total de 150...",
  "priority": "high",
  "confidence": 0.9,
  "affected_entities": ["PaymentService"],
  "evidence": {
    "total_complexity": 150,
    "num_methods": 20
  }
}
```

---

## 📊 Scoring Arquitectónico

### Dimensiones Evaluadas

1. **Maintainability** (Mantenibilidad)
   - Basado en: smells, complejidad promedio, god classes
   - Penalizaciones por cada smell según severidad

2. **Modularity** (Modularidad)
   - Basado en: clusters, cohesión, separación de concerns
   - Bonus por clusters bien definidos
   - Penalización por nodos aislados

3. **Complexity** (Complejidad)
   - Basado en: complejidad promedio de métodos
   - 100 pts si avg CC ≤ 5
   - 0 pts si avg CC ≥ 20

4. **Layering** (Separación de Capas)
   - Basado en: violaciones de capas, capas presentes
   - Penalización fuerte por violaciones
   - Bonus por arquitectura completa

5. **Coupling** (Acoplamiento)
   - Basado en: grado promedio, densidad, dependencias excesivas
   - Penalización por ciclos

### Interpretación del Score

- **90-100**: A - Excelente
- **80-89**: B - Muy bueno
- **70-79**: C - Bueno
- **60-69**: D - Aceptable
- **0-59**: F - Necesita mejoras

---

## 🕸️ Análisis de Grafos

### Métricas Disponibles

```python
graph_metrics = {
    "num_nodes": 25,           # Clases analizadas
    "num_edges": 40,           # Relaciones de dependencia
    "num_cycles": 2,           # Dependencias circulares
    "average_degree": 3.2,     # Dependencias promedio
    "density": 0.064,          # Densidad del grafo (0-1)
    "hotspots": [...],         # Top nodos centrales
    "clusters": [...],         # Componentes conectados
    "isolated_nodes": [...]    # Clases sin dependencias
}
```

### Hotspots

```json
{
  "name": "PaymentService",
  "score": 0.85,
  "type": "service",
  "in_degree": 8,            // 8 clases dependen de ella
  "out_degree": 5,           // Depende de 5 clases
  "degree_centrality": 0.52,
  "betweenness_centrality": 0.35
}
```

---

## 🔧 Programmatic Access

### Python API

```python
import json
from pathlib import Path

# Cargar modelo
model_path = Path("output/analysis/model.json")
model = json.loads(model_path.read_text())

# Acceder a análisis
analysis = model["architecture_analysis"]

# Score
score = analysis["score"]
print(f"Score: {score['overall']}/100 ({score['grade']})")

# Smells
smells = analysis["smells"]["detected"]
critical_smells = [s for s in smells if s["severity"] == "critical"]
print(f"Critical smells: {len(critical_smells)}")

# Insights
insights = analysis["insights"]["top_insights"]
for insight in insights[:5]:
    print(f"[{insight['priority'].upper()}] {insight['title']}")

# Graph
graph = analysis["graph"]
print(f"Cycles: {graph['num_cycles']}")
```

### Usar Enricher Directamente

```python
from apkg.enrichment.enricher import enrich_model, get_architecture_summary

# Enriquecer modelo existente
enriched_model = enrich_model(base_model)

# Obtener resumen
summary = get_architecture_summary(enriched_model)
print(summary)
```

---

## 📝 Exportadores

Los exportadores existentes (PDF, Markdown, HTML) aún no muestran la información de `architecture_analysis`.

**Próximos pasos:**
- Actualizar PDF exporter para incluir score y insights
- Actualizar Markdown exporter
- Dashboard con sección de Architecture Analysis

---

## 🎯 Casos de Uso

### 1. CI/CD Gates

```bash
# Analizar y fallar si score < threshold
py -m apkg analyze src --out analysis
py check_score.py analysis/analysis/model.json --min-score 70
```

### 2. Code Review

```bash
# Ver smells y top insights
py show_analysis.py analysis/analysis/model.json | grep -A 10 "SMELLS"
```

### 3. Refactoring Prioritization

```bash
# Identificar hotspots para refactoring
py -c "import json; m = json.load(open('output/analysis/model.json')); print([h['name'] for h in m['architecture_analysis']['graph']['hotspots'][:5]])"
```

### 4. Architecture Documentation

El análisis enriquecido provee información objetiva para documentar:
- Estado actual de la arquitectura
- Puntos de mejora priorizados
- Tendencias de complejidad
- Violaciones de patrones

---

## ⚙️ Configuración Avanzada

### Desactivar Enrichment (si es necesario)

Actualmente el enrichment es automático. Para desactivarlo temporalmente, comentar en `pipeline.py`:

```python
# model = enrich_model(model)
```

### Ajustar Thresholds

En `apkg/smells/smell_detector.py`:

```python
GOD_CLASS_METHOD_THRESHOLD = 15  # Cambiar según proyecto
FAT_CONTROLLER_METHOD_THRESHOLD = 10
```

En `apkg/scoring/architecture_scorer.py`:

```python
self.weights = {
    "maintainability": 0.25,
    "modularity": 0.20,
    "complexity": 0.20,
    "layering": 0.20,
    "coupling": 0.15
}
```

---

## 🐛 Troubleshooting

### NetworkX no instalado

```
ImportError: NetworkX is required for graph analysis
```

**Solución:**
```bash
pip install networkx
```

### Enrichment falla silenciosamente

El pipeline captura errores de enrichment y continúa. Para debuggear:

```python
from apkg.enrichment.enricher import enrich_model

try:
    enriched = enrich_model(model)
except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()
```

---

## 📚 Referencias

- **NetworkX**: https://networkx.org/
- **McCabe Complexity**: https://en.wikipedia.org/wiki/Cyclomatic_complexity
- **Architectural Smells**: https://www.sciencedirect.com/topics/computer-science/architectural-smell

---

✨ **Ahora APKG es una plataforma completa de inteligencia arquitectónica.** ✨
