# CLI Reference

APKG provides a command-line interface for analyzing Java/Spring Boot repositories and exporting architecture documentation.

## Table of contents

1. [Installation](#installation)
2. [Command: `apkg analyze`](#command-apkg-analyze)
3. [Command: `apkg compare`](#command-apkg-compare)
4. [Arguments](#arguments)
5. [Options](#options)
6. [Examples](#examples)
7. [Output files](#output-files)
8. [Exit codes](#exit-codes)
9. [Error handling](#error-handling)

---

## Installation

From the repository root:

```bash
pip install -e .
```

Or run without installing:

```bash
python -m apkg analyze <PATH> [OPTIONS]
```

---

## Command: `apkg analyze`

Run the full analysis pipeline and write export artifacts to an output directory.

### Syntax

```bash
apkg analyze <PATH> [OPTIONS]
```

Equivalent:

```bash
python -m apkg analyze <PATH> [OPTIONS]
```

### Pipeline executed

```
Scanner → Detector → Parser → Analyzer → ModelBuilder → Exporters
```

Progress messages are printed to stdout during execution.

---

## Arguments

| Argument | Required | Description |
|----------|----------|-------------|
| `PATH` | Yes | Repository path to analyze. Must exist. Can be a directory or a single `.java` file. |

---

## Options

| Option | Default | Status | Description |
|--------|---------|--------|-------------|
| `--out OUTPUT` | `./output` | **Implemented** | Output directory for generated files. Created if missing. |
| `--baseline OUTPUT_DIR` | none | **Implemented** | Optional baseline output directory used to generate `comparison_report.json` without changing the main analysis artifacts. |
| `--format FORMAT` | all | Planned | Comma-separated export formats: `markdown`, `json`, `mermaid`. V1 exports all formats. |
| `--verbose` | off | Planned | Enable detailed step logging and timing breakdown. |
| `--fingerprint` | off | Planned | Write `fingerprints.json` with SHA-256 repo/entity/endpoint hashes. |

### `--out`

```bash
apkg analyze ./my-repo --out ./docs/apkg
```

Generates:

- `./docs/apkg/README.md`
- `./docs/apkg/model.json`
- `./docs/apkg/architecture.mmd`
- `./docs/apkg/analysis_report.json`
- `./docs/apkg/comparison_report.json` when `--baseline` is provided
- `./docs/apkg/comparison_summary.md` when `--baseline` is provided

### `--baseline`

```bash
apkg analyze ./my-repo --out ./docs/apkg --baseline ./baseline-output
```

Writes the normal analysis artifacts and also persists `analysis/comparison_report.json` using the same payload shown in the dashboard and `apkg compare`.
It also writes `analysis/comparison_summary.md` as a short human-readable summary of the comparison.

---

## Command: `apkg compare`

Generate a comparison report between two already generated APKG outputs.

### Syntax

```bash
apkg compare <CURRENT_OUTPUT> <BASELINE_OUTPUT> [OPTIONS]
```

Equivalent:

```bash
python -m apkg compare <CURRENT_OUTPUT> <BASELINE_OUTPUT> [OPTIONS]
```

### Arguments

| Argument | Required | Description |
|----------|----------|-------------|
| `CURRENT_OUTPUT` | Yes | Output directory produced by a previous APKG analysis run. |
| `BASELINE_OUTPUT` | Yes | Baseline output directory to compare against. |

### Options

| Option | Default | Status | Description |
|--------|---------|--------|-------------|
| `--out OUTPUT_DIR` | `CURRENT_OUTPUT` | **Implemented** | Output directory where `comparison_report.json` is written. |

`apkg compare` also writes `comparison_summary.md` in the same output directory.
It prints a short console summary with the number of compared metrics, changed fingerprints, and the names of the items that changed.

### Example

```bash
apkg compare ./docs/current ./docs/baseline --out ./docs/current
```

### `--format` (planned)

```bash
apkg analyze ./repo --format json,markdown
```

Will restrict exports to selected formats. In **v1.0**, all three formats are always written.

### `--verbose` (planned)

Will print per-file parse stats, entity counts, and full `timing` JSON.

### `--fingerprint` (planned)

Will invoke `FingerprintCalculator` and add:

```json
{
  "repo_hash": "...",
  "entities_hash": "...",
  "endpoints_hash": "..."
}
```

to `fingerprints.json` in the output directory.

---

## Examples

### Analyze current directory

```bash
apkg analyze .
```

Writes to `./output/` by default.

### Analyze with custom output

```bash
apkg analyze ./my-repo --out ./docs
```

### Analyze example project (golden baseline)

```bash
apkg analyze ./examples/spring-basic --out ./examples/spring-basic/.golden
```

### Analyze via Python module

```bash
python -m apkg analyze examples/spring-basic --out ./output
```

### Analyze with specific formats (planned)

```bash
apkg analyze ./repo --format json,markdown
```

---

## Output files

Generated in the output directory (`--out`):

| File | Description |
|------|-------------|
| `README.md` | Human-readable documentation (Markdown export) |
| `model.json` | Structured Knowledge Model (JSON, pretty-printed) |
| `architecture.mmd` | Mermaid architecture diagram (`graph LR`) |
| `analysis_report.json` | Pipeline result: `model`, `errors`, `timing` |
| `comparison_report.json` | Optional comparison payload when a baseline output is provided |
| `error_report.json` | Structured error list (written when errors occur) |

### `README.md`

Sections: Summary, Controllers, Services, Repositories, DTOs, Relations, Endpoints.

### `model.json`

Knowledge Model with `schema_version: "1.0"`, entities, relations, metadata, and optional `endpoints`.

### `architecture.mmd`

Example:

```mermaid
graph LR
  UserController["UserController"] --> UserService["UserService"]
  UserService["UserService"] --> UserRepository["UserRepository"]
```

### `analysis_report.json`

Example structure:

```json
{
  "model": { "schema_version": "1.0", "...": "..." },
  "errors": [],
  "timing": {
    "scanner": 0.05,
    "detector": 0.02,
    "parser": 0.80,
    "analyzer": 0.01,
    "model": 0.02,
    "total": 0.90
  }
}
```

---

## Exit codes

| Code | Meaning |
|------|---------|
| `0` | Analysis completed successfully; artifacts written. |
| `1` | Analysis failed (missing path, pipeline error, no model produced). |

Errors are also printed to stderr:

```
Error: <message>
```

---

## Error handling

If analysis fails or partial errors occur:

### 1. Check `error_report.json`

Present in `--out` when the pipeline collected errors:

```json
{
  "count": 1,
  "errors": [
    {
      "code": "PARSE_001",
      "message": "Java file not found: ...",
      "file": "path/to/File.java",
      "line": null,
      "suggestion": "Fix Java syntax or exclude invalid files from analysis.",
      "step": "parser"
    }
  ]
}
```

### 2. Review console output

The CLI prints progress steps:

```
Scanning project...
Detecting stack...
Parsing Java files...
Analyzing entities...
Building knowledge model...
Exporting artifacts...
Done.
```

On failure, an error message appears before exit code `1`.

### 3. Check `analysis_report.json`

Inspect `errors[]` and `timing` even when some artifacts were written.

### 4. Common error codes

| Code | Action |
|------|--------|
| `SCAN_001` | Verify `PATH` exists and is readable. |
| `PARSE_001` | Fix or exclude invalid `.java` files. |
| `MODEL_001` | Check analyzer output; ensure `jsonschema` is installed. |
| `INVALID_001` | Provide a valid project directory. |

See [Specification — Error codes](./specification.md#error-codes) for the full list.

### 5. FAQ / troubleshooting

| Problem | Solution |
|---------|----------|
| `No module named apkg` | Run from repo root: `pip install -e .` or `python -m apkg` |
| Empty `repositories` | Ensure `@Repository` is on a class or interface; check Parser supports interfaces |
| No endpoints in model | Add explicit routes in `@GetMapping("/path")` or `@RequestMapping` |
| `jsonschema` errors | `pip install jsonschema` |
| Tests fail vs golden | Regenerate baseline: `apkg analyze examples/spring-basic --out examples/spring-basic/.golden` |

---

## Related documents

- [Architecture](./architecture.md)
- [Specification v1.0](./specification.md)
