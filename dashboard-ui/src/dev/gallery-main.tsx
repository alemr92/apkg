import React from 'react';
import ReactDOM from 'react-dom/client';
import '../styles.css';
import { VisualGallery } from './VisualGallery';
import { useDashboardStore } from '@/state/dashboardStore';

/**
 * Development-only entry point for the deterministic visual gallery.
 *
 * It is served by Vite at `/visual-gallery.html` and is not part of the
 * production build input. The gallery forces a fixed theme and locale so
 * Playwright screenshots are reproducible.
 */
function bootstrap() {
  try {
    localStorage.clear();
  } catch {
    // Storage can be unavailable in hardened browsers; the gallery still works.
  }

  document.documentElement.classList.remove('light');
  document.documentElement.classList.add('dark');

  useDashboardStore.setState({
    theme: 'dark',
    locale: 'es',
    accentColor: 'gold',
    activeSection: 'home',
    selectedComponent: null,
  });

  const root = document.getElementById('root');
  if (!root) throw new Error('Gallery root not found');

  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <VisualGallery />
    </React.StrictMode>
  );
}

bootstrap();
