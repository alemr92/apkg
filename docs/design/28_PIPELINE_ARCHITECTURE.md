# 28 · Arquitectura del motor: pipeline → artefactos

Mapa verificado del flujo de análisis (`apkg/pipeline/pipeline.py` +
`apkg/workspace/manager.py`). Cada etapa declara su entrada, su salida y
su punto de fallo honesto.

```mermaid
flowchart LR
    subgraph Entrada
        SCAN["Scanner<br/>exclusiones + conteo"]
        DET["Detector<br/>lenguaje dominante"]
    end
    subgraph Parseo
        PARSE["Parsers por lenguaje<br/>multi-lenguaje AN-01<br/>paralelismo adaptativo"]
        ANLZ["Analyzer<br/>entidades + relaciones"]
        MODEL["ModelBuilder<br/>schema v1.0 + entity_id"]
    end
    subgraph Señales
        SEM["Semgrep<br/>sandbox SEC-06"]
        ENR["Enrichment<br/>grafo, smells, scores"]
        QS["Quality signals<br/>duplicación, código muerto,<br/>secrets, leaks, cobertura,<br/>co-change, reglas, config"]
        GIT["GitInfo<br/>1 pasada git log"]
    end
    subgraph Salida
        WS["WorkspaceManager<br/>model.json + snapshot<br/>índice FTS5"]
        EXP["Exportadores<br/>PDF/CSV/SARIF/JUnit/ZIP"]
    end
    SCAN --> DET --> PARSE --> ANLZ --> MODEL --> SEM --> ENR --> QS --> GIT --> WS --> EXP
```

## Etapas (orden real de ejecución)

| # | Etapa | Entrada | Salida clave | Fallo |
| --- | --- | --- | --- | --- |
| 1 | Scanner | raíz + exclusiones (env/config) | ficheros por lenguaje | `SCAN_001` si no existe |
| 2 | Cache detect | firmas | changed/added/deleted | best-effort |
| 3 | Detector | raíz | lenguaje dominante + stack | heurística, nunca bloquea |
| 4 | Parser | grupos por lenguaje | clases/métodos/universal/call-graph | `PARSE_002` aborta |
| 5 | Analyzer | parser_output | entidades tipadas | `ANALYZE_001` si vacío |
| 6 | ModelBuilder | entidades + universal | modelo `schema_version 1.0` validado | `MODEL_002` con ruta JSON exacta |
| 7 | Semgrep | árbol | `semgrep_findings/status` | degradable (status honesto) |
| 8 | Enrichment | modelo | arquitectura, smells, scores | `fail_fast` aborta; default continúa |
| 9 | Quality signals | árbol + modelo | duplicación, dead-code, secrets, leaks, cobertura, co-change, reglas AN-09, config AN-23 | cada señal independiente |
| 10 | Git | repo | `git` (rama, commits, estado) | `None` si no es repo |
| 11 | Cache update | firmas | parse cache | best-effort |

## Invariantes

- **Cancelación cooperativa:** token comprobado entre etapas y por fichero al parsear (PIPE-02); nunca se mata un hilo.
- **Presupuestos:** `time_budget_seconds` global y por etapa (PIPE-04) → `LIMIT_001` con la etapa nombrada.
- **Política de fallos:** `best_effort` (defecto) o `fail_fast` (PIPE-11, CLI `--fail-fast`).
- **Procedencia:** todo hallazgo lleva `finding_id` determinista, `rule_id`, `source`, `confidence` y `evidence{file_path,line}` (AN-14).
- **Persistencia:** `save_model` escribe `model.json` atómicamente, guarda snapshot completo en BD y refresca el índice FTS5 (WS-01) en la misma llamada.
- **Sin red por defecto:** Semgrep sandboxeado (SEC-06), mermaid.ink opt-in (SEC-16), telemetría cero verificada por test.
