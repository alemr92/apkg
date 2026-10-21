# FINAL_04_SECURITY_DEPENDENCIES.md
## Auditoría de Dependencias, Seguridad y Preparación para Producción

- **Fecha**: 2026-10-21
- **Auditor**: Arquitecto de Software Sénior & Auditor de Seguridad
- **Repositorio**: `C:\dev\apkg`
- **Ámbito**: Backend Python, Frontend React, Manifiestos, Permisos y Modelo de Amenazas

---

## 1. Manifiestos de Dependencias y Versiones

### 1.1. Backend Python
- **Manifiesto Principal**: `pyproject.toml`
- **Archivo Complementario**: `requirements.txt`
- **Entorno de Ejecución**: Python 3.12.10
- **Librerías Core Identificadas**:
  - `fastapi` & `uvicorn`: Servidor API REST asíncrono y ASGI.
  - `pydantic`: Validación de modelos y esquemas de entrada/salida.
  - `networkx` & `scipy`: Algoritmos de grafos, centralidad y clustering de comunidades.
  - `tree-sitter` & `tree-sitter-java`: Análisis sintáctico tolerante a fallos de código fuente.
  - `gitpython` & `pydriller`: Interacción con el repositorio Git local y hotspots evolutivos.
  - `reportlab`: Motor de generación de reportes PDF vectoriales.
  - `pytest` & `pytest-asyncio`: Framework de testing automatizado.

### 1.2. Frontend Web Dashboard
- **Manifiesto**: `dashboard-ui/package.json`
- **Lockfile**: `dashboard-ui/package-lock.json` (fijado y consistente)
- **Herramienta de Compilación**: Vite 5.4.10 / Vite 5.4.21
- **Framework UI**: React 18.3.1, ReactDOM 18.3.1
- **Gestión de Estado**: Zustand 4.5.5
- **Visualización de Grafos y Diagramas**: Cytoscape.js, Mermaid 11.4.1, Vis-network 10.1.0, Recharts 2.13.0
- **Estilos**: TailwindCSS 3.4.14, PostCSS, Autoprefixer

---

## 2. Auditoría de Seguridad y Gestión de Secretos

### 2.1. Escaneo de Secretos en el Repositorio
- Se ejecutó un escaneo estático automatizado sobre todos los 654 archivos de producto en el repositorio rastreados por Git.
- **Patrones evaluados**: Claves API privadas, certificados PEM/KEY, tokens de GitHub (`ghp_`), AWS (`AKIA`), OpenAI (`sk-`), credenciales en URLs.
- **Resultado**: **0 secretos detectados**.

### 2.2. Manejo de Variables de Entorno y Configuración
- El proyecto no contiene archivos `.env` comprometidos en Git (`.env` está explícitamente ignorado en `.gitignore`).
- Las configuraciones sensibles (como orígenes CORS permitidos) se leen dinámicamente mediante variables de entorno del sistema (`CORS_ORIGINS`).
- Valores por defecto seguros:
  - CORS por defecto limitado a `localhost:5173`, `localhost:3000`, `127.0.0.1:5173`, `127.0.0.1:3000`.
  - Bind por defecto del servidor local en `127.0.0.1:4200` (no expone a `0.0.0.0` sin autorización explícita).

---

## 3. Seguridad de Acceso al Sistema de Archivos y Repositorios

### 3.1. Validación de Rutas y Prevención de Path Traversal
- Al registrar un proyecto (`POST /api/projects`):
  1. Se verifica la existencia y se exige que sea un directorio (`project_path.exists()` y `project_path.is_dir()`).
  2. La ruta se normaliza y resuelve de forma absoluta (`Path(path).resolve()`), evitando manipulaciones de rutas relativas capciosas (`../../`).
- Los workspaces y artefactos generados se aíslan en el directorio del usuario:
  `~/.apkg/workspaces/{project_uuid}/`
  Cada proyecto dispone de subdirectorios estancos para `cache/`, `history/` y `exports/`.
- No se ejecutan comandos de shell arbitrarios con entrada de usuario no saneada. Las invocaciones a Git se canalizan a través de `GitPython` y APIs de alto nivel.

### 3.2. Degradación y Dependencias Opcionales
- Herramientas externas opcionales (como `pydriller`, `semgrep`, o servidores de `SonarQube`):
  - El sistema detecta su presencia o ausencia con banderas `HAS_PYDRILLER`, `HAS_NETWORKX`, etc.
  - Cuando una herramienta no está instalada, el sistema no aborta ni corrompe el análisis: devuelve un error informativo o continúa con los analizadores nativos disponibles.

---

## 4. Estado de Licencias y Compatibilidad

- **Licencia del Proyecto**: MIT License (registrada en `LICENSE` en raíz).
- **Dependencias Python**: Licencias permisivas (MIT, BSD, Apache 2.0).
- **Dependencias Frontend**: Licencias permisivas (MIT, Apache 2.0).
- No se identifican librerías con licencias copyleft estrictas (como GPLv3) en las dependencias distribuidas del producto.

---

## 5. Dictamen de Fase 7

El repositorio cumple con los estándares de seguridad requeridos para su distribución y uso local: sin secretos expuestos, configuraciones seguras por defecto, aislamiento estricto de workspaces y dependencias con licencias compatibles.
