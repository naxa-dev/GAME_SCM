import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: {
    port: 5173,
    host: true,
    watch: {
      ignored: ['**/art_catalog/**'],
    },
  },
  build: {
    outDir: 'dist',
    assetsInlineLimit: 4096,
  },
});
