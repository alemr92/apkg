# Legacy debug scripts

These scripts were written at the repository root while the analysis engine was
being built. They import `apkg` directly, print ad-hoc diagnostics and do not
form part of the product, the CLI or the test suite.

They are kept for historical reference only. New diagnostics belong in
`apkg` (with tests) or in `scripts/dev/`, never at the repository root.

Run one from the repository root, for example:

```powershell
python scripts/dev/legacy/verify_metrics.py
```
