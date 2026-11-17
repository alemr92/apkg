# Architecture Decision Records

Los ADR registran decisiones que cambian la forma en que el proyecto se
mantiene, no cada detalle de implementación. Cada archivo describe el contexto,
la decisión, las consecuencias y las alternativas descartadas.

| ADR | Decisión | Estado |
| --- | --- | --- |
| [0001](0001-modern-pdf-renderer.md) | Renderizador PDF moderno por defecto con fallback ReportLab | Aceptado |
| [0002](0002-local-first-sqlite.md) | Persistencia local primero con SQLite y PostgreSQL opcional | Aceptado |
| [0003](0003-generated-api-types.md) | Tipos TypeScript generados desde OpenAPI con prueba de deriva | Aceptado |
| [0004](0004-central-i18n-dictionary.md) | Diccionario central es/en con paridad obligatoria | Aceptado |
| [0005](0005-graph-rendering-stack.md) | React Flow para vistas nuevas; Cytoscape y Mermaid con alcance acotado | Aceptado con consolidación pendiente |
| [0006](0006-worker-retry-policy.md) | Reintentos por tipo de job con backoff cancelable | Aceptado |

## Cómo añadir un ADR

1. Copia la estructura de un ADR existente.
2. Numera de forma consecutiva y usa un título corto en kebab-case.
3. Explica qué se descartó y por qué; un ADR sin alternativas no documenta una
   decisión, solo una preferencia.
4. Añade la fila a la tabla anterior en el mismo commit.
5. Si una decisión se sustituye, crea un ADR nuevo que la reemplace en lugar de
   reescribir el historial.
