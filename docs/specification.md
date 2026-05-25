# APKG Specification v1.0

## Table of contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Architecture Diagram](#architecture-diagram)
4. [Knowledge Model Schema](#knowledge-model-schema)
5. [Features](#features)
6. [Limitations](#limitations)
7. [Error codes](#error-codes)
8. [CLI and outputs](#cli-and-outputs)

---

## Overview

### What is APKG

**APKG** (AI Project Knowledge Generator) is a deterministic static analysis tool that inspects a software repository and produces a structured **Knowledge Model** describing architecture-relevant entities (controllers, services, repositories, DTOs), relationships, and HTTP endpoints.

The output is designed for:

- Documentation generation
- Architecture review
- CI golden tests and regression detection
- Downstream tooling (diagrams, portals, governance checks)

APKG does **not** execute the application. It reads source files and build metadata only.

### Philosophy

| Principle | Meaning |
|-----------|---------|
| **Determinism** | Same repository state produces the same model (stable ordering, canonical serialization). |
| **Reproducibility** | Fingerprints (SHA-256) and golden baselines can be compared across runs. |
| **Traceability** | Every entity references `file` and `line` where possible. |
| **Graceful degradation** | Errors are collected per step; one bad file does not crash the entire run. |

### Use cases

- **Onboarding**: Generate `README.md` and `architecture.mmd` for a Spring Boot service.
- **Architecture snapshots**: Store `model.json` in CI and diff against a golden baseline.
- **Governance**: Validate presence of expected controllers, services, and API routes.
- **Knowledge packaging**: Feed a stable JSON model into external systems (V2+ async, V3+ LLM enrichment).

---

## Architecture

### Modules

| Module | Responsibility |
|--------|----------------|
| **Scanner** | Recursively find `.java` files under a repository path. |
| **Detector** | Infer language, build tool (Maven/Gradle), frameworks (e.g. Spring Boot). |
| **Parser** | Parse Java sources with Tree-sitter; extract classes, interfaces, methods, annotations. |
| **Analyzer** | Classify entities (controller, service, repository, dto), relationships, endpoints. |
| **Model** (`ModelBuilder`) | Build validated Knowledge Model JSON (schema v1.0). |
| **Exporters** | Render model to Markdown, JSON, Mermaid. |
| **Pipeline** | Orchestrate modules, timing, errors, artifacts. |
| **Confidence** | Score entity classification confidence (annotation, pattern, location). |
| **Fingerprint** | SHA-256 hashes for repo files, entities, endpoints. |
| **Errors** | Structured `ErrorCode`, `ErrorReport`, `error_report.json`. |

### Data flow

```
  repo_path
      │
      ▼
 ┌─────────┐     java_files[]
 │ Scanner │
 └────┬────┘
      │
      ├──────────────────┐
      ▼                  ▼
 ┌──────────┐      ┌─────────┐
 │ Detector │      │ Parser  │──► parser_output { classes[] }
 └────┬─────┘      └────┬────┘
      │                 │
      │ detection       ▼
      │            ┌──────────┐
      └──────────► │ Analyzer │──► entities[]
                   └────┬─────┘
                        ▼
                 ┌──────────────┐
                 │ ModelBuilder │──► knowledge_model
                 └──────┬───────┘
                        ▼
              ┌─────────────────────┐
              │ Exporters           │
              │  • Markdown (README)│
              │  • JSON (model.json)│
              │  • Mermaid (.mmd)   │
              └─────────────────────┘
```

### Conceptual diagram (components)

```
+------------------+       +------------------+
|   User / CI      |       |  examples/       |
|   apkg analyze   |       |  spring-basic    |
+--------+---------+       +--------+---------+
         |                          |
         v                          v
+--------------------------------------------------+
|                    Pipeline                       |
|  Scanner -> Detector -> Parser -> Analyzer ->    |
|  ModelBuilder -> Exporters                        |
+--------------------------------------------------+
         |                |
         v                v
   model.json      error_report.json
   README.md       (on errors)
   architecture.mmd
```

---

## Architecture Diagram

```mermaid
graph LR
    A[Repository] --> B[Scanner]
    B --> C[Detector]
    C --> D[Parser<br/>tree-sitter]
    D --> E[Analyzer]
    E --> F[ModelBuilder]
    F --> G[ConfidenceScorer]
    G --> H[FingerprintCalculator]
    H --> I{Exporters}
    I --> J[Markdown]
    I --> K[JSON]
    I --> L[Mermaid]

    style A fill:#e1f5ff
    style B fill:#fff3e0
    style C fill:#f3e5f5
    style D fill:#e8f5e9
    style E fill:#fce4ec
    style F fill:#ede7f6
    style G fill:#fff9c4
    style H fill:#ffebee
    style J fill:#c8e6c9
    style K fill:#bbdefb
    style L fill:#ffe0b2
```

---

## Knowledge Model Schema

### Schema version

All conforming documents declare:

```json
"schema_version": "1.0"
```

Validation uses JSON Schema (`MODEL_SCHEMA_V1` in `apkg.model.model_builder`) via `jsonschema` when installed.

### Top-level structure (required)

```json
{
  "schema_version": "1.0",
  "metadata": { },
  "entities": {
    "controllers": [],
    "services": [],
    "repositories": [],
    "dtos": [],
    "events": []
  },
  "relations": {
    "calls": [],
    "dependencies": []
  }
}
```

### Extended export (full model)

The CLI and `JSONExporter` may include additional keys (e.g. `endpoints`, `detection` inside `metadata`) beyond the strict schema subset. Strict validation applies to `schema_version`, `metadata`, `entities`, and `relations` only.

### `metadata`

| Field | Required | Description |
|-------|----------|-------------|
| `generated_at` | Yes | ISO-8601 UTC timestamp. |
| `apkg_version` | Yes | APKG package version (e.g. `1.0.0`). |
| `project_path` | No | Absolute or relative path analyzed. |
| `detection` | No | Output of Detector module. |

**Example:**

```json
"metadata": {
  "generated_at": "2026-05-20T12:00:00+00:00",
  "apkg_version": "1.0.0",
  "project_path": "/path/to/examples/spring-basic",
  "detection": {
    "language": { "name": "Java", "confidence": 0.95 },
    "build_tool": { "name": "Maven", "confidence": 0.95 },
    "frameworks": [{ "name": "Spring Boot", "confidence": 0.95 }]
  }
}
```

### `entities`

Each group is an array of entity objects:

| Field | Type | Description |
|-------|------|-------------|
| `name` | string | Class or interface name. |
| `type` | string | Semantic type (controller, service, repository, dto, event). |
| `file` | string | Relative path to source file. |
| `line` | integer | Line hint (often `1` in V1). |
| `methods` | array | Method names. |
| `annotations` | array | Simple annotation names (e.g. `RestController`). |

**Controller example:**

```json
{
  "name": "UserController",
  "type": "controller",
  "file": "src/main/java/com/example/UserController.java",
  "line": 1,
  "methods": ["listUsers", "getUser", "createUser"],
  "annotations": ["RestController", "RequestMapping"]
}
```

**Service example:**

```json
{
  "name": "UserService",
  "type": "service",
  "file": "src/main/java/com/example/UserService.java",
  "line": 1,
  "methods": ["findAll", "findById", "create"],
  "annotations": ["Service"]
}
```

**Repository example (interface):**

```json
{
  "name": "UserRepository",
  "type": "repository",
  "file": "src/main/java/com/example/UserRepository.java",
  "line": 1,
  "methods": [],
  "annotations": ["Repository"]
}
```

### `relations`

#### `calls`

Directed edges between entity names (heuristic prefix matching in V1):

```json
"calls": [
  { "from": "UserController", "to": "UserService" },
  { "from": "UserService", "to": "UserRepository" }
]
```

#### `dependencies`

Reserved for future dependency graph edges. V1 returns `[]`.

### `endpoints` (export extension)

Not part of strict schema v1.0 validation, but included in full exports:

```json
"endpoints": [
  {
    "method": "GET",
    "route": "/api/users",
    "controller": "UserController"
  }
]
```

### Validation

- **Strict subset**: `schema_version`, `metadata`, `entities`, `relations` validated against `MODEL_SCHEMA_V1`.
- **Tooling**: `ModelBuilder` and `JSONExporter` invoke `jsonschema.Draft202012Validator` when `jsonschema` is installed.
- **Golden tests**: Compare outputs under `examples/spring-basic/.golden/`.

---

## Features

### Deterministic analysis

- Scanner returns sorted file paths.
- JSON export uses `sort_keys=True` and fixed indentation.
- Fingerprints use canonical JSON ordering.

### Full traceability

- Entities carry `file` and `line`.
- Errors reference `file`, `line`, and `entity` when available.

### Reproducible fingerprints

`FingerprintCalculator` produces:

```json
{
  "repo_hash": "<sha256>",
  "entities_hash": "<sha256>",
  "endpoints_hash": "<sha256>"
}
```

Same canonical input yields the same hashes.

### Confidence scoring

`ConfidenceScorer` applies a **MIN** strategy over factors:

| Factor | Typical signal |
|--------|----------------|
| Annotation | `@RestController`, `@Service`, `@Repository` → 0.95 |
| Pattern | `*Controller`, `*Service` naming → 0.70 |
| Location | Package/path heuristics → 0.50 fallback |

Returns `confidence`, `factors`, and `breakdown`.

### Multiple exporters

| Exporter | Output |
|----------|--------|
| `MarkdownExporter` | Human-readable `README.md` |
| `JSONExporter` | `model.json` |
| `MermaidExporter` | `architecture.mmd` (`graph LR`) |

---

## Limitations

### V1 scope

| Area | V1 support |
|------|------------|
| Languages | **Java baseline, Python groundwork** |
| Frameworks | **Spring Boot** (heuristic via `pom.xml` / Gradle) |
| Stereotypes | `@RestController`, `@Service`, `@Repository`, `@Component`, DTO naming |
| Parser | Tree-sitter; classes and interfaces |

> **Note:** The codebase now includes mult-language groundwork. Java remains the default analysis path, and Python is supported through a real parser; additional languages are only analyzed when a parser is explicitly registered.

### Event detection groundwork

APKG now recognizes simple static event-like classes as a first step toward V2 event analysis. The current heuristic is intentionally conservative:

- class names ending with `Event` or `Evt` are treated as events,
- event entities keep `file`, `line`, and method metadata,
- event results are serialized in the canonical model so downstream exporters can surface them consistently.

This is groundwork, not a full event-stream or runtime listener analysis.

### Cache hardening

APKG now uses a content hash as part of the parse-cache signature so unchanged files can be reused safely even when timestamps are noisy or content changes keep the same size.

The cache still preserves parser identity and schema version checks, which keeps invalidation deterministic across parser upgrades and schema changes.

### Service batch orchestration

The reusable analysis service now exposes both synchronous and asynchronous batch execution paths.

- Batch results stay ordered by the input project list.
- Each project still receives its own output directory and artifacts.
- The async entrypoint uses the same pipeline contract as the synchronous one, so callers can switch execution mode without changing request shape.
- The service remains the orchestration boundary for future API exposure.

### Extended entities

The canonical model now also includes `events` in the entity inventory. Event-like classes are treated conservatively and remain a semantic overlay rather than a runtime event-stream analysis.

### Resource limits (specified targets)

| Limit | Value |
|-------|-------|
| Max files | 5,000 |
| Max repository size | 200 MB |
| Max run time | 120 seconds |

> **Note:** Limits are defined for V1 specification; enforcement via `LIMIT_001` may be partial until fully implemented in Scanner/Pipeline.

### Python parser support

APKG now includes a real Python parser for the same model contract used by Java. The current supported patterns are intentionally small and deterministic:

- Top-level class definitions with source file and line metadata
- Methods defined with `def` inside classes, preserved in source order
- Class heuristics for `controller`, `service`, and `repository` based on class names and decorators
- Method heuristics for simple HTTP-style decorators such as `@get`, `@post`, `@put`, `@delete`, and `@route`
- Output compatible with the analyzer, model builder, exporters, and endpoint pipeline

Python is still a grounded baseline, not a full language front-end. The registry-based design is the intended path for adding future languages without changing the pipeline orchestration.

### Not in V1

| Capability | Planned |
|------------|---------|
| Async / parallel pipeline | V2 |
| Multi-language analysis | V2 groundwork |
| Semantic model universal | V2 |
| Graph engine / architecture scoring | V2 |
| Insights engine | V2 |
| Dashboard redesign | V2 |
| Audit-style PDF/HTML reports | V2 |
| FastAPI service layer | V2 |
| LLM enrichment / natural language summaries | V3 |
| Non-Spring Java frameworks | Future |
| Deep type inference / call graph | Future |

---

## Error codes

Errors are reported as structured objects:

```json
{
  "code": "PARSE_001",
  "message": "Java file not found: ...",
  "entity": null,
  "file": "path/to/File.java",
  "line": null,
  "suggestion": "Fix Java syntax or exclude invalid files from analysis.",
  "step": "parser"
}
```

When any errors occur during CLI analysis, **`error_report.json`** is written to the output directory.

### Code reference

| Code | Step | Meaning |
|------|------|---------|
| `SCAN_001` | scanner | Repository path does not exist. |
| `SCAN_002` | scanner | Scanner I/O or traversal failure. |
| `DET_001` | detector | Detector failed (build files, traversal). |
| `PARSE_001` | parser | Per-file parse failure or missing file. |
| `PARSE_002` | parser | Parser step catastrophic failure. |
| `ANALYZE_001` | analyzer | Analyzer could not process parser output. |
| `MODEL_001` | model | Model build or schema validation failed. |
| `LIMIT_001` | scanner | Resource limit exceeded (files/size/time). |
| `INVALID_001` | scanner | Invalid input path or argument. |

### How to interpret

1. **Check `step`** — identifies which module failed.
2. **Read `message`** — human-readable cause.
3. **Apply `suggestion`** — recommended remediation.
4. **Inspect `file` / `line`** — locate source when present.
5. **Pipeline result** — `run()` returns `{ "model": ..., "errors": [...], "timing": {...} }`; model may be partial or `null` on hard failure.

### Graceful degradation rules

- Missing repo path → `SCAN_001`, no model.
- Single bad `.java` file → `PARSE_001`, other files still parsed.
- Detector failure → empty detection, pipeline continues.
- Analyzer failure with no entities → stop without model.
- Model failure → `MODEL_001`, `error_report.json` written.

---

## CLI and outputs

### Command

```bash
apkg analyze <path> --out ./output
```

Default output directory: `./output`

### Artifacts

| File | Description |
|------|-------------|
| `model.json` | Knowledge model (JSON) |
| `README.md` | Markdown export |
| `architecture.mmd` | Mermaid diagram |
| `analysis_report.json` | Pipeline result (`model`, `errors`, `timing`) |
| `error_report.json` | Structured errors (when errors exist) |

### Example project

Golden baseline for tests:

```
examples/spring-basic/
  pom.xml
  src/main/java/com/example/
    UserController.java
    UserService.java
    UserRepository.java
  .golden/          # expected outputs
```

Regenerate baseline:

```bash
python -m apkg analyze examples/spring-basic --out examples/spring-basic/.golden
```

---

## Version history

| Version | Date | Notes |
|---------|------|-------|
| 1.0 | 2026 | Initial specification: Java/Spring Boot, schema v1.0, CLI, exporters, errors, fingerprints, confidence. |
