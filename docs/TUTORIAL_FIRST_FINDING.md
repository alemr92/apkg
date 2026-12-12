# Tutorial: tu primer hallazgo en 10 minutos

De cero a un hallazgo con evidencia (`file:line`, regla y `finding_id`)
usando solo el ejemplo bundled. Sin red, sin registro, sin datos inventados.

## 1. Analiza el ejemplo (2 min)

```powershell
cd C:\dev\apkg
apkg demo --example spring-basic --out .\apkg-demo
```

Verás el progreso por etapas y, al final:

```
Demo ready:
  model:  ...\apkg-demo\analysis\model.json (ok)
  report: ...\apkg-demo\documentation\REPORT.html (ok)
```

El demo usa la ruta rápida (sin build de Vite ni PDFs): tardas segundos.

## 2. Mira el modelo (1 min)

```powershell
python -c "import json; m=json.load(open('apkg-demo/analysis/model.json',encoding='utf-8')); print(m['schema_version'], len(m['entities']['services']), 'services')"
```

`schema_version` debe ser `1.0` (ver `docs/design/model.schema.json`).

## 3. Exporta los hallazgos (2 min)

```powershell
python -m apkg analyze examples/spring-basic --out .\output --no-dashboard --no-pdfs
```

Con la API en marcha (`apkg serve` o uvicorn en :4200), descargas:

```powershell
# CSV determinista (contrato EXP-06) + checksum en la cabecera
curl.exe -H "X-Checksum-Sha256: skip" http://127.0.0.1:4200/api/projects/<id>/export/findings.csv -o findings.csv
# SARIF para tu CI (baseline-aware con ?baseline=true)
curl.exe "http://127.0.0.1:4200/api/projects/<id>/export/sarif?baseline=true" -o findings.sarif.json
# ZIP de evidencia completo (modelo + CSV + SARIF + JUnit + SHA256SUMS)
curl.exe http://127.0.0.1:4200/api/projects/<id>/export/evidence.zip -o evidence.zip
```

## 4. Lee un hallazgo (3 min)

Cada fila del CSV trae: `severity, type, entity, file_path, line,
confidence, description, rule_id, source, evidence, finding_id`.

```
high,god_class,OrderService,src/OrderService.java,10,high,Too large,...,
finding:smell:<12-hex>
```

- `evidence` = `file:line` real: abre ese fichero y comprueba el hallazgo.
- `finding_id` es determinista: el mismo hallazgo en la próxima ejecución
  conserva el ID (sirve para baseline/supresiones).

## 5. Acepta un hallazgo como deuda conocida (2 min)

```bash
curl -X POST http://127.0.0.1:4200/api/projects/<id>/suppressions \
  -H "Content-Type: application/json" \
  -d '{"finding_id":"finding:smell:<id>","reason":"Legacy, tracked in TECH-42","expires_at":"2027-06-01T00:00:00+00:00"}'
```

Al caducar, el hallazgo vuelve a ser visible: la deuda aceptada no es eterna.

## 6. Compara contra baseline

```bash
curl "http://127.0.0.1:4200/api/projects/<id>/baseline-diff"
```

Devuelve solo los hallazgos **nuevos** desde el snapshot marcado como
baseline. Marca uno con:

```bash
curl -X POST http://127.0.0.1:4200/api/projects/<id>/snapshots/<snapshot_id>/baseline
```

Siguiente paso sugerido: `docs/design/26_JOBS_TO_BE_DONE.md` (qué problema
resuelve cada vista) y `docs/CLI_REFERENCE.md` (todos los comandos).
