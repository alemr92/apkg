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
        // Static artifacts are inlined into a single HTML file by the APKG
        // pipeline, so dynamic imports must stay in one chunk. Regular API
        // builds can split route/view chunks for a smaller initial load.
        inlineDynamicImports: Boolean(process.env.APKG_MODEL_PATH),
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
