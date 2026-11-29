# 18 · Evaluación de analizadores y lenguajes

Este documento cierra **F3-8** y fija cuándo se añade un analizador. La regla
es que el analizador debe producir el mismo modelo real que consume la UI, sin
dependencias nuevas que no estén instaladas y sin declarar capacidades que el
runtime no tenga.

## 1. Criterios

1. **Salida real**: el analizador escribe `classes`, `methods`, `annotations`
   y `universal` en el contrato que ya usa `Analyzer`; no crea un modelo
   paralelo ni datos simulados.
2. **Sin dependencia obligatoria nueva**: si la herramienta es opcional
   (Semgrep, PyDriller, Lizard, tree-sitter), se detecta en runtime y se
   declara como disponible o no.
3. **Un parser por análisis**: el escáner puede recoger varias extensiones,
   pero el pipeline filtra los archivos del lenguaje dominante antes de
   parsear. Un parser Java nunca intenta leer TypeScript.
4. **Pruebas de contrato**: el lenguaje nuevo se valida con un proyecto
   mínimo real a través de `Pipeline().run(...)`, no solo con un test del
   parser aislado.
5. **Divulgación honesta**: `GET /api/capabilities` y la vista de
   Integraciones enumeran lenguajes, extensiones y herramientas opcionales.
6. **Coste**: si el analizador no aporta entidades, endpoints o relaciones
   nuevas al modelo, no se integra.

## 2. Inventario antes de F3-8

| Lenguaje | Parser | Registrado | Detección | Problema |
| --- | --- | --- | --- | --- |
| Java | `JavaParser` | Sí | `.java` | Correcto |
| Python | `PythonParser` | Sí | `.py` | Correcto |
| TypeScript | `TypeScriptParser` | **No** | `.ts` | El parser existía pero el registro no lo exponía |
| JavaScript | `TypeScriptParser` | **No** | `.js` | Igual que TypeScript |
| TSX/JSX | — | No | No | `.tsx`/`.jsx` no se detectaban |
| Go/Rust | — | No | Sí (detector) | Sin parser: se declara no soportado |

Además, el escáner ya recogía `.py` en un repositorio Java y el pipeline
enviaba todos los archivos al parser del lenguaje dominante. Eso podía
introducir errores de parseo silenciosos en repositorios mixtos.

## 3. Decisión

### 3.1 TypeScript y JavaScript

- Se registra `TypeScriptParser` para `typescript` (`.ts`, `.tsx`, `.mts`,
  `.cts`) y para `javascript` (`.js`, `.jsx`, `.mjs`, `.cjs`).
- El detector reconoce las mismas extensiones, de modo que un proyecto solo
  con `.tsx` se detecta como TypeScript y no cae al valor por defecto `java`.
- El pipeline conserva solo los archivos del lenguaje dominante antes de
  parsear; los demás se ignoran en esa ejecución.
- El parser es regex-based: extrae clases, decoradores NestJS, rutas Express,
  métodos e imports. No resuelve tipos ni hace análisis semántico.

### 3.2 Python

- `PythonParser` ya estaba registrado y se mantiene.
- No se añade un segundo parser de Python ni se cambia su contrato.

### 3.3 Herramientas opcionales

| Herramienta | Uso | Decisión |
| --- | --- | --- |
| Semgrep | Hallazgos de seguridad | Opcional; se declara en capacidades |
| PyDriller | Historial de commits y hotspots | Opcional; se declara en capacidades |
| Lizard | Complejidad ciclomática | Opcional; se declara en capacidades |
| tree-sitter | Parsing estructural | Disponible, pero no se usa como parser principal |
| PostgreSQL | Persistencia compartida | Opcional; el modo local usa SQLite |

No se convierten en dependencias obligatorias: la aplicación debe arrancar y
analizar Java, Python y TypeScript sin ellas.

### 3.4 Lo que no se integra

- Go y Rust: el detector los reconoce, pero no hay parser; se reporta el
  lenguaje no soportado en vez de inventar entidades.
- Analizadores que solo producen métricas sin entidades: no entran en el
  pipeline hasta que exista una superficie real que las consuma.
- Modelos paralelos por lenguaje: todo pasa por `Entity` y el modelo único.

## 4. Superficie

| Capa | Cambio |
| --- | --- |
| `apkg/parsers/__init__.py` | Registro de TypeScript/JavaScript y `languages()` |
| `apkg/detector/__init__.py` | Extensiones `.tsx`, `.jsx`, `.mts`, `.cts`, `.mjs`, `.cjs` |
| `apkg/pipeline/pipeline.py` | Filtro por extensiones del lenguaje dominante |
| `apkg/server/routes/capabilities.py` | Lista `languages` con sus extensiones |
| `dashboard-ui` | `Capabilities.languages` y bloque “Lenguajes analizables” |

## 5. Validación

| Comprobación | Resultado |
| --- | --- |
| `pytest tests/unit/test_multilanguage.py tests/unit/test_language_registry.py tests/unit/test_detector.py tests/test_capabilities.py -q` | 23 correctas |
| `pytest -q` | 1.150 correctas, 24 omitidas |
| `vitest run` | 44 archivos / 188 correctas |
| `vite build` + `check:bundle` | Correcto; 1.373,2 KB / 1.450 KB |
| `GET /api/capabilities` | Devuelve `java`, `python`, `typescript`, `javascript` con extensiones |

## 6. Limitaciones conocidas

- El parser de TypeScript es heurístico: no resuelve alias, genéricos ni
  imports dinámicos.
- En un repositorio mixto se analiza el lenguaje con más archivos; el resto
  queda fuera de esa ejecución y no se declara como analizado.
- Los lenguajes sin parser se detectan, pero el pipeline devuelve un error
  explícito de lenguaje no soportado en lugar de un modelo vacío.
