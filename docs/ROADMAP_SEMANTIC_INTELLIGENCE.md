# ROADMAP: Semantic Intelligence & Architecture Analysis
## De herramienta de parsing a plataforma de inteligencia arquitectónica

**Fecha de inicio**: 26 de mayo de 2026  
**Duración total estimada**: 6-8 semanas  
**Estado**: 🟡 En planificación

---

## 📊 Visión General

Este roadmap transforma APKG de un parser estructural a una **plataforma de inteligencia arquitectónica** que no solo extrae información, sino que la analiza, interpreta y genera insights accionables.

### Objetivos Estratégicos

1. **Enriquecer el modelo semántico** - De estructura plana a conocimiento profundo
2. **Generar insights automáticos** - De listados a recomendaciones
3. **Mejorar la narrativa** - De datos técnicos a explicaciones claras
4. **Potenciar la visualización** - De gráficos estáticos a exploración interactiva

---

## 🎯 PRIORIDAD 1 — SEMANTIC EXPANSION
**Duración**: 2-3 semanas  
**Esfuerzo**: 60-80 horas  
**Estado**: ⚪ Pendiente

### Objetivo Principal
Enriquecer el modelo de conocimiento con métricas profundas, call graph, y análisis de dependencias reales para soportar insights avanzados.

---

### 1.1 Análisis de Complejidad Ciclomática
**Duración**: 3-4 días  
**Esfuerzo**: 12-16 horas

#### Objetivos
- Calcular complejidad ciclomática por método
- Calcular complejidad cognitiva (opcional)
- Identificar métodos de alta complejidad (>10)
- Generar score de complejidad por clase

#### Tareas

**Tarea 1.1.1**: Implementar `ComplexityAnalyzer`
- **Archivo**: `apkg/complexity/method_complexity_analyzer.py` (NUEVO)
- **Estimación**: 6 horas
- **Descripción**: Usar tree-sitter para analizar AST y calcular:
  - Nodos de decisión (if, for, while, case, catch, &&, ||, ?:)
  - Complejidad ciclomática (McCabe)
  - Complejidad cognitiva (opcional)
- **Dependencias**: tree-sitter-java
- **Output**: 
  ```python
  {
    "method": "createUser",
    "cyclomatic_complexity": 7,
    "cognitive_complexity": 5,
    "decision_points": 6,
    "nesting_depth": 3
  }
  ```

**Tarea 1.1.2**: Integrar en `JavaParser`
- **Archivo**: `apkg/parsers/java_parser.py`
- **Estimación**: 3 horas
- **Descripción**: Llamar a ComplexityAnalyzer durante el parsing
- **Cambios**: Añadir campos `complexity` y `cognitive_complexity` a métodos

**Tarea 1.1.3**: Actualizar modelo
- **Archivo**: `apkg/model/model_builder.py`
- **Estimación**: 2 horas
- **Descripción**: Extender modelo de métodos con métricas de complejidad
- **Cambios**: 
  ```python
  {
    "methods": [{
      "name": "...",
      "complexity": 7,
      "cognitive_complexity": 5,
      "decision_points": 6,
      "risk_level": "high"  # low/medium/high/critical
    }]
  }
  ```

**Tarea 1.1.4**: Tests unitarios
- **Archivo**: `tests/unit/test_complexity_analyzer.py` (NUEVO)
- **Estimación**: 3 horas
- **Descripción**: Tests con casos simples, loops, condicionales anidados

#### Criterios de Validación
- ✅ Métodos con complejidad > 10 marcados como "high risk"
- ✅ Score de complejidad por clase calculado correctamente
- ✅ Tests pasan con 95%+ coverage en analyzer

#### Entregables
- `ComplexityAnalyzer` implementado
- Modelo enriquecido con métricas
- 15+ tests unitarios
- Documentación en docstrings

---

### 1.2 Call Graph (Llamadas entre Métodos)
**Duración**: 5-6 días  
**Esfuerzo**: 20-24 horas

#### Objetivos
- Detectar llamadas entre métodos (intra-clase e inter-clase)
- Construir grafo dirigido de llamadas
- Identificar métodos "hub" (muchas llamadas)
- Detectar métodos "leaf" (no llaman a nadie)

#### Tareas

**Tarea 1.2.1**: Implementar `CallGraphExtractor`
- **Archivo**: `apkg/analyzer/call_graph_extractor.py` (NUEVO)
- **Estimación**: 10 horas
- **Descripción**: 
  - Parsear body de métodos con tree-sitter
  - Detectar `method_invocation` nodes
  - Resolver nombres de métodos llamados
  - Distinguir entre:
    - Llamadas internas (this.method)
    - Llamadas a dependencias inyectadas
    - Llamadas estáticas
    - Llamadas a librerías externas
- **Output**:
  ```python
  {
    "caller": "UserService.createUser",
    "callee": "UserRepository.save",
    "type": "dependency_injection",
    "line": 45
  }
  ```

**Tarea 1.2.2**: Implementar `CallGraphBuilder`
- **Archivo**: `apkg/analyzer/call_graph_builder.py` (NUEVO)
- **Estimación**: 6 horas
- **Descripción**: 
  - Construir grafo dirigido con NetworkX
  - Nodos = métodos
  - Aristas = llamadas
  - Atributos: tipo de llamada, frecuencia
- **Dependencias**: `networkx>=3.6.1`

**Tarea 1.2.3**: Integrar en pipeline
- **Archivo**: `apkg/analyzer/analyzer.py`
- **Estimación**: 3 horas
- **Descripción**: Ejecutar CallGraphExtractor después del parsing
- **Cambios**: Añadir fase "Building call graph..." al pipeline

**Tarea 1.2.4**: Actualizar modelo con call info
- **Archivo**: `apkg/model/model_builder.py`
- **Estimación**: 3 horas
- **Descripción**: Añadir sección "call_graph" al JSON
- **Output**:
  ```json
  {
    "call_graph": {
      "nodes": [...],
      "edges": [...],
      "metrics": {
        "total_calls": 234,
        "internal_calls": 180,
        "external_calls": 54
      }
    }
  }
  ```

**Tarea 1.2.5**: Tests
- **Archivo**: `tests/unit/test_call_graph.py` (NUEVO)
- **Estimación**: 4 horas
- **Descripción**: Tests con ejemplos reales de Spring

#### Criterios de Validación
- ✅ Detecta correctamente llamadas internas (this.method)
- ✅ Detecta llamadas a dependencias inyectadas (@Autowired)
- ✅ Distingue llamadas a librerías externas
- ✅ Grafo NetworkX construido correctamente

#### Entregables
- `CallGraphExtractor` + `CallGraphBuilder`
- Modelo con sección `call_graph`
- Tests con proyecto spring-rest-full
- Documentación de arquitectura del grafo

---

### 1.3 NetworkX para Análisis de Grafos
**Duración**: 4-5 días  
**Esfuerzo**: 16-20 horas

#### Objetivos
- Implementar análisis avanzado con NetworkX
- Detectar ciclos automáticamente
- Calcular centralidad (hotspots)
- Identificar comunidades/clusters

#### Tareas

**Tarea 1.3.1**: Implementar `GraphAnalyzer`
- **Archivo**: `apkg/analyzer/graph_analyzer.py` (NUEVO)
- **Estimación**: 8 horas
- **Descripción**: Análisis con NetworkX:
  - `detect_cycles()` - Detectar dependencias circulares
  - `calculate_centrality()` - PageRank, betweenness, degree
  - `find_communities()` - Louvain clustering
  - `identify_hotspots()` - Nodos con alta centralidad
  - `find_critical_paths()` - Rutas críticas entre capas
- **Métricas**:
  ```python
  {
    "cycles": [["A", "B", "C", "A"]],
    "hotspots": [
      {"node": "PaymentService.process", "centrality": 0.87}
    ],
    "communities": [[...], [...]],
    "critical_paths": [...]
  }
  ```

**Tarea 1.3.2**: Detectar violaciones arquitectónicas
- **Archivo**: `apkg/analyzer/architecture_validator.py` (NUEVO)
- **Estimación**: 6 horas
- **Descripción**: 
  - Controller llamando directamente a Repository (violación)
  - Repository llamando a Service (violación inversa)
  - Dependencias entre capas incorrectas
- **Output**:
  ```python
  {
    "violations": [{
      "type": "layer_skip",
      "description": "Controller accede directamente a Repository",
      "path": "UserController -> UserRepository",
      "severity": "high"
    }]
  }
  ```

**Tarea 1.3.3**: Integrar en enrichment
- **Archivo**: `apkg/analyzer/analyzer.py`
- **Estimación**: 3 horas
- **Descripción**: Ejecutar GraphAnalyzer en fase de enrichment

**Tarea 1.3.4**: Actualizar modelo
- **Archivo**: `apkg/model/model_builder.py`
- **Estimación**: 3 horas
- **Descripción**: Añadir sección "graph_analysis"
- **Output**:
  ```json
  {
    "graph_analysis": {
      "cycles": [...],
      "hotspots": [...],
      "communities": [...],
      "violations": [...]
    }
  }
  ```

**Tarea 1.3.5**: Tests
- **Archivo**: `tests/unit/test_graph_analyzer.py` (NUEVO)
- **Estimación**: 4 horas

#### Criterios de Validación
- ✅ Detecta ciclos correctamente
- ✅ Identifica hotspots (métodos con alta centralidad)
- ✅ Detecta violaciones de arquitectura en capas
- ✅ Clustering coherente con estructura de paquetes

#### Entregables
- `GraphAnalyzer` con NetworkX
- `ArchitectureValidator` para violaciones
- Modelo con análisis de grafos
- Tests con casos reales

---

### 1.4 Métricas de Acoplamiento y Cohesión
**Duración**: 3-4 días  
**Esfuerzo**: 12-16 horas

#### Objetivos
- Calcular métricas de acoplamiento (Afferent/Efferent Coupling)
- Calcular cohesión (LCOM - Lack of Cohesion of Methods)
- Calcular inestabilidad (Instability metric)
- Score por clase y por paquete

#### Tareas

**Tarea 1.4.1**: Implementar `CouplingAnalyzer`
- **Archivo**: `apkg/analyzer/coupling_analyzer.py` (NUEVO)
- **Estimación**: 6 horas
- **Descripción**:
  - **Afferent Coupling (Ca)**: Cuántas clases dependen de esta
  - **Efferent Coupling (Ce)**: De cuántas clases depende esta
  - **Instability (I)**: Ce / (Ca + Ce)
  - **Fan-in / Fan-out**
- **Output**:
  ```python
  {
    "class": "UserService",
    "afferent_coupling": 5,  # 5 clases dependen de UserService
    "efferent_coupling": 3,  # UserService depende de 3 clases
    "instability": 0.375,
    "stability_level": "stable"  # stable/balanced/unstable
  }
  ```

**Tarea 1.4.2**: Implementar `CohesionAnalyzer`
- **Archivo**: `apkg/analyzer/cohesion_analyzer.py` (NUEVO)
- **Estimación**: 6 horas
- **Descripción**:
  - **LCOM4** (Lack of Cohesion of Methods)
  - Analizar qué métodos comparten campos
  - Score de cohesión (0-100)
- **Output**:
  ```python
  {
    "class": "UserService",
    "lcom4": 2,  # número de componentes desconectados
    "cohesion_score": 78,  # 0-100
    "cohesion_level": "good"  # poor/fair/good/excellent
  }
  ```

**Tarea 1.4.3**: Integrar métricas
- **Archivo**: `apkg/model/model_builder.py`
- **Estimación**: 3 horas
- **Descripción**: Añadir métricas a cada clase

**Tarea 1.4.4**: Tests
- **Archivo**: `tests/unit/test_coupling_cohesion.py` (NUEVO)
- **Estimación**: 3 horas

#### Criterios de Validación
- ✅ Acoplamiento calculado correctamente
- ✅ Cohesión detecta clases con responsabilidades múltiples
- ✅ Métricas alineadas con SonarQube/JDepend

#### Entregables
- `CouplingAnalyzer` + `CohesionAnalyzer`
- Modelo con métricas de calidad
- Tests unitarios
- Documentación de métricas

---

### 📦 Entregables de Prioridad 1

1. **Código**:
   - `apkg/complexity/method_complexity_analyzer.py`
   - `apkg/analyzer/call_graph_extractor.py`
   - `apkg/analyzer/call_graph_builder.py`
   - `apkg/analyzer/graph_analyzer.py`
   - `apkg/analyzer/architecture_validator.py`
   - `apkg/analyzer/coupling_analyzer.py`
   - `apkg/analyzer/cohesion_analyzer.py`

2. **Modelo actualizado**:
   ```json
   {
     "entities": {
       "controllers": [{
         "methods": [{
           "complexity": 7,
           "cognitive_complexity": 5,
           "calls": [...],
           "risk_level": "high"
         }],
         "coupling": {...},
         "cohesion": {...}
       }]
     },
     "call_graph": {...},
     "graph_analysis": {
       "cycles": [...],
       "hotspots": [...],
       "violations": [...]
     }
   }
   ```

3. **Tests**: 50+ tests unitarios

4. **Documentación**:
   - `docs/COMPLEXITY_METRICS.md`
   - `docs/CALL_GRAPH.md`
   - `docs/GRAPH_ANALYSIS.md`

---

## 🔍 PRIORIDAD 2 — INSIGHT ENGINE
**Duración**: 2 semanas  
**Esfuerzo**: 40-50 horas  
**Estado**: ⚪ Pendiente  
**Dependencias**: Requiere Prioridad 1 completada

### Objetivo Principal
Generar insights automáticos, detectar smells, crear scoring arquitectónico y proveer recomendaciones accionables.

---

### 2.1 Detector de Smells
**Duración**: 4-5 días  
**Esfuerzo**: 16-20 horas

#### Objetivos
- Detectar code smells arquitectónicos
- Clasificar por severidad
- Generar recomendaciones específicas

#### Tareas

**Tarea 2.1.1**: Implementar `SmellDetector` base
- **Archivo**: `apkg/smells/smell_detector.py` (NUEVO)
- **Estimación**: 4 horas
- **Descripción**: Clase base abstracta para detectores
- **Estructura**:
  ```python
  class SmellDetector(ABC):
      @abstractmethod
      def detect(self, model: dict) -> list[Smell]:
          pass
      
      def severity(self) -> str:
          pass
  ```

**Tarea 2.1.2**: Implementar detectores específicos
- **Archivo**: `apkg/smells/detectors/` (NUEVO directorio)
- **Estimación**: 12 horas
- **Detectores**:

  1. **GodClassDetector** (god_class_detector.py)
     - Clase con >500 líneas
     - Clase con >20 métodos
     - Clase con >15 dependencias
     - Severidad: HIGH

  2. **FatControllerDetector** (fat_controller_detector.py)
     - Controller con lógica de negocio (>50 líneas por método)
     - Controller con acceso directo a Repository
     - Controller con manejo de excepciones complejas
     - Severidad: HIGH

  3. **CyclicDependencyDetector** (cyclic_dependency_detector.py)
     - Usa resultado de GraphAnalyzer
     - Detecta ciclos en call graph
     - Severidad: CRITICAL

  4. **FeatureEnvyDetector** (feature_envy_detector.py)
     - Método que usa más campos de otra clase que de la propia
     - Severidad: MEDIUM

  5. **LowCohesionDetector** (low_cohesion_detector.py)
     - LCOM4 > 3
     - Cohesion score < 40
     - Severidad: MEDIUM

  6. **HighCouplingDetector** (high_coupling_detector.py)
     - Efferent coupling > 10
     - Instability > 0.8
     - Severidad: MEDIUM

  7. **LayerViolationDetector** (layer_violation_detector.py)
     - Controller -> Repository directo
     - Repository -> Service
     - Severidad: CRITICAL

  8. **LongMethodDetector** (long_method_detector.py)
     - Método > 50 líneas
     - Complejidad > 10
     - Severidad: LOW

  9. **DeadCodeDetector** (dead_code_detector.py)
     - Métodos privados nunca llamados
     - Severidad: LOW

**Tarea 2.1.3**: Implementar `SmellEngine`
- **Archivo**: `apkg/smells/smell_engine.py` (NUEVO)
- **Estimación**: 3 horas
- **Descripción**: 
  - Ejecutar todos los detectores
  - Consolidar resultados
  - Clasificar por severidad
- **Output**:
  ```python
  {
    "smells": [
      {
        "type": "god_class",
        "entity": "PaymentService",
        "description": "Clase con 45 métodos y 780 líneas",
        "severity": "high",
        "recommendation": "Dividir en PaymentProcessor, PaymentValidator, PaymentNotifier",
        "affected_lines": [1, 780],
        "metrics": {
          "lines": 780,
          "methods": 45,
          "dependencies": 18
        }
      }
    ],
    "summary": {
      "critical": 2,
      "high": 8,
      "medium": 15,
      "low": 23
    }
  }
  ```

**Tarea 2.1.4**: Integrar en pipeline
- **Archivo**: `apkg/analyzer/analyzer.py`
- **Estimación**: 2 horas
- **Descripción**: Ejecutar SmellEngine en enrichment

**Tarea 2.1.5**: Tests
- **Archivo**: `tests/unit/test_smells/` (NUEVO)
- **Estimación**: 5 horas
- **Descripción**: Test por cada detector

#### Criterios de Validación
- ✅ Detecta correctamente god classes en spring-rest-full
- ✅ Identifica controllers con lógica de negocio
- ✅ Detecta ciclos en dependencias
- ✅ Severidades asignadas correctamente

#### Entregables
- 9 detectores de smells
- `SmellEngine` orquestador
- Modelo con sección "smells"
- 30+ tests

---

### 2.2 Sistema de Scoring Arquitectónico
**Duración**: 3-4 días  
**Esfuerzo**: 12-16 horas

#### Objetivos
- Calcular score global de arquitectura (0-100)
- Subscores por dimensión
- Tendencia histórica (si existe baseline)

#### Tareas

**Tarea 2.2.1**: Implementar `ArchitectureScorer`
- **Archivo**: `apkg/scoring/architecture_scorer.py` (NUEVO)
- **Estimación**: 8 horas
- **Descripción**: Calcular score en 5 dimensiones:

  1. **Maintainability** (20%)
     - Complejidad ciclomática promedio
     - Métodos > 50 líneas
     - Clases > 500 líneas
     - Formula: `100 - (complexity_penalty + long_methods_penalty + god_classes_penalty)`

  2. **Coupling** (25%)
     - Acoplamiento promedio
     - Inestabilidad promedio
     - Dependencias circulares
     - Formula: `100 - (avg_coupling * 5 + cycles_count * 10)`

  3. **Modularity** (20%)
     - Cohesión promedio
     - Separación en capas
     - Clustering coefficient
     - Formula: `(avg_cohesion + layer_separation * 100) / 2`

  4. **Complexity** (20%)
     - Complejidad total del sistema
     - Hotspots críticos
     - Profundidad del grafo
     - Formula: `100 - (avg_complexity * 3 + hotspots_penalty)`

  5. **Layering** (15%)
     - Violaciones de arquitectura
     - Capas bien definidas
     - Dependencias unidireccionales
     - Formula: `100 - (violations_count * 10)`

- **Output**:
  ```python
  {
    "architecture_score": 78,
    "grade": "B",  # S/A/B/C/D/F
    "subscores": {
      "maintainability": 82,
      "coupling": 75,
      "modularity": 80,
      "complexity": 73,
      "layering": 85
    },
    "penalties": {
      "god_classes": -5,
      "cyclic_deps": -8,
      "layer_violations": -4,
      "high_complexity": -5
    },
    "trend": "+3"  # si existe baseline
  }
  ```

**Tarea 2.2.2**: Integrar en modelo
- **Archivo**: `apkg/model/model_builder.py`
- **Estimación**: 2 horas
- **Descripción**: Añadir sección "architecture_score"

**Tarea 2.2.3**: Visualización en dashboard
- **Archivo**: `dashboard-ui/src/components/ArchitectureScoreCard.jsx` (NUEVO)
- **Estimación**: 4 horas
- **Descripción**: 
  - Score circular grande (like hero section)
  - Subscores en barras radiales
  - Color según grade (S=gold, A=green, B=blue, C=yellow, D=orange, F=red)

**Tarea 2.2.4**: Tests
- **Archivo**: `tests/unit/test_architecture_scorer.py` (NUEVO)
- **Estimación**: 3 horas

#### Criterios de Validación
- ✅ Score entre 0-100
- ✅ Subscores suman lógicamente al score global
- ✅ Penalties aplicados correctamente
- ✅ Visualización clara en dashboard

#### Entregables
- `ArchitectureScorer`
- Modelo con scores
- Componente React de visualización
- Tests unitarios

---

### 2.3 Generador de Insights Automáticos
**Duración**: 3-4 días  
**Esfuerzo**: 12-16 horas

#### Objetivos
- Generar insights descriptivos automáticamente
- Detectar anomalías y patrones
- Priorizar por impacto

#### Tareas

**Tarea 2.3.1**: Implementar `InsightGenerator`
- **Archivo**: `apkg/insights/insight_generator.py` (NUEVO)
- **Estimación**: 10 horas
- **Descripción**: Generar insights con heurísticas:

  **Insights de concentración**:
  - "PaymentService concentra el 37% de llamadas del sistema"
  - "UserController maneja el 42% de endpoints totales"

  **Insights de violaciones**:
  - "UserController accede directamente a UserRepository (violación de capas)"
  - "Se detectan 3 dependencias circulares entre services"

  **Insights de complejidad**:
  - "El método processPayment() tiene complejidad 18 (crítica)"
  - "AuthService tiene la mayor complejidad promedio (12.4)"

  **Insights de acoplamiento**:
  - "PaymentService depende de 15 clases diferentes"
  - "Se detecta acoplamiento excesivo en módulo payments"

  **Insights de cohesión**:
  - "OrderService tiene baja cohesión (LCOM4=5), considerar dividir"

  **Insights de hotspots**:
  - "PaymentService.process() es el método más llamado del sistema"
  - "AuthService es el hub central del grafo de dependencias"

- **Priorización**:
  - CRITICAL: Ciclos, layer violations
  - HIGH: God classes, alta complejidad, hotspots críticos
  - MEDIUM: Bajo cohesión, alto acoplamiento
  - LOW: Métodos largos, código muerto

- **Output**:
  ```python
  {
    "insights": [
      {
        "category": "concentration",
        "priority": "high",
        "description": "PaymentService concentra el 37% de llamadas del sistema",
        "affected_entities": ["PaymentService"],
        "metrics": {
          "call_percentage": 37,
          "total_calls": 234,
          "service_calls": 87
        },
        "recommendation": "Considerar dividir responsabilidades en múltiples servicios especializados",
        "confidence": 0.92
      }
    ]
  }
  ```

**Tarea 2.3.2**: Integrar en modelo
- **Archivo**: `apkg/model/model_builder.py`
- **Estimación**: 2 hours
- **Descripción**: Añadir sección "insights" al JSON

**Tarea 2.3.3**: Tests
- **Archivo**: `tests/unit/test_insight_generator.py` (NUEVO)
- **Estimación**: 4 horas

#### Criterios de Validación
- ✅ Genera al menos 10+ insights por proyecto
- ✅ Priorización coherente
- ✅ Recomendaciones específicas y accionables
- ✅ Confianza > 0.8 para insights HIGH/CRITICAL

#### Entregables
- `InsightGenerator` con heurísticas
- Modelo con insights priorizados
- Tests con ejemplos reales

---

### 2.4 Recomendaciones Contextuales
**Duración**: 2-3 días  
**Esfuerzo**: 8-12 horas

#### Objetivos
- Generar recomendaciones específicas por smell/insight
- Recomendaciones contextuales (por clase, por módulo)
- Priorizar por impacto vs esfuerzo

#### Tareas

**Tarea 2.4.1**: Implementar `RecommendationEngine`
- **Archivo**: `apkg/recommendations/recommendation_engine.py` (NUEVO)
- **Estimación**: 6 horas
- **Descripción**: Mapear smells → recomendaciones:

  ```python
  RECOMMENDATIONS = {
    "god_class": [
      "Dividir en clases más pequeñas por responsabilidad",
      "Aplicar Single Responsibility Principle",
      "Extraer lógica relacionada a nuevas clases"
    ],
    "fat_controller": [
      "Mover lógica de negocio a Service layer",
      "Controller debe solo manejar HTTP (request/response)",
      "Delegar validaciones a validators"
    ],
    "cyclic_dependency": [
      "Introducir interfaz para romper el ciclo",
      "Refactorizar para dependencia unidireccional",
      "Considerar patrón Mediator o Event-driven"
    ],
    "layer_violation": [
      "Controller no debe acceder directamente a Repository",
      "Introducir Service layer intermedia",
      "Respetar arquitectura en capas"
    ]
  }
  ```

- **Estimación de impacto/esfuerzo**:
  ```python
  {
    "recommendation": "Dividir PaymentService en 3 servicios",
    "impact": "high",  # mejora significativa
    "effort": "medium",  # ~2-3 días
    "priority_score": 8.5  # impact/effort ratio
  }
  ```

**Tarea 2.4.2**: Integrar en smells e insights
- **Archivo**: Actualizar `SmellEngine` e `InsightGenerator`
- **Estimación**: 2 horas
- **Descripción**: Adjuntar recomendaciones a cada smell/insight

**Tarea 2.4.3**: Tests
- **Archivo**: `tests/unit/test_recommendations.py` (NUEVO)
- **Estimación**: 2 horas

#### Criterios de Validación
- ✅ Recomendaciones específicas y accionables
- ✅ Estimaciones de impacto coherentes
- ✅ Priorización útil

#### Entregables
- `RecommendationEngine`
- Smells/insights con recomendaciones
- Tests

---

### 📦 Entregables de Prioridad 2

1. **Código**:
   - `apkg/smells/` (9 detectores + engine)
   - `apkg/scoring/architecture_scorer.py`
   - `apkg/insights/insight_generator.py`
   - `apkg/recommendations/recommendation_engine.py`

2. **Modelo actualizado**:
   ```json
   {
     "architecture_score": {
       "total": 78,
       "grade": "B",
       "subscores": {...}
     },
     "smells": [...],
     "insights": [...],
     "recommendations": [...]
   }
   ```

3. **Dashboard**:
   - `ArchitectureScoreCard.jsx`
   - `SmellsPanel.jsx`
   - `InsightsPanel.jsx`

4. **Tests**: 40+ tests

5. **Documentación**:
   - `docs/SMELLS.md`
   - `docs/SCORING.md`
   - `docs/INSIGHTS.md`

---

## 📄 PRIORIDAD 3 — PDF ENHANCEMENT
**Duración**: 1-2 semanas  
**Esfuerzo**: 30-40 horas  
**Estado**: ⚪ Pendiente  
**Dependencias**: Requiere Prioridad 2 completada

### Objetivo Principal
Transformar PDFs de "exports técnicos" a "auditorías arquitectónicas profesionales" con narrativa rica, insights y recomendaciones.

---

### 3.1 Generación de Descripciones Automáticas
**Duración**: 3-4 días  
**Esfuerzo**: 12-16 horas

#### Objetivos
- Generar descripciones automáticas para clases
- Generar descripciones para métodos
- Narrativa basada en heurísticas (no LLM aún)

#### Tareas

**Tarea 3.1.1**: Implementar `DescriptionGenerator`
- **Archivo**: `apkg/documentation/description_generator.py` (NUEVO)
- **Estimación**: 10 horas
- **Descripción**: Generar descripciones con templates + heurísticas:

  **Para clases**:
  ```python
  # Controller
  "UserController es el controlador REST encargado de gestionar {endpoints_count} 
  endpoints relacionados con {domain}. Coordina con {services_list} y expone 
  operaciones de {operations}."
  
  # Service
  "UserService es el servicio principal de {domain}. Responsable de {responsibilities}.
  Coordina con {dependencies_count} dependencias incluyendo {top_deps}."
  
  # Repository
  "UserRepository es el repositorio de acceso a datos para la entidad {entity}.
  Extiende {parent} y define {custom_methods_count} métodos personalizados."
  ```

  **Para métodos**:
  ```python
  # CRUD operations
  "createUser() registra un nuevo usuario en el sistema. Valida duplicados mediante
  {validation_method}, persiste la información usando {repository} y notifica mediante
  {notification_service}."
  
  # Query operations
  "findByEmail() busca un usuario por su dirección de correo electrónico. Utiliza
  {repository_method} para la consulta."
  ```

  **Heurísticas**:
  - Analizar nombre del método (create/update/delete/find/get)
  - Analizar dependencias usadas en el método
  - Analizar parámetros y tipo de retorno
  - Analizar llamadas internas (call graph)

**Tarea 3.1.2**: Actualizar modelo
- **Archivo**: `apkg/model/model_builder.py`
- **Estimación**: 2 horas
- **Descripción**: Añadir campo "description" a clases y métodos

**Tarea 3.1.3**: Tests
- **Archivo**: `tests/unit/test_description_generator.py` (NUEVO)
- **Estimación**: 4 horas

#### Criterios de Validación
- ✅ Descripciones coherentes y legibles
- ✅ Mención de dependencias y responsabilidades
- ✅ Contexto suficiente para entender la clase/método

#### Entregables
- `DescriptionGenerator`
- Modelo con descripciones
- Tests unitarios

---

### 3.2 Executive Summary Enriquecido
**Duración**: 2-3 días  
**Esfuerzo**: 8-12 horas

#### Objetivos
- Mejorar portada y executive summary de PDFs
- Incluir score, smells, insights, recomendaciones top

#### Tareas

**Tarea 3.2.1**: Actualizar `PDFAuditReportExporter`
- **Archivo**: `apkg/exporters/pdf_audit_report_exporter.py`
- **Estimación**: 6 horas
- **Descripción**: Nueva estructura executive summary:

  **Portada**:
  - Logo APKG
  - Título: "Auditoría Arquitectónica"
  - Proyecto
  - Fecha
  - Score con badge visual

  **Executive Summary** (2 páginas):
  1. **Overview**:
     - Stack detectado (Java X, Spring Boot X, Maven/Gradle)
     - Tamaño del proyecto (clases, métodos, líneas)
     - Architecture Score: XX/100 (Grade: B)

  2. **Health Snapshot**:
     - Tabla con subscores:
       | Dimensión | Score | Estado |
       |-----------|-------|--------|
       | Maintainability | 82 | ✅ Bueno |
       | Coupling | 75 | ⚠️ Atención |
       | Modularity | 80 | ✅ Bueno |
       | Complexity | 73 | ⚠️ Atención |
       | Layering | 85 | ✅ Bueno |

  3. **Riesgos Críticos** (top 5):
     - Dependencias circulares detectadas
     - Violaciones de arquitectura en capas
     - Clases con complejidad crítica
     - God classes identificadas

  4. **Insights Prioritarios** (top 5):
     - PaymentService concentra 37% de llamadas
     - UserController accede directamente a Repository
     - ...

  5. **Recomendaciones Principales** (top 3):
     - Dividir PaymentService (impacto: HIGH, esfuerzo: MEDIUM)
     - Introducir Service layer en autenticación
     - Resolver dependencias circulares en payments

**Tarea 3.2.2**: Actualizar `PDFTechnicalReportExporter`
- **Archivo**: `apkg/exporters/pdf_technical_report_exporter.py`
- **Estimación**: 4 horas
- **Descripción**: Añadir secciones similares pero más técnicas

**Tarea 3.2.3**: Tests
- **Archivo**: `tests/unit/test_pdf_exporters_enhanced.py` (NUEVO)
- **Estimación**: 2 horas

#### Criterios de Validación
- ✅ Executive summary en 2 páginas
- ✅ Información accionable y clara
- ✅ Visual profesional

#### Entregables
- PDFs actualizados con executive summary rico
- Tests

---

### 3.3 Secciones de Detalle por Clase
**Duración**: 3-4 días  
**Esfuerzo**: 12-16 horas

#### Objetivos
- Sección detallada por cada clase importante
- Descripción, responsabilidades, métodos, riesgos, recomendaciones

#### Tareas

**Tarea 3.3.1**: Implementar template de clase
- **Archivo**: Actualizar exporters PDF
- **Estimación**: 8 horas
- **Descripción**: Template por clase:

  ```markdown
  ## UserController
  
  **Tipo**: Controller  
  **Paquete**: com.example.auth  
  **Líneas**: 245  
  **Complejidad**: Media (avg: 6.8)  
  
  ### Descripción
  UserController es el controlador REST encargado de gestionar 8 endpoints 
  relacionados con autenticación y usuarios. Coordina con UserService y 
  AuthService y expone operaciones de registro, login, actualización de perfil.
  
  ### Responsabilidades
  - Validación de requests HTTP
  - Orquestación de autenticación
  - Gestión de sesiones y tokens
  
  ### Dependencias (5)
  - UserService (inyectado)
  - AuthService (inyectado)
  - JwtTokenProvider (inyectado)
  - EmailService (inyectado)
  - UserRepository ⚠️ (acceso directo - violación)
  
  ### Endpoints (8)
  | Método | Path | Operación |
  |--------|------|-----------|
  | POST | /api/auth/register | Registro de usuario |
  | POST | /api/auth/login | Autenticación |
  | GET | /api/users/{id} | Obtener usuario |
  | PUT | /api/users/{id} | Actualizar usuario |
  | DELETE | /api/users/{id} | Eliminar usuario |
  
  ### Métodos Principales
  
  #### register(UserDTO userDto)
  **Complejidad**: 8 (media)  
  **Descripción**: Registra un nuevo usuario en el sistema. Valida duplicados 
  mediante UserService.existsByEmail(), persiste la información usando UserRepository 
  y notifica mediante EmailService.sendWelcome().
  
  **Dependencias utilizadas**:
  - UserService.existsByEmail()
  - UserRepository.save() ⚠️ (debería estar en Service)
  - EmailService.sendWelcome()
  
  **Riesgos**: Lógica de validación en Controller, acceso directo a Repository
  
  #### login(LoginRequest request)
  **Complejidad**: 12 (alta) ⚠️  
  **Descripción**: Autentica un usuario y genera token JWT...
  
  ### Métricas de Calidad
  - **Acoplamiento**: Efferent = 5, Afferent = 8
  - **Cohesión**: LCOM4 = 2, Score = 72 (bueno)
  - **Inestabilidad**: 0.38 (estable)
  
  ### Smells Detectados (2)
  1. **Fat Controller** (HIGH): Contiene lógica de validación que debería estar 
     en Service layer
  2. **Layer Violation** (CRITICAL): Accede directamente a UserRepository
  
  ### Recomendaciones
  1. **Mover validaciones a UserService** (impacto: MEDIUM, esfuerzo: LOW)
     - Extraer lógica de validación de duplicados
     - Crear UserValidator
  
  2. **Eliminar acceso directo a Repository** (impacto: HIGH, esfuerzo: LOW)
     - Todas las operaciones de persistencia deben ir vía UserService
     - Respetar arquitectura en capas
  ```

**Tarea 3.3.2**: Filtrar clases importantes
- **Estimación**: 2 horas
- **Descripción**: No incluir TODAS las clases (saturación), solo:
  - Controllers (todos)
  - Services principales (top 10 por centralidad)
  - Repositories principales
  - Clases con smells CRITICAL/HIGH
  - Hotspots identificados

**Tarea 3.3.3**: Tests
- **Estimación**: 2 horas

#### Criterios de Validación
- ✅ Secciones legibles y bien estructuradas
- ✅ Información técnica + recomendaciones
- ✅ PDFs < 100 páginas (evitar saturación)

#### Entregables
- Templates de clase implementados
- PDFs con secciones de detalle

---

### 3.4 Análisis de Flows entre Capas
**Duración**: 2-3 días  
**Esfuerzo**: 8-12 horas

#### Objetivos
- Documentar flows típicos (Controller → Service → Repository)
- Incluir diagramas de secuencia
- Identificar flows problemáticos

#### Tareas

**Tarea 3.4.1**: Implementar `FlowAnalyzer`
- **Archivo**: `apkg/analyzer/flow_analyzer.py` (NUEVO)
- **Estimación**: 6 horas
- **Descripción**: 
  - Identificar flows completos desde endpoint hasta persistencia
  - Usar call graph para reconstruir secuencia
  - Detectar flows anómalos (saltos de capa, ciclos)

  **Output**:
  ```python
  {
    "flows": [
      {
        "entry_point": "UserController.register",
        "endpoint": "POST /api/auth/register",
        "sequence": [
          "UserController.register",
          "UserService.existsByEmail",
          "UserRepository.findByEmail",
          "UserService.createUser",
          "UserRepository.save",
          "EmailService.sendWelcome"
        ],
        "layers": ["controller", "service", "repository", "service"],
        "violations": [],
        "complexity": "medium"
      },
      {
        "entry_point": "OrderController.checkout",
        "endpoint": "POST /api/orders/checkout",
        "sequence": [
          "OrderController.checkout",
          "OrderRepository.save",  # ⚠️ Salto de capa
          "PaymentService.process",
          "EmailService.sendReceipt"
        ],
        "layers": ["controller", "repository", "service"],
        "violations": ["layer_skip"],
        "complexity": "high"
      }
    ]
  }
  ```

**Tarea 3.4.2**: Generar diagramas de secuencia
- **Estimación**: 4 horas
- **Descripción**: 
  - Generar Mermaid sequence diagrams para flows principales
  - Incluir en PDF

  ```mermaid
  sequenceDiagram
      Client->>UserController: POST /api/auth/register
      UserController->>UserService: existsByEmail()
      UserService->>UserRepository: findByEmail()
      UserRepository-->>UserService: Optional<User>
      UserController->>UserService: createUser()
      UserService->>UserRepository: save()
      UserRepository-->>UserService: User
      UserService->>EmailService: sendWelcome()
      UserController-->>Client: 201 Created
  ```

**Tarea 3.4.3**: Añadir a PDFs
- **Estimación**: 2 horas
- **Descripción**: Sección "Flows Principales" con:
  - Top 5 flows más importantes
  - Diagramas de secuencia
  - Análisis de violaciones

#### Criterios de Validación
- ✅ Flows reconstruidos correctamente desde call graph
- ✅ Diagramas de secuencia legibles
- ✅ Violaciones identificadas

#### Entregables
- `FlowAnalyzer`
- Diagramas de secuencia en PDFs
- Tests

---

### 📦 Entregables de Prioridad 3

1. **Código**:
   - `apkg/documentation/description_generator.py`
   - `apkg/analyzer/flow_analyzer.py`
   - Exporters PDF actualizados

2. **PDFs mejorados**:
   - AUDIT_REPORT.pdf con:
     - Executive summary rico
     - Riesgos y recomendaciones
     - Insights priorizados
   - TECHNICAL_REPORT.pdf con:
     - Secciones detalladas por clase
     - Análisis de métodos
     - Flows entre capas
     - Diagramas de secuencia

3. **Tests**: 20+ tests

4. **Documentación**:
   - `docs/PDF_STRUCTURE.md`

---

## 📊 PRIORIDAD 4 — DASHBOARD ENHANCEMENT
**Duración**: 1 semana  
**Esfuerzo**: 25-30 horas  
**Estado**: ⚪ Pendiente  
**Dependencias**: Requiere Prioridad 2 completada

### Objetivo Principal
Mejorar dashboard con panel de risks & smells, architecture score visual, focus mode y drill-down avanzado.

---

### 4.1 Panel de Risks & Smells
**Duración**: 2-3 días  
**Esfuerzo**: 10-12 horas

#### Objetivos
- Visualizar smells detectados
- Filtrar por severidad
- Drill-down a clase afectada

#### Tareas

**Tarea 4.1.1**: Implementar `RisksSection.jsx`
- **Archivo**: `dashboard-ui/src/components/RisksSection.jsx` (NUEVO)
- **Estimación**: 6 horas
- **Descripción**:
  - **Summary cards**: Critical, High, Medium, Low counts
  - **Tabla de smells** con:
    - Tipo de smell
    - Entidad afectada
    - Severidad (badge con color)
    - Recomendación
    - Link a detalle
  - **Filtros**: Por severidad, por tipo
  - **Gráfico**: Distribución de smells por tipo (PieChart)

**Tarea 4.1.2**: Actualizar `App.jsx`
- **Archivo**: `dashboard-ui/src/App.jsx`
- **Estimación**: 1 hora
- **Descripción**: Añadir sección Risks

**Tarea 4.1.3**: Actualizar `prepare-model.mjs`
- **Archivo**: `dashboard-ui/scripts/prepare-model.mjs`
- **Estimación**: 2 horas
- **Descripción**: Cargar smells desde analysis_report.json

**Tarea 4.1.4**: Tests
- **Estimación**: 3 horas

#### Criterios de Validación
- ✅ Smells mostrados correctamente
- ✅ Filtros funcionales
- ✅ Drill-down a clase

#### Entregables
- `RisksSection.jsx`
- Dashboard con panel de risks

---

### 4.2 Architecture Health Score Visual
**Duración**: 2 días  
**Esfuerzo**: 8 horas

#### Objetivos
- Visualizar score arquitectónico prominentemente
- Mostrar subscores en radial chart
- Tendencia histórica (si existe)

#### Tareas

**Tarea 4.2.1**: Mejorar `HeroSection.jsx`
- **Archivo**: `dashboard-ui/src/components/HeroSection.jsx`
- **Estimación**: 4 horas
- **Descripción**:
  - Score circular grande (como ya existe)
  - Añadir grade badge (S/A/B/C/D/F) con color
  - Subscores en mini progress bars

**Tarea 4.2.2**: Crear `ArchitectureHealthChart.jsx`
- **Archivo**: `dashboard-ui/src/components/charts/ArchitectureHealthChart.jsx` (NUEVO)
- **Estimación**: 4 horas
- **Descripción**:
  - Radial bar chart con 5 dimensiones (Recharts RadarChart)
  - Colores según nivel
  - Tooltip con detalles

#### Criterios de Validación
- ✅ Score visible prominentemente
- ✅ Radial chart legible
- ✅ Colores coherentes

#### Entregables
- Hero section mejorado
- `ArchitectureHealthChart.jsx`

---

### 4.3 Focus Mode
**Duración**: 2 días  
**Esfuerzo**: 8 horas

#### Objetivos
- Filtrar dashboard por bounded context / módulo
- Focus en subsistema específico

#### Tareas

**Tarea 4.3.1**: Implementar filtros de módulo
- **Archivo**: `dashboard-ui/src/components/Filters.jsx` (NUEVO)
- **Estimación**: 4 horas
- **Descripción**:
  - Detectar módulos automáticamente (paquetes principales)
  - Dropdown para seleccionar módulo
  - Aplicar filtro global

**Tarea 4.3.2**: Implementar lógica de filtrado
- **Archivo**: `dashboard-ui/src/App.jsx`
- **Estimación**: 4 horas
- **Descripción**:
  - Estado global de filtro
  - Filtrar entities, smells, insights por módulo

#### Criterios de Validación
- ✅ Filtros funcionan correctamente
- ✅ Todas las secciones respetan el filtro

#### Entregables
- Filtros de módulo
- Focus mode funcional

---

### 4.4 Drill-Down en Dependency Graph
**Duración**: 1-2 días  
**Esfuerzo**: 5-8 horas

#### Objetivos
- Click en nodo → mostrar detalle
- Highlight dependencias del nodo seleccionado
- Panel lateral con info de clase

#### Tareas

**Tarea 4.4.1**: Implementar interacciones
- **Archivo**: `dashboard-ui/src/components/DependencyGraph.jsx`
- **Estimación**: 4 horas
- **Descripción**:
  - onClick en nodos
  - Highlight aristas conectadas
  - Mostrar panel lateral

**Tarea 4.4.2**: Implementar `EntityDetailPanel.jsx`
- **Archivo**: `dashboard-ui/src/components/EntityDetailPanel.jsx` (NUEVO)
- **Estimación**: 4 horas
- **Descripción**:
  - Información de clase seleccionada
  - Métodos
  - Dependencias
  - Smells asociados

#### Criterios de Validación
- ✅ Click en nodo funciona
- ✅ Panel lateral con información útil

#### Entregables
- Grafo interactivo con drill-down
- `EntityDetailPanel.jsx`

---

### 📦 Entregables de Prioridad 4

1. **Componentes React**:
   - `RisksSection.jsx`
   - `ArchitectureHealthChart.jsx`
   - `Filters.jsx`
   - `EntityDetailPanel.jsx`

2. **Dashboard mejorado**:
   - Panel de risks & smells
   - Score visual prominente
   - Focus mode funcional
   - Grafo con drill-down

3. **Tests**: 15+ tests de componentes

---

## 📅 CRONOGRAMA CONSOLIDADO

| Fase | Duración | Semanas | Esfuerzo | Estado |
|------|----------|---------|----------|--------|
| **Prioridad 1** - Semantic Expansion | 2-3 semanas | S1-S3 | 60-80h | ⚪ Pendiente |
| **Prioridad 2** - Insight Engine | 2 semanas | S4-S5 | 40-50h | ⚪ Pendiente |
| **Prioridad 3** - PDF Enhancement | 1-2 semanas | S6-S7 | 30-40h | ⚪ Pendiente |
| **Prioridad 4** - Dashboard Enhancement | 1 semana | S8 | 25-30h | ⚪ Pendiente |
| **TOTAL** | **6-8 semanas** | | **155-200h** | |

---

## 🎯 CRITERIOS DE ÉXITO GLOBAL

### Al completar el roadmap, APKG debe:

1. **✅ Modelo Semántico Rico**:
   - Complejidad ciclomática por método
   - Call graph completo
   - Métricas de acoplamiento y cohesión
   - Análisis de grafos con NetworkX

2. **✅ Inteligencia Automática**:
   - 9+ detectores de smells
   - Architecture score 0-100
   - Insights automáticos priorizados
   - Recomendaciones accionables

3. **✅ Documentación Profesional**:
   - PDFs con narrativa clara
   - Executive summary accionable
   - Descripciones automáticas
   - Análisis de flows

4. **✅ Experiencia Visual**:
   - Dashboard con panel de risks
   - Score prominente
   - Focus mode
   - Grafo interactivo

---

## 🚀 PRÓXIMOS PASOS

**Acción inmediata**: Comenzar con **Prioridad 1 - Semantic Expansion**

**Primera tarea**: Implementar `ComplexityAnalyzer` (Tarea 1.1.1)

**Validación incremental**: Ejecutar tests después de cada tarea

**Documentación continua**: Actualizar docs/ después de cada fase

---

## 📝 NOTAS IMPORTANTES

1. **Dependencias entre prioridades**:
   - Prioridad 2 requiere Prioridad 1 completa (necesita métricas)
   - Prioridad 3 requiere Prioridad 2 completa (necesita insights)
   - Prioridad 4 requiere Prioridad 2 completa (necesita smells)

2. **Validación incremental**:
   - No avanzar a siguiente tarea sin tests pasando
   - Validar con proyectos reales (spring-rest-full)

3. **Flexibilidad**:
   - Estimaciones son aproximadas
   - Ajustar según resultados

4. **Focus**:
   - No añadir features fuera del roadmap
   - Completar prioridades antes de saltar

---

**Estado actual**: ✅ FASE 1-3 previas completadas (Dashboard base, PDFs split, Comparison, Exporters)  
**Próximo hito**: 🎯 Implementar Prioridad 1 - Semantic Expansion  
**Fecha objetivo Prioridad 1**: 15 de junio de 2026 (3 semanas)
