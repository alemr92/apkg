# APKG Architecture

## Table of contents

1. [Component diagram](#component-diagram)
2. [Modules detail](#modules-detail)
3. [Data flow](#data-flow)
4. [Error handling](#error-handling)
5. [Performance](#performance)

---

## Component diagram

End-to-end conceptual flow from repository to documentation artifacts:

```
Repository (local path)
        │
        ▼
┌───────────────┐
│    Scanner    │  Find all *.java files (recursive)
└───────┬───────┘
        │  java_files[]
        ▼
┌───────────────┐
│   Detector    │  Language, framework, build tool
└───────┬───────┘
        │  detection{}
        ├──────────────────────────────┐
        ▼                              │
┌───────────────┐                      │
│    Parser     │  tree-sitter AST     │
└───────┬───────┘                      │
        │  parser_output { classes[] } │
        ▼                              │
┌───────────────┐                      │
│   Analyzer    │  Entities, relations, endpoints
└───────┬───────┘                      │
        │  entities[]                  │
        ▼                              │
┌───────────────┐                      │
│ ModelBuilder  │  Knowledge Model JSON (schema v1.0)
└───────┬───────┘                      │
        │  knowledge_model             │
        ├──────────────┬───────────────┘
        ▼              ▼
┌─────────────────┐  ┌──────────────────────┐
│ ConfidenceScorer│  │ FingerprintCalculator │
│ (per entity)    │  │ (repo / entities)     │
└────────┬────────┘  └──────────┬───────────┘
         │                      │
         └──────────┬───────────┘
                    ▼
         ┌─────────────────────┐
         │      Exporters       │
         │  Markdown | JSON |   │
         │  Mermaid             │
         └──────────┬──────────┘
                    ▼
         ┌─────────────────────┐
         │    Output files      │
         │  README.md           │
         │  model.json          │
         │  architecture.mmd    │
         │  error_report.json   │  (on errors)
         └─────────────────────┘
```

### CLI pipeline (implemented path)

The `apkg analyze` command runs the **core pipeline** via `Pipeline.run()`:

`Scanner → Detector → Parser → Analyzer → ModelBuilder → Exporters`

`ConfidenceScorer` and `FingerprintCalculator` are standalone modules available for extended workflows (CI metadata, drift detection) and are documented below as first-class components.

---

## Modules detail

### Scanner

**Purpose:** Discover analyzable Java source files.

**How it works:**

- Accepts a repository root `Path`.
- If the path is a single `.java` file, returns that file only.
- Otherwise uses `Path.rglob("*.java")` recursively.
- Returns a **sorted** list of paths (deterministic ordering).

**Patterns:**

| Input | Result |
|-------|--------|
| Directory with sources | All `*.java` under tree |
| Single `.java` file | `[that file]` |
| Missing path | `[]` + `SCAN_001` via `scan_safe()` |

**Module:** `apkg.scanner.Scanner`

---

### Detector

**Purpose:** Infer project stack from filesystem signals.

**Detection logic (V1 heuristics):**

| Signal | Detection |
|--------|-------------|
| Any `*.java` under root | Language = **Java** |
| `pom.xml` present | Build tool = **Maven** |
| `build.gradle` / `build.gradle.kts` | Build tool = **Gradle** |
| `org.springframework.boot` or `spring-boot-starter` in POM/Gradle | Framework = **Spring Boot** |

**Confidence:** Fixed high confidence (0.95) when a signal matches; 0.0 when absent.

**Output shape:**

```json
{
  "language": { "name": "Java", "confidence": 0.95 },
  "build_tool": { "name": "Maven", "confidence": 0.95 },
  "frameworks": [{ "name": "Spring Boot", "confidence": 0.95 }]
}
```

**Module:** `apkg.detector.Detector` (`detect_safe()` for error capture)

---

### Parser

**Purpose:** Parse Java source into structured class/interface metadata.

**tree-sitter integration:**

- Grammar: `tree_sitter_java` (fallback: `tree_sitter_languages.get_language("java")`).
- Builds a `Parser`, sets `language`, parses UTF-8 source to AST.

**AST navigation:**

- Walks tree for `class_declaration` and `interface_declaration`.
- Extracts:
  - Type name (`name` field)
  - Annotations (`marker_annotation`, `normal_annotation`, `single_element_annotation`)
  - Methods (`method_declaration` in type body)
  - Raw annotation text (`annotations_raw`) for route extraction downstream

**Output:**

```json
{
  "classes": [
    {
      "name": "UserController",
      "annotations": ["RestController"],
      "annotations_raw": ["@RestController", "@RequestMapping(\"/api/users\")"],
      "methods": [{ "name": "listUsers", "annotations": ["GetMapping"], "annotations_raw": [...] }],
      "kind": "class"
    }
  ],
  "methods": [],
  "annotations": []
}
```

**Per-file safety:** `parse_file_safe()` records `PARSE_001` and continues.

**Module:** `apkg.parsers.JavaParser`

---

### Analyzer

**Purpose:** Turn parser output into architectural entities and relationships.

**Entity extraction:**

| Stereotype | Rules (V1) |
|------------|------------|
| Controller | `@RestController` or `@Controller` in annotations |
| Service | `@Service` |
| Repository | `@Repository` |
| DTO | Name ends with `DTO` / `Dto` |

Each entity includes `name`, `type`, `file`, `line`, `methods`, `annotations`.

**Relationship detection:**

Heuristic prefix matching on Spring naming conventions:

- `FooController` → `FooService` → `FooRepository`

Emitted as `type: relationship` with `calls` payload `{ "from", "to" }`.

**Endpoint detection:**

- Scans controller classes and methods.
- Reads `@RequestMapping`, `@GetMapping`, `@PostMapping`, etc.
- Combines class-level base path + method path.
- Only emits endpoints when an explicit route exists.

**Module:** `apkg.analyzer.Analyzer` (`analyze_safe()`)

---

### ModelBuilder

**Purpose:** Assemble the canonical **Knowledge Model** and validate schema v1.0.

**Schema construction:**

1. Groups analyzer entities into `entities.controllers|services|repositories|dtos`.
2. Maps relationship entities into `relations.calls`.
3. Sets `relations.dependencies` to `[]` (reserved).
4. Merges metadata: `generated_at`, `apkg_version`, optional `detection`, `project_path`.
5. Validates against `MODEL_SCHEMA_V1` with `jsonschema`.

**Pipeline extension:** Adds top-level `endpoints[]` after build (export field, not in strict schema core).

**Module:** `apkg.model.ModelBuilder`

---

### ConfidenceScorer

**Purpose:** Assign a **0.0–1.0** confidence score to each classified entity.

**Strategy:** **MIN** across factors (weakest signal wins).

| Factor | High signal | Score |
|--------|-------------|-------|
| Annotation | `@RestController`, `@Service`, `@Repository` | 0.95 |
| Pattern | `*Controller`, `*Service` suffix | 0.70 |
| Location | Package/path hints | 0.50 (fallback) |

**Output:**

```json
{
  "confidence": 0.70,
  "factors": { "annotation": 0.5, "pattern": 0.7, "location": 0.5 },
  "breakdown": { "strategy": "min", ... }
}
```

**Module:** `apkg.confidence.ConfidenceScorer`

---

### FingerprintCalculator

**Purpose:** Reproducible SHA-256 fingerprints for drift detection and golden comparisons.

**Inputs:**

- `repo_files[]` — relative file paths
- `entities` — model entity groups
- `endpoints` — route list

**Algorithm:**

1. Canonicalize JSON (sorted keys, sorted list items).
2. `SHA-256` hex digest per bucket.

**Output:**

```json
{
  "repo_hash": "...",
  "entities_hash": "...",
  "endpoints_hash": "..."
}
```

**Module:** `apkg.fingerprint.FingerprintCalculator`

---

### Exporters

**Purpose:** Render the Knowledge Model for humans and tools.

| Exporter | Format | File |
|----------|--------|------|
| `MarkdownExporter` | Sections + tables | `README.md` |
| `JSONExporter` | Pretty JSON (`indent=2`, `sort_keys`) | `model.json` |
| `MermaidExporter` | `graph LR` relationships | `architecture.mmd` |

**Module:** `apkg.exporters`

---

## Data flow

### Input

| Input | Type | Description |
|-------|------|-------------|
| `repo_path` | `Path` / string | Root of Java project (or single file) |
| `--out` | `Path` | Output directory (CLI) |

### Processing (accumulated state)

| Stage | Adds to pipeline state |
|-------|------------------------|
| Scanner | `java_files: list[Path]` |
| Detector | `detection: dict` → later in `metadata` |
| Parser | `parser_output.classes[]` with `file`, `line` |
| Analyzer | `entities[]` (+ implicit endpoints) |
| ModelBuilder | `knowledge_model` (validated JSON) |
| Exporters | Files on disk |

### Output

| Artifact | Content |
|----------|---------|
| `model.json` | Full knowledge model |
| `README.md` | Human documentation |
| `architecture.mmd` | Mermaid architecture diagram |
| `analysis_report.json` | `{ model, errors, timing }` |
| `error_report.json` | Structured errors (if any) |

### Pipeline return value

```python
{
  "model": { ... } | None,
  "errors": [ { "code": "PARSE_001", "message": "...", "step": "parser", ... } ],
  "timing": { "scanner": 0.12, "detector": 0.05, "parser": 1.4, "analyzer": 0.02, "model": 0.01, "total": 1.6 }
}
```

---

## Error handling

### Error codes

Defined in `apkg.errors.ErrorCode`:

| Code | Module | Typical cause |
|------|--------|---------------|
| `SCAN_001` | Scanner | Path not found |
| `SCAN_002` | Scanner | I/O failure during scan |
| `DET_001` | Detector | Detection exception |
| `PARSE_001` | Parser | Missing or unparseable file |
| `PARSE_002` | Parser | Parser subsystem failure |
| `ANALYZE_001` | Analyzer | Analysis failure |
| `MODEL_001` | Model | Build/validation failure |
| `LIMIT_001` | Pipeline | Size/time/file limits (spec) |
| `INVALID_001` | Detector | Invalid repository path |

### Graceful degradation

```
┌─────────────────────────────────────────────────────────┐
│  Error in one .java file  →  PARSE_001, continue scan   │
│  Detector fails           →  empty detection, continue  │
│  Analyzer fails           →  stop, model = null           │
│  Model fails              →  MODEL_001, model = null      │
│  Repo missing             →  SCAN_001, immediate return   │
└─────────────────────────────────────────────────────────┘
```

Each module exposes `*_safe()` methods that append to a shared `ErrorCollector` without raising.

### Reporting

- **Per-run:** `errors[]` in pipeline result.
- **On disk:** `error_report.json` when `--out` is set and errors exist.
- **Fields:** `code`, `message`, `entity`, `file`, `line`, `suggestion`, `step`.

---

## Performance

### Target benchmarks (V1 specification)

| Project size | Files (approx.) | Target time |
|--------------|-----------------|-------------|
| Small | &lt; 100 | &lt; 30 s |
| Medium | 100 – 1,000 | &lt; 60 s |
| Large | 1,000 – 5,000 | &lt; 120 s |

Hard limits (spec): **5,000 files**, **200 MB**, **120 s** total timeout.

### Dominant costs

1. **Parser** — Tree-sitter parse per `.java` file (linear in file count/size).
2. **Scanner** — Filesystem walk (`rglob`).
3. **Detector / Analyzer / Model** — Typically small vs parse.

### Optimization strategies

| Strategy | Status / plan |
|----------|----------------|
| Sorted deterministic scan | Implemented |
| Per-file parse isolation | Implemented (`parse_file_safe`) |
| Skip `target/`, `build/`, `.git` | Planned (V1.1 ignore patterns) |
| Parallel parsing | Planned (V2 async) |
| Incremental fingerprint diff | Planned (CI integration) |
| Parse cache keyed by file hash | Planned |
| Early exit on `LIMIT_001` | Planned |

### Observability

`Pipeline.run()` returns `timing` per stage to profile bottlenecks:

```json
"timing": {
  "scanner": 0.08,
  "detector": 0.04,
  "parser": 12.5,
  "analyzer": 0.03,
  "model": 0.02,
  "total": 12.67
}
```

Use these metrics to validate benchmark targets on representative repositories (e.g. `examples/spring-basic/`).

---

## Package layout

```
apkg/
├── scanner/          # File discovery
├── detector/         # Stack detection
├── parsers/          # JavaParser (tree-sitter)
├── analyzer/         # Entities, relations, endpoints
├── model/            # ModelBuilder + MODEL_SCHEMA_V1
├── confidence/       # ConfidenceScorer
├── fingerprint/      # FingerprintCalculator
├── exporters/        # Markdown, JSON, Mermaid
├── errors/           # ErrorCode, ErrorReport
├── pipeline/         # Pipeline orchestration
└── cli/              # Click CLI (apkg analyze)
```

---

## Related documents

- [Specification v1.0](./specification.md) — schema, error codes, limitations
- Example project: `examples/spring-basic/`
- Golden baseline: `examples/spring-basic/.golden/`
