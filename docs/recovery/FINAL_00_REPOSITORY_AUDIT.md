# FINAL_00_REPOSITORY_AUDIT.md
## Auditoría Forense de Estado Inicial del Repositorio APKG

- **Fecha de Auditoría**: 2026-10-21
- **Auditor**: Arquitecto de Software Sénior & Auditor Forense Técnico
- **Ubicación del Repositorio**: `C:\dev\apkg`
- **Rama Actual**: `master`
- **HEAD Actual**: `af95a41` (`chore(devops): integrate automation scripts and release governance tools`)

---

## 1. Identificación del Entorno y Herramientas

| Parámetro | Valor Verificado | Estado |
|---|---|---|
| **Ruta Raíz del Repositorio** | `C:\dev\apkg` | Confirmado (`git rev-parse --show-toplevel`) |
| **Rama Git Activa** | `master` | Confirmado |
| **Commit HEAD** | `af95a41` | Confirmado |
| **Configuración Remota** | Sin remotos configurados (`git remote -v` vacío) | Confirmado (seguro para auditoría local) |
| **Versión de Git** | `git version 2.55.0.windows.5` | Operativo |
| **Versión de Python** | `Python 3.12.10` | Operativo |
| **Versión de Node.js** | `v22.23.3` | Operativo |
| **Versión de npm** | `10.9.9` (`npm.cmd`) | Operativo |
| **Estado del Árbol de Trabajo** | Limpio (`nothing to commit, working tree clean`) | Confirmado |

---

## 2. Historial de Commits y Cadena de Parentesco

La verificación de `git log --graph --oneline -12` confirma una genealogía **lineal y directa** sin bifurcaciones huérfanas sobre la base previa `91bc703`:

```
* af95a41 (HEAD -> master) chore(devops): integrate automation scripts and release governance tools
* 09a6f7e test(recovery): add regression coverage and reconcile test assertions across suites
* 1f703bf feat(ui): integrate Cytoscape graph views and dashboard UI components
* 9bf1ba9 fix(engine): resolve model enrichment, flow layers, validator precedence, and cache options
* 165895b feat(core): integrate architecture views, workspace db, cache, worker, and server routes
* 45f8488 docs(recovery): record historical specs, evidence matrices, and recovery plans
* 95aff03 docs(recovery): record Phase 1 preservation commit details
* 374061e chore(recovery): preserve recovered APKG working state
* 91bc703 feat: v1.2.0 (Último commit previo a la recuperación - 27 mayo 2026)
* 725b6a9 feat: prioridad 1 Análisis de Código Profundo
* 7cf1582 feat: 22c roadmap
* 66766ee (tag: APKG-V1.1.0---Production-Ready) feat: v1.1
```

### Contraste de Commits Declarados

| Hash Commit | Mensaje Oficial | Existencia | Parentesco Inmediato | Contenido Real |
|---|---|---|---|---|
| `374061e` | `chore(recovery): preserve recovered APKG working state` | Confirmada | Padre: `91bc703` | 71 archivos (+56,008 / -23,967 líneas) |
| `95aff03` | `docs(recovery): record Phase 1 preservation commit details` | Confirmada | Padre: `374061e` | 1 archivo (`01_COMMIT_PRESERVACION.md`) |
| `45f8488` | `docs(recovery): record historical specs, evidence matrices, and recovery plans` | Confirmada | Padre: `95aff03` | 8 archivos de especificaciones y matrices |
| `165895b` | `feat(core): integrate architecture views, workspace db, cache, worker, and server routes` | Confirmada | Padre: `45f8488` | 14 archivos núcleo backend |
| `9bf1ba9` | `fix(engine): resolve model enrichment, flow layers, validator precedence, and cache options` | Confirmada | Padre: `165895b` | 6 archivos motores core |
| `1f703bf` | `feat(ui): integrate Cytoscape graph views and dashboard UI components` | Confirmada | Padre: `9bf1ba9` | 23 archivos frontend React/Cytoscape |
| `09a6f7e` | `test(recovery): add regression coverage and reconcile test assertions across suites` | Confirmada | Padre: `1f703bf` | 13 suites de pruebas reconciliadas |
| `af95a41` | `chore(devops): integrate automation scripts and release governance tools` | Confirmada | Padre: `09a6f7e` | Scripts de release, validación y governance |

---

## 3. Resolución Forense de la Discrepancia Aritmética (320 vs 321 Archivos)

### 3.1. Planteamiento de la Discrepancia
El informe de restauración previo enunciaba las siguientes cifras de inventario:
- 71 archivos de producto preservados
- 196 archivos temporales de Vite
- 29 artefactos AD (salidas temporales borradas del disco pero en índice git)
- 22 archivos generados en `output-final/`
- 2 documentos históricos (`documento.docx`, `documento.pdf`)
**Suma aparente**: $71 + 196 + 29 + 22 + 2 = 320$ archivos, frente a **321 archivos declarados**.

### 3.2. Investigación y Evidencia Forense en Logs
Al revisar la ejecución de auditoría original (Paso 47 en `transcript_full.jsonl`, correspondiente al script `scratch/audit_files.py`), el recuento exhaustivo de archivos únicos en el árbol de trabajo antes de cualquier operación fue:

1. `Vite Build Cache / node_modules`: **196 archivos**
2. `Product Code - Python (apkg/)`: **19 archivos**
3. `Product Code - Frontend (dashboard-ui/src & config)`: **21 archivos**
4. `Semantic Expansion Docs (Root)`: **3 archivos**
5. `Test & Verification Scripts (Root)`: **29 archivos** (27 scripts `.py`/`.ps1` + 2 archivos de log `.txt`: `analysis-output.txt` y `debug_output.txt`)
6. `Output & Generated Test Artifacts`: **51 archivos** (22 en `output-final/` + 29 salidas de prueba huérfanas "AD" en índice)
7. `Source Historical Documents (Root)`: **2 archivos** (`documento.docx`, `documento.pdf`)
8. `Other`: **0 archivos**

$$\text{Total Categorizado Inicial} = 196 + 19 + 21 + 3 + 29 + 51 + 2 = 321 \text{ archivos exactos.}$$

### 3.3. Origen de la Discrepancia en el Resumen
Cuando se preparó el commit de preservación `374061e`:
1. De los 29 archivos de scripts en raíz, se seleccionaron los **27 scripts ejecutables**, excluyendo los **2 archivos de logs** (`analysis-output.txt` y `debug_output.txt`) para no polucionar Git con salidas de texto plano.
2. Se redactó y agregó un archivo nuevo de auditoría: `docs/recovery/00_ESTADO_INICIAL.md` (+1 archivo).
3. Total comprometido en `374061e`: $19 (\text{Python}) + 21 (\text{Frontend}) + 3 (\text{Docs}) + 27 (\text{Scripts}) + 1 (\text{Audit}) = \mathbf{71 \text{ archivos}}$.
4. Los archivos excluidos del commit fueron:
   - 196 (Caché Vite)
   - 29 (Phantom AD)
   - 22 (`output-final/`)
   - 2 (Logs `.txt`: `analysis-output.txt`, `debug_output.txt`)
   - 2 (Documentos históricos: `documento.docx`, `documento.pdf`)
   - Total Excluidos: $196 + 29 + 22 + 2 + 2 = \mathbf{251 \text{ archivos}}$.

Al redactar el resumen textual, el redactor sumó los 71 archivos comprometidos con 4 de las categorías excluidas ($196 + 29 + 22 + 2 = 249$), omitiendo mencionar explícitamente los **2 archivos de logs** ($249 - 2 = 247$), resultando en:
$$71 (\text{comprometidos}) + 249 (\text{excluidos listados}) = 320.$$
El archivo que faltaba en la ecuación desglosada deriva de:
- **Exclusión de los 2 archivos de log** (`analysis-output.txt`, `debug_output.txt`).
- **Inclusión del nuevo documento generado** (`docs/recovery/00_ESTADO_INICIAL.md`), que sumó +1 al grupo de 70 archivos originales de producto/test.
- $321 - 2 (\text{logs omitidos en texto}) + 1 (\text{nuevo archivo}) = 320$.

**Conclusión**: No existe ningún archivo de código o especificación perdido. Los 321 elementos originales están identificados, trazados y clasificados formalmente.

---

## 4. Estado de los Documentos Históricos

Se auditó la presencia, accesibilidad e integridad en Git de los documentos fuente:
- `docs/historical/documento.docx`:
  - Modo git: `100644`
  - SHA blob: `b41df66c9daee94beb072f31b882550e4c3f95b2`
  - Tamaño: 2,752,049 bytes
  - Estado: Trackeado y accesible en el repositorio.
- `docs/historical/documento.pdf`:
  - Modo git: `100644`
  - SHA blob: `8e64a840ba54911c56e3ee35ef6f5a8f1ee527f0`
  - Tamaño: 1,845,432 bytes
  - Estado: Trackeado y accesible en el repositorio.

Ambos documentos se encuentran preservados, versionados y disponibles sin alteración en `docs/historical/`.

---

## 5. Estructura de Directorios de 1º y 2º Nivel

```
C:\dev\apkg
├── .github/
│   └── workflows/ (tests.yaml)
├── apkg/
│   ├── analysis/
│   ├── analyzer/
│   ├── architecture_views/
│   ├── cache/
│   ├── cli/
│   ├── complexity/
│   ├── confidence/
│   ├── core/
│   ├── dashboard/
│   ├── detector/
│   ├── enrichment/
│   ├── errors/
│   ├── exporters/
│   ├── fingerprint/
│   ├── flows/
│   ├── git/
│   ├── git_integration/
│   ├── graph/
│   ├── insights/
│   ├── metrics/
│   ├── model/
│   ├── parsers/
│   ├── pipeline/
│   ├── rules/
│   ├── scanner/
│   ├── scoring/
│   ├── semantic/
│   ├── semgrep/
│   ├── server/
│   ├── smells/
│   ├── ui/
│   ├── worker/
│   └── workspace/
├── dashboard-ui/
│   ├── demo-output-test/
│   ├── dist/
│   ├── node_modules/
│   ├── scripts/
│   └── src/
├── demo-output/
├── docs/
│   ├── historical/ (documento.docx, documento.pdf)
│   └── recovery/ (13 archivos de registro de recuperación y auditoría)
├── examples/
│   ├── spring-basic/
│   ├── spring-medium/
│   ├── spring-rest-full/
│   └── spring-security/
├── output-final/
├── scripts/
├── site/
├── test-rest-output/
└── tests/
    ├── golden/
    ├── integration/
    └── unit/
```

---

## 6. Manifiestos de Configuración y Pipelines CI/CD

- **Python**:
  - `pyproject.toml`: Configurado con setuptools, pytest, dependencias base (`fastapi`, `uvicorn`, `networkx`, `tree-sitter`, etc.).
  - `requirements.txt`: Declarado y alineado con `pyproject.toml`.
  - `pytest.ini`: Configurado para discovery en `tests/`.
- **Frontend**:
  - `dashboard-ui/package.json`: Vite 6, React 18, TailwindCSS, Cytoscape, Lucide-React.
  - `dashboard-ui/package-lock.json`: Presente y fijado.
- **CI/CD**:
  - `.github/workflows/tests.yaml`: Workflow de GitHub Actions configurado para ejecutar pytest en Ubuntu y Windows.

---

## 7. Dictamen de Fase 0

El repositorio se encuentra en un estado estructurado, limpio y rastreable. El commit HEAD `af95a41` preserva todo el historial y no presenta ramas colgantes. La discrepancia matemática de los 320/321 archivos queda resuelta y documentada sin ambigüedades. Proceder a Fase 1 (Auditoría de Preservación e Integridad de Git).
