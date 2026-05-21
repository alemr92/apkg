# APKG Architecture

## System Architecture

```mermaid
graph TB
    subgraph Input["Input"]
        A["📁 Repository"]
    end

    subgraph Core["Core Processing"]
        B["🔍 Scanner"]
        C["🎯 Detector"]
        D["🌳 Parser"]
        E["📊 Analyzer"]
    end

    subgraph Model["Model Generation"]
        F["🏗️ ModelBuilder"]
        G["⭐ ConfidenceScorer"]
        H["🔐 FingerprintCalculator"]
    end

    subgraph Output["Output"]
        I["📝 MarkdownExporter"]
        J["📋 JSONExporter"]
        K["📊 MermaidExporter"]
    end

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    H --> I
    H --> J
    H --> K

    style A fill:#e3f2fd,color:#1565c0
    style B fill:#fff3e0,color:#e65100
    style C fill:#f3e5f5,color:#6a1b9a
    style D fill:#e8f5e9,color:#2e7d32
    style E fill:#fce4ec,color:#c2185b
    style F fill:#ede7f6,color:#3949ab
    style G fill:#fff9c4,color:#f57f17
    style H fill:#ffebee,color:#b71c1c
    style I fill:#c8e6c9,color:#1b5e20
    style J fill:#bbdefb,color:#0d47a1
    style K fill:#ffe0b2,color:#e65100
```

### Data Flow

1. **Scanner** → Finds all `.java` files recursively
2. **Detector** → Identifies language, build tool, framework
3. **Parser** → tree-sitter extracts AST
4. **Analyzer** → Extracts entities and relationships
5. **ModelBuilder** → Creates Knowledge Model JSON
6. **ConfidenceScorer** → Assigns confidence (0.0–1.0)
7. **FingerprintCalculator** → Generates deterministic hashes
8. **Exporters** → Generates Markdown, JSON, Mermaid outputs

## Internal Architecture: Deep Dive

### Data Flow Through Pipeline

#### Stage 1: Discovery (Scanner)

Input: File system path
Output: List of .java files

```
repository/
  ├── UserController.java ✓ (included)
  ├── UserService.java ✓ (included)
  ├── README.md ✗ (filtered)
  └── config.properties ✗ (filtered)
```

Code flow:
1. Start at root_path
2. Recursively walk directories
3. Filter by .java extension
4. Return sorted list
5. Cache results

#### Stage 2: Reconnaissance (Detector)

Input: List of file paths
Output: Language, build tool, framework info

Detects:
- pom.xml → Maven
- build.gradle → Gradle
- @RestController → Spring Boot
- @Service → Spring
- @Repository → Spring Data

Confidence assignment:
- Explicit annotation: 0.95
- Pattern match: 0.70
- Fallback: 0.50

#### Stage 3: Parsing (Parser)

Input: .java files
Output: AST (Abstract Syntax Tree)

Uses tree-sitter:
1. Load Java grammar
2. Parse file content
3. Extract AST
4. Navigate tree
5. Extract annotations, classes, methods

#### Stage 4: Analysis (Analyzer)

Input: AST list
Output: Entities + relationships

Extracts:
- Controllers (from @RestController)
- Services (from @Service)
- Repositories (from @Repository)
- DTOs (from patterns)
- Methods (all public methods)
- Endpoints (from @RequestMapping)
- Relationships (method calls)

#### Stage 5: Modeling (ModelBuilder)

Input: Entities + relationships
Output: Knowledge Model JSON

Structure:
```json
{
  "schema_version": "1.0",
  "metadata": {
    "generated_at": "2026-05-20T...",
    "apkg_version": "1.0.0"
  },
  "entities": {
    "controllers": [
      {
        "name": "UserController",
        "file": "UserController.java",
        "line": 10,
        "methods": [...],
        "annotations": ["@RestController", "@RequestMapping"],
        "confidence": 0.95
      }
    ]
  }
}
```

#### Stage 6-8: Enrichment

Confidence: Add 0.0-1.0 scores
Fingerprints: Add SHA-256 hashes
Exporters: Generate outputs

### Memory Model

Input: Repository (1GB max)
↓
Scanner output: File list (KB)
↓
Detector output: Metadata (KB)
↓
Parser output: AST (MB) - MEMORY INTENSIVE
↓
Analyzer output: Entities (MB)
↓
Model output: JSON (MB)
↓
Exporters output: Files (MB)

Memory usage:
- Small repos: <100MB
- Medium repos: 100-500MB
- Large repos: >500MB (limited to 5K files)

### Error Recovery

Each stage has try-catch:
1. Parse error → Log PARSE_001
2. Continue with next file
3. Collect errors in error_report.json
4. Return partial results

### Performance Optimization

Caching:
- Scanner results cached
- Parsed ASTs cached
- Model validated once

Parallel processing (V2):
- Parse multiple files
- Analyze in batches

---

## Class Diagram

Conceptual UML view of core classes. Convention: **`-`** private attributes, **`+`** public methods. See [Developer Guide](developer_guide.md) for exact runtime APIs.

```mermaid
classDiagram
    class Scanner {
        -root: Path
        +scan() List~Path~
        +scan_safe(collector) List~Path~
    }

    class Detector {
        -root: Path
        +detect() dict
        +detect_safe(collector) dict
        -_detect_impl() dict
    }

    class JavaParser {
        +parse_file(path) dict
        +parse_file_safe(path, collector) dict
        +parse_source(source) dict
        +parse_source_safe(source, collector) dict
    }

    class Entity {
        +name: str
        +type: str
        +file: str
        +line: int
        +methods: list
        +annotations: list
    }

    class Analyzer {
        -parser_output: dict
        +analyze() List~Entity~
        +analyze_safe(collector) List~Entity~
    }

    class ModelBuilder {
        -metadata: dict
        +build(analyzer_output) dict
        -_validate(model) void
    }

    class ConfidenceScorer {
        -strategy: str
        +score(entity) dict
    }

    class FingerprintCalculator {
        +calculate(repo_files, entities, endpoints) dict
        -_canonicalize(obj) Any
        -_sha256_hex(payload) str
    }

    class Pipeline {
        +run(repo_path, output_dir) dict
        -_maybe_write_errors(collector, output_dir) void
    }

    class MarkdownExporter {
        +export(model) str
    }

    class JSONExporter {
        +export(model) str
    }

    class MermaidExporter {
        +export(model) str
    }

    Scanner --> Detector : repo path
    Scanner --> JavaParser : java files
    JavaParser --> Analyzer : parser_output
    Analyzer --> ModelBuilder : entities
    ModelBuilder --> MarkdownExporter : model
    ModelBuilder --> JSONExporter : model
    ModelBuilder --> MermaidExporter : model
    ModelBuilder ..> ConfidenceScorer : optional
    ModelBuilder ..> FingerprintCalculator : optional
    Pipeline --> Scanner : orchestrates
    Pipeline --> Detector
    Pipeline --> JavaParser
    Pipeline --> Analyzer
    Pipeline --> ModelBuilder
```

Each box shows:

- **Private attributes** (`-`) — internal state
- **Public methods** (`+`) — callable API
- **Solid arrows** — primary data flow
- **Dotted arrows** (`..>`) — optional post-processing (not in default CLI path)

---

## Table of contents

1. [System Architecture](#system-architecture)
2. [Internal Architecture: Deep Dive](#internal-architecture-deep-dive)
3. [Class Diagram](#class-diagram)
4. [Component diagram](#component-diagram)
5. [Execution Flow (Sequence Diagram)](#execution-flow-sequence-diagram)
6. [Modules detail](#modules-detail)
7. [Data flow](#data-flow)
8. [Error handling](#error-handling)
9. [Performance](#performance)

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

## Execution Flow (Sequence Diagram)

This sequence diagram shows the execution order, who talks to whom, the data passed between stages, and the final result returned to the user.

```mermaid
sequenceDiagram
  actor User
  participant Pipeline
  participant Scanner
  participant Detector
  participant Parser
  participant Analyzer
  participant ModelBuilder
  participant ConfidenceScorer
  participant FingerprintCalc
  participant Exporters
    
  User->>Pipeline: run(repo_path)
    
  Pipeline->>Scanner: scan(repo_path)
  Scanner->>Scanner: _find_java_files()
  Scanner-->>Pipeline: List[Path]
    
  Pipeline->>Detector: detect(java_files)
  Detector->>Detector: _detect_language()
  Detector->>Detector: _detect_framework()
  Detector-->>Pipeline: {language, framework}
    
  Pipeline->>Parser: parse(java_files)
  Parser->>Parser: _extract_classes()
  Parser->>Parser: _extract_annotations()
  Parser-->>Pipeline: List[AST]
    
  Pipeline->>Analyzer: analyze(ast_list)
  Analyzer->>Analyzer: _extract_entities()
  Analyzer->>Analyzer: _detect_relationships()
  Analyzer-->>Pipeline: {entities, relations}
    
  Pipeline->>ModelBuilder: build(entities, relations)
  ModelBuilder->>ModelBuilder: _create_schema()
  ModelBuilder-->>Pipeline: Knowledge Model JSON
    
  Pipeline->>ConfidenceScorer: score(model)
  ConfidenceScorer->>ConfidenceScorer: _min_strategy()
  ConfidenceScorer-->>Pipeline: scored model
    
  Pipeline->>FingerprintCalc: calculate(model)
  FingerprintCalc->>FingerprintCalc: _sha256_canonical()
  FingerprintCalc-->>Pipeline: fingerprints
    
  Pipeline->>Exporters: export(model)
  Exporters->>Exporters: markdown_export()
  Exporters->>Exporters: json_export()
  Exporters->>Exporters: mermaid_export()
  Exporters-->>Pipeline: {README.md, model.json, diagram.mmd}
    
  Pipeline-->>User: Analysis Complete
```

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
