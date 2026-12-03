# APKG Release Checklist

Run the automated pre-release verification script before tagging or packaging:

```powershell
python scripts/release_check.py
```

## Manual & Automated Gates

1. **Typecheck**: `cd dashboard-ui && npm run typecheck`
2. **Frontend Unit Tests**: `cd dashboard-ui && node ./node_modules/vitest/vitest.mjs run`
3. **Production Bundle & Budget**: `cd dashboard-ui && node ./node_modules/vite/bin/vite.js build && node ./scripts/check-bundle.mjs`
4. **Backend Core Coverage**: `python scripts/check_coverage.py`
5. **API Contract & Docs Claims**: `python -m pytest tests/test_api_contract.py tests/test_openapi_types.py tests/test_docs_claims.py -q`
6. **Live E2E & Accessibility**: `APKG_E2E_URL=http://127.0.0.1:5174 python -m pytest tests/e2e/ -q`
7. **API Docs & Changelog**: `python scripts/generate_api_docs.py && python scripts/generate_changelog.py`
