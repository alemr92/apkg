import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

const outDir = process.env.APKG_DASHBOARD_OUT_DIR ? resolve(process.env.APKG_DASHBOARD_OUT_DIR) : 'dist';

export default defineConfig({
  plugins: [react()],
  base: './',
  resolve: {
    alias: {
      '@': resolve(process.cwd(), 'src'),
    },
  },
  build: {
    outDir,
    rollupOptions: {
      output: {
        // The APKG pipeline inlines the generated bundle into a single HTML
        // artifact, so keep dynamic imports in one chunk.
        inlineDynamicImports: true,
      },
    },
    chunkSizeWarningLimit: 2000,
  },
  server: {
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:4200',
        changeOrigin: true,
      },
      '/ws': {
        target: 'ws://127.0.0.1:4200',
        ws: true,
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    globals: true,
    restoreMocks: true,
    css: false,
  },
});
