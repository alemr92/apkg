# ADR-0002: persistencia local primero con SQLite

- **Estado:** Aceptado
- **Fecha:** 2026-11-17
- **Ámbito:** `apkg/workspace/database.py`, `apkg/workspace/manager.py`

## Contexto

APKG analiza repositorios en la máquina del usuario. El producto debe funcionar
sin servicios externos, sin cuenta y sin enviar código fuente a terceros. A la
vez, algunos equipos quieren centralizar proyectos, snapshots e historial en un
PostgreSQL compartido.

## Decisión

La base de datos por defecto es **SQLite** en `~/.apkg/projects.db` (o bajo
`APKG_HOME`). El acceso pasa por una abstracción única en
`apkg/workspace/database.py`:

- `DATABASE_URL` que empieza por `postgresql` activa el backend PostgreSQL;
- en cualquier otro caso se usa SQLite con `PRAGMA journal_mode=WAL` y
  `PRAGMA foreign_keys=ON`;
- el esquema y las migraciones son compartidos (`SCHEMA_VERSION`), y las
  migraciones se ejecutan al inicializar.

Los modelos de análisis y los artefactos viven en el workspace del proyecto
(`~/.apkg/workspaces/<id>/`), no como blobs en la base de datos. La base guarda
metadatos, snapshots resumidos e historial.

## Consecuencias

- Un usuario puede analizar, comparar y exportar sin instalar nada más.
- El archivo `.db` es fácil de respaldar, mover o borrar.
- PostgreSQL es opcional y no cambia las rutas ni el contrato de la API.
- Las consultas deben escribir SQL compatible con ambos motores; no se usan
  características exclusivas de uno sin una rama explícita.
- Los permisos del archivo SQLite se restringen tras crearlo.

## Alternativas descartadas

- **Solo PostgreSQL:** contradice el uso local y añade un servicio obligatorio.
- **Solo archivos JSON:** simple, pero sin índices, transacciones ni consultas
  de historial; el crecimiento de snapshots lo vuelve frágil.
- **Base de datos embebida distinta de SQLite:** añade dependencias nativas y
  no mejora el caso de uso principal.
