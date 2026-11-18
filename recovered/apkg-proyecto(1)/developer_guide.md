# APKG Developer Guide

Internal guide for contributors and integrators building on APKG.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Module Documentation](#module-documentation)
3. [Class Diagrams](#class-diagrams)
4. [Data Flow](#data-flow)
5. [Using APKG as a Library](#using-apkg-as-a-library)
6. [Extending APKG](#extending-apkg)
7. [Testing Guide](#testing-guide)

---

## Architecture Overview

### Ten core modules

| # | Module | Package | Responsibility |
|---|--------|---------|----------------|
| 1 | **Scanner** | `apkg.scanner` | Discover `*.java` files |
| 2 | **Detector** | `apkg.detector` | Language, build tool, framework |
| 3 | **Parser** | `apkg.parsers` | Tree-sitter AST → class metadata |
| 4 | **Analyzer** | `apkg.analyzer` | Entities, relationships, endpoints |
| 5 | **Model** | `apkg.model` | Knowledge Model JSON + schema validation |
| 6 | **Confidence** | `apkg.confidence` | Per-entity confidence scores |
| 7 | **Fingerprint** | `apkg.fingerprint` | SHA-256 reproducible hashes |
| 8 | **Exporters** | `apkg.exporters` | Markdown, JSON, Mermaid output |
| 9 | **Errors** | `apkg.errors` | Structured error codes and reports |
| 10 | **Pipeline** | `apkg.pipeline` | Orchestration, timing, CLI integration |

**CLI** (`apkg.cli`) wraps `Pipeline` + exporters for the `apkg analyze` command.

### How modules communicate

Modules do **not** call each other directly except through **Pipeline**. Data passes as plain Python structures (`list[Path]`, `dict`, `list[Entity]`).

```
Repository path
    → Scanner → list[Path]
    → Detector(repo) → detection dict (parallel metadata)
    → Parser(files) → { "classes": [...] }
    → Analyzer(parser_output) → list[Entity]
    → ModelBuilder(entities) → knowledge_model dict
    → Exporters(model) → files on disk
```

Optional post-processing (not wired in default CLI):

- `ConfidenceScorer.score(entity)` per entity
- `FingerprintCalculator.calculate(...)` for drift detection

### Full data flow

| Step | Input | Output | Errors |
|------|-------|--------|--------|
| Scanner | `repo_path` | `java_files: list[Path]` | `SCAN_001`, `SCAN_002` |
| Detector | `repo_path` | `detection: dict` | `DET_001`, `INVALID_001` |
| Parser | `java_files` | `parser_output: dict` | `PARSE_001`, `PARSE_002` |
| Analyzer | `parser_output` | `entities: list[Entity]` | `ANALYZE_001` |
| ModelBuilder | `entities` | `model: dict` | `MODEL_001` |
| Exporters | `model` | `README.md`, `model.json`, `.mmd` | — |

---

## Module Documentation

### Scanner Module

**Purpose:** Find and filter Java source files under a repository root.

**Classes:**

| Class | Description |
|-------|-------------|
| `Scanner` | Frozen dataclass; holds `root: Path` |

**Public API:**

| Method | Signature | Returns |
|--------|-----------|---------|
| `__init__` | `(root: str \| Path)` | `Scanner` |
| `scan` | `()` | `list[Path]` — delegates to `scan_safe()` |
| `scan_safe` | `(collector: ErrorCollector \| None = None)` | `list[Path]` — never raises |

**Behavior:**

- Missing path → `[]` + `SCAN_001`
- Single `.java` file → `[path]`
- Directory → sorted `rglob("*.java")`

**Usage example:**

```python
from pathlib import Path
from apkg.scanner import Scanner

scanner = Scanner("./my-repo")
java_files = scanner.scan()
print(f"Found {len(java_files)} Java files")
```

**Relationships:**

- **Input to:** Parser (via Pipeline)
- **Uses:** `pathlib.Path`, `apkg.errors`

---

### Detector Module

**Purpose:** Detect language, build tool, and frameworks from filesystem markers.

**Classes:**

| Class | Description |
|-------|-------------|
| `Detector` | Frozen dataclass; holds `root: Path` |

**Public API:**

| Method | Signature | Returns |
|--------|-----------|---------|
| `__init__` | `(root: str \| Path)` | `Detector` |
| `detect` | `()` | `dict` — full detection payload |
| `detect_safe` | `(collector: ErrorCollector \| None = None)` | `dict` — never raises |

**Output shape:**

```python
{
    "language": {"name": "Java", "confidence": 0.95},
    "build_tool": {"name": "Maven", "confidence": 0.95},
    "frameworks": [{"name": "Spring Boot", "confidence": 0.95}],
}
```

**Usage example:**

```python
from apkg.detector import Detector

detector = Detector("./my-repo")
detection = detector.detect()
language = detection["language"]["name"]       # "Java" or None
frameworks = [f["name"] for f in detection["frameworks"]]  # ["Spring Boot"]
```

**Relationships:**

- Runs on **repository path** (not file list)
- **Output merged into** `ModelBuilder.metadata["detection"]`
- **Uses:** `pom.xml`, `build.gradle`, `*.java` presence

---

### Parser Module

**Purpose:** Parse Java source with Tree-sitter; extract classes, interfaces, methods, annotations.

**Classes:**

| Class | Description |
|-------|-------------|
| `JavaParser` | Stateless parser (frozen dataclass) |

**Public API:**

| Method | Signature | Returns |
|--------|-----------|---------|
| `parse_file` | `(path: str \| Path)` | `dict` |
| `parse_file_safe` | `(path, collector=None)` | `dict` — per-file errors |
| `parse_source` | `(source: str)` | `dict` |
| `parse_source_safe` | `(source, collector=None)` | `dict` |

**Output shape:**

```python
{
    "classes": [
        {
            "name": "UserController",
            "annotations": ["RestController"],
            "annotations_raw": ["@RestController", '@RequestMapping("/api")'],
            "stereotype": "RestController",
            "methods": [{"name": "hello", "annotations": ["GetMapping"], "annotations_raw": [...]}],
            "kind": "class",  # or "interface"
        }
    ],
    "methods": [...],      # flat list
    "annotations": [...],    # aggregated stereotype names
}
```

**Usage example:**

```python
from pathlib import Path
from apkg.parsers import JavaParser

parser = JavaParser()
result = parser.parse_file(Path("src/UserController.java"))
for cls in result["classes"]:
    print(cls["name"], cls["annotations"])
```

**Pipeline enrichment:** Pipeline adds `file` and `line` to each class dict before Analyzer.

**Relationships:**

- **Input from:** Scanner file list
- **Output to:** Analyzer
- **Depends on:** `tree_sitter`, `tree_sitter_java`

---

### Analyzer Module

**Purpose:** Extract architectural entities, relationships, and HTTP endpoints from parser output.

**Classes:**

| Class | Field | Description |
|-------|-------|-------------|
| `Entity` | `name, type, file, line, methods, annotations` | Single analyzed item |
| `Analyzer` | `parser_output: dict` | Holds `{ "classes": [...] }` |

**Entity types:** `controller`, `service`, `repository`, `dto`, `relationship`, `endpoint`

**Public API:**

| Method | Signature | Returns |
|--------|-----------|---------|
| `__init__` | `(parser_output: dict)` | `Analyzer` |
| `analyze` | `()` | `list[Entity]` |
| `analyze_safe` | `(collector=None)` | `list[Entity]` |

**Usage example:**

```python
from apkg.analyzer import Analyzer

parser_output = {"classes": [...]}  # from JavaParser + file paths
analyzer = Analyzer(parser_output)
entities = analyzer.analyze()

controllers = [e for e in entities if e.type == "controller"]
endpoints = [e for e in entities if e.type == "endpoint"]
```

**Relationship detection:** Prefix heuristics (`UserController` → `UserService` → `UserRepository`).

**Relationships:**

- **Input from:** Parser
- **Output to:** ModelBuilder (entity list) + endpoint list derived in Pipeline

---

### ModelBuilder Module

**Purpose:** Build validated Knowledge Model JSON (schema v1.0).

**Classes:**

| Class | Description |
|-------|-------------|
| `ModelBuilder` | `metadata: dict \| None` optional preset |
| `MODEL_SCHEMA_V1` | JSON Schema constant |

**Public API:**

| Method | Signature | Returns |
|--------|-----------|---------|
| `__init__` | `(metadata: dict \| None = None)` | `ModelBuilder` |
| `build` | `(analyzer_output: Iterable \| Mapping)` | `dict` — validated model |
| `_validate` | `(model: dict)` | raises `jsonschema.ValidationError` |

**Usage example:**

```python
from apkg.model import ModelBuilder

builder = ModelBuilder(metadata={"project_path": "./my-repo"})
model = builder.build(entities)  # list[Entity] from Analyzer
model["endpoints"] = [...]       # Pipeline adds this after build

import json
print(json.dumps(model, indent=2))
```

**Relationships:**

- **Input from:** Analyzer entities
- **Validates with:** `jsonschema` + `MODEL_SCHEMA_V1`
- **Output to:** Exporters, JSON files, fingerprints

---

### Confidence Module

**Purpose:** Assign confidence scores (0.0–1.0) to entity classifications.

**Classes:**

| Class | Description |
|-------|-------------|
| `ConfidenceScorer` | `strategy: str = "min"` |

**Public API:**

| Method | Signature | Returns |
|--------|-----------|---------|
| `score` | `(entity)` | `dict` with `confidence`, `factors`, `breakdown` |

**Scoring (MIN strategy):**

| Factor | High score |
|--------|------------|
| Annotation | `@RestController` / `@Service` / `@Repository` → 0.95 |
| Pattern | `*Controller` / `*Service` → 0.70 |
| Location | 0.50 fallback in V1 |

**Usage example:**

```python
from apkg.confidence import ConfidenceScorer
from apkg.analyzer import Entity

entity = Entity(
    name="UserController",
    type="controller",
    file="UserController.java",
    line=1,
    methods=["getUsers"],
    annotations=["RestController"],
)
scored = ConfidenceScorer().score(entity)
print(scored["confidence"])  # min of factors
```

**Relationships:**

- **Optional** post-step on `Entity` objects
- Not invoked by default `Pipeline.run()`

---

### Fingerprint Module

**Purpose:** Generate reproducible SHA-256 fingerprints for drift detection.

**Classes:**

| Class | Description |
|-------|-------------|
| `FingerprintCalculator` | Stateless calculator |

**Public API:**

| Method | Signature | Returns |
|--------|-----------|---------|
| `calculate` | `(*, repo_files, entities, endpoints)` | `dict[str, str]` |

**Output:**

```python
{
    "repo_hash": "<sha256>",
    "entities_hash": "<sha256>",
    "endpoints_hash": "<sha256>",
}
```

**Usage example:**

```python
from apkg.fingerprint import FingerprintCalculator

fp = FingerprintCalculator().calculate(
    repo_files=["src/A.java", "src/B.java"],
    entities=[model["entities"]],
    endpoints=["GET /api/users"],
)
```

**Relationships:**

- **Input:** file list + model slices
- **Uses:** canonical JSON + SHA-256

---

### Exporters Module

**Purpose:** Render Knowledge Model to human and machine-readable formats.

**Classes:**

| Class | Method | Output |
|-------|--------|--------|
| `MarkdownExporter` | `export(model) -> str` | Markdown tables |
| `JSONExporter` | `export(model) -> str` | Pretty JSON string |
| `MermaidExporter` | `export(model) -> str` | Mermaid `graph LR` |

**Usage example:**

```python
from apkg.exporters import MarkdownExporter, JSONExporter, MermaidExporter

md = MarkdownExporter().export(model)
json_str = JSONExporter().export(model)
mmd = MermaidExporter().export(model)
```

**Relationships:**

- **Input:** full `model` dict (may include `endpoints`)
- **Called by:** `apkg.pipeline.run_analyze()`

#### PDF Mermaid Rendering (mmdc + fallback)

The PDF exporter uses this priority when embedding Mermaid diagrams:

1. `mmdc` local (offline-friendly)
2. `mermaid.ink` remote render
3. textual Mermaid fallback (PDF generation continues)

Install `mmdc` for local/CI environments:

```bash
npm install -g @mermaid-js/mermaid-cli
mmdc -h
```

Recommended CI check:

```bash
which mmdc || where mmdc
```

If `mmdc` is unavailable, APKG still generates `REPORT.pdf` using remote render or textual fallback.

---

### Errors Module

**Purpose:** Structured error handling across all modules.

**Classes:**

| Class | Description |
|-------|-------------|
| `ErrorCode` | Enum: `SCAN_001`, `PARSE_001`, … |
| `ErrorReport` | Single error with suggestion |
| `ErrorCollector` | Aggregates reports |

**Public API:**

```python
from apkg.errors import ErrorCode, ErrorCollector, write_error_report

collector = ErrorCollector()
collector.add_error(ErrorCode.PARSE_001, "syntax error", file="Foo.java")
write_error_report(collector, Path("error_report.json"))
```

**Relationships:**

- Used by all `*_safe()` methods
- Pipeline writes `error_report.json` on failure

---

### Pipeline Module

**Purpose:** Orchestrate the full analysis pipeline.

**Classes:**

| Class | Description |
|-------|-------------|
| `Pipeline` | Main orchestrator |
| `PipelineError` | Raised when CLI cannot produce model |

**Public API:**

| Function / Method | Description |
|-------------------|-------------|
| `Pipeline.run(repo_path, output_dir=None)` | Full pipeline → `{model, errors, timing}` |
| `run_analyze(project_path, output_dir)` | Pipeline + export artifacts (CLI) |

**Usage example:**

```python
from apkg.pipeline import Pipeline

result = Pipeline().run("./examples/spring-basic", output_dir="./out")
model = result["model"]
print(result["timing"])
print(result["errors"])
```

---

## Class Diagrams

### Core pipeline (simplified)

```mermaid
classDiagram
    class Scanner {
        +Path root
        +scan() list~Path~
        +scan_safe(collector) list~Path~
    }
    class Detector {
        +Path root
        +detect() dict
        +detect_safe(collector) dict
    }
    class JavaParser {
        +parse_file(path) dict
        +parse_file_safe(path, collector) dict
    }
    class Analyzer {
        +dict parser_output
        +analyze() list~Entity~
    }
    class ModelBuilder {
        +dict metadata
        +build(entities) dict
    }
    class Pipeline {
        +run(repo_path) dict
    }

    Pipeline --> Scanner
    Pipeline --> Detector
    Pipeline --> JavaParser
    Pipeline --> Analyzer
    Pipeline --> ModelBuilder
    Analyzer --> Entity
```

### Entity model

```mermaid
classDiagram
    class Entity {
        +str name
        +str type
        +str file
        +int line
        +list methods
        +list annotations
    }
```

---

## Data Flow

### Programmatic full run

```python
from pathlib import Path
from apkg.scanner import Scanner
from apkg.detector import Detector
from apkg.parsers import JavaParser
from apkg.analyzer import Analyzer
from apkg.model import ModelBuilder
from apkg.errors import ErrorCollector

repo = Path("./examples/spring-basic")
collector = ErrorCollector()

java_files = Scanner(repo).scan_safe(collector)
detection = Detector(repo).detect_safe(collector)

classes = []
parser = JavaParser()
for jf in java_files:
    parsed = parser.parse_file_safe(jf, collector)
    rel = str(jf.relative_to(repo))
    for cls in parsed.get("classes", []):
        c = dict(cls)
        c["file"] = rel
        c.setdefault("line", 1)
        classes.append(c)

entities = Analyzer({"classes": classes}).analyze_safe(collector)
model = ModelBuilder(metadata={"detection": detection}).build(entities)
```

### Type flow diagram

```
Path (repo)
  → list[Path]                    # Scanner
  → dict (detection)              # Detector
  → dict { classes: [...] }       # Parser
  → list[Entity]                  # Analyzer
  → dict (knowledge_model)        # ModelBuilder
  → str (exports)                 # Exporters
```

---

## Using APKG as a Library

### Minimal

```python
from apkg.pipeline import run_analyze
from pathlib import Path

model = run_analyze(Path("./my-repo"), Path("./output"))
```

### With error handling

```python
from apkg.pipeline import Pipeline
from apkg.errors import ErrorCode

result = Pipeline().run("./my-repo", output_dir="./out")
if result["model"] is None:
    for err in result["errors"]:
        print(err["code"], err["message"])
else:
    print(len(result["model"]["entities"]["controllers"]), "controllers")
```

### Score entities

```python
from apkg.confidence import ConfidenceScorer

for ctrl in model["entities"]["controllers"]:
    # Reconstruct minimal entity-like object or use Analyzer Entity
    pass
```

---

## Extending APKG

### Add a new stereotype

1. **Parser:** Ensure annotations are extracted (`_collect_annotations`).
2. **Analyzer:** Extend `_stereotype()` and entity creation branch.
3. **ModelBuilder:** Add group in schema if new bucket needed (schema change).
4. **Tests:** Unit test in `test_analyzer.py` + golden update.

### Add a new exporter

1. Create `apkg/exporters/my_exporter.py` with `export(model) -> str`.
2. Export from `apkg/exporters/__init__.py`.
3. Wire in `apkg/pipeline/__init__.py` `_export_artifacts()`.
4. Add CLI `--format` when implemented.

### Add a new detector signal

1. Extend `Detector._detect_impl()` in `apkg/detector/__init__.py`.
2. Add fields to detection dict.
3. Document in `docs/specification.md`.

### Custom pipeline step

Subclass or wrap `Pipeline.run()`:

```python
from apkg.pipeline import Pipeline

class MyPipeline(Pipeline):
    def run(self, repo_path, output_dir=None):
        result = super().run(repo_path, output_dir)
        if result["model"]:
            result["model"]["custom_tag"] = "extended"
        return result
```

---

## Testing Guide

### Layout

```
tests/
├── unit/           # Per-module tests (TDD)
├── integration/    # Pipeline end-to-end
└── golden/         # Regression vs baselines
```

### Commands

```bash
# All tests
pytest tests/ -v

# One module
pytest tests/unit/test_scanner.py -v

# Integration
pytest tests/integration/test_pipeline.py -v

# Golden
pytest tests/golden/test_spring_basic.py -v

# Coverage
pytest tests/ --cov=apkg --cov-report=html
```

### TDD workflow

1. Add test in `tests/unit/test_<module>.py`
2. Run `pytest` — expect failure
3. Implement in `apkg/<module>/`
4. Run full suite before PR

### Golden tests

Baseline lives at `examples/spring-basic/.golden/`. Regenerate:

```bash
python -m apkg analyze examples/spring-basic --out examples/spring-basic/.golden
```

### Mocking Tree-sitter

Prefer real small `.java` fixtures in `tmp_path` over heavy mocks. For forced parse errors, point parser at missing files to trigger `PARSE_001`.

---

## Package map

```
apkg/
├── scanner/__init__.py      # Scanner
├── detector/__init__.py     # Detector
├── parsers/
│   ├── __init__.py          # exports JavaParser
│   └── java_parser.py
├── analyzer/
│   ├── __init__.py
│   └── analyzer.py          # Entity, Analyzer
├── model/
│   ├── __init__.py
│   └── model_builder.py     # MODEL_SCHEMA_V1
├── confidence/
│   └── confidence_scorer.py
├── fingerprint/
│   └── fingerprint_calculator.py
├── exporters/
│   ├── markdown_exporter.py
│   ├── json_exporter.py
│   └── mermaid_exporter.py
├── errors/__init__.py
├── pipeline/
│   ├── pipeline.py
│   └── __init__.py          # run_analyze
└── cli/__init__.py          # Click CLI
```

---

## Related documents

- [Specification v1.0](specification.md)
- [Architecture](architecture.md)
- [CLI Reference](cli_reference.md)
- [Contributing guide](contributing.md)
