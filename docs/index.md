# APKG — AI Project Knowledge Generator

**Deterministic code analysis for Java/Spring Boot projects.**

## ⚡ Quick Start

```bash
# Install
pip install apkg

# Analyze
apkg analyze ./my-repo --out ./docs

# Done! Files generated:
# - README.md (documentation)
# - model.json (structured data)
# - architecture.mmd (diagram)
```

From source:

```bash
pip install -e .
python -m apkg analyze ./examples/spring-basic --out ./output
```

## ✨ Key Features

| Feature | Benefit |
|---------|---------|
| **Deterministic** | Same repo = same output always |
| **Traceable** | Know source of every entity |
| **Reproducible** | SHA-256 fingerprints for drift detection |
| **Fast** | 5K files in under 120 seconds |
| **No LLM** | Pure static analysis (privacy-first) |
| **Exporters** | Markdown, JSON, Mermaid diagrams |

## 📊 What It Generates

### Generated files

1. **README.md** — Auto-generated project documentation
2. **model.json** — Structured Knowledge Model (JSON Schema v1.0)
3. **architecture.mmd** — Architecture diagram (Mermaid)
4. **analysis_report.json** — Pipeline metadata, errors, timing

### Example output structure

```json
{
  "schema_version": "1.0",
  "metadata": {
    "generated_at": "2026-05-20T12:00:00+00:00",
    "apkg_version": "1.0.0"
  },
  "entities": {
    "controllers": [{ "name": "UserController", "file": "...", "methods": [] }],
    "services": [{ "name": "UserService", "file": "...", "methods": [] }],
    "repositories": [{ "name": "UserRepository", "file": "...", "methods": [] }],
    "dtos": []
  },
  "relations": {
    "calls": [{ "from": "UserController", "to": "UserService" }],
    "dependencies": []
  },
  "endpoints": [
    { "method": "GET", "route": "/api/users", "controller": "UserController" }
  ]
}
```

## 📚 Documentation

- [Full Specification](specification.md) — Technical details
- [Architecture](architecture.md) — System design
- [CLI Reference](cli_reference.md) — Command reference
- [Integration Guide](integration_guide.md) — Using APKG as a library and module patterns
- [Examples](examples.md) — Real-world usage
- [FAQ](faq.md) — Common questions

## 🚀 Status

| | |
|---|---|
| **Version** | 1.0.0 |
| **Status** | Production ready ✅ |
| **Languages** | Java (V1), multi-language (V2+) |
| **Frameworks** | Spring Boot (V1), more (V2+) |

## Contributing

See [CONTRIBUTING.md](../CONTRIBUTING.md) in the repository root.
