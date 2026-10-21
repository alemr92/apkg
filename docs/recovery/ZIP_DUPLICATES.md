# ANÁLISIS DE DUPLICADOS Y COLISIONES EN APKG-PROJECT (FASE 2)

**Fecha**: 2026-10-21  
**Origen de la fuente**: Directorio descargado/extraído `c:\dev\apkg-project`  
**Total de entradas**: 671  

## 1. Naturaleza de la Estructura Aplanada y Problemas Detectados

El paquete `apkg-project` presenta un volcado plano de archivos sin mantener la jerarquía de directorios original. Se identificaron tres categorías críticas de distorsión estructural:

1. **Artefactos de descarga incompleta (`.descarga`)**: 186 archivos corresponden a descargas temporales del navegador o fragmentos cacheados de bundles JavaScript.
2. **Colisiones de nombres con numeración de sufijo (`(1)`, `(2)`, etc.)**: Archivos que al descargarse en la misma carpeta fueron renombrados automáticamente por el sistema de archivos del usuario.
3. **Archivos de tamaño 0 bytes o truncados**: Entradas vacías (como `0`, `0(1)`, ... `0(14)`).

## 2. Grupos de Duplicados Identificados y Resolución

### Grupo: `0` (15 variantes)

| Archivo | Tamaño (bytes) | SHA256 (prefijo) | Decisión de Resolución |
|---|---|---|---|
| `0` | 0 | `e3b0c44298fc` | Descartar (0 bytes / artefacto corrupto) |
| `0(1)` | 0 | `e3b0c44298fc` | Descartar (0 bytes / artefacto corrupto) |
| `0(10)` | 0 | `e3b0c44298fc` | Descartar (0 bytes / artefacto corrupto) |
| `0(11)` | 0 | `e3b0c44298fc` | Descartar (0 bytes / artefacto corrupto) |
| `0(12)` | 0 | `e3b0c44298fc` | Descartar (0 bytes / artefacto corrupto) |
| `0(13)` | 0 | `e3b0c44298fc` | Descartar (0 bytes / artefacto corrupto) |
| `0(14)` | 0 | `e3b0c44298fc` | Descartar (0 bytes / artefacto corrupto) |
| `0(2)` | 0 | `e3b0c44298fc` | Descartar (0 bytes / artefacto corrupto) |
| `0(3)` | 0 | `e3b0c44298fc` | Descartar (0 bytes / artefacto corrupto) |
| `0(4)` | 0 | `e3b0c44298fc` | Descartar (0 bytes / artefacto corrupto) |
| `0(5)` | 0 | `e3b0c44298fc` | Descartar (0 bytes / artefacto corrupto) |
| `0(6)` | 0 | `e3b0c44298fc` | Descartar (0 bytes / artefacto corrupto) |
| `0(7)` | 0 | `e3b0c44298fc` | Descartar (0 bytes / artefacto corrupto) |
| `0(8)` | 0 | `e3b0c44298fc` | Descartar (0 bytes / artefacto corrupto) |
| `0(9)` | 0 | `e3b0c44298fc` | Descartar (0 bytes / artefacto corrupto) |

### Grupo: `50723964.js.descarga` (3 variantes)

| Archivo | Tamaño (bytes) | SHA256 (prefijo) | Decisión de Resolución |
|---|---|---|---|
| `50723964(1).js.descarga` | 109718 | `680aaf08af66` | Descartar (descarga temporal no finalizada) |
| `50723964(2).js.descarga` | 1845 | `334ceda6f1c0` | Descartar (descarga temporal no finalizada) |
| `50723964.js.descarga` | 1845 | `a762a228bbd7` | Descartar (descarga temporal no finalizada) |

### Grupo: `events.js.descarga` (2 variantes)

| Archivo | Tamaño (bytes) | SHA256 (prefijo) | Decisión de Resolución |
|---|---|---|---|
| `events(1).js.descarga` | 9157 | `fa0f44a84d74` | Descartar (descarga temporal no finalizada) |
| `events.js.descarga` | 40153 | `86d890f349ec` | Descartar (descarga temporal no finalizada) |

### Grupo: `js` (2 variantes)

| Archivo | Tamaño (bytes) | SHA256 (prefijo) | Decisión de Resolución |
|---|---|---|---|
| `js` | 567187 | `baeb23e9c4ab` | Versión canónica de referencia |
| `js(1)` | 450088 | `de127c54107e` | Comparar contenido con versión base y retener la más completa |

## 3. Estrategia de Asignación de Rutas Canónicas para Archivos Huérfanos

Para los archivos legítimos de código TypeScript/React y Python presentes en `apkg-project` cuya ruta original quedó aplanada:

- **Archivos Python**: Se inspecciona la cláusula `package`, `import`, y pertenencia de clases para situarlos en su módulo canónico (`apkg/architecture_views/`, `apkg/server/`, `apkg/git/`, etc.).
- **Componentes y Vistas React/TSX**: Se asignan a `dashboard-ui/src/views/` o `dashboard-ui/src/components/` respetando los imports relativos de diseño y estado (`@/state/dashboardStore`, `@/types`).
- **Archivos no resolubles de forma unívoca**: Se aíslan y documentan en `KNOWN_GAPS.md` para evitar introducir código espurio o desalineado.
