# APKG Dashboard UI

Frontend React/Vite separado para el dashboard profesional de APKG.

## Contracto de datos

The app is built from the generated APKG analysis JSON, and the final artifact is a static HTML dashboard.

At build time, APKG passes the analysis file path through `APKG_MODEL_PATH`, the model is embedded in the bundle, and the resulting HTML can be opened without a running service.

Fallbacks:
- `window.__APKG_MODEL__` if the host injects the model directly.
- A mock model only for local development.

## Structure

- `src/App.jsx`: router shell; the retired classic dashboard redirects to the workspace.
- `src/WorkspaceApp.tsx`: workspace routes (projects, reports, settings and the project snapshot sections).
- `src/components/layout/WorkspaceLayout.tsx`: sidebar, topbar and shell.
- `src/components/views/*`: project sections (overview, topology, services, risks, timeline, compare…).
- `src/components/premium/index.tsx`: shared premium primitives (cards, tables, chips).
- `src/lib/api.ts`: live API client; `src/lib/analysis.js` loads and normalizes static analysis JSON.
- `src/state/dashboardStore.js`: Zustand state (locale, theme, thresholds).
- `src/styles.css`: single stylesheet with the premium design tokens and Tailwind layers.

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
