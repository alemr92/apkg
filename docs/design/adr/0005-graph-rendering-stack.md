# ADR-0005: stack de grafos con alcance acotado

- **Estado:** Aceptado con consolidación pendiente
- **Fecha:** 2026-11-17
- **Ámbito:** `dashboard-ui/src/components/views/`, `dashboard-ui/src/pages/ServiceDetailPage.tsx`

## Contexto

El dashboard arrastra cuatro dependencias de visualización: React Flow,
Cytoscape, Mermaid y vis-network. Cada una resuelve un problema distinto, pero
la convivencia sin reglas produce vistas inconsistentes, más peso de bundle y
dos implementaciones del mismo grafo.

## Decisión

- **React Flow** es el renderizador por defecto para vistas interactivas nuevas:
  topología, servicios y tarjetas de topología. Aporta controles, `fitView`,
  accesibilidad por teclado y un modelo de nodos/aristas explícito.
- **Cytoscape** se mantiene acotado al vecindario de un servicio en
  `ServiceDetailPage`, donde el layout `preset` y el cálculo de vecinos ya están
  resueltos.
- **Mermaid** se usa para diagramas exportables y texto Mermaid, no para
  interacción.
- **vis-network** queda restringido a los componentes legacy
  (`DependencyGraph`, `EnhancedDependencyGraph`) que solo usa
  `LegacyDashboard`. No se añaden usos nuevos y se eliminará con F3-4.

La consolidación total (retirar vis-network y evaluar si Cytoscape sigue
aportando valor) es un trabajo posterior; este ADR fija la dirección para que
la deuda no crezca mientras tanto.

## Consecuencias

- Las vistas nuevas comparten interacción, estilos y accesibilidad.
- El bundle sigue incluyendo vis-network hasta retirar el dashboard legacy.
- Cualquier grafo nuevo debe justificar por qué React Flow no basta.
- La carga diferida de Mermaid/Cytoscape se mantiene para no penalizar el
  arranque.

## Alternativas descartadas

- **Unificar todo en Cytoscape:** potente, pero su modelo imperativo encaja peor
  con React y obliga a reescribir vistas ya accesibles.
- **Unificar todo en React Flow:** deseable a largo plazo, pero el vecindario de
  servicio y los diagramas Mermaid tienen requisitos distintos.
- **Mantener los cuatro sin reglas:** es el estado que produjo duplicación y
  peso innecesario.
