# 07 · Arquitectura

**Commit:** `fd17b77` — `feat(architecture): redesign system, topology and C4 views`
**Vistas:** Arquitectura, Vistas C4, Topología, Servicios, Aplicaciones, Infraestructura
**Soporte:** `MermaidRenderer`, overrides de ReactFlow en `styles.css`

## 1. Arquitectura del sistema

- Capas reales: Presentación (6), Aplicación (9), Dominio (8), Infraestructura (4).
- Puntuación por dimensión: capas 0, acoplamiento 43, modularidad 91, cohesión 91, mantenibilidad 96, complejidad 100.
- Violaciones de capas: **62 saltos reales**.
- Tabs: Capas, Módulos, Dependencias, Hotspots.
- Grafo real: 34 nodos, 9 aristas, 0 ciclos.
- Sin scores redondeados de forma engañosa: se conserva el valor real y se redondea solo la presentación.

## 2. Vistas C4

- 7 vistas disponibles: Panorama, Sistema, Contenedores, Componentes, Dependencias, Contexto, Flujos.
- Mermaid con tema `base` y `themeVariables` oscuro/claro; el canvas ya no es claro sobre fondo oscuro.
- Exportación real a SVG/PNG.
- Zoom, ajuste y arrastre.
- Texto generado por la API localizado en cliente:
  - `Unknown` → nombre real del proyecto.
  - Etiquetas de capa en inglés → español.
- Estado vacío si el modelo no contiene la vista.

## 3. Topología

- Malla construida desde entidades y relaciones reales.
- 27 nodos y 6 relaciones en el proyecto de referencia.
- Tabs: Sistema, Capas, Componentes.
- Controles de ReactFlow tematizados (zoom, ajuste) con fondo oscuro y foco visible.
- Drawer de nodo con descripción, LOC, métodos y dependencias.
- Sin halos, bevels ni `animate-pulse`.

## 4. Servicios y componentes

- 27 componentes reales.
- Vistas: rejilla, tabla y grafo.
- Cada tarjeta muestra métodos, dependencias y LOC.
- LOC desde `source_span`; consistente con Clases y Topología.
- Riesgo derivado de hallazgos reales por entidad.
- Tipos traducidos: Controlador, Servicio, Repositorio, DTO.
- Drawer con resumen, endpoints, dependencias y detalle.

## 5. Aplicaciones y subsistemas

- 4 capas reales: Controladores (6 entidades, 24 endpoints), Servicios (9), Repositorios (4), DTOs (8).
- KPIs: capas, clases, endpoints y hallazgos.
- Expansión por capa con entidades reales.
- Sin “quality score” inventado por módulo.

## 6. Infraestructura

- Inventario derivado del código: Java, Spring Ecosystem, Spring Cache, Spring Data Redis, Spring Framework, Spring Security.
- Patrones: DTO Pattern, Layered Architecture.
- Aviso explícito: APKG no recopila telemetría de ejecución; no informa CPU, memoria, latencia ni estado de clúster.
- Sin gráficos de carga ni métricas de runtime falsas.

## 7. Evidencia

- `docs/design/evidence/sections/architecture.png`
- `docs/design/evidence/sections/architecture-explorer.png`
- `docs/design/evidence/sections/topology.png`
- `docs/design/evidence/sections/services.png`
- `docs/design/evidence/sections/applications.png`
- `docs/design/evidence/sections/infrastructure.png`

Validación: 0 px de overflow horizontal y 0 errores de consola en todas las vistas.
