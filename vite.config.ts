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
    rollupOptions: {
      output: {
        // Split off only leaf parts that import nothing back from the app: libraries and story text.
        // Splitting data/engine/art/battle apart breaks start-up (they import each other in a cycle,
        // so one chunk runs before the code it needs exists).
        manualChunks(id) {
          const p = id.replace(/\\/g, '/');
          if (p.includes('/node_modules/')) return 'vendor';
          if (/\/src\/data\/(vnScripts|midScenes|story)\./.test(p)) return 'story';
          return undefined;
        },
      },
    },
  },
});
