# Modelo estático, API viva y contrato de tipos

Este documento cierra la ambigüedad entre tres piezas que se confunden con
facilidad: el modelo de análisis embebido en el bundle, la API FastAPI que se
ejecuta en local y los tipos TypeScript que describen esa API. La regla es
simple: **el dashboard debe saber siempre de dónde salen sus datos y el
contrato debe fallar en CI cuando se desvía**.

## 1. Dos modos de ejecución

El frontend arranca en uno de dos modos y no los mezcla.

| Modo | Cuándo se activa | Origen de datos | Identificador de proyecto |
| --- | --- | --- | --- |
| Estático (artefacto) | `apkgModel` no es `null`, o no hay API JSON disponible | `src/generated/apkg-model.js` o `../../analysis/model.json` | `static-project` |
| API viva | `VITE_APKG_FORCE_API=true`, o no hay modelo embebido y `/api/health` responde JSON con `status: "ok"` | `GET /api/...` | IDs reales de la base de datos |

La detección vive en `dashboard-ui/src/lib/staticMode.ts` y sigue este orden:

1. Si `import.meta.env.VITE_APKG_FORCE_API === 'true'`, se usa la API aunque el
   bundle contenga un modelo. Es la vía para desarrollar contra el backend sin
   tocar los artefactos generados.
2. Si `apkgModel` tiene contenido, el modo es estático por construcción. Un
   artefacto HTML/zip no debe intentar `/api/health` y fallar en cada carga.
3. Si no hay modelo embebido, se consulta `/api/health` con un timeout de dos
   segundos. Un `200` con `content-type: text/html` (host estático que devuelve
   `index.html` para todo) **no** cuenta como API viva.

En modo estático el proyecto se construye con `id: 'static-project'`, nombre
derivado de `metadata.project_path`, puntuación de
`architecture_score`/`architecture_analysis.score` y recuentos reales del
modelo. No se inventan snapshots, historial ni informes.

## 2. Archivos generados y estado versionado

`dashboard-ui/src/generated/` contiene tres módulos:

| Archivo | Exporta | Contenido |
| --- | --- | --- |
| `apkg-model.js` | `apkgModel` | `model.json` completo del análisis |
| `apkg-summary.js` | `apkgSummary` | `SUMMARY.json` del mismo directorio |
| `apkg-comparison.js` | `apkgComparison` | `comparison_report.json` si existe |

El repositorio versiona una **muestra pequeña** de esos archivos para que el
dashboard pueda compilar y para que las pruebas no dependan de un análisis
grande. No son la fuente de verdad de ningún proyecto real.

`dashboard-ui/scripts/prepare-model.mjs` (hook `prebuild`) los reescribe en cada
`npm run build`:

- Con `APKG_MODEL_PATH` definido, embebe el modelo y sus archivos vecinos.
- Sin `APKG_MODEL_PATH`, escribe `export const apkgModel = null;` y equivalentes.
  Ese `null` es deliberado: el build de desarrollo no debe arrastrar el modelo
  de demostración ni activar el modo estático por accidente.

Por eso, después de un build local hay que restaurar la muestra versionada:

```powershell
git checkout -- dashboard-ui/src/generated/apkg-model.js `
  dashboard-ui/src/generated/apkg-summary.js `
  dashboard-ui/src/generated/apkg-comparison.js
```

`npm run build:static` exige `APKG_MODEL_PATH` y termina con un error claro si
falta. También imprime el comando de restauración. No se debe commitear un
modelo de análisis grande: el artefacto se construye, se valida y se descarta.

### Flujo para generar un artefacto estático

1. Analizar el proyecto y localizar `analysis/model.json` (junto a
   `SUMMARY.json` y, si existe, `comparison_report.json`).
2. Ejecutar, desde `dashboard-ui`:

   ```powershell
   $env:APKG_MODEL_PATH="C:\ruta\al\proyecto\analysis\model.json"
   node .\scripts\build-static.mjs
   ```

3. Abrir `dist/index.html` y comprobar que no hay peticiones a `/api`.
4. Restaurar `src/generated/*` con el comando anterior antes de commitear.

## 3. Desarrollo contra la API viva

La forma recomendada de trabajar en local es forzar la API:

```powershell
$env:VITE_APKG_FORCE_API="true"
node .\node_modules\vite\bin\vite.js --host 127.0.0.1 --port 5174
```

Variables relevantes (ver `dashboard-ui/.env.example`):

| Variable | Efecto |
| --- | --- |
| `VITE_APKG_FORCE_API=true` | Ignora el modelo embebido y usa `/api` |
| `VITE_API_URL` | Base alternativa, por ejemplo `http://127.0.0.1:4200/api` |
| `VITE_APKG_API_TOKEN` | Token bearer si la API se arrancó con `APKG_API_TOKEN` |
| `window.electronAPI.apiBaseUrl` | Base inyectada por el contenedor Electron |

El servidor de Vite proxya `/api` y `/ws` a `http://127.0.0.1:4200`. En un
despliegue servido por el propio FastAPI, el mismo origen evita CORS.

Comprobación rápida del contrato en ejecución:

```powershell
node .\scripts\smoke-api.mjs
```

El script valida `health`, `capabilities`, la lista de proyectos y la carga de
un modelo real. No sustituye a las pruebas, pero detecta un backend caído o una
ruta renombrada antes de abrir el navegador.

## 4. Tipos generados desde OpenAPI

`dashboard-ui/src/types/api.generated.ts` se genera con Python, sin depender de
Node ni de un generador externo:

```powershell
python scripts/generate_api_types.py
```

El generador (`apkg/server/openapi_types.py`) usa el esquema real de
`create_app().openapi()` y produce:

- una interfaz por cada componente de `components.schemas`;
- `ApiOperations`, un mapa de `"<método> <ruta>"` con `request` y `response`.

Limitaciones honestas:

- Si un endpoint no declara `response_model`, su respuesta se genera como
  `unknown`. No se infiere el tipo a partir del código ni se rellena con `any`.
- Los esquemas con `additionalProperties` se convierten en
  `Record<string, ...>`; los objetos sin propiedades, en
  `Record<string, unknown>`.
- Los campos no obligatorios se marcan con `?`. Un campo que el backend puede
  devolver como `null` se representa como `T | null`.

`tests/test_openapi_types.py` compara el archivo versionado con
`render_types()` y falla si hay deriva. También comprueba que el contrato de
proyectos (`ProjectCreate`, `ProjectResponse`, `GET/POST /api/projects`) sigue
presente. Cualquier cambio de modelo Pydantic debe ir acompañado de:

1. `python scripts/generate_api_types.py`;
2. revisión del diff generado;
3. commit de `api.generated.ts` junto al cambio de backend.

### La extensión `Project`

`dashboard-ui/src/lib/api.ts` define:

```ts
export type Project = ProjectResponse & { language?: string };
```

`ProjectResponse` es el contrato real de la API. `language` es una extensión
**solo de frontend**: la usan los artefactos estáticos y algunas vistas para
mostrar el lenguaje detectado, pero la API viva no lo devuelve hoy. Se declara
opcional a propósito; convertirlo en obligatorio obligaría a inventar un valor
en el cliente. Si el backend empieza a devolverlo, el generador lo incluirá en
`ProjectResponse` y la intersección seguirá siendo compatible.

## 5. Lista de verificación

Antes de cerrar un cambio que toque datos o contrato:

- [ ] `pytest tests/test_openapi_types.py -q` pasa sin regenerar a mano.
- [ ] `node .\scripts\smoke-api.mjs` responde contra el backend local.
- [ ] El dashboard arranca con `VITE_APKG_FORCE_API=true` y muestra datos reales.
- [ ] El build sin `APKG_MODEL_PATH` deja `src/generated/*` en `null` y el modo
      estático no se activa por accidente.
- [ ] `git status` no incluye un `model.json` grande ni artefactos de build.
- [ ] Si se tocó `Project`, se revisó que `language` siga siendo opcional.
