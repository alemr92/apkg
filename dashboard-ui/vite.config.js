import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

const outDir = process.env.APKG_DASHBOARD_OUT_DIR ? resolve(process.env.APKG_DASHBOARD_OUT_DIR) : 'dist';
const inlineDynamicImports = Boolean(process.env.APKG_MODEL_PATH);

function manualChunks(id) {
  if (!id.includes('node_modules')) return undefined;
  // Mermaid, Cytoscape and vis-network are loaded through dynamic imports and
  // already split into their own chunks. Grouping them here would pull every
  // diagram renderer into a single oversized vendor bundle.
  if (id.includes('mermaid') || id.includes('cytoscape') || id.includes('vis-network')) return undefined;
  if (id.includes('reactflow') || id.includes('@xyflow')) return 'vendor-graphs';
  if (id.includes('recharts') || id.includes('d3-')) return 'vendor-charts';
  if (id.includes('framer-motion')) return 'vendor-motion';
  if (id.includes('lucide-react') || id.includes('@heroicons')) return 'vendor-icons';
  if (id.includes('react-dom') || id.includes('react-router') || id.includes('/react/')) return 'vendor-react';
  return undefined;
}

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
        inlineDynamicImports,
        ...(inlineDynamicImports ? {} : { manualChunks }),
      },
    },
    chunkSizeWarningLimit: 900,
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
