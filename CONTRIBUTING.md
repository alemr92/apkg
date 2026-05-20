# Contributing to APKG

Thank you for contributing to **APKG** (AI Project Knowledge Generator). This guide covers local setup, style, testing, and the pull request process.

## Development setup

```bash
git clone https://github.com/yourname/apkg
cd apkg
pip install -e ".[dev]"
pip install -r requirements.txt
pytest tests/ -v
```

`requirements.txt` includes parser and schema dependencies (`tree_sitter`, `tree_sitter_java`, `jsonschema`) required for full test runs.

**Requirements:**

- Python 3.10+
- No JDK required (static analysis only)

## Code style

- **Black** formatting: `black apkg/ tests/`
- **Type hints** on all new functions and public methods
- **Docstrings** on all public modules, classes, and methods
- **Tests required** for new behavior — prefer TDD (tests first)

Aim for **100% coverage on new code** you add. Run coverage before opening a PR.

## Testing

```bash
# Run all tests
pytest tests/ -v

# Run with coverage
pytest tests/ --cov=apkg --cov-report=html

# Unit tests only
pytest tests/unit/ -v

# Integration tests
pytest tests/integration/ -v

# Golden tests
pytest tests/golden/ -v
```

Regenerate golden baseline when Spring example output changes intentionally:

```bash
python -m apkg analyze examples/spring-basic --out examples/spring-basic/.golden
```

## Adding features

1. Create a feature branch: `git checkout -b feat/my-feature`
2. **Write tests first** (TDD)
3. Implement the feature
4. Run `pytest tests/ -v` (and coverage if applicable)
5. Update docs in `docs/` when behavior or CLI changes
6. Commit: `git commit -m "feat: my feature"`
7. Open a pull request

## Project layout (reference)

```
apkg/           # Application code
tests/unit/     # Unit tests
tests/integration/
tests/golden/   # Golden / regression tests
examples/       # Sample projects (e.g. spring-basic)
docs/           # Specification, architecture, CLI, FAQ
```

## Commit messages

Use [Conventional Commits](https://www.conventionalcommits.org/):

| Prefix | Use for |
|--------|---------|
| `feat:` | New feature |
| `fix:` | Bug fix |
| `docs:` | Documentation only |
| `refactor:` | Code change without behavior change |
| `test:` | Test additions or fixes |
| `perf:` | Performance improvements |
| `chore:` | Tooling, deps, CI |

Examples:

```
feat: add --format option to CLI
fix: parse @Repository on interfaces
docs: update cli_reference for error_report.json
test: golden test for spring-basic endpoints
```

## Review process

All pull requests should meet:

- [ ] Tests passing (`pytest tests/ -v`)
- [ ] Coverage maintained for new code
- [ ] Documentation updated (`docs/`, `README.md`, or `CONTRIBUTING.md` if needed)
- [ ] Code review approval

## Questions

- [Architecture](docs/architecture.md)
- [Specification v1.0](docs/specification.md)
- [FAQ](docs/faq.md)
