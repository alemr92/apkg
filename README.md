# APKG - AI Project Knowledge Generator

**Deterministic static analysis for Java and Spring Boot projects.**

## What is APKG?

APKG analyzes Java/Spring Boot repositories and generates:

- Architecture diagrams (Mermaid)
- Technical documentation (Markdown)
- Structured knowledge model (JSON)
- Entity relationships and endpoints
- Interactive dashboard for exploratory analysis

## Key Features

- **Deterministic** — Same repo, same output always
- **Traceable** — Every entity knows its source file and line
- **Reproducible** — Fingerprints ensure consistency
- **Fast** — 5K files analyzed in under 120 seconds
- **No LLM required** — Pure static analysis, privacy first

## Quick Start

### Installation

```bash
python -m pip install apkg
```

For development from source:

```bash
pip install -e ".[dev]"
pip install -r requirements.txt
```

After installation, confirm the CLI is available:

```bash
apkg --version
```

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
├── analysis/
│   ├── README.md          # Human-readable documentation
│   ├── SUMMARY.json       # Human-readable onboarding summary
│   ├── model.json         # Structured knowledge model
│   ├── architecture.mmd   # Architecture diagram (Mermaid)
│   ├── ARCHITECTURE.md    # Architecture-focused analysis
│   ├── ENDPOINTS.md       # Endpoint analysis
│   ├── DATAFLOW.md        # Data flow analysis
│   ├── COMPONENTS.md      # Component analysis
│   ├── analysis_report.json # Pipeline result (model, errors, timing)
│   ├── comparison_report.json # Optional comparison against a baseline output
│   └── comparison_summary.md # Optional human-readable comparison summary
└── documentation/
	├── REPORT.html           # Visual onboarding report
	├── REPORT.pdf            # Final printable onboarding document
	├── index.html            # Self-contained static dashboard
	└── APKG_DASHBOARD.html   # Same dashboard under a stable filename
```

To compare a new run against a baseline and persist `analysis/comparison_report.json` and `analysis/comparison_summary.md`:

```bash
apkg analyze ./my-repo --out ./docs --baseline ./baseline-output
```

If you already have two generated outputs, you can compare them without re-running analysis:

```bash
apkg compare ./docs ./baseline-output --out ./docs
```
### Interactive dashboard

```bash
streamlit run apkg/dashboard/app.py
```

The dashboard reuses the generated analysis model and gives you an app-like way to explore KPIs, entity tables, communication flow and the generated HTML/PDF artifacts.
It also includes a dependency graph and sidebar filters so you can focus on specific entity types, names or method-heavy classes.
The graph groups nodes by layer and colors calls and dependencies differently, which makes cross-layer movement easier to spot.
If you select a baseline output, the dashboard also shows metric deltas and persists `analysis/comparison_report.json` and `analysis/comparison_summary.md` next to the other artifacts.
The static HTML dashboard is written as a single file, so you can open `documentation/APKG_DASHBOARD.html` directly from disk without a local server.

## Documentation

- [Implementation roadmap](docs/implementation_roadmap.md) — Phased execution plan for the next iterations
- [Exporters](docs/exporters.md) — PDF renderer selection and offline fallback behavior

## Development

```bash
pip install -e ".[dev]"
pytest tests/ -v
```

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## Status

| | |
|---|---|
| **Version** | 2.6.0 |
| **Languages** | Java, Python, TypeScript/JavaScript |
| **Frameworks** | Spring Boot, Flask/FastAPI, Django REST Framework |
| **Status** | v2.6 workspace restored and verified |

## Roadmap

- **V1.0** — Java/Spring Boot baseline (completed)
- **V2.0** — Architecture intelligence platform (phases 16-26)
- **V3.0** — Optional LLM + governance + ecosystem extensions

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## License

MIT. See [LICENSE](LICENSE).
