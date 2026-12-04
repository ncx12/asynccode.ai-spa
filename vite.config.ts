import { copyFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

const OUT_DIR = 'dist';

// Keep in sync with the legal routes resolved in `src/lib/route.ts`.
const STATIC_ROUTE_ENTRIES = ['terms', 'privacy'] as const;

/**
 * Emits `dist/<route>/index.html` copies of the SPA shell so deep links such as
 * `/terms` resolve on static hosting without an SPA fallback.
 */
function staticRouteEntries(): Plugin {
  return {
    name: 'asyncode-static-route-entries',
    apply: 'build',
    closeBundle() {
      const outDir = resolve(__dirname, OUT_DIR);
      const indexHtml = resolve(outDir, 'index.html');
      for (const route of STATIC_ROUTE_ENTRIES) {
        const routeDir = resolve(outDir, route);
        mkdirSync(routeDir, { recursive: true });
        copyFileSync(indexHtml, resolve(routeDir, 'index.html'));
      }
    },
  };
}

export default defineConfig({
  base: '/',
  plugins: [react(), staticRouteEntries()],
  publicDir: 'public',
  build: {
    outDir: OUT_DIR,
    assetsDir: 'assets',
    sourcemap: false,
  },
  preview: {
    allowedHosts: ['.asyncode.dev'],
  },
});
