# Referencia CLI (`apkg`)

Todos los comandos son locales: ninguno publica, sube ni envía datos fuera
de la máquina (salvo las integraciones que el operador configura
explícitamente: validación de token de GitHub, Sonar/OpenAI opcionales).
El home por defecto es `~/.apkg` (o `$APKG_HOME`); la mayoría de comandos
aceptan `--home` para apuntar a otro directorio.

## Análisis

### `apkg analyze PATH [--out DIR] [--baseline DIR] [--no-dashboard] [--no-pdfs] [--fail-fast | --best-effort]`

Ejecuta el pipeline completo y exporta el artefacto de conocimiento.

```powershell
apkg analyze examples/spring-rest-full --out .\output
apkg analyze .\repo --out .\ci-output --no-dashboard --no-pdfs --fail-fast
```

- `--no-dashboard`: omite el build de Vite embebido (~35 s ahorrados).
- `--no-pdfs`: omite los tres PDF (siguen bajo demanda vía API).
- `--fail-fast`: aborta en el primer error de etapa (`model: null`);
  por defecto `--best-effort` registra el error y devuelve modelo parcial.

### `apkg demo [--example NAME] [--out DIR] [--open]`

Analiza un ejemplo bundled de principio a fin sin estado previo.

```powershell
apkg demo --example spring-basic --out .\apkg-demo
```

### `apkg watch PATH [--out DIR] [--once]`

Re-analiza al detectar cambios (debounce: una ráfaga = un análisis).

```powershell
apkg watch .\repo --out .\output
apkg watch .\repo --once
```

## Comparación y calidad

### `apkg compare CURRENT BASELINE [--out DIR]`

Genera `comparison_report.json` + resumen entre dos salidas existentes.

### `apkg diff CURRENT BASELINE [--out DIR]`

Alias operativo de compare orientado a artefactos de salida.

### `apkg check [--path DIR] [--profile default|strict|legacy] [--json]`

Evalúa el Quality Gate sobre un bundle ya analizado; sale con código ≠ 0
si el gate falla (útil en CI).

```powershell
apkg check --path .\output --profile strict --json
```

## Apertura y servidor de herramientas

### `apkg open [--path DIR]`

Abre el dashboard/informe generado en el navegador.

### `apkg mcp`

Arranca el servidor MCP por stdio (herramientas de análisis para clientes LLM locales).

## Operación del workspace

### `apkg backup [--home DIR] [--out ZIP]`

Copia verificada (`SHA256SUMS`) de `projects.db` + clave de cifrado.

### `apkg restore ARCHIVE [--home DIR] [--yes]`

Restaura verificando checksums antes de escribir.

### `apkg diagnostics [--home DIR] [--out ZIP] [--logs FILE]`

Bundle de diagnóstico con secretos redactados, seguro para adjuntar a issues.

### `apkg compact [--home DIR]`

Checkpoint WAL + `VACUUM`: recupera espacio tras borrados.

### `apkg recover [--home DIR]`

Limpia temporales huérfanos de crashes y verifica integridad (`PRAGMA integrity_check`).

### `apkg rotate-key [--home DIR] [--yes]`

Rota la clave local de cifrado re-cifrando credenciales (transaccional).

### `apkg cleanup [--home DIR] [--keep-db] [--yes]`

Elimina cachés/workspaces y, salvo `--keep-db`, también la BD y la clave.
Pide confirmación salvo `--yes`. Haz backup antes.
