import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { defineConfig, type Plugin } from 'vite';

/**
 * Built app only: every PNG under dist/assets becomes a lossless WebP (same pixels, about a fifth of the size)
 * and the built JS and CSS ask for .webp instead. public/ and art_catalog/ stay PNG, so drawing work is unchanged.
 */
function losslessWebp(): Plugin {
  let out = '';
  return {
    name: 'lossless-webp',
    apply: 'build',
    configResolved(c) {
      out = path.resolve(c.root, c.build.outDir, 'assets');
    },
    async closeBundle() {
      const files = fs.readdirSync(out, { recursive: true, encoding: 'utf8' }).map(f => path.join(out, f));
      await Promise.all(
        files.filter(f => f.endsWith('.png')).map(async f => {
          await sharp(f).webp({ lossless: true, exact: true }).toFile(f.replace(/png$/, 'webp'));
          fs.rmSync(f);
        })
      );
      for (const f of files.filter(f => /\.(js|css)$/.test(f))) {
        fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replaceAll('.png', '.webp'));
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [losslessWebp()],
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
