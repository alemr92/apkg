# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2026-05-20

### Added
- **Scanner**: Recursive .java file discovery with filtering
- **Detector**: Language, build tool, and framework detection
- **Parser**: tree-sitter integration for Java AST parsing
- **Analyzer**: Entity and relationship extraction from parsed code
- **ModelBuilder**: Knowledge Model v1.0 JSON schema generation
- **ConfidenceScorer**: MIN strategy confidence assignment (0.0-1.0)
- **FingerprintCalculator**: Deterministic SHA-256 fingerprinting
- **Exporters**: Markdown, JSON, and Mermaid diagram export
- **CLI**: apkg analyze command with full pipeline orchestration
- **Error Handling**: Comprehensive error codes and graceful degradation
- **Golden Tests**: Integration tests with real Spring Boot examples
- **Documentation**: Complete specification, architecture, examples, FAQ

### Features
✅ Deterministic analysis (same input = same output always)
✅ Full source traceability (file, line, detection rule)
✅ Reproducible fingerprints (SHA-256)
✅ Transparent confidence scoring (0.0-1.0 with breakdown)
✅ Multiple export formats (Markdown, JSON, Mermaid)
✅ Fast analysis (<120s for 5K files)
✅ Graceful error handling with suggestions
✅ No LLM required (pure static analysis, privacy-first)

### Limitations (V1)
- Java only (multi-language in V2)
- Spring Boot only (more frameworks in V2)
- Max 5K files, 200MB, 120s timeout
- Synchronous processing (async in V2)
- No LLM integration (optional in V3)

### Performance
- Small repos (<100 files): <30s
- Medium repos (100-1K files): <60s
- Large repos (1K-5K files): <120s

### Dependencies
- Python 3.10+
- click 8.1.0+
- pydantic 2.0.0+
- tree-sitter
- rich

---

## [Unreleased]

### Planned for V2.0
- Multi-language support (Python, Node.js, Go, Rust)
- Async processing pipeline
- Event detection and analysis
- FastAPI service layer
- Advanced caching strategies
- Database support

### Planned for V3.0
- Domain intelligence
- Multi-repository analysis
- Optional LLM integration
- Governance and compliance rules
- Advanced visualization UI

---

## How to Contribute

See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines.
