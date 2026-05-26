# 🎯 APKG Improvement Roadmap
**Fecha de inicio:** 26 de mayo de 2026  
**Basado en:** Revisión completa de Dashboard, PDF y arquitectura

---

## 📊 ESTADO ACTUAL

### ✅ Lo que ya funciona bien
- ✅ Separación de capas (parser → analyzer → model → exporters → dashboard)
- ✅ Modelo intermedio JSON
- ✅ Dashboard inicial funcional
- ✅ Exportadores desacoplados
- ✅ Generación HTML/PDF
- ✅ Métricas básicas
- ✅ Análisis de endpoints
- ✅ Clasificación de entidades (controllers/services/repositories/dtos)
- ✅ Sistema de confianza
- ✅ Comparación de baselines
- ✅ Detección de ciclos
- ✅ Bounded contexts

### 🔴 Gaps principales identificados
- ❌ Modelo de dominio limitado (falta información semántica)
- ❌ Dashboard sin identidad visual fuerte
- ❌ PDF tipo "export" vs "auditoría profesional"
- ❌ Grafos pasivos (no interactivos suficiente)
- ❌ Falta análisis profundo de métodos
- ❌ No hay insights automáticos
- ❌ No hay scoring arquitectónico
- ❌ Falta graph engine robusto

---

## 🎯 ROADMAP DE MEJORAS

### **FASE 1: VISUAL STABILIZATION** ⚡ [MUY URGENTE]
**Duración estimada:** 2-3 semanas  
**Objetivo:** Convertir APKG en una experiencia visual coherente

#### 1.1 Design System APKG
- [ ] Crear `apkg/ui/design_system.py`
- [ ] Definir paleta de colores consistente
- [ ] Definir tipografía y spacing
- [ ] Crear componentes reutilizables:
  - [ ] KPI cards
  - [ ] Architecture cards
  - [ ] Risk badges
  - [ ] Method panels
  - [ ] Entity summaries
  - [ ] Insight cards
  - [ ] Graph panels

#### 1.2 Dashboard Layout Moderno
- [ ] Rehacer estructura con sidebar fijo
- [ ] Añadir top navigation bar
- [ ] Panel de detalle lateral
- [ ] Dark mode consistente
- [ ] Navegación drill-down

#### 1.3 Mejora de Grafos
- [ ] Integrar vis-network completamente
- [ ] Zoom y pan
- [ ] Highlighting de dependencias
- [ ] Click en nodo → panel de detalle
- [ ] Clustering visual
- [ ] Focus mode por capa/módulo

#### 1.4 Hero Section y KPIs
- [ ] Hero con score arquitectónico
- [ ] Stack detectado
- [ ] Métricas de complejidad
- [ ] Cobertura de análisis

---

### **FASE 2: SEMANTIC EXPANSION** 🧠
**Duración estimada:** 3-4 semanas  
**Objetivo:** Enriquecer el modelo con información semántica profunda

#### 2.1 Modelo de Métodos Enriquecido
- [ ] Añadir complejidad ciclomática
- [ ] Extraer llamadas a otros métodos
- [ ] Detectar side effects
- [ ] Parámetros y tipos de retorno
- [ ] Excepciones lanzadas
- [ ] Líneas de inicio/fin
- [ ] Acceso a repositorios

#### 2.2 Modelo de Clases Ampliado
- [ ] Extends e implements
- [ ] Campos (fields)
- [ ] Visibilidad
- [ ] Paquete completo
- [ ] Dependencias reales (imports)
- [ ] Usages (quién la usa)
- [ ] Métricas de cohesión
- [ ] Métricas de acoplamiento
- [ ] Instability score

#### 2.3 Relaciones Reales
- [ ] Imports
- [ ] Method calls
- [ ] Package dependencies
- [ ] Inheritance
- [ ] Interface implementations
- [ ] Injection dependencies

#### 2.4 Graph Engine con NetworkX
- [ ] Integrar NetworkX
- [ ] Detectar ciclos avanzados
- [ ] Calcular centralidad
- [ ] Hotspots (nodos críticos)
- [ ] Clustering de módulos
- [ ] Fan-in / Fan-out
- [ ] Dependency tracing

---

### **FASE 3: PDF PROFESSIONALIZATION** 📄
**Duración estimada:** 2 semanas  
**Objetivo:** Convertir PDF en auditoría arquitectónica profesional

#### 3.1 Estructura del PDF
- [ ] Portada profesional
- [ ] Executive Summary
  - [ ] Score global
  - [ ] Stack detectado
  - [ ] Hotspots
  - [ ] Riesgos críticos
- [ ] Mapa arquitectónico
- [ ] Bounded contexts
- [ ] Capas y relaciones

#### 3.2 Documentación por Clase
- [ ] Propósito inferido
- [ ] Responsabilidades
- [ ] Dependencias visuales
- [ ] Métodos importantes
- [ ] Riesgos detectados
- [ ] Recomendaciones

#### 3.3 Documentación por Método
- [ ] Qué hace (inferido)
- [ ] Qué dependencias usa
- [ ] Qué devuelve
- [ ] Side effects
- [ ] Complejidad
- [ ] Riesgos

#### 3.4 Visual Enterprise
- [ ] Mejorar diseño de portada
- [ ] Cards visuales para riesgos
- [ ] Diagramas más grandes y limpios
- [ ] Secciones bien diferenciadas

---

### **FASE 4: INSIGHT ENGINE** 💡
**Duración estimada:** 2-3 semanas  
**Objetivo:** Generar conclusiones automáticas

#### 4.1 Detección de Smells
- [ ] God classes
- [ ] Fat controllers
- [ ] Fat services
- [ ] Cyclic dependencies (ya existe base)
- [ ] Feature envy
- [ ] Low cohesion
- [ ] High coupling
- [ ] Repository directo desde controller

#### 4.2 Insights Automáticos
- [ ] Alta concentración de lógica
- [ ] Violaciones de capas
- [ ] Acoplamiento excesivo
- [ ] Clases inestables
- [ ] Módulos aislados
- [ ] Endpoints sin servicio

#### 4.3 Architecture Scoring
- [ ] Score global (0-100)
- [ ] Subscores:
  - [ ] Maintainability
  - [ ] Coupling
  - [ ] Modularity
  - [ ] Complexity
  - [ ] Layering

#### 4.4 Recomendaciones
- [ ] Engine de recomendaciones
- [ ] Sugerencias por clase
- [ ] Sugerencias arquitectónicas
- [ ] Priorización por impacto

---

### **FASE 5: ADVANCED FEATURES** 🚀
**Duración estimada:** 4+ semanas  
**Objetivo:** Features avanzadas

#### 5.1 Abstracción de Parsers
- [ ] BaseParser abstracto
- [ ] Registry de parsers
- [ ] Normalización universal

#### 5.2 Plugin System
- [ ] Sistema de plugins
- [ ] Spring plugin
- [ ] Maven plugin
- [ ] Swagger plugin
- [ ] Kafka plugin

#### 5.3 Focus Mode
- [ ] Filtrado por bounded context
- [ ] Filtrado por módulo
- [ ] Filtrado por capa
- [ ] Análisis parcial

#### 5.4 Multilanguage (después)
- [ ] Python parser
- [ ] TypeScript parser
- [ ] Go parser

---

## 📋 PRIORIDADES INMEDIATAS (Esta Semana)

### 🔥 Muy Urgente
1. ✅ Crear design system base
2. ✅ Enriquecer modelo de métodos
3. ✅ Añadir complejidad ciclomática
4. ✅ Mejorar extracción de dependencias
5. ✅ Integrar NetworkX para análisis de grafos
6. ✅ Crear detector de smells
7. ✅ Crear scoring arquitectónico
8. ✅ Crear generador de insights
9. ✅ Integrar enricher en pipeline

### 🟡 Urgente (Próximos pasos)
10. ⏳ Instalar dependencias y probar sistema
11. ⏳ Actualizar exportadores para mostrar nueva información
12. ⏳ Mejorar dashboard hero section
13. ⏳ Actualizar PDF con insights y scoring
14. ⏳ Añadir visualizaciones de grafos interactivos

### 🟢 Importante
11. Focus mode en dashboard
12. Panel de detalle de clases
13. Documentación por método en PDF
14. Recomendaciones automáticas

---

## 📈 MÉTRICAS DE ÉXITO

### Dashboard
- [ ] Tiene identidad visual consistente
- [ ] Hero section impactante
- [ ] Navegación drill-down fluida
- [ ] Grafos interactivos
- [ ] Panel de detalle rico

### PDF
- [ ] Parece auditoría profesional
- [ ] Tiene narrativa clara
- [ ] Explica responsabilidades
- [ ] Genera insights
- [ ] Da recomendaciones

### Modelo
- [ ] Información de métodos completa
- [ ] Relaciones reales extraídas
- [ ] Métricas de complejidad
- [ ] Dependencias precisas
- [ ] Graph engine robusto

### Análisis
- [ ] Score arquitectónico
- [ ] Detección de smells
- [ ] Insights automáticos
- [ ] Recomendaciones accionables
- [ ] Hotspots identificados

---

## 🎬 COMENZANDO IMPLEMENTACIÓN

**Inicio:** Ahora mismo  
**Primera tarea:** Enriquecer modelo de métodos con complejidad ciclomática y dependencias
