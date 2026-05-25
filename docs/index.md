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
| **Exporters** | Markdown, JSON, Mermaid diagrams, HTML, PDF, summary JSON |
| **Dashboard** | Streamlit app with KPIs, charts and downloads |

## 📊 What It Generates

### Generated files

1. **analysis/README.md** — Auto-generated project documentation
2. **analysis/SUMMARY.json** — Compact onboarding JSON for humans and tooling
3. **analysis/model.json** — Structured Knowledge Model (JSON Schema v1.0)
4. **analysis/architecture.mmd** — Architecture diagram (Mermaid)
5. **analysis/analysis_report.json** — Pipeline metadata, errors, timing
6. **documentation/REPORT.html** — Visual onboarding report with diagrams and cards
7. **documentation/REPORT.pdf** — Printable final onboarding document

## Interactive dashboard

```bash
streamlit run apkg/dashboard/app.py
```

The dashboard opens the same analysis in an app-style interface, with metric cards, charts, tables and direct access to the generated HTML/PDF outputs.
It also adds entity filters and a dependency graph so you can narrow the view to the parts of the codebase you care about.
The graph is grouped by layer and uses separate colors for calls and dependencies so module flow is easier to follow.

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

- [Implementation roadmap](implementation_roadmap.md) — Step-by-step phases to evolve APKG
- [Inference decisions](inference_decisions.md) — Documented heuristics, limits, and audit assumptions

## 🚀 Status

| | |
|---|---|
| **Version** | 1.0.0 |
| **Status** | Production ready ✅ |
| **Languages** | Java (V1), multi-language (V2+) |
| **Frameworks** | Spring Boot (V1), more (V2+) |

## Contributing

See [Contributing guide](contributing.md) for the workflow and contribution rules.
