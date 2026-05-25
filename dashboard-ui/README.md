# APKG Dashboard UI

Frontend React/Vite separado para el dashboard profesional de APKG.

## Contracto de datos

The app is built from the generated APKG analysis JSON, and the final artifact is a static HTML dashboard.

At build time, APKG passes the analysis file path through `APKG_MODEL_PATH`, the model is embedded in the bundle, and the resulting HTML can be opened without a running service.

Fallbacks:
- `window.__APKG_MODEL__` if the host injects the model directly.
- A mock model only for local development.

## Structure

- `src/App.jsx`: app shell and analysis loading.
- `src/components/Layout.jsx`: sidebar, header and shell.
- `src/components/DashboardHome.jsx`: KPI cards and charts.
- `src/components/DashboardSections.jsx`: controllers, services, repositories and DTOs.
- `src/components/ChartsSection.jsx`: extra analytics and diagram blocks.
- `src/components/MethodDetailModal.jsx`: method detail modal.
- `src/lib/analysis.js`: loader and normalizer for APKG analysis JSON.
- `src/state/dashboardStore.js`: Zustand state.

## Run

```bash
npm install
npm run dev
```

## APKG integration

When APKG runs the analysis pipeline, it also builds this UI and writes the final static dashboard to:

- `documentation/APKG_DASHBOARD.html`

The exported dashboard is self-contained and can be opened directly from disk with no web server.
APKG also leaves `documentation/index.html` in the same state so either file can be opened locally.
