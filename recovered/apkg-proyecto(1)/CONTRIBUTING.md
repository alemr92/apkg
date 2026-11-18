# Contributing

This page summarizes the contribution workflow for APKG.

For the full repository guidance, see the root CONTRIBUTING.md file in the repository.

## Working rules

- Keep changes focused and small.
- Add or update tests when behavior changes.
- Prefer deterministic outputs and explicit heuristics over speculative inference.
- Run the relevant test slice before widening scope.

## Documentation changes

When documentation changes affect user-facing behavior, update the relevant page in `docs/` and keep the MkDocs navigation in sync.
