import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

const outDir = process.env.APKG_DASHBOARD_OUT_DIR ? resolve(process.env.APKG_DASHBOARD_OUT_DIR) : 'dist';

export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir,
    rollupOptions: {
      output: {
        inlineDynamicImports: true,
      },
    },
  },
});