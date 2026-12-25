import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Use relative base so builds work cleanly on GitHub Pages (user site or project subpath).
export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          motion: ['framer-motion'],
        },
      },
    },
  },
});
