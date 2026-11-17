# ADR-0003: tipos TypeScript generados desde OpenAPI

- **Estado:** Aceptado
- **Fecha:** 2026-11-17
- **Ámbito:** `apkg/server/openapi_types.py`, `dashboard-ui/src/types/api.generated.ts`

## Contexto

El frontend consumía la API con tipos escritos a mano. Cuando un modelo Pydantic
cambiaba, el dashboard seguía compilando y el error aparecía en tiempo de
ejecución. Introducir un generador Node (`openapi-typescript`) habría añadido
una dependencia y un paso más al build de un proyecto que ya usa Python para el
backend.

## Decisión

Un generador **Python** (`apkg/server/openapi_types.py`) lee
`create_app().openapi()` y escribe
`dashboard-ui/src/types/api.generated.ts`, que se versiona. El resultado
incluye:

- una interfaz por componente de `components.schemas`;
- `ApiOperations`, un mapa de `"<método> <ruta>"` con `request` y `response`.

Reglas de honestidad:

- sin `response_model`, la respuesta es `unknown`, nunca `any` ni un tipo
  inferido a mano;
- los campos opcionales se marcan con `?`;
- los `nullable` se representan como `T | null`.

`tests/test_openapi_types.py` compara el archivo con `render_types()` y falla
si hay deriva. El archivo generado no se edita a mano.

## Consecuencias

- El contrato se actualiza con `python scripts/generate_api_types.py`.
- No se necesita Node para generar tipos; el CI puede ejecutar la prueba de
  deriva con el resto de la suite Python.
- Los endpoints sin `response_model` quedan visibles como deuda: la solución es
  declarar el modelo, no relajar el generador.
- El frontend puede ampliar un tipo generado solo con una intersección
  explícita y documentada, como `Project = ProjectResponse & { language?: string }`.

## Alternativas descartadas

- **Tipos a mano:** ya falló; el compilador no detecta la deriva.
- **Generador Node:** funciona, pero duplica toolchains y añade un paso que el
  entorno actual no puede ejecutar sin `npm`.
- **Inferir tipos del código de las rutas:** frágil y incapaz de describir
  respuestas dinámicas.
