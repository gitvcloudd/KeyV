import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Chapter links use fragments. Never turn a missing asset into 200 HTML.
  appType: 'mpa',
  build: {
    target: 'es2020',
    outDir: 'dist',
    sourcemap: false
  }
});
