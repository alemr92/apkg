# FAQ

Frequently asked questions about APKG (AI Project Knowledge Generator).

## Table of contents

- [Installation](#installation)
- [Usage](#usage)
- [Output](#output)
- [Troubleshooting](#troubleshooting)
- [Performance](#performance)
- [Roadmap](#roadmap)

---

## Installation

### Q: How do I install APKG?

**A:** From the project repository:

```bash
pip install -e .
```

Dependencies for full functionality:

```bash
pip install jsonschema tree_sitter tree_sitter_java
```

Or install from PyPI when published:

```bash
pip install apkg
```

### Q: Does APKG require Java to be installed?

**A:** No. APKG only needs **Python 3.10+**. It reads Java source files statically; it does not compile or run the application.

Tree-sitter uses the `tree_sitter_java` grammar package, not a JDK.

---

## Usage

### Q: Can I analyze non–Spring Boot projects?

**A:** **V1 targets Spring Boot** (Java + Maven/Gradle heuristics + Spring annotations). Other Java projects may partially work (classes and methods are parsed), but stereotype and endpoint detection are Spring-oriented.

**V2** will add broader framework support.

### Q: Why is analysis slow on large repositories?

**A:** Parsing every `.java` file with Tree-sitter is the main cost. Check:

1. `analysis_report.json` → `timing.parser` for bottlenecks
2. `error_report.json` for per-file `PARSE_001` errors
3. V1 limits: **5,000 files**, **200 MB**, **120 s** (see [Specification](./specification.md#limitations))

Analyze a subdirectory if the full monorepo is too large:

```bash
apkg analyze ./backend/core --out ./analysis/core
```

### Q: Can I use APKG with GitHub Actions?

**A:** Yes. See [Examples — CI/CD](./examples.md#example-3-integration-with-cicd) for a complete workflow (install, analyze, golden tests, upload artifacts).

---

## Output

### Q: What's the difference between `model.json` and `README.md`?

**A:**

| File | Purpose |
|------|---------|
| `model.json` | Structured Knowledge Model for tools, CI, diffing |
| `README.md` | Human-readable documentation with tables and sections |

Both are generated from the same analysis run.

### Q: Can I import `model.json` into another tool?

**A:** Yes. It is valid JSON. The core conforms to **Knowledge Model schema v1.0** (`schema_version`, `metadata`, `entities`, `relations`). Additional fields such as `endpoints` may appear in full exports.

Validate with `jsonschema` against `MODEL_SCHEMA_V1` (see [Specification](./specification.md)).

### Q: How accurate are the confidence scores?

**A:** `ConfidenceScorer` uses a **MIN** strategy (the weakest signal wins), so scores are conservative:

| Score | Meaning |
|-------|---------|
| **0.95** | Explicit annotation (`@RestController`, `@Service`, `@Repository`) |
| **0.70** | Naming pattern (`*Controller`, `*Service`) |
| **0.50** | Fallback / weak location hint |

Confidence is optional metadata; the main pipeline does not require it to produce `model.json`.

---

## Troubleshooting

### Q: I'm getting `PARSE_001`. What should I do?

**A:** `PARSE_001` means a single file could not be read or parsed (missing path, invalid syntax, Tree-sitter error).

1. Open `error_report.json` and check `file` + `message`
2. Fix Java syntax or exclude generated/broken files
3. Re-run analysis — other files still process (graceful degradation)

### Q: I'm getting `LIMIT_001`. What should I do?

**A:** The repository exceeds V1 resource limits (file count, size, or timeout). Analyze smaller subtrees:

```bash
apkg analyze ./services/billing --out ./analysis/billing
```

### Q: Fingerprints don't match between runs. Why?

**A:** Fingerprints are deterministic only when **input is identical**:

- Same file paths and contents
- Same canonical ordering (APKG sorts paths and JSON keys)

If files changed, dependencies differ, or you analyze different directories, hashes will differ. Regenerate baseline after intentional changes:

```bash
apkg analyze examples/spring-basic --out examples/spring-basic/.golden
```

### Q: `python -m apkg` fails with "No module named apkg.__main__"

**A:** Ensure `apkg/__main__.py` exists and run from the repo root, or use:

```bash
pip install -e .
python -m apkg analyze .
```

### Q: Repositories section is empty but I have `@Repository`

**A:** Ensure the repository is declared as a **class or interface** with `@Repository`. V1 parses `class_declaration` and `interface_declaration`. Check that the file is under the scanned tree and ends with `.java`.

---

## Performance

### Q: How long does analysis take?

**A:** Target benchmarks (V1):

| Size | Files (approx.) | Target time |
|------|-----------------|-------------|
| Small | &lt; 100 | &lt; 30 s |
| Medium | 100 – 1,000 | &lt; 60 s |
| Large | up to 5,000 | &lt; 120 s |

Actual time depends on hardware and file complexity. Inspect `timing` in `analysis_report.json`.

### Q: Can I run async / parallel analysis?

**A:** **V1 is synchronous** (sequential pipeline). **V2** will add async parsing and improved throughput.

---

## Roadmap

### Q: When is V2 coming?

**A:** Planned approximately **3 months after V1**. Expected additions:

- Multi-language support
- Async / parallel pipeline
- Event-driven analysis hooks
- Broader framework detection

### Q: Will there be LLM integration?

**A:** **V3 (optional)** may add LLM-assisted summaries and explanations. **V1 and V2 remain deterministic** — same input produces the same model, without model hallucination in the core path.

---

## More help

- [CLI Reference](./cli_reference.md)
- [Examples](./examples.md)
- [Architecture](./architecture.md)
- [Specification v1.0](./specification.md)
