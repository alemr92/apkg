# APKG - AI Project Knowledge Generator

**Deterministic code analysis for Java/Spring Boot projects.**

## What is APKG?

APKG automatically analyzes Java/Spring Boot repositories and generates:

- Architecture diagrams (Mermaid)
- Technical documentation (Markdown)
- Structured knowledge model (JSON)
- Entity relationships and endpoints

## Key Features

- **Deterministic** — Same repo, same output always
- **Traceable** — Every entity knows its source file and line
- **Reproducible** — Fingerprints ensure consistency
- **Fast** — 5K files analyzed in under 120 seconds
- **No LLM required** — Pure static analysis (privacy first)

## Quick Start

### Installation

```bash
pip install apkg
```

For development from source: `pip install -e ".[dev]"` and `pip install -r requirements.txt`.

### Usage

```bash
apkg analyze ./my-repo --out ./docs
```

Or via Python module:

```bash
python -m apkg analyze ./my-repo --out ./docs
```

Try the included example:

```bash
apkg analyze ./examples/spring-basic --out ./output
```

### Output

```
docs/
├── README.md              # Human-readable documentation
├── model.json             # Structured knowledge model
├── architecture.mmd       # Architecture diagram (Mermaid)
├── analysis_report.json   # Pipeline result (model, errors, timing)
└── error_report.json      # Present when errors occur
```

## Documentation

- [Specification](docs/specification.md) — Full technical spec
- [Architecture](docs/architecture.md) — Component design
- [CLI Reference](docs/cli_reference.md) — Command reference
- [Examples](docs/examples.md) — Usage examples
- [FAQ](docs/faq.md) — Frequently asked questions

## Development

```bash
pip install -e ".[dev]"
pytest tests/ -v
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## Status

| | |
|---|---|
| **Version** | 1.0.0 |
| **Languages** | Java only (V1) |
| **Frameworks** | Spring Boot (V1) |
| **Status** | Production ready |

## Roadmap

- **V1.0** — Java/Spring Boot (current)
- **V2.0** — Multi-language (Python, Node.js)
- **V3.0** — Domain intelligence + LLM (optional)

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT
