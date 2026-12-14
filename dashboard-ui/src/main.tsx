import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
// FE-13: self-hosted variable fonts (no runtime network dependency). The
// stacks in styles.css('Inter'/'JetBrains Mono' fallbacks) resolve to these
// bundled faces first.
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './styles.css';
import { registerServiceWorker } from './lib/registerServiceWorker';

// FE-11: read-only offline shell (production only, see registerServiceWorker).
registerServiceWorker();

const rootElement = document.getElementById('root');
if (rootElement) {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>,
  );
}
