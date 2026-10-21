# Exporters

APKG ships with offline-first exporters. The default PDF path uses ReportLab and
does not require a browser or network access.

## PDF renderer selection

`PDFAuditReportExporter`, `PDFOnboardingReportExporter` and
`PDFTechnicalReportExporter` support an optional HTML/Playwright renderer for
higher-fidelity reports:

| `APKG_PDF_RENDERER` | Behavior |
|---|---|
| unset, `reportlab`, `default` | ReportLab renderer (offline default) |
| `modern`, `playwright`, `html` | Playwright renderer when available, automatic ReportLab fallback |

Install the optional browser dependency and Chromium once:

```bash
pip install -e ".[pdf-modern]"
python -m playwright install chromium
```

The modern renderer is deliberately opt-in. If Playwright, Chromium, or the
network-dependent HTML template is unavailable, export logs a warning and falls
back to the ReportLab renderer, so CI and air-gapped runs keep working.

## Development checks

```bash
python -m pytest tests/test_exporters.py -q
```

The fallback tests cover audit, onboarding and technical reports.
