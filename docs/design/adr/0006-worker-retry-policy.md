# ADR-0006: reintentos por tipo de job con backoff cancelable

- **Estado:** Aceptado
- **Fecha:** 2026-11-17
- **Ámbito:** `apkg/worker/job_queue.py`, `apkg/worker/worker_manager.py`, `apkg/server/app.py`

## Contexto

Un análisis puede fallar por una causa transitoria (por ejemplo, un archivo
bloqueado o un error de red al comparar ramas). Reintentar todo sin límite
oculta fallos permanentes, multiplica el trabajo y deja al usuario esperando sin
saber qué ocurre. Reintentar solo con un contador global impide tratar distinto
un análisis largo y una comparación Git corta.

## Decisión

Cada tipo de job registra una `RetryPolicy` inmutable:

```python
RetryPolicy(max_retries=1, base_delay=5.0, max_delay=15.0)
```

- `max_retries` cuenta intentos **adicionales**; el valor por defecto es `0`, de
  modo que un handler sin política no reintenta.
- El retraso es exponencial: `base_delay * 2 ** (attempt - 1)`, limitado por
  `max_delay`.
- El job guarda `attempts`, `max_retries` y `next_attempt_at`, visibles en la
  API de estado.
- La espera es cancelable: cancelar un job durante el backoff lo deja en estado
  terminal y no se reencola.
- El callback de finalización solo se invoca en estado terminal, no en un
  reintento intermedio.

Políticas actuales:

| Tipo | Reintentos | Base | Máximo |
| --- | ---: | ---: | ---: |
| `analysis` | 1 | 5 s | 15 s |
| `git_compare` | 1 | 2 s | 10 s |
| `git_evolution` | 1 | 2 s | 10 s |

## Consecuencias

- Un fallo transitorio se recupera sin intervención; uno permanente falla rápido
  y con el error real.
- La UI puede mostrar `attempts/max_retries` y el próximo intento.
- Las políticas viven en memoria: un reinicio descarta jobs pendientes y
  reintentos programados. Es una limitación conocida, no un comportamiento
  accidental.
- Añadir un tipo de job exige decidir explícitamente su política.

## Alternativas descartadas

- **Reintentar todos los jobs N veces:** trata igual un análisis costoso y una
  comparación barata, y puede duplicar trabajo.
- **Sin reintentos:** simple, pero deja al usuario repitiendo a mano fallos
  transitorios.
- **Reintentos infinitos:** puede ocultar un fallo permanente y consumir la cola.
